import { customAuthor } from './custom-provider.js';
import { authorCourse } from '../runtime/course-import.js';
const $ = id => document.getElementById(id);
const en = () => document.documentElement.lang === 'en';
const copy = (zh, english) => en() ? english : zh;
const game = $('game'), files = $('files'), output = $('output'), form = document.querySelector('form');
const requested = new URL(location.href).searchParams.get('game');
if ([...game.options].some(o => o.value === requested)) game.value = requested;
output.value = en() ? 'en' : 'zh';
window.addEventListener('course-language', () => { output.value = en() ? 'en' : 'zh'; });
function showControls() {
  $('hero-label').hidden = game.value !== 'lantern';
  $('faction-label').hidden = game.value !== 'noesis';
  const url = new URL(location.href);
  url.searchParams.set('game', game.value);
  history.replaceState(null, '', url);
}
game.addEventListener('change', showControls);
showControls();
function status(message, isError = false) {
  $('status').hidden = false;
  $('status').classList.toggle('error',isError);
  $('status').textContent = message;
}
async function post(path,body) {
  const response = await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data = await response.json();
  if (!response.ok) throw Error(data.error?.message || data.message || (typeof data.detail === 'string' && data.detail) || copy('课程保存失败，请重试。','Could not save your course. Try again.'));
  return data;
}
const own = $('custom'), protocol = $('protocol'), base = $('base-url'), model = $('model-id'), credential = $('custom-key');
const customControls = [protocol,base,model,credential];
const defaults = {openai:['https://api.deepseek.com','deepseek-flash'],anthropic:['https://api.anthropic.com/v1',''],gemini:['https://generativelanguage.googleapis.com/v1beta','']};
function updateService() {
  $('custom-fields').hidden = !own.checked;
  $('custom-privacy').hidden = !own.checked;
  $('project-privacy').hidden = own.checked;
  for (const input of customControls) input.disabled = !own.checked;
  if (!own.checked) credential.value = '';
}
own.addEventListener('change',updateService);
protocol.addEventListener('change',()=>{
  [base.value,model.value] = defaults[protocol.value];
  credential.value = '';
});
base.addEventListener('input',()=>{ credential.value = ''; });
window.addEventListener('pagehide',()=>{ credential.value = ''; });
updateService();
let inFlight = false, cached, published, requestId;
for (const element of [game,files,output,$('faction'),$('hero'),own,...customControls]) element.addEventListener('change', () => { cached = published = requestId = null; });
form.onsubmit = async event => {
  event.preventDefault();
  if (inFlight || !form.reportValidity()) return;
  const selection = [...files.files], mode = game.value, language = output.value, faction = $('faction').value, hero = $('hero').value;
  inFlight = true;
  const controls = [...form.elements,$('language')];
  controls.forEach(el => { el.disabled = true; });
  try {
    status(copy('正在读取课件…','Reading your course…'));
    const author = own.checked ? customAuthor({protocol:protocol.value,base:base.value,model:model.value,key:credential.value},language) : undefined;
    cached ??= await authorCourse({files:selection, language, game:mode, author, authorModel:model.value, onProgress: value => {
      if (value.message) status(value.message);
    }});
    status(copy('正在把笔记和题目放进游戏…','Adding the notes and questions to your game…'));
    published ??= await post('/playcraft/lessons',{...cached,game:mode,language,faction_id:faction});
    let url;
    if (mode === 'lantern') {
      requestId ??= crypto.randomUUID();
      const session = await post('/rpg/expeditions',{game_ids:published.game_ids,source_material_ids:[published.material_id],
        hero_class:hero,kit:'trail',eight_chapters:true,campaign_story:true,request_id:requestId});
      url = '../rpg/?session=' + encodeURIComponent(session.session_id);
    } else if (mode === 'noesis') {
      url = '../rpg/noesis/?campaign=' + encodeURIComponent(published.campaign_id) + '&lang=' + language;
    } else {
      url = '../studio/?court=' + encodeURIComponent(published.game_id) + '#play';
    }
    credential.value = '';
    location.assign(url);
  } catch (error) {
    if (!own.checked && ['SERVICE','NETWORK','BUSY','FORMAT'].includes(error.code)) $('model-settings').open = true;
    status(error.message || copy('生成失败，请重试。','Generation failed. Try again.'), true);
    // Let the next attempt regenerate a packet that failed the native game's review.
    if (!published) cached = null;
  } finally {
    controls.forEach(el => { el.disabled = false; });
    updateService();
    inFlight = false;
  }
};
$('generate').disabled = false;
