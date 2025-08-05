const THEME_KEY = 'asadullah-theme';
const ACCENT_KEY = 'asadullah-accent';

export const ACCENTS = [
  { id: 'terracotta', label: 'Terracotta' },
  { id: 'sage', label: 'Sage' },
  { id: 'cobalt', label: 'Cobalt' }
];

export function initPreferences() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : prefersDark ? 'dark' : 'light';

  const savedAccent = localStorage.getItem(ACCENT_KEY);
  const accent = ACCENTS.some((item) => item.id === savedAccent) ? savedAccent : 'terracotta';

  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.accent = accent;

  return { theme, accent };
}

export function getTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function setAccent(accentId) {
  if (!ACCENTS.some((item) => item.id === accentId)) return;
  document.documentElement.dataset.accent = accentId;
  localStorage.setItem(ACCENT_KEY, accentId);

  document.querySelectorAll('[data-set-accent]').forEach((btn) => {
    const active = btn.dataset.setAccent === accentId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

/**
 * Toggles light/dark mode with a radial View Transition anchored to the trigger button.
 */
export function toggleTheme(triggerEl) {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const applyTheme = () => {
    document.documentElement.dataset.theme = next;
    localStorage.setItem(THEME_KEY, next);
    const label = document.querySelector('[data-theme-label]');
    if (label) {
      label.textContent = next === 'dark' ? 'Obsidian' : 'Ivory';
    }
  };

  if (reducedMotion || typeof document.startViewTransition !== 'function') {
    applyTheme();
    return next;
  }

  const rect = triggerEl ? triggerEl.getBoundingClientRect() : null;
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 48;
  const y = rect ? rect.top + rect.height / 2 : 32;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const transition = document.startViewTransition(() => {
    applyTheme();
  });

  transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`
        ]
      },
      {
        duration: 520,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        pseudoElement: '::view-transition-new(root)'
      }
    );
  }).catch(() => {});

  return next;
}
