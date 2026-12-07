import test from 'node:test';
import assert from 'node:assert/strict';
import {createCourseService} from '../deploy/pages/course-import.js';

const primary = 'https://primary.example/functions/course';
const backup = 'https://backup.example';
const evidence = 'A dated inscription helps confirm when an event occurred.';
const sections = [{ref:'Handout p. 1', text:evidence}];
const question = {prompt:'Which source dates the event?', options:['Inscription','Map','Song','Drawing'],
  answer:0, hint:'Find a date.', explanation:'The inscription records a date.'};
const lesson = {term:'Inscription', definition:evidence, example:'Compare the dates.',
  quote:evidence, source_ref:sections[0].ref, questions:[question,{...question,prompt:'Which item records a date?'}]};
const healthy = () => Response.json({ready:true,model:'deepseek-flash'});
const success = () => Response.json({model:'deepseek-flash',provider:'DeepSeek',lessons:[lesson]});

function setup(t, respond) {
  const controller = new AbortController();
  const calls = [];
  t.mock.method(globalThis,'fetch',(url,init) => {
    calls.push(url);
    return respond(url,init);
  });
  const generate = createCourseService([primary+'/',backup],controller.signal);
  return {run:() => generate(sections,'en'), calls, controller};
}

test('healthy preferred service keeps its path, shares probes and skips idle backups',async t => {
  const {run,calls} = setup(t, url => url.endsWith('/health') ? healthy() : success());
  assert.deepEqual(await Promise.all([run(),run()]),[[lesson],[lesson]]);
  assert.deepEqual(calls,[primary+'/health',primary+'/v1/lessons',primary+'/v1/lessons']);
});

test('a cold primary remains eligible after eight seconds when the backup is down',async t => {
  t.mock.timers.enable({apis:['setTimeout']});
  t.mock.method(AbortSignal,'timeout',ms => {
    const deadline = new AbortController();
    setTimeout(() => deadline.abort(),ms);
    return deadline.signal;
  });
  const cold = Promise.withResolvers();
  const {run,calls} = setup(t, (url,{signal}) => {
    if (url === primary+'/health') {
      signal.addEventListener('abort',() => cold.reject(signal.reason),{once:true});
      return cold.promise;
    }
    if (url === backup+'/health') return Response.json({ready:false});
    return success();
  });
  const pending = run();
  t.mock.timers.tick(12_000);
  assert.deepEqual(calls,[primary+'/health',backup+'/health']);
  cold.resolve(healthy());
  assert.deepEqual(await pending,[lesson]);
  assert.deepEqual(calls.slice(2),[primary+'/v1/lessons']);
});

test('unreachable services produce a connection error without submitting the handout',async t => {
  const {run,calls} = setup(t, url => {
    if (url === primary+'/health') throw new TypeError('Unreachable');
    return Response.json({ready:true,model:'unsupported'});
  });
  await assert.rejects(run(),{code:'NETWORK'});
  assert.deepEqual(calls,[primary+'/health',backup+'/health']);
});

test('a healthy backup can begin while primary health is still pending',async t => {
  t.mock.timers.enable({apis:['setTimeout']});
  const cold = Promise.withResolvers();
  const {run,calls} = setup(t, url => {
    if (url === primary+'/health') return cold.promise;
    return url.endsWith('/health') ? healthy() : success();
  });
  const pending = run();
  t.mock.timers.tick(2_000);
  assert.deepEqual(await pending,[lesson]);
  cold.resolve(healthy());
  assert.deepEqual(calls,[primary+'/health',backup+'/health',backup+'/v1/lessons']);
});

for (const [status, code] of [[403,'ORIGIN'],[429,'BUSY'],[503,'SERVICE']]) {
  test('explicit rejection '+status+' switches gateways only after the failed request',async t => {
    const {run,calls} = setup(t, url => {
      if (url.endsWith('/health')) return healthy();
      return url === primary+'/v1/lessons' ? Response.json({code},{status}) : success();
    });
    assert.deepEqual(await run(),[lesson]);
    assert.deepEqual(calls,[primary+'/health',primary+'/v1/lessons',backup+'/health',backup+'/v1/lessons']);
  });
}

for (const [label,reply,error] of [
  ['unusable source',() => Response.json({code:'SOURCE'},{status:422}),'SOURCE'],
  ['bad input',() => Response.json({code:'REQUEST'},{status:422}),'REQUEST'],
  ['upstream timeout',() => Response.json({code:'UPSTREAM'},{status:504}),'NETWORK'],
  ['proxy error',() => new Response('Bad gateway',{status:502}),'SERVICE'],
  ['lost reply',() => { throw new TypeError('Failed to fetch'); },'NETWORK'],
  ['unusable result',() => Response.json({model:'deepseek-flash',provider:'DeepSeek',lessons:[null]}),'SERVICE'],
]) {
  test(label+' leaves the submitted group on one service',async t => {
    const {run,calls} = setup(t,url => url.endsWith('/health') ? healthy() : reply());
    await assert.rejects(run(),{code:error});
    assert.deepEqual(calls,[primary+'/health',primary+'/v1/lessons']);
  });
}

for (const phase of ['health','v1/lessons']) {
  test('cancel during '+phase+' aborts the request and never starts a backup',async t => {
    const started = Promise.withResolvers();
    const {run,calls,controller} = setup(t,(url,{signal}) => {
      if (url !== primary+'/'+phase) return healthy();
      started.resolve();
      return new Promise((_,reject) => signal.addEventListener('abort',() => reject(signal.reason),{once:true}));
    });
    const pending = run();
    await started.promise;
    controller.abort();
    await assert.rejects(pending,{name:'AbortError'});
    assert.deepEqual(calls,phase === 'health' ? [primary+'/health'] : [primary+'/health',primary+'/v1/lessons']);
  });
}
