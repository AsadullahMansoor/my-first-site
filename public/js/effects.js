/**
 * Motion & interaction layer:
 * - Masked hero entrance
 * - Scroll progress hairline & active section tracking
 * - Subtle pointer ambient wash + precision cursor with contextual pill labels
 * - Gentle magnetic pull on primary interactive controls
 */
export function initEffects() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  // Trigger hero line-mask reveal after first paint
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.body.classList.add('is-ready');
    });
  });

  // Scroll progress hairline
  const updateScrollProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));
  };
  updateScrollProgress();
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  window.addEventListener('resize', updateScrollProgress, { passive: true });

  // Reveal blocks on scroll
  const revealNodes = document.querySelectorAll('[data-reveal]');
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    revealNodes.forEach((node) => revealObserver.observe(node));
  }

  // Active nav link tracking
  const sections = document.querySelectorAll('section[id], footer[id]');
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.dataset.section === id);
          });
        }
      },
      { rootMargin: '-38% 0px -52% 0px' }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  if (reducedMotion || !finePointer) {
    return;
  }

  // Desktop fine-pointer enhancements
  document.documentElement.classList.add('has-fine-pointer');
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  const labelEl = document.querySelector('.cursor-label');

  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let ringX = targetX;
  let ringY = targetY;
  let pointerVisible = false;

  const setCursorVisible = (visible) => {
    pointerVisible = visible;
    if (dot) dot.style.opacity = visible ? '1' : '0';
    if (ring) ring.style.opacity = visible ? '1' : '0';
  };

  window.addEventListener(
    'pointermove',
    (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!pointerVisible) setCursorVisible(true);

      document.documentElement.style.setProperty('--mx', `${targetX}px`);
      document.documentElement.style.setProperty('--my', `${targetY}px`);

      if (dot) {
        dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }

      const target = event.target instanceof Element ? event.target.closest('a, button, [data-cursor]') : null;
      if (ring && labelEl) {
        const cursorText = target?.getAttribute('data-cursor') || '';
        ring.classList.toggle('is-hovered', Boolean(target));
        ring.classList.toggle('is-labeled', Boolean(cursorText));
        labelEl.textContent = cursorText;
      }
    },
    { passive: true }
  );

  document.addEventListener('mouseleave', () => setCursorVisible(false));
  document.addEventListener('mouseenter', () => setCursorVisible(true));

  const animateRing = () => {
    ringX += (targetX - ringX) * 0.16;
    ringY += (targetY - ringY) * 0.16;
    if (ring) {
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    }
    requestAnimationFrame(animateRing);
  };
  requestAnimationFrame(animateRing);

  // Subtle magnetic pull
  document.querySelectorAll('[data-magnetic]').forEach((node) => {
    node.addEventListener('pointermove', (event) => {
      const rect = node.getBoundingClientRect();
      const offsetX = ((event.clientX - rect.left) / rect.width - 0.5) * 9;
      const offsetY = ((event.clientY - rect.top) / rect.height - 0.5) * 7;
      node.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0)`;
    });

    node.addEventListener('pointerleave', () => {
      node.style.transform = '';
    });
  });
}
