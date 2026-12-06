"""In-browser integration of the original offline course reader, author and SQLite session API."""
import json
from pathlib import Path
from urllib.parse import unquote, urlsplit
from judge_shim import app, handle as original
from backend import agent_adapter, pipeline, provider
from backend.db import connection
from matching_agent import MatchingAgent
from matching_agent.source_client import SourceClient

FORMATS = ('.txt', '.md', '.pdf', '.docx', '.pptx')
MAX_BYTES = 2 * 1024 * 1024
app.state.max_upload_bytes = MAX_BYTES

def local_service(app, method_name, *args, tool_trace=None):
    entries = []
    token = provider._trace.set(entries)
    try:
        return getattr(app.state.services, method_name)(*args)
    finally:
        provider._trace.reset(token)
        if tool_trace is not None:
            tool_trace.extend(entries)
pipeline.call_service = local_service

def local_agent(self, operation):
    # The source-backed client and matching tools do CPU-only work. They finish
    # synchronously inside the existing Pyodide event loop, without a nested loop.
    if self.live:
        raise RuntimeError('Only the source-backed agent is available in this browser.')
    coroutine = operation(MatchingAgent(SourceClient(), trace_tool=provider.trace_tool))
    try:
        coroutine.send(None)
    except StopIteration as done:
        return done.value
    finally:
        coroutine.close()
    raise RuntimeError('The offline matching agent unexpectedly requested external I/O.')
agent_adapter.AgentAdapter._run = local_agent

def restore_file(material_id):
    with connection(app) as conn:
        row = conn.execute("SELECT m.path,f.content FROM materials m JOIN browser_course_files f ON f.material_id=m.id WHERE m.id=?", (material_id,)).fetchone()
    if row:
        Path(row['path']).write_bytes(row['content'])

def save_file(material_id):
    with connection(app, write=True) as conn:
        conn.execute("CREATE TABLE IF NOT EXISTS browser_course_files(material_id TEXT PRIMARY KEY REFERENCES materials(id) ON DELETE CASCADE, content BLOB NOT NULL)")
        row = conn.execute("SELECT path FROM materials WHERE id=?", (material_id,)).fetchone()
        conn.execute("INSERT INTO browser_course_files VALUES (?,?)",(material_id,Path(row['path']).read_bytes()))

async def handle(method, url, request_body, lang, content_type, delete_token):
    parts = urlsplit(url)
    path = unquote(parts.path)
    # Keep the other games and all of the default GET shortcuts on the judge shim.
    if path == '/rpg/noesis/ingest':
        return await original(method, url, '', lang)
    if path == '/health':
        reply = json.loads(await original(method, url, '', lang))
        reply['data'].update(supported_extensions=list(FORMATS), max_upload_bytes=MAX_BYTES)
        return json.dumps(reply)
    if path.startswith('/materials/') and path.endswith('/retry') and method == 'POST':
        restore_file(path.split('/')[2])
    if path != '/materials' and not delete_token:
        return await original(method, url, request_body, lang)
    if isinstance(request_body, str):
        body = request_body.encode()
    else:
        body = bytes(request_body.to_py())
    consumed = False
    async def receive():
        nonlocal consumed
        if consumed:
            return {'type':'http.disconnect'}
        consumed = True
        return {'type':'http.request','body':body,'more_body':False}
    status, fragments = 500, []
    async def send(event):
        nonlocal status
        if event['type'] == 'http.response.start':
            status=event['status']
        elif event['type'] == 'http.response.body':
            fragments.append(event.get('body',b''))
    await app({'type':'http','asgi':{'version':'3.0'},'http_version':'1.1','method':method,'scheme':'https','path':path,'raw_path':path.encode(),'root_path':'','query_string':parts.query.encode(),'server':('play.local',443),'client':('browser',0),'headers':[(b'content-type',content_type.encode('ascii')),(b'x-material-token',delete_token.encode('ascii')),(b'accept-language',lang.encode())]},receive,send)
    raw=b''.join(fragments)
    data=json.loads(raw) if raw else None
    if method == 'POST' and path == '/materials' and status == 202:
        save_file(data['material_id'])
    return json.dumps({'status':status,'data':data},ensure_ascii=False)


"""Additional local text readers for the public browser edition. Embedded media stays on device."""
import posixpath
import re
from pathlib import Path
from types import SimpleNamespace
from xml.etree import ElementTree as ET
from zipfile import ZipFile
from pypdf import PdfReader
from backend import material_adapter, material_processing as mp
from backend.office_math import paragraph_text

original_reader = material_adapter.read_material
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
A = '{http://schemas.openxmlformats.org/drawingml/2006/main}'
P = '{http://schemas.openxmlformats.org/presentationml/2006/main}'
R = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'

def paragraph(element,material,ns):
    raw=''.join(t.text or '' for t in element.iter(ns+'t'))
    return paragraph_text(SimpleNamespace(_p=element,text=raw),material.warn)

def read_browser_document(path, *, pages=None, figures=False):
    ext=Path(path).suffix.lower()
    if ext not in ('.pdf','.pptx','.docx'):
        return original_reader(path,pages=pages,figures=figures)
    mat=mp.Material()
    if ext=='.pdf':
        try:
            document=PdfReader(str(path),strict=True)
            for page in mp._selected_pages(len(document.pages),pages):
                text=document.pages[page-1].extract_text()
                for row,line in enumerate(text.splitlines(),1):
                    mat.add_text(f'pdf:{page}:{row}',f'第 {page} 页',line,page)
            if not mat.blocks:
                raise mp.MaterialError('这一份 PDF 没有可提取的文字。可复制或转写需要练习的术语与定义，另存为 TXT 导入。')
            return mat
        except mp.MaterialError: raise
        except Exception as error: raise mp.MaterialError('PDF 文本读取失败，请提供可选中文字的 PDF 或 TXT 讲义。') from error
    try:
        with open(path,'rb') as file:
            mp.validate_office_archive(file,ext)
            with ZipFile(file) as archive:
                if ext=='.docx':
                    root=ET.fromstring(archive.read('word/document.xml'))
                    for i,elem in enumerate(root.iter(W+'p'),1):
                        mat.add_text(f'docx:p{i}',f'第 {i} 段',paragraph(elem,mat,W))
                else:
                    presentation=ET.fromstring(archive.read('ppt/presentation.xml'))
                    rels=ET.fromstring(archive.read('ppt/_rels/presentation.xml.rels'))
                    paths={r.get('Id'):r.get('Target') for r in rels if r.get('Type','').endswith('/slide') and r.get('TargetMode')!='External'}
                    slides=[paths[node.get(R+'id')] for node in presentation.findall('./'+P+'sldIdLst/'+P+'sldId')]
                    for page in mp._selected_pages(len(slides),pages):
                        target=slides[page-1]
                        name=posixpath.normpath(target.lstrip('/') if target.startswith('/') else posixpath.join('ppt',target))
                        root=ET.fromstring(archive.read(name))
                        for i,elem in enumerate(root.iter(A+'p'),1):
                            mat.add_text(f'pptx:{page}:{i}',f'第 {page} 张幻灯片，第 {i} 段',paragraph(elem,mat,A),page)
    except mp.MaterialError: raise
    except Exception as error:
        raise mp.MaterialError('无法读取办公文档文字。请检查文件，或将术语与定义另存为 TXT。') from error
    return mat

material_adapter.read_material=read_browser_document


"""Use the course's own verified glossary when an unfamiliar topic has no built-in answer family."""
from collections import Counter
from difflib import SequenceMatcher
from hashlib import sha256
import re
import unicodedata
from backend import court_choices as cc, games
from backend.basketball_questions import option_issue, text_problem
from backend.question_language import accepts

base_choices = games.prepare_choices

def glossary_key(text):
    return ''.join(char for char in unicodedata.normalize('NFKC', text).casefold() if char.isalnum())

def too_close(left, right):
    return left == right or SequenceMatcher(None,left,right,autojunk=False).ratio() >= .9

def browser_choices(pair, knowledge=None, language=None, peers=()):
    try:
        return base_choices(pair,knowledge,language,peers)
    except cc.CourtChoicesUnavailable:
        if not knowledge or knowledge.exam_question or not peers or pair.distractors:
            raise
        term,definition=knowledge.term.strip(),knowledge.definition.strip()
        lang=language or ('zh' if re.search(r'[\u3400-\u9fff]',term+definition) else 'en')
        answer_key=glossary_key(term)
        def_key=glossary_key(definition)
        names=Counter(glossary_key(k.term) for k in peers)
        defs=Counter(glossary_key(k.definition) for k in peers)
        if (not answer_key or len(def_key)<5 or len(definition)>230 or len(term)>65 or not knowledge.source_ref
                or names[answer_key]!=1 or defs[def_key]!=1 or cc._contains_term(definition,term)
                or text_problem(definition) or text_problem(term) or not all(accepts(v,lang) for v in (term,definition))):
            raise
        # If the uploaded definitions are effectively the same, requiring learners
        # to distinguish paraphrases would turn this into an ambiguous assessment.
        if any(k.knowledge_id!=knowledge.knowledge_id and too_close(def_key,glossary_key(k.definition)) for k in peers):
            raise
        prompt=cc._term_prompt(definition,lang=='en')
        choices=[]
        aliases=cc._INDEX.get(cc._key(term))
        candidates=sorted(peers,key=lambda k:sha256((knowledge.knowledge_id+';'+k.knowledge_id).encode()).digest())
        for k in candidates:
            other=k.term.strip()
            other_key=glossary_key(other)
            if (not other_key or not k.source_ref or k.exam_question or len(other)>65 or not k.definition.strip()
                    or names[other_key]!=1 or defs[glossary_key(k.definition)]!=1 or not accepts(other,lang)
                    or cc._contains_term(definition,other) or cc._contains_term(k.definition,term)
                    or text_problem(other) or too_close(answer_key,other_key)
                    or any(too_close(glossary_key(s),other_key) for s in choices)
                    or aliases and cc._INDEX.get(cc._key(other))==aliases):
                continue
            if not option_issue([term,*choices,other],prompt):
                choices.append(other)
            if len(choices)==3:break
        if len(choices)<2:
            raise
        # All cards still pass the normal answer-bank, language and text validators.
        return base_choices({'left':prompt,'right':term,'distractors':choices},knowledge,lang,peers)
games.prepare_choices=browser_choices


