(() => {
  const base = '/PlayCraft-AI';
  const native = window.fetch.bind(window);
  const seeds = __FIELD_BOOKS__;
  for (const [key, ids] of Object.entries(seeds)) {
    try {localStorage.setItem('l2g.fieldbook.history.1.' + key, JSON.stringify(ids));} catch (_) {}
  }
  let worker, seq=0, started, notice;
  const calls=new Map();
  const lang=()=>{try{return localStorage.getItem('playcraft.locale')==='en'?'en':'zh'}catch(_){return 'zh'}};
  const materialMsg=()=>lang()==='en'?'Choose Play with my course on the home page to generate a game from your files.':'请从首页打开“用我的课件”，选择资料后生成游戏。';
  function hint(text){
    if(!document.body)return;
    if(!notice){notice=document.createElement('div');notice.setAttribute('role','status');notice.style.cssText='position:fixed;z-index:2147483647;left:50%;bottom:24px;transform:translateX(-50%);padding:12px 20px;background:#13282e;color:#fff;border:1px solid #b5a377;border-radius:6px;font:14px/1.5 system-ui;max-width:88vw;text-align:center;pointer-events:none';document.body.append(notice)}
    notice.textContent=text;
  }
  function ensureWorker(){
    if(worker)return;
    worker=new Worker(base+'/runtime/worker.js');
    started=setTimeout(()=>hint(lang()==='en'?'Preparing your game for the first time…':'正在载入游戏引擎，首次进入需要稍等片刻…'),800);
    worker.onmessage=({data})=>{
      clearTimeout(started);
      const pair=calls.get(data.id);
      if(!pair)return;
      calls.delete(data.id);
      if(data.error){
        hint(lang()==='en'?'Loading failed. Refresh to try again.':'引擎载入失败，请刷新页面重试。');
        pair.reject(new Error(data.error));
      }else{notice?.remove();notice=null;pair.resolve(data.result)}
    };
    worker.onerror=e=>{clearTimeout(started);hint(lang()==='en'?'Loading failed. Refresh to try again.':'引擎载入失败，请刷新页面重试。');for(const item of calls.values())item.reject(new Error(e.message));calls.clear()};
  }
  window.fetch=async(input,options={})=>{
    const url=new URL(input instanceof Request ? input.url : input, location.href);
    if(url.origin!==location.origin)return native(input,options);
    const path=url.pathname.startsWith(base+'/')?url.pathname.slice(base.length):url.pathname;
    if(!/^\/(?:playcraft\/(?:read|lessons)(?:\/|$)|health(?:\/|$)|court(?:\/|$)|materials(?:\/|$)|jobs(?:\/|$)|sessions(?:\/|$)|games(?:\/|$)|matching-plans(?:\/|$)|game-recommendations(?:\/|$)|demo(?:\/|$)|rpg\/(?:noesis\/(?:catalog|ingest|campaigns)(?:\/|$)|expedition-catalog(?:\/|$)|expedition-outline(?:\/|$)|expeditions(?:\/|$)|plans(?:\/|$)|games(?:\/|$)|sessions(?:\/|$)|battles(?:\/|$)))/.test(path))
      return native(input,options);
    const method=(options.method || input.method || 'GET').toUpperCase();
    if((path==='/rpg/noesis/ingest') && method==='POST'){
      const message=materialMsg();return Response.json({detail:message,error:{message}},{status:422});
    }
    let body=options.body || '', contentType='application/json';
    if (path==='/materials' && method==='POST') {
      const form=body instanceof FormData?body:input instanceof Request?await input.clone().formData():null;
      const file=form?.get('file'), english=lang()==='en';
      const error=(message,status)=>Response.json({detail:message,error:{message}},{status});
      if(!(file instanceof File) || !/\.(txt|md|pdf|docx|pptx)$/i.test(file.name))
        return error(english?'Choose a TXT, Markdown, DOCX, PPTX or searchable PDF handout.':'请选择 TXT、Markdown、DOCX、PPTX 讲义或含文字的 PDF。',415);
      if(!file.size || file.size>2*1024*1024)
        return error(english?'Choose a nonempty file of up to 2 MiB.':'请选择内容非空、大小不超过 2 MiB 的讲义。',file.size?413:422);
      const encoded=new Response(form);
      contentType=encoded.headers.get('Content-Type');
      body=new Uint8Array(await encoded.arrayBuffer());
    }
    const deleteToken=new Headers(options.headers || (input instanceof Request ? input.headers : {})).get('X-Material-Token') || '';
    if(path==='/playcraft/read'){
      const f=options.body?.get('file');
      if(!(f instanceof File)||f.size<1||f.size>24*1024*1024)
        return Response.json({message:lang()==='en'?'Choose a file of up to 24 MiB.':'请选择不超过 24 MiB 的文件。'},{status:413});
      body=new Uint8Array(await f.arrayBuffer());
      contentType=f.name;
    }
    const id=++seq;
    const response=await new Promise((resolve,reject)=>{
      ensureWorker();calls.set(id,{resolve,reject});
      worker.postMessage({id,method,path:path+url.search,lang:lang(),body,contentType,deleteToken});
    });
    return response.status===204 ? new Response(null,{status:204}) : Response.json(response.data,{status:response.status});
  };
})();
document.addEventListener('click', (event) => {
  const path = location.pathname;
  let selector, game;
  if (path.includes('/rpg/noesis/')) {
    game = 'noesis';
    selector = 'label[for="onboard-file-input"], label[for="ws-file-input"], #onboard-file-input, #ws-file-input, [data-dock="upload"], [data-ws-switch="upload"]';
  } else if (path.includes('/rpg/')) {
    game = 'lantern';
    selector = '.lr-file, #lr-files';
  } else if (path.includes('/studio/')) {
    game = 'court';
    selector = '#go-upload, label[for="material-file"], #material-file';
  }
  if (selector && event.target instanceof Element && event.target.closest(selector)) {
    event.preventDefault();
    event.stopImmediatePropagation();
    location.assign('/PlayCraft-AI/course/?game=' + game);
  }
}, true);