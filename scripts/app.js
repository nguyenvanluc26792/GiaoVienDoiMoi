(function (ns) {
  const gridEl = document.getElementById('gv-grid');
  const searchEl = document.getElementById('gv-search');
  const pills = document.querySelectorAll('.gv-pill');
  const countEl = document.getElementById('gv-count');

  const modal = document.getElementById('gv-modal');
  const modalTitle = document.getElementById('gv-modal-title');
  const modalStage = document.getElementById('gv-modal-stage');

  let activeCat = 'all';
  let cleanup = null;

  function norm(s = '') {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase();
  }

  function render() {
    const q = norm(searchEl.value.trim());
    const list = ns.TOOLS.filter((t) => {
      const okCat = activeCat === 'all' || t.category === activeCat;
      const okQ = !q || norm(`${t.title} ${t.desc} ${t.badge}`).includes(q);
      return okCat && okQ;
    });
    countEl.textContent = `${list.length} công cụ`;
    gridEl.innerHTML = list
      .map(
        (t, idx) => `
      <article class="gv-card ${t.id === 'goi-ten' ? 'hub-card' : ''}">
        <div class="gv-card__icon-box">${ns.ICONS?.[t.id] || `<span class="gv-card__icon">${t.icon}</span>`}</div>
        <div class="gv-card__top">
          <span class="gv-card__tag">${t.id === 'goi-ten' ? '⭐ NỔI BẬT' : t.badge}</span>
        </div>
        <h3>${t.title}</h3>
        <p>${t.desc}</p>
        <button type="button" class="gv-btn gv-btn--primary" data-open-tool="${t.id}">Bắt đầu →</button>
      </article>
    `
      )
      .join('');
  }

  function openTool(id) {
    const tool = ns.TOOLS.find((t) => t.id === id);
    if (!tool) return;
    if (typeof cleanup === 'function') cleanup();
    cleanup = null;
    modalTitle.textContent = `${tool.icon} ${tool.title}`;
    cleanup = ns.launchTool(modalStage, tool) || null;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeTool() {
    if (typeof cleanup === 'function') cleanup();
    cleanup = null;
    modalStage.innerHTML = '';
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  searchEl.addEventListener('input', render);
  pills.forEach((p) => {
    p.addEventListener('click', () => {
      activeCat = p.dataset.cat;
      pills.forEach((x) => x.classList.toggle('is-active', x.dataset.cat === activeCat));
      render();
    });
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-tool]');
    if (btn) openTool(btn.dataset.openTool);
    if (e.target.closest('[data-close-modal]')) closeTool();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeTool();
  });

  render();
})(window.GVDM);
