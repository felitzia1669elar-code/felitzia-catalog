(() => {
  const targets = document.querySelectorAll('.topbar .meta, .hero-copy [data-i18n="heroText"]');
  function format(node) {
    if (node.querySelector(':scope > span')) return;
    const isHeader = node.classList.contains('meta');
    const isRoles = !isHeader && node.textContent.trim().startsWith('•');
    if (!isHeader && !isRoles) { node.classList.remove('role-grid'); return; }
    const parts = node.innerHTML.split(/<br\s*\/?\s*>/i)
      .map(text => text.replace(/^\s*•\s*/, '').trim()).filter(Boolean);
    const spans = parts.map(text => {
      const span = document.createElement('span');
      span.textContent = text;
      if (isRoles) span.className = 'role-item';
      return span;
    });
    node.replaceChildren(...spans);
    if (isRoles) node.classList.add('role-grid');
  }
  targets.forEach(node => {
    format(node);
    new MutationObserver(() => format(node)).observe(node, { childList: true });
  });
  document.querySelectorAll('.topbar').forEach(bar => {
    const header = bar.closest('.hero, .top');
    if (!header) return;
    const fitBand = () => header.style.setProperty('--header-band-height', `${bar.getBoundingClientRect().height}px`);
    new ResizeObserver(fitBand).observe(bar);
    fitBand();
  });
})();
