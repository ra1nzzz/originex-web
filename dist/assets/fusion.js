/* ORIGINNEX v1.3 — home page: navigation, filters, quick intent drawer.
   Detail content now lives in pages/* and reads the shared site-data.js source.
   No network requests, no form submission, no data collection. */
(() => {
  'use strict';
  const $ = (q, r = document) => r.querySelector(q);
  const $$ = (q, r = document) => Array.from(r.querySelectorAll(q));
  const D = window.ORIGINNEX_DATA;

  /* Clipboard: async API first, legacy selection copy as a real fallback.
     file:// is a secure context but writeText() can still be denied, so a
     rejected promise must not skip straight to "copy manually". */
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

  const banner = $('#banner-text');
  if (banner && D) banner.textContent = D.meta.banner;

  /* ---------- Mobile navigation ---------- */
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

  /* ---------- Project filters ---------- */
  const filterBtns = $$('[data-filter]');
  const cards = $$('.project-card');
  const countEl = $('#project-count');
  const emptyEl = $('#filter-empty');
  function applyFilter(name) {
    filterBtns.forEach(b => {
      const active = b.dataset.filter === name;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    let count = 0;
    cards.forEach(card => {
      const show = name === 'all' || card.dataset.status === name;
      card.hidden = !show;
      if (show) count++;
    });
    countEl.textContent = count + ' 个示例方向';
    emptyEl.hidden = count !== 0;
  }
  filterBtns.forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.filter)));
  $('#reset-filter').addEventListener('click', () => {
    applyFilter('all');
    filterBtns[0].focus();
  });

  /* ---------- Quick intent drawer ---------- */
  const JOIN = {
    type: 'JOIN ORIGINNEX / DEMO',
    title: '让想法，真正做出来。',
    desc: '自由、开放、开源、共创、自生长。先认领一件小事，从真实行动开始。',
    points: [
      '本页是概念演示，没有账号、报名表或后台；文案只写入本机剪贴板，不会收集或提交你的信息。',
      '项目方向与活动场景已有独立说明页，可以从卡片或导航进入。',
      '正式版需要接入真实的项目清单、活动记录与联系渠道。'
    ],
    intent: (D && D.defaultIntent) || '你好，我希望参与启元社区共创。我愿意先认领一个小任务，踏实完成并复盘。'
  };

  const layer = $('#detail-layer');
  const titleEl = $('#detail-title');
  const descEl = $('#detail-desc');
  const typeEl = $('#detail-type');
  const pointsEl = $('#detail-points');
  const intent = $('#intent-text');
  const feedback = $('#dialog-feedback');
  const copyBtn = $('#copy-intent');
  const copyLabel = $('#copy-intent .btn-text');
  const resetBtn = $('#reset-intent');
  const closeBtn = $('.dialog-close');
  const background = [$('.skip-link'), $('.announcement'), $('.header'), $('main'), $('.footer')].filter(Boolean);

  let lastFocus = null;
  let intentCustom = false;
  let resetTimer = null;

  function showFeedback(message, tone) {
    feedback.textContent = message;
    if (tone) feedback.dataset.tone = tone;
    else delete feedback.dataset.tone;
  }
  function setIntent(text) {
    intent.value = text;
    intentCustom = false;
    intent.removeAttribute('aria-invalid');
  }
  function open(trigger) {
    lastFocus = trigger;
    clearTimeout(resetTimer);
    typeEl.textContent = JOIN.type;
    titleEl.textContent = JOIN.title;
    descEl.textContent = JOIN.desc;
    pointsEl.replaceChildren(...JOIN.points.map(text => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }));
    if (!intentCustom) setIntent(JOIN.intent);
    showFeedback('');
    copyBtn.dataset.state = 'idle';
    copyLabel.textContent = '复制参与意向';
    layer.hidden = false;
    document.body.classList.add('dialog-open');
    background.forEach(el => { el.inert = true; });
    closeBtn.focus();
  }
  function close() {
    layer.hidden = true;
    document.body.classList.remove('dialog-open');
    background.forEach(el => { el.inert = false; });
    showFeedback('');
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  $('#open-join').addEventListener('click', e => open(e.currentTarget));
  $$('[data-close]').forEach(el => el.addEventListener('click', close));

  document.addEventListener('keydown', e => {
    if (layer.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const nodes = $$('a[href],button:not([disabled]),textarea,input,[tabindex]:not([tabindex="-1"])', layer)
      .filter(el => el.offsetParent !== null && !el.closest('[hidden]'));
    if (!nodes.length) return;
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (!layer.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- Intent draft and copy ---------- */
  intent.addEventListener('input', () => {
    intentCustom = true;
    intent.removeAttribute('aria-invalid');
    if (feedback.dataset.tone === 'error') showFeedback('');
  });
  resetBtn.addEventListener('click', () => {
    setIntent(JOIN.intent);
    showFeedback('已恢复示例文案。');
    intent.focus();
  });
  copyBtn.addEventListener('click', async () => {
    const value = intent.value.trim();
    if (!value) {
      intent.setAttribute('aria-invalid', 'true');
      showFeedback('请先填写参与意向再复制；已输入的内容会保留。', 'error');
      intent.focus();
      return;
    }
    intent.removeAttribute('aria-invalid');
    copyBtn.disabled = true;
    copyBtn.dataset.state = 'loading';
    copyLabel.textContent = '正在复制…';
    try {
      if (!await writeClipboard(intent, value)) throw new Error('copy failed');
      copyBtn.dataset.state = 'success';
      copyLabel.textContent = '已复制';
      showFeedback('已写入剪贴板。请自行发送给社区组织者；本页不会提交或保存。', 'success');
    } catch (err) {
      intent.focus();
      intent.select();
      copyBtn.dataset.state = 'error';
      copyLabel.textContent = '重试复制';
      showFeedback('浏览器未能自动复制，文本已选中，请按 Ctrl / Cmd + C 手动复制。', 'error');
    } finally {
      copyBtn.disabled = false;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.dataset.state = 'idle';
        copyLabel.textContent = '复制参与意向';
      }, 2600);
    }
  });
})();
