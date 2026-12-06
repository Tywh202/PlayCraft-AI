import test from 'node:test';
import assert from 'node:assert/strict';
import {customAuthor,endpointFor,parseLessons} from '../deploy/portal/course/custom-provider.js';

const evidence = 'Early and late accounts can be compared with independent records.';
const sections = [{text:evidence,ref:'History seminar, paragraph 1'}];
const question = {prompt:'Which detail gives an account a date?',options:['A dated inscription','A visitor count','A gift price','A later caption'],answer:0,hint:'Consider the date of the surviving object.',explanation:'The inscription is a contemporary record.'};
const lesson = {term:'Source criticism',definition:'Compare when and how each account was recorded.',example:'Check a diary against a dated inscription.',source_index:0,quote:evidence,questions:[question,{...question,prompt:'What would help to corroborate a diary?'}]};
const json = JSON.stringify({lessons:[lesson]});
for (const [protocol, path, header, value, output] of [
 ['openai','/my/v1/chat/completions','Authorization','Bearer test-key',{choices:[{message:{content:json}}]}],
 ['anthropic','/my/v1/messages','x-api-key','test-key',{content:[{type:'text',text:json}]}],
 ['gemini','/my/v1/models/test-model:generateContent','x-goog-api-key','test-key',{candidates:[{content:{parts:[{text:json}]}}]}],
]) test(protocol+' sends only to the selected endpoint and preserves the cited source',async t=>{
  const fetchMock = t.mock.method(globalThis,'fetch',async(url,init)=>{
    assert.equal(url,'https://provider.example'+path);
    assert.equal(init.headers[header],value);
    assert.equal(init.redirect,'error');
    assert.equal(init.credentials,'omit');
    assert.ok(init.body.includes(evidence));
    assert.ok(!init.body.includes('test-key'));
    return Response.json(output);
  });
  const generate=customAuthor({protocol,base:'https://provider.example/my/v1/',key:'test-key',model:'test-model'},'en');
  const rows=await generate({sections,language:'en',count:3});
  assert.equal(fetchMock.mock.callCount(),1);
  assert.equal(rows[0].source_ref,sections[0].ref);
  assert.equal(rows[0].questions.length,2);
});
test('invalid custom reply has no path to a saved game',()=>{
  assert.throws(()=>parseLessons(JSON.stringify({lessons:[{...lesson,quote:'invented evidence'}]}),sections,'en',3),{code:'SOURCE'});
  for(const base of ['http://provider.example/v1','https://login@provider.example','https://provider.example/?key=private']) assert.throws(()=>endpointFor('openai',base,'model','en'),{code:'CONFIG'});
});

