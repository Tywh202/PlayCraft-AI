const nodes = [...document.querySelectorAll('[data-en]')];
for (const node of nodes) node.dataset.zh = node.textContent;
function apply(lang) {
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  for (const node of nodes) node.textContent = node.dataset[lang];
  document.querySelector('#language').textContent = lang === 'en' ? '中文' : 'English';
  try { localStorage.setItem('playcraft.locale',lang); } catch {}
  window.dispatchEvent(new Event('course-language'));
}
let initial = 'zh';
try { initial = localStorage.getItem('playcraft.locale') === 'en' ? 'en' : 'zh'; } catch {}
document.querySelector('#language').addEventListener('click',()=>apply(document.documentElement.lang === 'en' ? 'zh' : 'en'));
apply(initial);

