(() => {
  const footer = document.querySelector('[data-site-footer]');
  if (!footer) return;

  const year = footer.querySelector('[data-footer-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  footer.querySelectorAll('[data-footer-placeholder]').forEach((link) => {
    link.addEventListener('click', (event) => event.preventDefault());
  });

  const mobileFooterQuery = window.matchMedia('(max-width: 600px)');
  const accordionColumns = Array.from(footer.querySelectorAll('.site-footer-grid > .site-footer-column'));
  const accordionRecords = [];

  function createChevron() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'm7 9 5 5 5-5');
    svg.append(path);
    return svg;
  }

  function setAccordionState(record, open) {
    const isMobile = mobileFooterQuery.matches;
    const shouldOpen = isMobile && open;

    record.column.classList.toggle('is-open', shouldOpen);

    if (isMobile) {
      record.button.setAttribute('aria-expanded', String(shouldOpen));
      record.panel.setAttribute('role', 'region');
      record.panel.setAttribute('aria-labelledby', record.heading.id);
      record.panel.setAttribute('aria-hidden', String(!shouldOpen));
      record.panel.inert = !shouldOpen;
      return;
    }

    record.button.removeAttribute('aria-expanded');
    record.panel.removeAttribute('role');
    record.panel.removeAttribute('aria-labelledby');
    record.panel.removeAttribute('aria-hidden');
    record.panel.inert = false;
  }

  function closeOtherAccordions(current) {
    accordionRecords.forEach((record) => {
      if (record !== current) setAccordionState(record, false);
    });
  }

  accordionColumns.forEach((column, index) => {
    const heading = column.querySelector(':scope > h3');
    if (!heading) return;

    const title = heading.textContent.trim();
    const headingId = heading.id || `site-footer-accordion-title-${index + 1}`;
    const panelId = `site-footer-accordion-panel-${index + 1}`;
    heading.id = headingId;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'site-footer-accordion-trigger';
    button.setAttribute('aria-controls', panelId);
    button.append(document.createTextNode(title), createChevron());
    heading.replaceChildren(button);

    const panel = document.createElement('div');
    panel.id = panelId;
    panel.className = 'site-footer-accordion-panel';
    const content = document.createElement('div');
    content.className = 'site-footer-accordion-content';

    let sibling = heading.nextSibling;
    while (sibling) {
      const nextSibling = sibling.nextSibling;
      content.append(sibling);
      sibling = nextSibling;
    }
    panel.append(content);
    column.append(panel);

    const record = { column, heading, button, panel };
    accordionRecords.push(record);
    button.addEventListener('click', () => {
      const willOpen = !column.classList.contains('is-open');
      if (willOpen) closeOtherAccordions(record);
      setAccordionState(record, willOpen);
    });
  });

  function syncFooterAccordions() {
    footer.classList.toggle('site-footer-accordions-enabled', mobileFooterQuery.matches);
    accordionRecords.forEach((record) => setAccordionState(record, false));
  }

  syncFooterAccordions();
  if (mobileFooterQuery.addEventListener) mobileFooterQuery.addEventListener('change', syncFooterAccordions);
  else mobileFooterQuery.addListener(syncFooterAccordions);
})();