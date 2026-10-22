const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isRestoredNavigation = window.PageLifecycle?.isRestoredNavigation() ?? false;
const revealItems = document.querySelectorAll('[data-reveal]');
const chaletArrivalCards = document.querySelectorAll('.chalets-grid .chalet-card[data-chalet-arrival]');
const curtainHero = document.querySelector('.hero');
const bookingDock = document.querySelector('[data-booking-dock]');
const bookingHome = document.querySelector('[data-booking-form]');
const bookingSentinel = document.querySelector('.booking-dock-sentinel');
const bookingForm = bookingHome?.querySelector('.booking-bar');
const highlights = document.querySelector('.highlights');
const siteHeader = document.querySelector('.site-header');
const bookingDockExitDuration = 260;
let bookingPhase = 'home';
let bookingDockTimer = 0;
let bookingRelocationTimer = 0;
let bookingMorphGeometry = null;
const isMobileBookingViewport = () => window.matchMedia('(max-width: 600px)').matches;

const {
  getMorphProgress,
  getSummaryProgress,
  getSummaryCoverProgress,
  getHandoffScroll,
  getCenteredOffset,
  shouldSuspendStickyHero,
  interpolateBookingMetrics,
  lerp,
} = window.BookingMorph || {};

function resetBookingRelocation() {
  clearTimeout(bookingRelocationTimer);
  bookingForm?.classList.remove('is-relocating');
  bookingForm?.style.removeProperty('transform');
  bookingForm?.style.removeProperty('opacity');
}

function animateBookingRelocation(fromRect, fromHidden = false) {
  if (!bookingForm || prefersReducedMotion) return resetBookingRelocation();
  const toRect = bookingForm.getBoundingClientRect();
  const deltaX = fromRect ? fromRect.left - toRect.left : 0;
  const deltaY = fromRect ? fromRect.top - toRect.top : -12;
  bookingForm.classList.add('is-relocating');
  bookingForm.style.transform = fromHidden ? 'translate3d(0,-12px,0) scale(.985)' : `translate3d(${deltaX}px,${deltaY}px,0)`;
  bookingForm.style.opacity = fromHidden ? '0' : '1';
  void bookingForm.offsetWidth;
  requestAnimationFrame(() => {
    bookingForm.style.transform = 'translate3d(0,0,0) scale(1)';
    bookingForm.style.opacity = '1';
  });
  bookingRelocationTimer = setTimeout(resetBookingRelocation, 520);
}

function finishBookingExit() {
  if (bookingPhase !== 'past' || !bookingHome || !bookingForm || !bookingDock) return;
  bookingHome.append(bookingForm);
  bookingDock.classList.remove('is-active', 'is-leaving');
  bookingDock.classList.add('is-collapsed');
  bookingDock.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('booking-is-docked');
  resetBookingRelocation();
}

function setBookingPhase(nextPhase) {
  if (!bookingDock || !bookingHome || !bookingForm || nextPhase === bookingPhase) return;
  const previousPhase = bookingPhase;
  clearTimeout(bookingDockTimer);
  bookingPhase = nextPhase;

  if (nextPhase === 'dock') {
    bookingDock.classList.remove('is-leaving', 'is-collapsed');
    bookingDock.append(bookingForm);
    bookingDock.classList.add('is-active');
    bookingDock.setAttribute('aria-hidden', 'false');
    document.body.classList.add('booking-is-docked');
    document.body.classList.remove('booking-is-morphing');
    if (previousPhase === 'past') animateBookingRelocation(null, true);
    else resetBookingRelocation();
    document.dispatchEvent(new CustomEvent('booking:dockchange', { detail: { docked: true } }));
    return;
  }

  document.dispatchEvent(new CustomEvent('booking:dockchange', { detail: { docked: false } }));
  if (nextPhase === 'past' && previousPhase === 'dock') {
    bookingDock.classList.add('is-leaving');
    const completeExit = () => finishBookingExit();
    if (prefersReducedMotion) completeExit();
    else bookingDockTimer = setTimeout(completeExit, bookingDockExitDuration);
    return;
  }

  if (nextPhase === 'past') {
    bookingHome.append(bookingForm);
    bookingDock.classList.remove('is-active', 'is-leaving');
    bookingDock.classList.add('is-collapsed');
    bookingDock.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('booking-is-docked', 'booking-is-morphing');
    resetBookingRelocation();
    return;
  }

  bookingHome.append(bookingForm);
  bookingDock.classList.remove('is-active', 'is-leaving', 'is-collapsed');
  bookingDock.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('booking-is-docked');
  resetBookingRelocation();
}

function measureBookingMorph() {
  if (!bookingDock || !bookingSentinel || !bookingForm || !getHandoffScroll) return null;
  const viewportWidth = window.innerWidth;
  const layoutViewportWidth = document.documentElement.clientWidth;
  const isMobile = viewportWidth <= 600;
  const isTablet = viewportWidth <= 900;
  const sentinelRect = bookingSentinel.getBoundingClientRect();
  const dockRect = bookingDock.getBoundingClientRect();
  const dockStyle = getComputedStyle(bookingDock);
  const dockTopSpace = parseFloat(dockStyle.getPropertyValue('--booking-dock-top-space')) || (isMobile ? 14 : 24);
  const dockInlineSpace = (parseFloat(dockStyle.paddingLeft) || 0) + (parseFloat(dockStyle.paddingRight) || 0);
  const dockContentWidth = Math.max(0, bookingDock.clientWidth - dockInlineSpace);
  const targetWidth = isMobile ? dockContentWidth : Math.min(920, dockContentWidth - 32);
  const startHeight = isMobile ? 136 : isTablet ? 78 : 95;
  const targetHeight = isMobile ? 68 : 72;
  const startPaddingBlock = isMobile ? 14 : 10;
  const startPaddingInline = isMobile ? 14 : 12;
  const targetPaddingBlock = 8;
  const targetPaddingInline = isMobile ? 8 : 10;
  const startSearchHeight = isMobile ? 46 : 52;
  const targetSearchHeight = 50;
  const startButtonWidth = isMobile ? Math.max(100, (sentinelRect.width - (startPaddingInline * 2)) / 2) : 128;
  const targetButtonWidth = isMobile ? 100 : 128;
  const startButtonTop = startHeight - startPaddingBlock - startSearchHeight;
  const targetButtonTop = (targetHeight - targetSearchHeight) / 2;
  const dockDocumentTop = dockRect.top + window.scrollY;
  const handoffScroll = getHandoffScroll({
    dockDocumentTop,
    dockTopSpace,
    heroBarBottom: sentinelRect.bottom,
    targetHeight,
  });

  bookingDock.style.setProperty('--booking-dock-height', `${targetHeight}px`);
  return {
    isMobile,
    heroBarBottom: sentinelRect.bottom,
    layoutViewportWidth,
    dockTopSpace,
    dockDocumentTop,
    handoffScroll,
    start: {
      width: sentinelRect.width,
      height: startHeight,
      paddingBlock: startPaddingBlock,
      paddingInline: startPaddingInline,
      fieldPadding: isMobile ? 0 : 22,
      searchHeight: startSearchHeight,
      backgroundAlpha: 0.9,
      shadowAlpha: 0.22,
    },
    target: {
      width: targetWidth,
      height: targetHeight,
      paddingBlock: targetPaddingBlock,
      paddingInline: targetPaddingInline,
      fieldPadding: isMobile ? 0 : 18,
      searchHeight: targetSearchHeight,
      backgroundAlpha: 0.98,
      shadowAlpha: 0.2,
    },
    startButtonWidth,
    targetButtonWidth,
    targetButtonShift: targetButtonTop - startButtonTop,
  };
}

function applyBookingMorph(progress) {
  if (!bookingForm || !bookingMorphGeometry || !interpolateBookingMetrics || !lerp) return;
  const metrics = interpolateBookingMetrics(bookingMorphGeometry.start, bookingMorphGeometry.target, progress);
  const summaryProgress = bookingMorphGeometry.isMobile && getSummaryProgress ? getSummaryProgress(progress) : 0;
  const summaryCoverProgress = getSummaryCoverProgress ? getSummaryCoverProgress(summaryProgress) : 0;
  const values = {
    '--booking-morph-progress': progress.toFixed(4),
    '--booking-morph-width': `${metrics.width.toFixed(2)}px`,
    '--booking-morph-height': `${metrics.height.toFixed(2)}px`,
    '--booking-morph-top': `${(bookingMorphGeometry.heroBarBottom - metrics.height).toFixed(2)}px`,
    '--booking-morph-left': `${getCenteredOffset(bookingMorphGeometry.layoutViewportWidth, metrics.width).toFixed(2)}px`,
    '--booking-morph-padding-block': `${metrics.paddingBlock.toFixed(2)}px`,
    '--booking-morph-padding-inline': `${metrics.paddingInline.toFixed(2)}px`,
    '--booking-field-padding': `${metrics.fieldPadding.toFixed(2)}px`,
    '--booking-search-height': `${metrics.searchHeight.toFixed(2)}px`,
    '--booking-background-alpha': metrics.backgroundAlpha.toFixed(4),
    '--booking-shadow-alpha': metrics.shadowAlpha.toFixed(4),
    '--booking-summary-progress': summaryProgress.toFixed(4),
    '--booking-summary-cover-progress': summaryCoverProgress.toFixed(4),
    '--booking-button-width': `${lerp(bookingMorphGeometry.startButtonWidth, bookingMorphGeometry.targetButtonWidth, summaryProgress).toFixed(2)}px`,
    '--booking-button-shift-y': `${lerp(0, bookingMorphGeometry.targetButtonShift, summaryProgress).toFixed(2)}px`,
  };
  Object.entries(values).forEach(([property, value]) => bookingForm.style.setProperty(property, value));
  const isMorphing = !prefersReducedMotion && progress > 0 && progress < 1;
  document.body.classList.toggle('booking-is-morphing', isMorphing);
  if (isMorphing && bookingForm.parentElement !== document.body) document.body.append(bookingForm);
  else if (progress === 0 && bookingPhase === 'home' && bookingForm.parentElement !== bookingHome) bookingHome.append(bookingForm);
}

if (curtainHero) {
  let curtainFrame = 0;
  let heroCoverStart = highlights?.getBoundingClientRect().top + window.scrollY || curtainHero.offsetHeight;
  let heroResumeScroll = heroCoverStart + window.innerHeight;
  let heroIsSettled = false;

  const measureHeroRange = () => {
    heroCoverStart = highlights?.getBoundingClientRect().top + window.scrollY || curtainHero.offsetHeight;
    heroResumeScroll = heroCoverStart + window.innerHeight;
    heroIsSettled = false;
  };

  const updateHeroCurtain = () => {
    curtainFrame = 0;
    const isMobile = isMobileBookingViewport();
    const coverStart = heroCoverStart;
    heroIsSettled = window.scrollY > heroResumeScroll;
    curtainHero.classList.toggle(
      'is-render-suspended',
      shouldSuspendStickyHero?.({ scrollY: window.scrollY, coverStart, isMobile }) ?? false,
    );
    if (!prefersReducedMotion) {
      const curtainDistance = window.innerHeight * 0.75;
      const progress = Math.min(1, Math.max(0, window.scrollY / curtainDistance));

      curtainHero.style.setProperty('--hero-curtain-shade', (progress * 0.4).toFixed(4));
    }

    if (bookingDock && bookingHome && bookingSentinel && bookingForm && highlights && getMorphProgress) {
      if (isMobile) {
        if (bookingPhase !== 'home' || bookingMorphGeometry || document.body.classList.contains('booking-is-docked')) {
          clearTimeout(bookingDockTimer);
          bookingPhase = 'home';
          bookingMorphGeometry = null;
          document.body.classList.remove('booking-is-morphing', 'booking-is-docked');
          bookingDock.classList.remove('is-active', 'is-leaving', 'is-collapsed');
          bookingDock.setAttribute('aria-hidden', 'true');
          resetBookingRelocation();
        }
        if (!document.body.classList.contains('has-booking-mobile-panel') && bookingForm.parentElement !== bookingHome) bookingHome.append(bookingForm);
        return;
      }
      if (!bookingMorphGeometry) bookingMorphGeometry = measureBookingMorph();
      if (!bookingMorphGeometry) return;
      const headerHeight = siteHeader?.offsetHeight || 0;
      const dockInset = bookingMorphGeometry.dockTopSpace;
      const dismissPoint = highlights.offsetTop + dockInset - headerHeight;
      const progress = prefersReducedMotion
        ? (window.scrollY >= bookingMorphGeometry.handoffScroll ? 1 : 0)
        : getMorphProgress(window.scrollY, bookingMorphGeometry.handoffScroll);
      const nextPhase = window.scrollY >= dismissPoint
        ? 'past'
        : window.scrollY >= bookingMorphGeometry.handoffScroll
          ? 'dock'
          : 'home';

      if (nextPhase === 'home' && bookingPhase === 'dock') setBookingPhase('home');
      applyBookingMorph(progress);
      setBookingPhase(nextPhase);
    }
  };

  const updateHeaderHeight = () => {
    if (siteHeader) document.documentElement.style.setProperty('--site-header-height', `${siteHeader.offsetHeight}px`);
  };

  const scheduleHeroCurtain = () => {
    if (heroIsSettled && window.scrollY > heroResumeScroll) return;
    if (!curtainFrame) curtainFrame = requestAnimationFrame(updateHeroCurtain);
  };

  window.addEventListener('scroll', scheduleHeroCurtain, { passive: true });
  window.addEventListener('resize', () => { bookingMorphGeometry = null; measureHeroRange(); updateHeaderHeight(); scheduleHeroCurtain(); });
  window.addEventListener('load', () => { bookingMorphGeometry = null; measureHeroRange(); updateHeaderHeight(); scheduleHeroCurtain(); });
  document.addEventListener('site:scrollrestored', scheduleHeroCurtain);
  updateHeaderHeight();
  updateHeroCurtain();
}

if ('IntersectionObserver' in window && !prefersReducedMotion && !isRestoredNavigation) {
  document.documentElement.classList.add('scroll-reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const repeatReveal = entry.target.hasAttribute('data-reveal-repeat');
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        if (!repeatReveal) revealObserver.unobserve(entry.target);
      } else if (repeatReveal) {
        entry.target.classList.remove('is-visible');
      }
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -4% 0px' });

  revealItems.forEach((item, index) => {
    if (!item.style.getPropertyValue('--reveal-delay')) {
      item.style.setProperty('--reveal-delay', item.classList.contains('highlight') ? `${index * 70}ms` : '0ms');
    }
    revealObserver.observe(item);
  });
}

if (chaletArrivalCards.length) {
  document.documentElement.classList.add('chalet-motion');
  let arrivalFrame = 0;
  const cardTops = new Array(chaletArrivalCards.length);
  const { getCardViewportTop, getArrivalAction } = window.ChaletArrival;

  const updateChaletArrival = () => {
    arrivalFrame = 0;
    chaletArrivalCards.forEach((card, index) => { cardTops[index] = getCardViewportTop(card); });
    chaletArrivalCards.forEach((card, index) => {
      const action = getArrivalAction(cardTops[index], window.innerHeight);
      if (action === 'arrive') card.classList.add('is-arriving');
      else if (action === 'reset') card.classList.remove('is-arriving');
    });
  };

  const scheduleChaletArrival = () => {
    if (!arrivalFrame) arrivalFrame = requestAnimationFrame(updateChaletArrival);
  };

  const chaletSection = document.querySelector('.chalets');
  if ('IntersectionObserver' in window && chaletSection) {
    const proximityObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener('scroll', scheduleChaletArrival, { passive: true });
      } else {
        window.removeEventListener('scroll', scheduleChaletArrival);
      }
      scheduleChaletArrival();
    }, { rootMargin: '800px 0px 800px 0px' });
    proximityObserver.observe(chaletSection);
  } else {
    window.addEventListener('scroll', scheduleChaletArrival, { passive: true });
  }
  window.addEventListener('resize', scheduleChaletArrival);
  window.addEventListener('load', scheduleChaletArrival);
  document.addEventListener('site:scrollrestored', scheduleChaletArrival);
  updateChaletArrival();
}

const aboutFacts = document.querySelector('.about-quinta-facts');
if ('IntersectionObserver' in window && aboutFacts && !prefersReducedMotion) {
  document.documentElement.classList.add('about-facts-reveal');
  const aboutFigure = aboutFacts.closest('.about-quinta-visual');
  const factsObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= 0.6) {
        aboutFigure.classList.add('facts-visible');
      } else if (!entry.isIntersecting) {
        aboutFigure.classList.remove('facts-visible');
      }
    }
  }, { threshold: [0, 0.6], rootMargin: '0px 0px -12% 0px' });

  factsObserver.observe(aboutFacts);
}
