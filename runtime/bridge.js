(() => {
  const base = '/PlayCraft-AI';
  const native = window.fetch.bind(window);
  const seeds = {"zh.easy":["g_ed9fe1129d944fbeaf445758c93fe659","g_442c51d9281c44e8a41aea7b13095634","g_cfa1a1634a7d4756a2049153435d4a4f","g_b056623d20e34ac4903d4767908c46e1","g_2d065e427eb64cceb578fbd376fe1574","g_c832484cb9144147ac4b4f8d39dce74a","g_3ae7f52f25634b20b7cf8e919b9c0fe5","g_f3f55928e6c64792b79a8c5a17b67f55"],"zh.medium":["g_1207a1746899479697be0283282e3c08","g_16727264890f49e3ba6b2c67f3bd2105","g_996d3b92c42745e3a99e43edf38dcebb","g_ff98da63a79749388a745f228a37f8a9","g_93c0e28195fc40f88d70882e21745354","g_0af7583c8f7a4936a76c33069e9cd402","g_de76011781aa4a3288c33e2f8077104d","g_da9fda3f2f4b4efabc26074e3f22a870"],"zh.hard":["g_7f1460eb96de4980a538700b7472cac1","g_cebb23e1f952431880ee066b9c40cdd2","g_514101d720e8486783b1b9b9cf084460","g_028d34c392ea4dd08310e5f3f4f6e1c0","g_5a597209c5d243b982793a2f34572613","g_ddcfdc71d8054343ae6ac731c963a556","g_f1a19184c2be410fa30064cfd35da756","g_cdc1d1b903664024bd7b06aa605b3c8f"],"en.easy":["g_44bea017c0024087a1ff3c7f784517a1","g_7550e4fe69a54b6bace84d6b1087d15e","g_af3a883527c8498d8c9bb648307bfcd7","g_a65d5c79a3e14ee7926683e4e3fe5569","g_680c515683e7463eabbdaaa0c6865fa2","g_bd6a35e0fa0947ba99bc2d018f0775d4","g_983fcf510d1940568d66d3e694e31219","g_1f64361828f849f3869e9eaf820a4e3a"],"en.medium":["g_17f758c707184622819ea2df9799cc80","g_08651fbc9c97428794fd0ba34bdd17fd","g_86a82917e8dc45d784c5b1b0b62aaeae","g_9d8b235f7c314b319abdb9ec4e691be3","g_87e2dcf97c9b48a1a8029db2e7ba3833","g_b37e818531d54332aed9a04a98dab004","g_f48ecefc8c65482187f990fb6df77bc5","g_77d6068df3fc46f5ab0435bb6277171f"],"en.hard":["g_ac3d99a2931c4e6987abc377ff2dc569","g_0b7d9a055fc8446d975c2c5587d7e88e","g_74587dc4637244f4ae9f31b62aad7a86","g_a81b9468e83e4d2b88a3d04c7a71a176","g_48faee5901d9448880967333e88c3b5c","g_37062e688e6a4f01b012575f4fe37cbb","g_56218f8008af4c7ab265f9eb38a9d036","g_dac3d9b25e054e8b8d37db37d8df1bc7"]};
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