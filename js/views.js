import { studyMarkup } from './study.js';
import { getLocale, msg } from './locale.js';
import { ui } from './studio-copy.js';
import { displayText, h, escapeHtml, percent, sourceMarkup } from './utils.js';
const $ = (id) => document.getElementById(id);
const levels = { beginner: '入门', familiar: '有基础' };
const goals = {
  recognize: '认识概念',
  distinguish: '辨析概念',
  preview: '课前预习',
  review: '课后复习',
  classroom: '课堂练习',
};
export function renderKnowledge(data) {
  $('knowledge-panel').hidden = false;
  $('knowledge-count').textContent = msg(
    `${data.knowledge.length} 个知识点`,
    `${data.knowledge.length} concepts`,
  );
  $('knowledge-warnings').innerHTML = (data.warnings || [])
    .map((w) => `<p class="muted">${h(ui(w))}</p>`)
    .join('');
  $('knowledge-list').innerHTML = data.knowledge
    .map(
      (k) =>
        `<details class="knowledge-item"><summary>${studyMarkup(k.term)}</summary><p>${studyMarkup(k.definition)}</p>${sourceMarkup(k.source_ref)}${k.evidence ? `<blockquote>${studyMarkup(k.evidence)}</blockquote>` : ''}</details>`,
    )
    .join('');
}
// The confirmed draft owns the teaching language. A switch before generation
// keeps the selected concepts and updates the language sent to the author.
export function planInCurrentLanguage(plan) {
  const language = getLocale();
  if (plan.question_language === language) return plan;
  return {
    ...plan,
    question_language: language,
    title: msg('课程投篮挑战', 'Course shooting challenge'),
    rationale: msg('用选择的知识点制作本轮投篮题。', 'Build this round from your selected course concepts.'),
  };
}
export function renderPlan(saved, options, selected) {
  const plan = planInCurrentLanguage(saved);
  $('ready-panel').hidden = true;
  $('plan-panel').hidden = false;
  $('plan-title').innerHTML = studyMarkup(plan.title || ui('推荐练习方案'));
  $('plan-rationale').innerHTML = studyMarkup(plan.rationale || ui('挑选这一轮想练的概念。'));
  $('plan-summary').innerHTML = [levels[plan.learner_level], goals[plan.goal]]
    .filter(Boolean)
    .map((text) => `<span>${h(ui(text))}</span>`)
    .join('');
  $('plan-choices').innerHTML = options
    .map(
      (k) =>
        `<label class="choice"><input type="checkbox" value="${escapeHtml(k.knowledge_id)}" ${selected.includes(k.knowledge_id) ? 'checked' : ''}><span>${studyMarkup(k.term)}</span></label>`,
    )
    .join('');
  $('plan-difficulty').value = plan.difficulty;
  $('plan-warnings').textContent = displayText((plan.warnings || []).map(ui).join(' '));
  $('confirm-plan').checked = false;
}
function clampRatio(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}
export function renderReport(r, title, feedback = '') {
  $('report-subtitle').innerHTML =
    `<span class="report-course-pill">${studyMarkup(title || ui('配对练习'))}</span><span class="report-match-pill">${msg(`已完成 ${r.matched_pairs} / ${r.total_pairs} 组配对`, `${r.matched_pairs} / ${r.total_pairs} matched`)}</span>`;

  const hints = Object.values(r.hints_by_concept).reduce((a, b) => a + b, 0);
  const hintedConcepts = r.concepts.filter((k) => k.hints).length;
  const firstRatio = clampRatio(r.first_attempt_accuracy);
  const overallRatio = clampRatio(r.overall_attempt_accuracy);
  const completionRatio = clampRatio(r.completion_rate);
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = (circumference * (1 - firstRatio)).toFixed(2);
  const weakSet = new Set(r.weak_knowledge_ids);
  const reviewCount = r.concepts.filter((k) => weakSet.has(k.knowledge_id)).length;
  const masteredCount = r.concepts.length - reviewCount;
  const tier = r.attempted_concepts === 0
    ? [msg('尚未作答', 'No answers yet'), 'tier-solid']
    : r.matched_pairs === r.total_pairs
      ? [msg('本轮全部完成', 'Round complete'), 'tier-mastery']
      : [msg('提前结束', 'Finished early'), 'tier-solid'];

  const firstOpenIndex = (() => {
    const weakIdx = r.concepts.findIndex((k) => weakSet.has(k.knowledge_id));
    return weakIdx >= 0 ? weakIdx : 0;
  })();

  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const telemetryRows = [
    {
      name: ui('总尝试正确率'),
      val: percent(r.overall_attempt_accuracy),
      note: msg(`共 ${r.valid_attempts} 次有效尝试`, `${plural(r.valid_attempts, 'valid attempt', 'valid attempts')}`),
      ratio: overallRatio,
      tone: 'emerald',
    },
    {
      name: ui('本轮完成率'),
      val: percent(r.completion_rate),
      note: msg(`完成 ${r.matched_pairs} / ${r.total_pairs} 对`, `${r.matched_pairs} / ${r.total_pairs} pairs`),
      ratio: completionRatio,
      tone: 'teal',
    },
    {
      name: ui('提示使用次数'),
      val: String(hints),
      note: msg(
        `涉及 ${hintedConcepts} 个概念`,
        `Hints used on ${plural(hintedConcepts, 'concept', 'concepts')}`,
      ),
      ratio: r.concepts.length ? clampRatio(hintedConcepts / r.concepts.length) : 0,
      tone: 'brass',
    },
  ];

  const conceptRows = r.concepts
    .map((k, idx) => {
      const isWeak = weakSet.has(k.knowledge_id);
      const state =
        k.attempts === 0
          ? 'untried'
          : !k.matched
            ? 'review'
            : k.mistakes || k.hints
              ? 'review'
              : 'mastered';
      const label =
        k.attempts === 0
          ? ui('尚未尝试')
          : !k.matched
            ? ui('进行中')
            : k.mistakes
              ? ui('重试后配对')
              : k.hints
                ? ui('使用过提示')
                : ui('首次正确');
      const num = String(idx + 1).padStart(2, '0');
      const openAttr = idx === firstOpenIndex ? ' open' : '';
      return `<details class="report-knowledge" data-state="${isWeak ? 'review' : 'mastered'}" data-tone="${state}"${openAttr}>
        <summary>
          <span class="rk-index" aria-hidden="true">${num}</span>
          <strong class="rk-term">${studyMarkup(k.term)}</strong>
          <span class="status-chip ${isWeak ? '' : 'strong'}">${h(label)}</span>
          <span class="rk-chevron" aria-hidden="true">›</span>
        </summary>
        <div class="rk-body">
          <p class="rk-explanation">${studyMarkup(k.explanation)}</p>
          <div class="rk-stats" aria-label="${msg('作答统计', 'Attempt summary')}">
            <span>${msg(`尝试 ${k.attempts} 次`, plural(k.attempts, 'attempt', 'attempts'))}</span>
            <span>${msg(`错误 ${k.mistakes} 次`, plural(k.mistakes, 'mistake', 'mistakes'))}</span>
            <span>${msg(`提示 ${k.hints} 次`, plural(k.hints, 'hint', 'hints'))}</span>
          </div>
          ${sourceMarkup(k.source_ref)}
        </div>
      </details>`;
    })
    .join('');

  $('report-content').innerHTML = `
    <div class="report-dossier-top">
      <section class="panel metric primary-metric report-hero-ring">
        <div class="ring-meta">
          <span class="metric-eyebrow">${msg('首次命中精度', 'FIRST-TRY PRECISION')}</span>
          <h2>${h(ui('首次配对正确率'))}</h2>
          <span class="tier-badge ${tier[1]}">${h(tier[0])}</span>
          <small>${h(msg(`已尝试 ${r.attempted_concepts} 个概念`, `${plural(r.attempted_concepts, 'concept', 'concepts')} attempted`))}</small>
        </div>
        <div class="ring-visual">
          <svg viewBox="0 0 120 120" class="accuracy-svg" aria-hidden="true">
            <circle class="ring-track" cx="60" cy="60" r="${radius}" />
            <circle
              class="ring-arc"
              cx="60"
              cy="60"
              r="${radius}"
              stroke-dasharray="${circumference.toFixed(2)}"
              stroke-dashoffset="${dashOffset}"
            />
          </svg>
          <strong class="ring-value">${h(percent(r.first_attempt_accuracy))}</strong>
        </div>
      </section>

      <div class="report-telemetry-stack">
        ${telemetryRows
          .map(
            (m) => `
          <section class="panel metric telemetry-card" data-tone="${m.tone}">
            <div class="telemetry-head">
              <h2>${h(m.name)}</h2>
              <strong>${h(m.val)}</strong>
            </div>
            <div class="telemetry-bar" aria-hidden="true">
              <span style="width:${Math.round(m.ratio * 100)}%"></span>
            </div>
            <small>${h(m.note)}</small>
          </section>`,
          )
          .join('')}
      </div>
    </div>

    <div class="report-grid">
      <section class="panel report-ledger-panel">
        <div class="panel-heading ledger-toolbar">
          <div class="ledger-title-group">
            <h2>${h(ui('逐项复盘'))}</h2>
            <span class="tag">${h(msg(`待复习 ${r.weak_knowledge_ids.length} 项`, `${r.weak_knowledge_ids.length} to review`))}</span>
          </div>
          <div class="ledger-filters" role="group" aria-label="${msg('筛选知识点', 'Filter concepts')}">
            <button type="button" class="filter-pill is-active" data-filter="all" aria-pressed="true">${msg('全部', 'All')} (${r.concepts.length})</button>
            <button type="button" class="filter-pill" data-filter="review" aria-pressed="false">${msg('待复习', 'To review')} (${reviewCount})</button>
            <button type="button" class="filter-pill" data-filter="mastered" aria-pressed="false">${msg('独立答对', 'Unaided')} (${masteredCount})</button>
          </div>
        </div>
        <div class="report-ledger-list">${conceptRows}</div>
        <p class="muted" role="status" data-filter-empty ${r.concepts.length ? 'hidden' : ''}>${msg('当前筛选下有 0 个知识点。', 'No concepts in this view.')}</p>
      </section>

      <aside class="panel feedback-advice">
        <span class="advice-eyebrow">${msg('智能复盘指引', 'STUDY BRIEF')}</span>
        <h2>${h(ui('复习建议'))}</h2>
        <p id="report-advice" aria-live="polite">${h(feedback || ui('正在整理这一轮的复习建议…'))}</p>
        <button id="retry-feedback" class="text-button" type="button" hidden>${h(ui('重新获取建议'))}</button>
      </aside>
    </div>
  `;

  const root = $('report-content');
  const filterButtons = [...root.querySelectorAll('.filter-pill')];
  const items = [...root.querySelectorAll('.report-knowledge')];
  const empty = root.querySelector('[data-filter-empty]');
  for (const btn of filterButtons) {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.filter;
      for (const b of filterButtons) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      }
      for (const item of items) {
        item.hidden = mode !== 'all' && item.dataset.state !== mode;
      }
      empty.hidden = items.some((item) => !item.hidden);
    });
  }

  $('practice-button').textContent = r.weak_knowledge_ids.length
    ? msg(
        `练习 ${r.weak_knowledge_ids.length} 个待复习知识点 →`,
        `Practice ${plural(r.weak_knowledge_ids.length, 'concept', 'concepts')} for review →`,
      )
    : ui('本轮复习清单为空');
}
