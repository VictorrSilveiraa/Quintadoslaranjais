const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealItems = document.querySelectorAll('[data-reveal]');
const chaletArrivalCards = document.querySelectorAll('.chalets-grid .chalet-card[data-chalet-arrival]');

if ('IntersectionObserver' in window && !prefersReducedMotion) {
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
    item.style.setProperty('--reveal-delay', `${(index % 4) * 90}ms`);
    revealObserver.observe(item);
  });
}

if (chaletArrivalCards.length) {
  document.documentElement.classList.add('chalet-motion');
  let arrivalFrame = 0;
  const cardTops = new Array(chaletArrivalCards.length);

  const updateChaletArrival = () => {
    arrivalFrame = 0;
    const trigger = window.innerHeight * 0.72;
    const reset = window.innerHeight + 24;

    const scrollY = window.scrollY;
    chaletArrivalCards.forEach((card, index) => { cardTops[index] = card.offsetTop - scrollY; });
    chaletArrivalCards.forEach((card, index) => {
      const top = cardTops[index];
      if (top <= trigger) card.classList.add('is-arriving');
      else if (top > reset) card.classList.remove('is-arriving');
    });
  };

  const scheduleChaletArrival = () => {
    if (!arrivalFrame) arrivalFrame = requestAnimationFrame(updateChaletArrival);
  };

  window.addEventListener('scroll', scheduleChaletArrival, { passive: true });
  window.addEventListener('resize', scheduleChaletArrival);
  window.addEventListener('load', scheduleChaletArrival);
  updateChaletArrival();
}

const aboutFacts = document.querySelector('.about-quinta-facts');
if ('IntersectionObserver' in window && aboutFacts) {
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
