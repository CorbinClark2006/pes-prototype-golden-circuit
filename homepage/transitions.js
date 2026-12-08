const root = document.querySelector('#pes-home-content');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

if (root && 'IntersectionObserver' in window) {
  const targets = root.querySelectorAll([
    '.pes-division', '.pes-site-nav', '.pes-section-heading', '.pes-solution',
    '.pes-network-grid > div', '.pes-mission-grid > *', '.pes-mission-audiences',
    '.pes-process > h2', '.pes-process-steps > li', '#pes-resources h2',
    '.pes-resource-list > a', '.pes-sales-intro', '.pes-sales-actions',
    '.pes-sales > .pes-home-note', '.pes-direct-contact', '.pes-locations > div',
    '.pes-footer-top', '.pes-footer-grid > *', '.pes-footer-bottom',
  ].join(','));
  const entered = new WeakSet();
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      entered.add(target);
      target.classList.add('pes-enter');
      const finish = (event) => {
        // Child reveals also fire animationend; only the entrance on the target itself ends the state.
        if (event.target !== target) return;
        target.removeEventListener('animationend', finish);
        target.classList.remove('pes-enter');
      };
      target.addEventListener('animationend', finish);
    }
  }, { threshold: 0.08 });

  const updateMotion = () => {
    observer.disconnect();
    for (const target of targets) {
      target.classList.remove('pes-enter');
      if (!motion.matches && !entered.has(target)) observer.observe(target);
    }
  };
  motion.addEventListener('change', updateMotion);
  root.addEventListener('focusin', ({ target }) => {
    for (const element of targets) {
      if (element.contains(target)) {
        observer.unobserve(element);
        entered.add(element);
        element.classList.remove('pes-enter');
      }
    }
  });
  addEventListener('pagehide', () => observer.disconnect());
  addEventListener('pageshow', updateMotion);
  updateMotion();
}
