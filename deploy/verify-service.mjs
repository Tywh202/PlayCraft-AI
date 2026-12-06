// Manual release check with a synthetic source. The health probe needs no provider credential.
const endpoint = new URL(process.argv[2] || 'https://playcraft-ai-course-service.truedough16.chatgpt.site');
const language = process.argv[3] || 'en';
const origin = 'https://tywh202.github.io';
const health = await fetch(new URL('/health',endpoint),{signal:AbortSignal.timeout(20000)});
if (!health.ok) throw Error('Health request returned HTTP ' + health.status);
const state = await health.json();
if (!state.ready || state.model !== 'deepseek-flash') throw Error('Authoring service is unavailable');
const url = new URL('/v1/lessons',endpoint);
const preflight = await fetch(url,{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'}});
if (!preflight.ok || preflight.headers.get('Access-Control-Allow-Origin') !== origin) throw Error('Upload preflight failed');
const source = 'Oral testimony records what a witness recalls. Independent accounts can corroborate details. A historian compares when each account was recorded and what the witness could observe. A contemporary ledger can be compared with later testimony to check quantities and dates.';
const response = await fetch(url,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({language,count:2,sections:[{ref:'Oral history workshop, paragraph 1',text:source}]}),signal:AbortSignal.timeout(160000)});
if (!response.ok) throw Error('Generation returned HTTP ' + response.status);
const out = await response.json();
if (out.model !== 'deepseek-flash' || !out.lessons?.length || out.lessons.some(l => !source.includes(l.quote) || l.questions.length < 2)) throw Error('Lesson evidence or questions missing');
console.log(out.provider, out.model, language, out.lessons.length, 'source-verified lessons');

