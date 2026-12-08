const nodes = [...document.querySelectorAll('[data-en]')];
for (const node of nodes) node.dataset.zh = node.textContent;

function apply(lang) {
  const isEn = lang === 'en';
  document.documentElement.lang = isEn ? 'en' : 'zh-CN';
  for (const node of nodes) {
    if (node.dataset[lang] !== undefined) node.textContent = node.dataset[lang];
  }
  const btn = document.querySelector('#language');
  if (btn) {
    btn.textContent = isEn ? '中文' : 'English';
    btn.setAttribute('aria-label', isEn ? 'Switch to Chinese' : '切换为英文');
  }
  const isCourse = Boolean(document.querySelector('.course-main'));
  document.title = isCourse
    ? (isEn ? 'Play with my course | PlayCraft AI' : '用我的课件 | PlayCraft AI')
    : (isEn ? 'PlayCraft AI | Course-Driven Games' : '课游工坊 | PlayCraft AI');
  try {
    localStorage.setItem('playcraft.locale', lang);
  } catch {}
  window.dispatchEvent(new Event('course-language'));
}

let initial = 'zh';
try {
  initial = localStorage.getItem('playcraft.locale') === 'en' ? 'en' : 'zh';
} catch {}
document
  .querySelector('#language')
  ?.addEventListener('click', () => apply(document.documentElement.lang === 'en' ? 'zh' : 'en'));
apply(initial);

// Architectural scroll-reveal choreography
const reveals = [...document.querySelectorAll('[data-reveal]')];
if (reveals.length) {
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    );
    document.documentElement.classList.add('with-reveals');
    for (const el of reveals) io.observe(el);
  } else {
    for (const el of reveals) el.classList.add('is-visible');
  }
}

// Selected file chips & drag highlight on course upload page
const fileInput = document.querySelector('#files');
const fileChips = document.querySelector('#file-chips');
const dropSurface = document.querySelector('#file-drop-surface');
if (fileInput && fileChips) {
  const renderChips = () => {
    const list = [...(fileInput.files || [])];
    fileChips.innerHTML = '';
    fileChips.hidden = list.length === 0;
    for (const f of list) {
      const chip = document.createElement('span');
      chip.className = 'file-chip';
      const kb = f.size >= 1048576 ? `${(f.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(f.size / 1024))} KB`;
      chip.textContent = f.name + ' ';
      const size = document.createElement('span');
      size.textContent = kb;
      chip.append(size);
      fileChips.append(chip);
    }
  };
  fileInput.addEventListener('change', renderChips);
  if (dropSurface) {
    dropSurface.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropSurface.classList.add('dragging');
    });
    dropSurface.addEventListener('dragleave', () => dropSurface.classList.remove('dragging'));
    dropSurface.addEventListener('drop', (e) => {
      e.preventDefault();
      dropSurface.classList.remove('dragging');
      if (e.dataTransfer?.files?.length) {
        fileInput.files = e.dataTransfer.files;
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  }
}
