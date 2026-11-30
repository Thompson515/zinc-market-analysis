(() => {
  'use strict';
  const sections = [...document.querySelectorAll('.report-section')];
  const links = [...document.querySelectorAll('.toc-link')];
  const search = document.querySelector('#report-search');
  const status = document.querySelector('#search-status');
  const empty = document.querySelector('#empty-state');
  const codeToggle = document.querySelector('#code-toggle');
  const codePanels = [...document.querySelectorAll('.code-panel')];
  const sidebar = document.querySelector('#sidebar');
  const menuToggle = document.querySelector('#menu-toggle');
  const overlay = document.querySelector('#mobile-overlay');
  const dialog = document.querySelector('#chart-dialog');
  const dialogImage = document.querySelector('#dialog-image');
  const caption = document.querySelector('#dialog-caption');
  const progress = document.querySelector('#progress-bar');
  let lastZoomButton = null;
  const searchable = new Map(sections.map(section => [section, [...section.querySelectorAll('.reading-cell, .result-table, figcaption')].map(el => el.textContent).join(' ').toLowerCase()]));

  function setMenu(open) {
    sidebar.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    overlay.hidden = !open;
  }
  menuToggle.addEventListener('click', () => setMenu(!sidebar.classList.contains('open')));
  overlay.addEventListener('click', () => setMenu(false));
  document.querySelectorAll('.sidebar a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.querySelector('#print-report').addEventListener('click', () => window.print());

  codeToggle.addEventListener('click', () => {
    const open = codeToggle.getAttribute('aria-pressed') !== 'true';
    codePanels.forEach(panel => panel.open = open);
    codeToggle.setAttribute('aria-pressed', String(open));
    codeToggle.textContent = open ? 'Hide code' : 'Show code';
  });

  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    let found = 0;
    for (const section of sections) {
      const matches = !query || searchable.get(section).includes(query);
      section.hidden = !matches;
      const link = links.find(a => a.dataset.section === section.id);
      if (link) link.hidden = !matches;
      if (matches) found++;
    }
    status.textContent = query ? `${found} matching section${found === 1 ? "" : "s"}` : '';
    empty.hidden = found !== 0;
    refreshActive();
  });

  document.querySelectorAll('.zoom-chart').forEach(button => button.addEventListener('click', () => {
    lastZoomButton = button;
    dialogImage.src = button.dataset.image;
    dialogImage.alt = button.dataset.caption;
    caption.textContent = button.dataset.caption;
    dialog.showModal();
    document.querySelector('#close-dialog').focus();
  }));
  document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => lastZoomButton?.focus());

  function refreshActive() {
    const visible = sections.filter(section => !section.hidden);
    let active = visible[0]?.id;
    for (const section of visible) if (section.getBoundingClientRect().top <= 145) active = section.id;
    links.forEach(link => {
      const current = link.dataset.section === active;
      link.classList.toggle('active', current);
      if (current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const total = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${total > 0 ? Math.min(100, Math.max(0, window.scrollY / total * 100)) : 0}%`;
  }
  let scheduled = false;
  window.addEventListener('scroll', () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { refreshActive(); scheduled = false; });
  }, {passive: true});
  window.addEventListener('resize', () => { if (window.innerWidth > 900) setMenu(false); refreshActive(); });
  window.addEventListener('hashchange', () => {
    if (!search.value) return;
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target?.closest('.report-section')?.hidden) {
      search.value = '';
      search.dispatchEvent(new Event('input'));
      target.scrollIntoView();
    }
  });
  window.addEventListener('keydown', event => {
    if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      event.preventDefault();
      if (window.innerWidth <= 900) setMenu(true);
      search.focus();
    }
    if (event.key === 'Escape') setMenu(false);
  });
  refreshActive();
})();
