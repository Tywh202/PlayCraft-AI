"""Build anonymous GitHub Pages from source, official Pyodide wheels and a clean native database."""
from pathlib import Path
import argparse, base64, concurrent.futures, hashlib, io, json, re, shutil, subprocess, sys, tempfile, time, urllib.request, zipfile

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
PREFIX='/PlayCraft-AI'
PYODIDE='https://cdn.jsdelivr.net/pyodide/v0.29.3/full/'
PURE={'filelock':'3.20.3','pypdf':'6.21.4','python-multipart':'0.0.34','python-dotenv':'1.2.2'}

def get(url,target,sha=None):
    if target.is_file() and (not sha or hashlib.sha256(target.read_bytes()).hexdigest()==sha):return
    for attempt in range(4):
        try:
            data=urllib.request.urlopen(url,timeout=45).read()
            if sha and hashlib.sha256(data).hexdigest()!=sha:raise ValueError(f'Checksum failed for {target.name}')
            target.write_bytes(data)
            return
        except Exception:
            if attempt==3:raise
            time.sleep(attempt+1)

def runtime(site,cache):
    cache.mkdir(parents=True,exist_ok=True)
    d=site/'runtime/pyodide'
    d.mkdir(parents=True,exist_ok=True)
    get(PYODIDE+'pyodide-lock.json',cache/'pyodide-lock.json')
    lock=json.loads((cache/'pyodide-lock.json').read_bytes())['packages']
    packages=set()
    def require(key):
        key=key.lower().replace('_','-')
        if key in packages:return
        packages.add(key)
        for dep in lock[key]['depends']:require(dep)
    for key in ['openai','fastapi','pillow','sqlite3']:require(key)
    plain=['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip']
    wanted=[(PYODIDE+n,cache/n,None) for n in plain]
    for key in packages:
        file=lock[key]['file_name'];wanted.append((PYODIDE+file,cache/file,lock[key]['sha256']))
    wheels=[]
    for name,version in PURE.items():
        existing=list(cache.glob(name.replace('-','_')+'-'+version+'-*-none-any.whl'))
        if existing:
            wheels.append(existing[0]);continue
        pkg=json.load(urllib.request.urlopen(f'https://pypi.org/pypi/{name}/{version}/json',timeout=20))
        wheel=next(w for w in pkg['urls'] if w['filename'].endswith('none-any.whl'))
        path=cache/wheel['filename'];wheels.append(path)
        wanted.append((wheel['url'],path,wheel['digests']['sha256']))
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:list(pool.map(lambda job:get(*job),wanted))
    shutil.copyfile(cache/'pyodide-lock.json',d/'pyodide-lock.json')
    for f in plain+[lock[k]['file_name'] for k in packages]:
        src=cache/f
        if src.suffix in {'.zip','.whl'}:(d/(f+'.txt')).write_bytes(base64.b64encode(src.read_bytes()))
        else:shutil.copyfile(src,d/f)
    return wheels

def frontend(site):
    for f in (ROOT/'public').rglob('*'):
        if not f.is_file():continue
        name=f.relative_to(ROOT/'public').as_posix()
        target=site/('studio/index.html' if name=='index.html' else name)
        target.parent.mkdir(parents=True,exist_ok=True)
        if f.suffix=='.md':
            def external_doc(match):
                relative, anchor=match.group(1),match.group(2) or ''
                doc=(f.parent/relative).resolve()
                if doc.is_relative_to(ROOT/'docs') and doc.is_file():
                    return '](https://github.com/Tywh202/PlayCraft-AI/blob/main/'+doc.relative_to(ROOT).as_posix()+anchor+')'
                return match.group(0)
            target.write_text(re.sub(r'\]\(([^():#\s]+)(#[^()]*)?\)',external_doc,f.read_text('utf8')),'utf8')
            continue
        if f.suffix not in {'.js','.css','.html'} or '.min.' in f.name:
            shutil.copyfile(f,target);continue
        text=f.read_text('utf8')
        text=re.sub(r"""(?P<q>['"\x60(])/(?=(?:rpg|matching|js|study|examples|styles\.css|favicon\.svg)(?:[/?"'\x60)]|$))""",lambda m:m.group('q')+PREFIX+'/',text)
        # Only navigation targets point to the relocated studio. A slash in an HP
        # readout, a fraction or a save key is part of the game data.
        text=re.sub(r"""(\bhref\s*=\s*|\blocation\.(?:assign|replace)\(\s*)(['"])/(?=[#?'"])""",
                    lambda m:m.group(1)+m.group(2)+PREFIX+'/studio/',text)
        if f.suffix=='.html':
            text=text.replace('<head>','<head>\n<script src="'+PREFIX+'/runtime/bridge.js"></script>',1)
        target.write_text(text,encoding='utf8')
    for f in (ROOT/'deploy/portal').rglob('*'):
        if f.is_file():
            target=site/f.relative_to(ROOT/'deploy/portal');target.parent.mkdir(parents=True,exist_ok=True)
            txt=f.read_text('utf8') if f.suffix=='.html' else None
            if txt and target.parent!=site and 'runtime/bridge.js' not in txt:
                txt=txt.replace('<head>','<head>\n<script src="'+PREFIX+'/runtime/bridge.js"></script>',1)
            if txt is not None:target.write_text(txt,'utf8')
            else:shutil.copyfile(f,target)

def bundle(site,seed,wheels):
    folder=site/'runtime'
    mem=io.BytesIO()
    with zipfile.ZipFile(mem,'w',zipfile.ZIP_DEFLATED,compresslevel=7) as archive:
        for tree,rel in [(ROOT/'backend','backend'),(ROOT/'agent/src/matching_agent','matching_agent')]:
            for f in sorted(tree.rglob('*')):
                if not f.is_file() or f.suffix not in {'.py','.json','.sql'} or '__pycache__' in f.parts:continue
                if re.search(rb'\b(?:ghp_[A-Za-z0-9]{36}|sk-[A-Za-z0-9_-]{30,})',f.read_bytes()):raise ValueError(f'Credential-like literal: {f.name}')
                archive.write(f,rel+'/'+f.relative_to(tree).as_posix())
        for f in wheels:
            with zipfile.ZipFile(f) as wheel:
                for entry in wheel.infolist():
                    if not entry.is_dir():archive.writestr(entry.filename,wheel.read(entry))
        for name in ['judge_shim','local_course','browser_course','rpg_course']:
            archive.write(HERE/(name+'.py'),name+'.py')
        archive.write(seed/'clean-seed/edugame.sqlite3','sample.sqlite3')
    (folder/'course.zip.txt').write_bytes(base64.b64encode(mem.getvalue()))
    bridge=(HERE/'bridge.js').read_text('utf8').replace('__FIELD_BOOKS__',(seed/'seeds.json').read_text('utf8'))
    (folder/'bridge.js').write_text(bridge,'utf8')
    for name in ['worker.js','course-import.js','author-routing.json']:
        src=HERE/name
        if src.is_file():shutil.copyfile(src,folder/name)
    (site/'.nojekyll').touch()

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('--out',type=Path,default=ROOT/'artifacts/pages/PlayCraft-AI')
    ap.add_argument('--cache',type=Path,default=ROOT/'artifacts/pages-cache')
    ap.add_argument('--seed',type=Path,help='Reuse a clean prebuilt sample store from this source revision.')
    args=ap.parse_args();site=args.out.resolve();site.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as t:
        seed=args.seed or Path(t)
        if not args.seed:subprocess.run([sys.executable,str(HERE/'seed.py'),str(ROOT),str(seed)],check=True)
        wheels=runtime(site,args.cache.resolve())
        frontend(site)
        bundle(site,seed,wheels)
    print(f'Built {site}')
if __name__=='__main__':main()
