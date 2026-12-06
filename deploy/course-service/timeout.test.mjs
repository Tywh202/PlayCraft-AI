import {test} from 'node:test';
import assert from 'node:assert/strict';
import course from './worker.mjs';

const body=JSON.stringify({language:'en',count:1,sections:[{ref:'sample',text:'A standard measure allows two markets to compare quantities.'}]});
function request(signal) {
  return new Request('https://example.test/v1/lessons',{method:'POST',headers:{
    Origin:'https://tywh202.github.io','Content-Type':'application/json'
  },body,signal});
}
function deferred(){
  let resolve,reject;
  const promise=new Promise((ok,fail)=>{resolve=ok;reject=fail});
  return {promise,resolve,reject};
}
async function stalledBody(t, cancelClient) {
  const reading=deferred();
  const controller=new AbortController();
  let fireDeadline,requests=0,aborted=0;
  // Capture only this worker's budget, independently of fetch/network timing.
  const realTimer=globalThis.setTimeout;
  t.mock.method(globalThis,'setTimeout',(callback,delay,...args)=>{
    if(delay!==90_000)return realTimer(callback,delay,...args);
    assert.equal(fireDeadline,undefined,'retries must share one deadline');
    fireDeadline=callback;
    return realTimer(()=>{},delay).unref();
  });
  t.mock.method(globalThis,'fetch',async (_url,{signal})=>{
    requests++;
    if(requests===1 && !cancelClient)return Response.json({choices:[{message:{content:'not JSON'}}]});
    // Simulate a real transport that returned 200 headers but stopped producing the body.
    const payload=deferred();
    signal.addEventListener('abort',()=>{aborted++;payload.reject(new Error('aborted while reading'))},{once:true});
    return {ok:true,json(){reading.resolve();return payload.promise}};
  });
  const response=course.fetch(request(controller.signal),{DEEPSEEK_API_KEY:'test-only'});
  await reading.promise;
  if(cancelClient)controller.abort();else fireDeadline();
  const result=await response;
  assert.equal(result.status,cancelClient?499:504);
  assert.deepEqual(await result.json(),{code:'UPSTREAM'});
  assert.equal(requests,cancelClient?1:2);
  assert.equal(aborted,1);
}
test('one deadline covers both draft attempts and the entire final response body',t=>stalledBody(t,false));
test('a disconnected client aborts an upstream response after its headers arrive',t=>stalledBody(t,true));

