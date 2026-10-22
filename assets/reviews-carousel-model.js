(function (global) {
  const DEFAULTS = Object.freeze({
    gap: 18,
    desktopLeftPad: 40,
    mobileLeftPad: 16,
    mobileBreakpoint: 600,
    targetCardWidth: 330,
    mobileCardWidth: 304,
    mobilePeek: 44,
    maxTilt: 4
  });

  function mod(value, length) {
    if (!(length > 0)) return 0;
    return ((value % length) + length) % length;
  }

  function layout(stageWidth, options = {}) {
    const width = Math.max(1, Number(stageWidth) || 1);
    const settings = { ...DEFAULTS, ...options };
    const isMobile = width <= settings.mobileBreakpoint;
    const leftPad = isMobile ? settings.mobileLeftPad : settings.desktopLeftPad;
    const cardsPerView = isMobile ? 1 : Math.max(1, Math.round((width - leftPad + settings.gap) / settings.targetCardWidth));
    const cardWidth = isMobile
      ? Math.min(settings.mobileCardWidth, Math.max(1, width - leftPad - settings.mobilePeek))
      : (width - leftPad - (cardsPerView - 1) * settings.gap) / cardsPerView;
    return {
      width,
      leftPad,
      cardsPerView,
      cardWidth,
      gap: settings.gap,
      step: cardWidth + settings.gap,
      maxTilt: settings.maxTilt
    };
  }

  function cardPosition(index, offset, geometry, total, reducedMotion = false) {
    const natural = mod(index * geometry.step - offset + geometry.step, total) - geometry.step;
    const x = geometry.leftPad + Math.max(0, natural);
    const half = geometry.width / 2;
    const relative = Math.max(-1, Math.min(1, (x + geometry.cardWidth / 2 - half) / half));
    return {
      natural,
      x,
      y: reducedMotion ? 0 : relative * relative * 10,
      rotation: reducedMotion ? 0 : relative * geometry.maxTilt,
      zIndex: natural <= 0 ? 1 : 2
    };
  }

  function isCardInViewport(position, geometry) {
    return position.x < geometry.width && position.x + geometry.cardWidth > 0;
  }

  function shouldRunFrames(pauseReasons, reducedMotion, slideAnimation) {
    if (reducedMotion) return false;
    for (const reason of pauseReasons) {
      if (reason !== 'arrow') return false;
    }
    return !pauseReasons.has('arrow') || Boolean(slideAnimation);
  }

  function fillLoop(items, step, stageWidth) {
    if (!Array.isArray(items) || !items.length) return [];
    const list = items.slice();
    while ((list.length - 1) * step < stageWidth + step) list.push(...items);
    return list;
  }

  function avatarInitial(name) {
    const value = String(name || '').trim();
    return value ? Array.from(value)[0].toLocaleUpperCase('pt-BR') : '?';
  }

  const api = { DEFAULTS, mod, layout, cardPosition, isCardInViewport, shouldRunFrames, fillLoop, avatarInitial };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.ReviewsCarouselModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
