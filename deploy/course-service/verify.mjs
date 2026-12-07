import assert from 'node:assert/strict';
import {serviceBases} from '../pages/course-import.js';
const base=(process.env.COURSE_URL || serviceBases[0]).replace(/\/+$/, '');
const origin='https://tywh202.github.io';
const language=process.env.LANG_REQUEST==='zh'?'zh':'en';
const headers={Origin:origin};
const health=await fetch(base+'/health',{headers,signal:AbortSignal.timeout(75000)});
console.log('Health HTTP',health.status);assert.equal(health.status,200);
const h=await health.json();assert.equal(h.ready,true);assert.equal(h.model,'deepseek-flash');
const preflight=await fetch(base+'/v1/lessons',{method:'OPTIONS',headers:{...headers,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'Content-Type'},signal:AbortSignal.timeout(20000)});
console.log('Preflight HTTP',preflight.status,'CORS',preflight.headers.get('access-control-allow-origin'));
assert(preflight.ok);assert.equal(preflight.headers.get('access-control-allow-origin'),origin);
const sections=[{ref:'Practice / paragraph 1',text:'A feedback controller measures the difference between the current value and the set point. A negative feedback loop counteracts deviations from the set point.'},{ref:'Practice / paragraph 2',text:'A thermostat switches heating on when the room cools below the target temperature, and switches it off after the room warms up. Positive feedback reinforces changes in a system.'}];
const generated=await fetch(base+'/v1/lessons',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({language,count:2,sections}),signal:AbortSignal.timeout(145000)});
console.log('Synthetic course HTTP',generated.status);assert.equal(generated.status,200);
const packet=await generated.json();assert.equal(packet.model,'deepseek-flash');assert(packet.lessons.length>0);
for(const lesson of packet.lessons){assert(sections.some(s=>s.ref===lesson.source_ref && s.text.includes(lesson.quote)));assert.equal(lesson.questions.length,2);if(language==='zh')assert(/[\p{Script=Han}]/u.test(lesson.definition))}
console.log('Verified',packet.lessons.length,'source-backed lessons.');