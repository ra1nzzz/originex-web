/* ORIGINNEX inner pages — data rendering, filters, intent editor, mobile nav.
   Depends on site-data.js (classic script, loaded first). No backend. */
(() => {
  'use strict';
  const D = window.ORIGINNEX_DATA;
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => Array.from(r.querySelectorAll(q));
  const page = document.body.dataset.page;
  if (!D) return;

  const h = v => String(v == null ? '' : v).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (name, cls = 'icon') =>
    `<svg class="${cls}" aria-hidden="true" viewBox="0 0 24 24"><use href="#${name}"></use></svg>`;

  /* One Lucide-derived sprite, injected before any card is rendered.
     Static markup never depends on <use>; it uses inline paths. */
  const SPRITE = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true" focusable="false">
<symbol id="arrow-up-right" viewBox="0 0 24 24"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></symbol>
<symbol id="arrow-left" viewBox="0 0 24 24"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></symbol>
<symbol id="code-xml" viewBox="0 0 24 24"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></symbol>
<symbol id="flask-conical" viewBox="0 0 24 24"><path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"/><path d="M6.453 15h11.094"/><path d="M8.5 2h7"/></symbol>
<symbol id="package" viewBox="0 0 24 24"><path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><polyline points="3.29 7 12 12 20.71 7"/><path d="m7.5 4.27 9 5.15"/></symbol>
<symbol id="layers" viewBox="0 0 24 24"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/></symbol>
<symbol id="sparkles" viewBox="0 0 24 24"><path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.5-1.5 6.5-1.5A2 2 0 0 0 9.94 9.63l1.5-6.5 1.5 6.5a2 2 0 0 0 1.44 1.43l6.5 1.5-6.5 1.5a2 2 0 0 0-1.44 1.44z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/></symbol>
<symbol id="users-round" viewBox="0 0 24 24"><path d="M18 21a8 8 0 0 0-16 0"/><circle cx="10" cy="8" r="5"/><path d="M22 20c0-3.37-2-6.11-4.5-7.28"/></symbol>
<symbol id="calendar-days" viewBox="0 0 24 24"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></symbol>
</svg>`;
  document.body.insertAdjacentHTML('afterbegin', SPRITE);

  /* Shared shell */
  const banner = $('#banner-text');
  if (banner) banner.textContent = D.meta.banner;
  const noteTargets = $$('#demo-note');
  noteTargets.forEach(el => { el.textContent = D.meta.notice; });
  $$('#copy-note').forEach(el => { el.textContent = D.meta.copyNote; });

  const toggle = $('.menu-toggle');
  const nav = $('#mobile-nav');
  function setMenu(open) {
    nav.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
    toggle.dispatchEvent(new CustomEvent('menu:change'));
  }
  toggle.addEventListener('click', () => setMenu(nav.hasAttribute('hidden')));
  $$('.mobile-nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', e => {
    if (!nav.hidden && !e.target.closest('.header')) setMenu(false);
  });
  window.addEventListener('resize', () => {
    if (!nav.hidden && window.innerWidth > 810) setMenu(false);
  });

  /* Shared: numbered steps */
  function renderSteps(el, steps) {
    if (!el) return;
    el.innerHTML = steps.map(s =>
      `<li><h3>${h(s.title)}</h3><p>${h(s.body)}</p></li>`).join('');
  }

  /* Shared: clipboard with a real legacy fallback (file:// may deny writeText). */
  async function writeClipboard(field, value) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(value); return true; }
      catch (err) { /* fall through */ }
    }
    field.focus();
    field.select();
    try { return !!document.execCommand('copy'); }
    catch (err) { return false; }
  }

  /* Shared: editable intent + copy feedback */
  function initIntent(defaultText) {
    const textarea = $('#intent-text');
    const copyBtn = $('#copy-intent');
    const feedback = $('#intent-feedback');
    const reset = $('#reset-intent');
    const label = $('#copy-intent .btn-text');
    if (!textarea || !copyBtn || !feedback) return;
    textarea.value = defaultText;
    let timer = null;
    const setFeedback = (msg, tone) => {
      feedback.textContent = msg;
      if (tone) feedback.dataset.tone = tone;
      else delete feedback.dataset.tone;
    };
    textarea.addEventListener('input', () => {
      textarea.removeAttribute('aria-invalid');
      if (feedback.dataset.tone === 'error') setFeedback('');
    });
    reset?.addEventListener('click', () => {
      textarea.value = defaultText;
      textarea.removeAttribute('aria-invalid');
      setFeedback('已恢复示例文案。');
      textarea.focus();
    });
    copyBtn.addEventListener('click', async () => {
      const value = textarea.value.trim();
      if (!value) {
        textarea.setAttribute('aria-invalid', 'true');
        setFeedback('请先填写参与意向再复制；已输入的内容会保留。', 'error');
        textarea.focus();
        return;
      }
      textarea.removeAttribute('aria-invalid');
      copyBtn.disabled = true;
      if (label) label.textContent = '正在复制…';
      try {
        if (!await writeClipboard(textarea, value)) throw new Error('copy failed');
        if (label) label.textContent = '已复制';
        setFeedback('已写入剪贴板。请自行发送给社区组织者；本页不会提交或保存。', 'success');
      } catch (err) {
        textarea.focus();
        textarea.select();
        if (label) label.textContent = '重试复制';
        setFeedback('浏览器未能自动复制，文本已选中，请按 Ctrl / Cmd + C 手动复制。', 'error');
      } finally {
        copyBtn.disabled = false;
        clearTimeout(timer);
        timer = setTimeout(() => { if (label) label.textContent = '复制参与意向'; }, 2600);
      }
    });
  }

  function showNotFound(title, backHref, backLabel) {
    const content = $('#detail-content');
    const empty = $('#not-found');
    if (content) content.hidden = true;
    if (empty) {
      empty.hidden = false;
      const t = $('#not-found-title'); if (t) t.textContent = title;
      const link = $('#not-found-link');
      if (link) { link.href = backHref; link.textContent = backLabel; }
    }
    document.title = title + ' · 启元 ORIGINNEX';
  }

  /* ---------- projects.html ---------- */
  function renderProjectList() {
    const grid = $('#dir-grid');
    const count = $('#list-count');
    const empty = $('#filter-empty');
    if (!grid) return;
    grid.innerHTML = D.projects.map(p => `
<a class="dir-card" data-status="${h(p.status)}" href="project.html?id=${h(p.slug)}">
  <span class="dir-card-top"><span class="project-icon">${icon(p.icon)}</span><span class="status ${p.status === 'idea' ? 'idea' : ''}">${h(p.statusLabel)}</span></span>
  <h2>${h(p.title)}</h2><p>${h(p.summary)}</p>
  <span class="dir-card-foot"><span class="en" lang="en">${h(p.en)}</span><span class="dir-go">查看方向说明 ${icon('arrow-up-right')}</span></span>
  <span class="project-graphic ${h(p.graphic)}" aria-hidden="true"></span>
</a>`).join('');
    renderSteps($('#step-list'), D.joinSteps);
    const cards = $$('.dir-card', grid);
    const btns = $$('[data-filter]');
    function apply(name) {
      btns.forEach(b => {
        const active = b.dataset.filter === name;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      let n = 0;
      cards.forEach(c => {
        const show = name === 'all' || c.dataset.status === name;
        c.hidden = !show;
        if (show) n++;
      });
      if (count) count.textContent = n + ' 个示例方向';
      if (empty) empty.hidden = n !== 0;
    }
    btns.forEach(b => b.addEventListener('click', () => apply(b.dataset.filter)));
    $('#reset-filter')?.addEventListener('click', () => { apply('all'); btns[0]?.focus(); });
    apply('all');
  }

  /* ---------- events.html ---------- */
  function renderEventList() {
    const grid = $('#event-grid');
    if (!grid) return;
    grid.innerHTML = D.events.map(e => `
<a class="event-list-card" href="event.html?id=${h(e.slug)}">
  <span class="cover"><img loading="lazy" src="../assets/${h(e.image)}" alt="${h(e.alt)}"><span class="cover-tag" lang="en">${h(e.en)}</span></span>
  <span class="body"><span class="event-meta"><span>${icon(e.icon)} ${h(e.type)}</span><span>案例场景</span></span>
  <h2>${h(e.title)}</h2><p>${h(e.summary)}</p>
  <span class="dir-card-foot"><span class="en" lang="en">SCENE / DEMO</span><span class="dir-go">查看场景说明 ${icon('arrow-up-right')}</span></span></span>
</a>`).join('');
    const count = $('#list-count');
    if (count) count.textContent = D.events.length + ' 个示例场景';
    renderSteps($('#step-list'), D.joinSteps);
  }

  /* ---------- project.html ---------- */
  function renderProjectDetail() {
    const id = new URLSearchParams(location.search).get('id');
    const list = D.projects;
    const idx = list.findIndex(p => p.slug === id);
    if (idx < 0) { showNotFound('没有找到这个共创方向', 'projects.html', '返回全部方向'); return; }
    const p = list[idx];
    document.title = p.title + ' · 项目共创 · 启元 ORIGINNEX';
    $('#crumb-current').textContent = p.title;
    $('#page-title').textContent = p.title;
    $('#page-lead').textContent = p.lead;
    $('#page-meta').innerHTML = `<span class="meta-chip">${h(p.statusLabel)}</span><span class="meta-chip" lang="en">${h(p.en)}</span><span class="meta-chip demo">方向说明示例</span>`;
    $('#intro-list').innerHTML = p.intro.map(t => `<p>${h(t)}</p>`).join('');
    $('#task-list').innerHTML = p.tasks.map(t => `<li>${h(t)}</li>`).join('');
    renderSteps($('#step-list'), p.steps);
    $('#side-meta').innerHTML = [
      ['方向类型', p.statusLabel],
      ['英文名称', p.en],
      ['当前状态', '示例内容，未接入真实项目'],
      ['参与入口', '尚未开放报名']
    ].map(([k, v]) => `<div><dt>${h(k)}</dt><dd>${h(v)}</dd></div>`).join('');
    $('#audience').innerHTML = p.audience.map(a => `<span class="tag">${h(a)}</span>`).join('');
    $('#related').innerHTML = p.related.map(slug => {
      const r = list.find(x => x.slug === slug);
      return r ? `<a class="related-card" href="project.html?id=${h(r.slug)}"><span><strong>${h(r.title)}</strong><small>${h(r.summary)}</small></span>${icon('arrow-up-right')}</a>` : '';
    }).join('');
    const prev = list[(idx - 1 + list.length) % list.length];
    const next = list[(idx + 1) % list.length];
    $('#detail-nav').innerHTML =
      `<a href="project.html?id=${h(prev.slug)}">${icon('arrow-left')} 上一方向：${h(prev.title)}</a>` +
      `<a href="projects.html">查看全部方向</a>` +
      `<a href="project.html?id=${h(next.slug)}">下一方向：${h(next.title)} ${icon('arrow-up-right')}</a>`;
    initIntent(p.intent);
  }

  /* ---------- event.html ---------- */
  function renderEventDetail() {
    const id = new URLSearchParams(location.search).get('id');
    const list = D.events;
    const idx = list.findIndex(e => e.slug === id);
    if (idx < 0) { showNotFound('没有找到这个活动场景', 'events.html', '返回全部场景'); return; }
    const e = list[idx];
    document.title = e.title + ' · 活动场景 · 启元 ORIGINNEX';
    $('#crumb-current').textContent = e.title;
    $('#page-title').textContent = e.title;
    $('#page-lead').textContent = e.lead;
    $('#page-meta').innerHTML = `<span class="meta-chip">${h(e.type)}</span><span class="meta-chip" lang="en">${h(e.en)}</span><span class="meta-chip demo">场景说明示例</span>`;
    $('#intro-list').innerHTML = e.intro.map(t => `<p>${h(t)}</p>`).join('');
    $('#format-list').innerHTML = e.formats.map(t => `<li>${h(t)}</li>`).join('');
    $('#prepare-list').innerHTML = e.prepare.map(t => `<li>${h(t)}</li>`).join('');
    renderSteps($('#step-list'), e.steps);
    const cover = $('#side-cover');
    if (cover) { cover.src = '../assets/' + e.image; cover.alt = e.alt; }
    $('#side-meta').innerHTML = [
      ['活动类型', e.type],
      ['英文名称', e.en],
      ['时间地点', '未使用真实活动信息'],
      ['报名入口', '尚未开放']
    ].map(([k, v]) => `<div><dt>${h(k)}</dt><dd>${h(v)}</dd></div>`).join('');
    $('#related').innerHTML = e.related.map(slug => {
      const r = list.find(x => x.slug === slug);
      return r ? `<a class="related-card" href="event.html?id=${h(r.slug)}"><span><strong>${h(r.title)}</strong><small>${h(r.summary)}</small></span>${icon('arrow-up-right')}</a>` : '';
    }).join('');
    const prev = list[(idx - 1 + list.length) % list.length];
    const next = list[(idx + 1) % list.length];
    $('#detail-nav').innerHTML =
      `<a href="event.html?id=${h(prev.slug)}">${icon('arrow-left')} 上一场景：${h(prev.title)}</a>` +
      `<a href="events.html">查看全部场景</a>` +
      `<a href="event.html?id=${h(next.slug)}">下一场景：${h(next.title)} ${icon('arrow-up-right')}</a>`;
    initIntent(e.intent);
  }

  /* ---------- join.html ---------- */
  function renderJoin() {
    renderSteps($('#step-list'), D.joinSteps);
    const faq = $('#faq-list');
    if (faq) faq.innerHTML = D.faq.map(item =>
      `<details class="faq-item"><summary>${h(item.q)}</summary><p>${h(item.a)}</p></details>`).join('');
    initIntent(D.defaultIntent);
  }

  const routes = {
    projects: renderProjectList,
    project: renderProjectDetail,
    events: renderEventList,
    event: renderEventDetail,
    join: renderJoin
  };
  (routes[page] || (() => {}))();
})();
