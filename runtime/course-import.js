// Try our managed service first; the GitHub-hosted backup covers networks where that domain is unreachable.
const endpoints = [
  'https://playcraft-ai-course-service.truedough16.chatgpt.site/v1/lessons',
  'https://playcraft-course-6jwj4g5xxv5f54pr-8764.app.github.dev/v1/lessons',
];
let available;
async function reachableEndpoints(){
  if(available)return available;
  const probes=endpoints.map(async endpoint=>{
    const r=await fetch(new URL('/health',endpoint),{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(8000)});
    const status=await r.json();
    return r.ok && status.ready && status.model==='deepseek-flash' ? endpoint : null;
  });
  available=Promise.allSettled(probes).then(results=>results.flatMap(r=>r.status==='fulfilled'&&r.value ? [r.value] : []));
  const reachable=await available;
  if(!reachable.length)available=null;
  return reachable;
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
async function generate(group,language,count){
 const body=JSON.stringify({language,count,sections:group});
 const endpointList=await reachableEndpoints();
 let last;
 for(const endpoint of endpointList){
  try{
   const resp=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',body,signal:AbortSignal.timeout(150000)});
   const answer=await resp.json();
   if(resp.ok && Array.isArray(answer.lessons) && answer.lessons.length)return answer.lessons;
   if(answer.code==='SOURCE')throw issue('SOURCE',message(language,'这段材料没有提供足够可核对的知识点，请选择正文页或增加一段讲解。','This passage has too little evidence. Add an explanatory excerpt or choose content pages.'));
   if(answer.code==='BUSY')throw issue('BUSY',message(language,'课程生成服务正在处理其他任务，请稍后重试。','The course service is busy. Try again shortly.'));
   throw issue('SERVICE',message(language,'课程模型暂时无法完成本次请求，请稍后再试。','The course model could not finish this request. Please try again.'));
  }catch(e){if(e.code==='SOURCE')throw e;last=e}
 }
 available=null;
 throw last?.code?last:issue('NETWORK',message(language,'暂时无法连接课程生成服务，请检查网络后重试。','Could not reach the course service. Check your connection and try again.'));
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
 const result=new Array(groups.length);let next=0,done=0;
 const progress=()=>onProgress({stage:'generating',current:done,total:groups.length,message:(author?authorModel:'DeepSeek Flash')+message(language,' 正在撰写笔记和应用题',' is writing notes and application questions')+' ('+done+'/'+groups.length+')'});
 progress();
 await Promise.all(Array.from({length:Math.min(2,groups.length)},async()=>{
  while(next<groups.length){const i=next++;try{result[i]=author ? await author({sections:groups[i],language,count:5,game}) : await generate(groups[i],language,5)}catch(e){if(e.code!=='SOURCE'||groups.length===1)throw e;result[i]=[]}done++;progress()}
 }));
 const unique=new Map();
 for(const lesson of result.flat()){const label=lesson.term.trim().normalize('NFKC').toLowerCase();if(!unique.has(label))unique.set(label,lesson)}
 if(!unique.size)throw issue('SOURCE',message(language,'没有生成带原文出处的知识点，请补充正文材料。','No source-verified topics were produced. Add more explanatory text.'));
 onProgress({stage:'ready',current:done,total:groups.length,message:message(language,'课程已准备好','Course ready')});
 return {filename:(docs.length===1 ? docs[0].name : docs[0].name.replace(/\.[^.]*$/,'') + message(language,' 等 ',' + ') + (docs.length-1) + message(language,' 份资料',' more')).slice(0,255),language,game,lessons:[...unique.values()],provider:author?'custom':'DeepSeek',model:author?authorModel:'deepseek-flash'};
}
