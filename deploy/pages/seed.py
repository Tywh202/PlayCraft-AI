from pathlib import Path
import json, os, sys, ast, sqlite3
from fastapi.testclient import TestClient
root=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]).resolve()
out.mkdir(parents=True,exist_ok=True)
sys.path[:0]=[str(root),str(root/'agent/src')]
os.environ['EDUGAME_MODE']='offline'
for k in list(os.environ):
    if k.endswith('API_KEY') or k in ('EDUGAME_SERVICE_FACTORY','EDUGAME_DATA_DIR'): os.environ.pop(k)
from backend.main import create_app
client = TestClient(create_app(data_dir=out/'clean-seed',demo=False))
text=(root/'public/rpg/world/fieldbook.js').read_text('utf8').split('const notes = ',1)[1].split(';\n',1)[0]
rows=ast.literal_eval(text)
def checked(resp):
    assert resp.status_code<400, (resp.status_code,resp.text[:750])
    return resp.json()
def job(receipt,status):
    d=checked(client.get('/jobs/'+receipt['job_id']))
    assert d['status']==status, str(d)[:800]
    return d['result']
indexes={}
with client:
    for lang,idx in [('zh',0),('en',2)]:
        notes='\n'.join(row[idx]+'：'+row[idx+1] for row in rows)
        f='lantern-history-'+lang+'.txt'
        rec=checked(client.post('/materials',files={'file':(f,notes.encode(),'text/plain')}))
        job(rec,'completed')
        for difficulty in ('easy','medium','hard'):
            outline=checked(client.post('/rpg/expedition-outline',json=dict(eight_chapters=True,sources=[{'material_id':rec['material_id']}],concepts_per_volume=4,scenes_per_volume=4,difficulty=difficulty,question_language=lang)))
            games=[]
            for vol in outline['volumes']:
                plan=job(checked(client.post('/rpg/plans',json=vol['plan_request'])),'awaiting_confirmation')
                game=job(checked(client.post('/rpg/games',json={'plan_id':plan['plan_id'],'confirmed':True})),'completed')
                games.append(game['game_id'])
            indexes[f'{lang}.{difficulty}']=games
            print(lang,difficulty,len(games),flush=True)
    assert all(len(v)==8 for v in indexes.values())
    for lang in ('zh','en'): checked(client.get('/court/warmup',params={'language':lang}))
db=sqlite3.connect(out/'clean-seed/edugame.sqlite3')
db.execute('update plans set game_job_id=NULL')
db.execute('update materials set delete_token_hash=NULL')
for t in ['jobs','pending_file_deletions']:
    if db.execute("select 1 from sqlite_master where name=?",(t,)).fetchone(): db.execute("delete from "+t)
for row in db.execute('select id,path from materials').fetchall():
    db.execute('update materials set path=? where id=?',('/course/'+Path(row[1]).name,row[0]))
db.commit()
db.execute('PRAGMA journal_mode=DELETE')
db.execute('VACUUM')
db.close()
(out/'seeds.json').write_text(json.dumps(indexes,separators=(',',':')),'utf8')