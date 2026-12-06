import os, sqlite3, json
from contextlib import closing
from pathlib import Path
from urllib.parse import urlsplit
os.environ['EDUGAME_MODE']='offline'
os.environ['EDUGAME_DATA_DIR']='/judge'
Path('/app/public').mkdir(exist_ok=True)
Path('/judge/uploads').mkdir(parents=True,exist_ok=True)
# The Python interpreter already runs in a Web Worker. Dispatch sync FastAPI
# endpoints in that worker without asking Emscripten to start a native thread.
import anyio.to_thread
async def run_sync(func,*args,**kwargs):
    return func(*args)
anyio.to_thread.run_sync=run_sync
from backend.main import app

def merge_builtin_catalog():
    """Add a new release's sample courses to an existing browser save."""
    with closing(sqlite3.connect('/judge/edugame.sqlite3')) as db, db:
        db.execute("ATTACH DATABASE '/app/sample.sqlite3' AS sample")
        missing = db.execute(
            'SELECT 1 FROM sample.games AS s WHERE NOT EXISTS'
            ' (SELECT 1 FROM main.games AS g WHERE g.id=s.id) LIMIT 1'
        ).fetchone()
        if not missing:
            return False
        # Sample plans and games cross-reference one another.
        db.execute('PRAGMA foreign_keys=ON')
        db.execute('PRAGMA defer_foreign_keys=ON')
        for table in ('materials', 'plans', 'games'):
            db.execute(f'INSERT OR IGNORE INTO main.{table} SELECT * FROM sample.{table}')
        return True

async def handle(method, url, request_body, lang):
    from urllib.parse import unquote
    p=urlsplit(url)
    path=unquote(p.path)
    if path=='/rpg/noesis/ingest' or path=='/materials' and method=='POST':
        msg='请从首页打开“用我的课件”，选择资料后生成游戏。' if lang!='en' else 'Choose Play with my course on the home page to generate a game from your files.'
        return json.dumps({'status':422,'data':{'error':{'message':msg},'detail':msg}},ensure_ascii=False)
    done=False
    async def receive():
        nonlocal done
        if not done:
            done=True
            return {'type':'http.request','body':request_body.encode(),'more_body':False}
        return {'type':'http.disconnect'}
    parts=[]
    status=500
    async def send(event):
        nonlocal status
        if event['type']=='http.response.start':status=event['status']
        if event['type']=='http.response.body':parts.append(event.get('body',b''))
    await app({'type':'http','asgi':{'version':'3.0'},'http_version':'1.1','method':method,'scheme':'https','path':path,'raw_path':path.encode(),'root_path':'','query_string':p.query.encode(),'server':('play.local',443),'client':('browser',0),'headers':[(b'content-type',b'application/json'),(b'accept-language',lang.encode())]},receive,send)
    raw=b''.join(parts)
    try:data=json.loads(raw)
    except (ValueError,UnicodeDecodeError):data=raw.decode('utf8','replace')
    return json.dumps({'status':status,'data':data},ensure_ascii=False)
