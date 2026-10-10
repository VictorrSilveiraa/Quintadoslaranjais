(function exposeSectionNavigation(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.SectionNavigation = api;
}(typeof window !== 'undefined' ? window : globalThis, () => {
  const getActiveSectionKey = (sections, threshold) => {
    let active = sections[0]?.key || null;
    for (const section of sections) {
      if (section.top > threshold) break;
      active = section.key;
    }
    return active;
  };

  return { getActiveSectionKey };
}));
