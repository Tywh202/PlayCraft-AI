// Try our managed service first; the GitHub-hosted backup covers networks where that domain is unreachable.
const endpoints = [
  'https://playcraft-ai-course-service.truedough16.chatgpt.site/v1/lessons',
  'https://playcraft-course-6jwj4g5xxv5f54pr-8764.app.github.dev/v1/lessons',
];
const GATEWAY_TIMEOUT = 100_000;
const GENERATION_TIMEOUT = 210_000;
const MODEL = 'deepseek-flash';

async function reachableEndpoints(signal) {
  const probes = endpoints.map(async endpoint => {
    const response = await fetch(new URL('/health', endpoint), {
      credentials: 'omit', cache: 'no-store',
      signal: AbortSignal.any([signal, AbortSignal.timeout(8_000)]),
    });
    if (!response.ok) return null;
    const health = await response.json();
    return health.ready && health.model === MODEL ? endpoint : null;
  });
  const results = await Promise.allSettled(probes);
  return results.flatMap(result => result.status === 'fulfilled' && result.value ? [result.value] : []);
}
function message(language,zh,en){return language==='en'?en:zh}
function issue(code,text){const e=new Error(text);e.code=code;return e}
function uniform(items,max){
  if(items.length<=max)return items;
  return Array.from({length:max},(_,i)=>items[Math.round(i*(items.length-1)/(max-1))]);
}
function collectGroups(documents) {
 const records=[];
 for(const doc of documents){
  const content=doc.sections.filter(s=>s.text.length>=8 && !/^(?:©|copyright\b|all rights reserved|table of contents$|目录$)/i.test(s.text.trim()));
  records.push(...uniform(content,Math.max(24,Math.floor(220/documents.length))));
 }
 const sampled=uniform(records,180);
 const groups=[];let group=[],n=0;
 for(const row of sampled){
  if(group.length===36 || n+row.text.length>12500){groups.push(group);group=[];n=0}
  group.push(row);n+=row.text.length;
 }
 if(group.length)groups.push(group);
 return groups;
}
function generatedFrom(group, packet) {
  if (packet?.model !== MODEL || packet.provider !== 'DeepSeek' || !Array.isArray(packet.lessons) || !packet.lessons.length) return false;
  return packet.lessons.every(lesson =>
    typeof lesson.term === 'string' && lesson.term.trim() &&
    typeof lesson.definition === 'string' && lesson.definition.trim() &&
    typeof lesson.example === 'string' && lesson.example.trim() &&
    typeof lesson.quote === 'string' && lesson.quote.trim() &&
    group.some(section => section.ref.trim().slice(0,220) === lesson.source_ref && section.text.includes(lesson.quote)) &&
    Array.isArray(lesson.questions) && lesson.questions.length === 2 &&
    lesson.questions.every(q => typeof q?.prompt === 'string' && q.prompt.trim() &&
      Array.isArray(q.options) && q.options.length === 4 && q.options.every(o => typeof o === 'string' && o.trim()) &&
      Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4 &&
      typeof q.hint === 'string' && q.hint.trim() && typeof q.explanation === 'string' && q.explanation.trim())
  );
}

function timedOut(language) {
  return issue('NETWORK', message(language,
    '课程生成超时。请重试，或选择自定义模型继续。',
    'Course generation timed out. Try again or choose a custom model.'));
}

async function generate(group, language, servers, signal, switching) {
  const body = JSON.stringify({language, count:5, sections:group});
  let last;
  for (const endpoint of servers) {
    signal.throwIfAborted();
    if (endpoint !== endpoints[0]) switching();
    const attempt = AbortSignal.timeout(GATEWAY_TIMEOUT);
    try {
      const response = await fetch(endpoint, {
        method:'POST', headers:{'Content-Type':'application/json'}, credentials:'omit',
        body, signal:AbortSignal.any([signal, attempt]),
      });
      const packet = await response.json();
      if (response.ok && generatedFrom(group,packet)) return packet.lessons;
      if (response.status === 422 && packet?.code === 'SOURCE') {
        throw issue('SOURCE',message(language,'这段材料没有提供足够可核对的知识点，请选择正文页或增加一段讲解。','This passage has too little evidence. Add an explanatory excerpt or choose content pages.'));
      }
      if (response.status === 429 || packet?.code === 'BUSY') {
        last = issue('BUSY',message(language,'课程生成服务正在处理其他任务，请稍后重试。','The course service is busy. Try again shortly.'));
      } else if (response.status === 504) {
        last = timedOut(language);
      } else {
        last = issue('SERVICE',message(language,'课程模型暂时无法返回可核对的题目。请重试或选择自定义模型。','The course model could not return verifiable questions. Try again or choose a custom model.'));
      }
    } catch (error) {
      signal.throwIfAborted();
      if (error?.code === 'SOURCE') throw error;
      last = attempt.aborted ? timedOut(language) : issue('NETWORK',message(language,
        '暂时无法连接课程生成服务，请检查网络后重试。','Could not reach the course service. Check your connection and try again.'));
    }
  }
  throw last || issue('NETWORK',message(language,'暂时无法连接课程生成服务，请检查网络后重试。','Could not reach the course service. Check your connection and try again.'));
}

export async function authorCourse({files,language='zh',game,author,authorModel,onProgress=()=>{}}){
 if(!['zh','en'].includes(language))language='zh';
 const selected=Array.from(files||[]);
 if(!selected.length||selected.length>4)throw issue('FILES',message(language,'请选一至四份课程资料。','Choose one to four course files.'));
 const docs=[];
 for(const [i,file] of selected.entries()){
  if(!/\.(txt|md|markdown|docx|pptx|pdf)$/i.test(file.name)||!file.size||file.size>24*1024*1024)
   throw issue('FILE',message(language,'支持文字 PDF、Word、PowerPoint、TXT 和 Markdown，每份最大 24 MiB。','Use a searchable PDF, Word, PowerPoint, TXT or Markdown file, up to 24 MiB each.'));
  onProgress({stage:'reading',current:i+1,total:selected.length,message:message(language,'正在读取 ','Reading ')+file.name});
  const f=new FormData();f.append('file',file);
  const response=await fetch('/playcraft/read',{method:'POST',body:f});
  const doc=await response.json();
  if(!response.ok)throw issue('READ',doc.message||message(language,'资料无法读取。','Could not read this course.'));
  docs.push(doc);
 }
 const groups=collectGroups(docs);
 if(!groups.length)throw issue('SOURCE',message(language,'没有找到课程正文，请再选一份讲义。','No course passage was found. Select a handout with readable text.'));
 const result = new Array(groups.length);
 let next = 0, done = 0;
 const progress = (label) => onProgress({
   stage:'generating', current:done, total:groups.length,
   message:(label || (author ? authorModel : 'DeepSeek Flash') + message(language,' 正在撰写笔记和应用题',' is writing notes and application questions')) + ' (' + done + '/' + groups.length + ')',
 });
 const controller = new AbortController();
 // The complete project-hosted run shares this budget across probes, retries and all document groups.
 const deadline = author ? null : setTimeout(() => controller.abort(timedOut(language)), GENERATION_TIMEOUT);
 try {
   progress();
   const servers = author ? [] : await reachableEndpoints(controller.signal);
   controller.signal.throwIfAborted();
   async function work() {
     while (next < groups.length) {
       controller.signal.throwIfAborted();
       const index = next++;
       const switching = () => progress(message(language,
         '第 '+(index+1)+' 组材料正改用备用课程服务',
         'Switching section '+(index+1)+' to the backup course service'));
       try {
         result[index] = author ? await author({sections:groups[index], language, count:5, game})
           : await generate(groups[index], language, servers, controller.signal, switching);
       } catch (error) {
         if (error.code !== 'SOURCE' || groups.length === 1) throw error;
         result[index] = [];
       }
       controller.signal.throwIfAborted();
       done++;
       progress();
     }
   }
   await Promise.all(Array.from({length:Math.min(2,groups.length)},work));
 } catch(error) {
   // Cancel any other paid request still running after a terminal error.
   controller.abort(error);
   throw error;
 } finally {
   if (deadline !== null) clearTimeout(deadline);
 }
 const unique=new Map();
 for(const lesson of result.flat()){const label=lesson.term.trim().normalize('NFKC').toLowerCase();if(!unique.has(label))unique.set(label,lesson)}
 if(!unique.size)throw issue('SOURCE',message(language,'没有生成带原文出处的知识点，请补充正文材料。','No source-verified topics were produced. Add more explanatory text.'));
 onProgress({stage:'ready',current:done,total:groups.length,message:message(language,'课程已准备好','Course ready')});
 return {filename:(docs.length===1 ? docs[0].name : docs[0].name.replace(/\.[^.]*$/,'') + message(language,' 等 ',' + ') + (docs.length-1) + message(language,' 份资料',' more')).slice(0,255),language,game,lessons:[...unique.values()],provider:author?'custom':'DeepSeek',model:author?authorModel:'deepseek-flash'};
}
