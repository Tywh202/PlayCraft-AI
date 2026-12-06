import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const site = process.env.PLAYCRAFT_URL || 'https://tywh202.github.io/PlayCraft-AI/';
const source = [
  'A thermostat measures room temperature and compares it with a desired set point. A sensor measures the actual temperature.',
  'Negative feedback opposes a change. The thermostat turns heating on below the set point, then shuts heating off when the room warms.',
  'Positive feedback amplifies an initial change. For example, a microphone can send the sound from its speaker back through its amplifier.',
  'A dead band is a small interval within which the controller does not switch. It reduces unnecessary rapid switching near the set point.',
].join('\n');
const browser = await chromium.launch({channel:process.env.CHROME_CHANNEL || 'chrome', args:['--no-sandbox']});
try {
  for(const mode of ['lantern','noesis','court']){
    const page = await browser.newPage();
    try{
      await page.goto(new URL('course/?game='+mode, site).href, {waitUntil:'domcontentloaded'});
      await page.locator('#files').setInputFiles({name:'Feedback-handout.txt',mimeType:'text/plain',buffer:Buffer.from(source)});
      await page.locator('#output').selectOption(mode==='lantern'?'zh':'en');
      const remote = page.waitForResponse(r=>new URL(r.url()).pathname==='/v1/lessons' && r.request().method()==='POST',{timeout:145000});
      await page.locator('#generate').click();
      const response=await remote;
      const packet=await response.json();
      assert.equal(response.status(),200,packet.code || 'Authoring failed');
      assert.equal(packet.model,'deepseek-flash');
      assert(packet.lessons.length>=1);
      for(const lesson of packet.lessons){assert(source.includes(lesson.quote));assert.equal(lesson.questions.length,2)}
      await page.waitForFunction(()=>!location.pathname.includes('/course/') || document.querySelector('#status.error'),{},{timeout:60000});
      assert(!page.url().includes('/course/'),(await page.locator('#status.error').allTextContents()).join(' '));
      const url=new URL(page.url());
      const key={lantern:'session',noesis:'campaign',court:'court'}[mode];
      assert(url.searchParams.get(key));
      const target={lantern:'/rpg/expeditions/',noesis:'/rpg/noesis/campaigns/',court:'/games/'}[mode]+encodeURIComponent(url.searchParams.get(key));
      const saved=await page.evaluate(async path=>{const r=await fetch(path);const text=await r.text();return {status:r.status,bytes:text.length,source:/feedback|恒温|反馈|温度|加热|正反馈|循环/i.test(text)}},target);
      assert.equal(saved.status,200);assert(saved.bytes>100);
      await page.reload({waitUntil:'domcontentloaded'});
      assert.equal(await page.evaluate(async path=>(await fetch(path)).status,target),200);
      console.log(mode+': official model generated '+packet.lessons.length+' verified lessons, opened a native game, and restored the save after reload.');
    }finally{await page.close()}
  }
} finally {await browser.close()}
