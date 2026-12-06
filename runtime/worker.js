'use strict';
const runtime = new URL('./pyodide/', self.location.href).href;
const nativeFetch = self.fetch.bind(self);
const nativeBytes=async(url)=>{
  const raw=await nativeFetch(url);
  if(!raw.ok)throw Error('Could not load '+new URL(url).pathname+' ('+raw.status+')');
  const encoded=await raw.text();
  const bytes=typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(encoded):Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  return new Response(bytes);
};
self.fetch=(request,options)=>{
  const u=new URL(typeof request==='string'||request instanceof URL?request:request.url,self.location.href);
  return u.href.startsWith(runtime)&&/\.(zip|whl)$/.test(u.pathname)?nativeBytes(u.href+'.txt'):nativeFetch(request,options);
};
const saveName = 'playcraft-courses-v1';
const dataPath = '/judge/edugame.sqlite3';
let py, database, handle, serialized = Promise.resolve();
function readStore() {
  return new Promise((resolve,reject) => {
    const req=database.transaction('save','readonly').objectStore('save').get('database');
    req.onsuccess=()=>resolve(req.result); req.onerror=()=>reject(req.error);
  });
}
function writeStore(data) {
  return new Promise((resolve,reject) => {
    const tx=database.transaction('save','readwrite');
    tx.objectStore('save').put(data,'database');
    tx.oncomplete=resolve; tx.onerror=()=>reject(tx.error); tx.onabort=()=>reject(tx.error);
  });
}
async function prepare() {
  importScripts(new URL('pyodide.js',runtime).href);
  py=await loadPyodide({indexURL:runtime});
  const blob=nativeBytes(new URL('course.zip.txt',self.location.href)).then(r=>{if(!r.ok)throw Error('Course download '+r.status);return r.arrayBuffer()});
  await py.loadPackage(['fastapi','openai','pillow','sqlite3']);
  py.FS.mkdirTree('/app');
  py.unpackArchive(await blob,'zip',{extractDir:'/app'});
  py.runPython("import sys; sys.path.insert(0,'/app'); import judge_shim");
  handle=py.pyimport('browser_course').handle;
  try {
    database=await new Promise((resolve,reject)=>{
      const req=indexedDB.open(saveName,1);
      req.onupgradeneeded=()=>req.result.createObjectStore('save');
      req.onsuccess=()=>resolve(req.result); req.onerror=()=>reject(req.error);
    });
  } catch (_) { database=null; }
  py.FS.writeFile(dataPath,py.FS.readFile('/app/sample.sqlite3'));
}
let ready, checkedCatalog = false;
async function dispatch(request) {
  if(!ready)ready=prepare();
  await ready;
  const operate=async()=>{
    if(database){
      const saved=await readStore();
      if(saved){
        py.FS.writeFile(dataPath,saved);
        if(!checkedCatalog && py.runPython('judge_shim.merge_builtin_catalog()')){
          await writeStore(py.FS.readFile(dataPath));
        }
      }
      checkedCatalog = true;
    }
    const raw=await handle(request.method,request.path,request.body,request.lang,request.contentType || 'application/json',request.deleteToken || '');
    if(database && ((request.method!=='GET' && request.path!=='/playcraft/read') || /\/court\/warmup/.test(request.path))){
      await writeStore(py.FS.readFile(dataPath));
    }
    return JSON.parse(raw);
  };
  return navigator.locks ? navigator.locks.request(saveName,operate):operate();
}
onmessage=({data})=>{
  serialized=serialized.then(async()=>{
    try{postMessage({id:data.id,result:await dispatch(data)})}
    catch(e){console.error(String(e));postMessage({id:data.id,error:String(e)})}
  });
};