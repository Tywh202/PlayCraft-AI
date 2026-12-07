// Exercise the published portal from an anonymous browser using only a synthetic lesson.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const site = process.env.PLAYCRAFT_SITE || 'https://tywh202.github.io/PlayCraft-AI/';
// Set the full /v1/lessons endpoint to verify one host with the others offline.
const requiredEndpoint = process.env.PLAYCRAFT_COURSE_ENDPOINT
  ? new URL(process.env.PLAYCRAFT_COURSE_ENDPOINT) : null;
const source = [
  'A standard grain measure lets tax collectors compare quantities from markets with different local buckets. Check a working vessel against the standard to detect mismatches.',
  'A dated inscription on a vessel can establish when a decree was engraved. The engraving date alone does not identify the workshop or its workers.',
  'A ruler’s decree records an official policy. To investigate how people used the policy, compare vessels from different sites with the prescribed measure.',
  'Two independently recorded accounts may support a shared detail. Historians also compare each author’s access to the event and the time between observation and writing.'
].join('\n\n');
const browser = await chromium.launch({headless:true, ...(process.env.EDGE_TEST ? {channel:'msedge'} : {}),args:['--enable-unsafe-swiftshader','--no-sandbox']});
try {
  for (const game of (process.env.GAMES || 'noesis,lantern,court').split(',')) {
    const page = await browser.newPage({viewport:{width:1200,height:800}});
    try {
      page.setDefaultTimeout(240000);
      if (requiredEndpoint) {
        const allowed = new Set([requiredEndpoint.href, new URL('../health', requiredEndpoint).href]);
        await page.route(/\/(?:health|v1\/lessons)(?:\?|$)/, route => {
          const url = new URL(route.request().url());
          if (url.origin === new URL(site).origin || allowed.has(url.origin + url.pathname)) return route.continue();
          return route.abort('connectionrefused');
        });
      }
      await page.goto(site);
      await page.locator('#language').click();
      await page.locator('.game-card a[href="course/?game='+game+'"]').click();
      await page.waitForFunction(expected => document.querySelector('#game')?.value === expected
        && !document.querySelector('#generate').disabled, game);
      const filename='Market history workshop.txt';
      await page.locator('#files').setInputFiles({name:filename,mimeType:'text/plain',buffer:Buffer.from(source)});
      await page.locator('#output').selectOption(game === 'lantern' ? 'zh' : 'en');
      const authored = page.waitForResponse(r=>r.url().endsWith('/v1/lessons') && r.request().method()==='POST' && r.ok()).then(response=>{
        if (requiredEndpoint) assert.equal(response.url(), requiredEndpoint.href);
        return response.json();
      });
      // Handle a rejected wait immediately if the page reports an upstream error first.
      authored.catch(()=>{});
      await page.evaluate(() => {
        const status = document.querySelector('#status');
        new MutationObserver(() => console.info('Course progress:', status.textContent))
          .observe(status,{childList:true,subtree:true});
      });
      page.on('console', info => {
        if (info.text().startsWith('Course progress:')) console.log(game, info.text());
      });
      page.on('response', response => {
        const route = new URL(response.url());
        if (route.pathname.endsWith('/health') || route.pathname.endsWith('/v1/lessons')) {
          console.log(game, route.host, route.pathname, response.status());
        }
      });
      await page.locator('#generate').click();
      // A cold engine download and two sequential regional gateway attempts can span several minutes.
      // The error listener reports an actual authoring failure as soon as the form displays it.
      await Promise.race([
        page.waitForURL(url => !url.pathname.endsWith('/course/'),{waitUntil:'commit',timeout:390000}),
        page.locator('#status.error').waitFor({state:'visible',timeout:390000}),
      ]);
      if (new URL(page.url()).pathname.endsWith('/course/')) throw Error(game+' generation: '+await page.locator('#status').innerText());
      await page.waitForLoadState('domcontentloaded');
      const packet = await authored;
      assert.equal(packet.model,'deepseek-flash');
      assert.ok(packet.lessons.length && packet.lessons.every(l=>source.includes(l.quote)));
      const result = await page.evaluate(async (mode)=>{
        const param={noesis:'campaign',lantern:'session',court:'court'}[mode];
        const id=new URL(location.href).searchParams.get(param);
        if (!id) throw Error('Game did not receive its save ID.');
        async function api(path,body) {
          const response=await fetch(path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
          const data=await response.json();
          if (!response.ok) throw Error(path+' returned '+response.status+' '+JSON.stringify(data).slice(0,200));
          return data;
        }
        if (mode==='noesis') {
          const base='/rpg/noesis/campaigns/'+id;
          const view=await api(base);
          const node=view.chapters[0].nodes[0];
          await api(base+'/comprehend',{node_id:node.id});
          const start=await api(base+'/battle/start',{node_id:node.id,mode:'standard'});
          const turn=await api(base+'/battle/turn',{action:'standard',choice_index:0});
          return {source:view.course_source,topic:node.topic,prompt:start.battle.current_question.prompt,turn:typeof turn.turn_events?.correct === 'boolean'};
        }
        if (mode==='lantern') {
          const base='/rpg/expeditions/'+id,view=await api(base);
          await api(base+'/actions',{action:'collect_notes',expected_revision:view.revision,event_id:crypto.randomUUID(),spot:'keeper'});
          const book=await api(base+'/course-notes');
          return {chapters:view.chapter_count,note:book.notes[0]?.body,source:book.notes[0]?.source_ref};
        }
        const view=await api('/games/'+id);
        const session=await api('/games/'+id+'/sessions',{});
        const ball=view.left_cards[0].id;
        const answer=await api('/sessions/'+session.session_id+'/attempts',{event_id:crypto.randomUUID(),left_id:ball,right_id:view.court_options[ball][0]});
        return {title:view.title,graded:typeof answer.correct==='boolean'};
      },game);
      if (game==='noesis') assert.ok(result.source==='uploaded' && result.prompt && result.turn);
      if (game==='lantern') assert.ok(result.chapters===8 && result.note && result.source.includes(filename));
      if (game==='court') {
        assert.ok(result.graded && result.title==='Market history workshop');
        await page.locator('#court-targets').click();
        await page.locator('[data-hoop-id]').first().click();
        await page.locator('#finish-button').click();
        await page.locator('#confirm-dialog-action').click();
        await page.locator('#page-report').waitFor({state:'visible'});
        assert.equal(await page.locator('.report-course-pill').innerText(),result.title);
        assert.ok(await page.locator('.report-knowledge').count() > 0);
        await page.locator('#report-content [data-filter="review"]').click();
        await page.reload();
        await page.locator('#page-report').waitFor({state:'visible'});
        assert.equal(await page.locator('.report-course-pill').innerText(),result.title);
        console.log('court: verified the redesigned report after finishing a round and reopening the save');
      }
      console.log(game+': verified anonymous upload, official model, evidence and in-game action');
    } finally { await page.close(); }
  }
} finally { await browser.close(); }

