import { PROFILE } from '/data/profile.js';
import { el, showToast } from '/js/dom.js';
import { ACCENTS, getTheme, initPreferences, setAccent, toggleTheme } from '/js/theme.js';
import { startClock } from '/js/clock.js';
import { initEffects } from '/js/effects.js';

let activeModalCleanup = null;

function closeNoteModal() {
  if (typeof activeModalCleanup === 'function') {
    activeModalCleanup();
    activeModalCleanup = null;
  }
}

function openNoteModal(entry, triggerEl) {
  closeNoteModal();
  const root = document.getElementById('note-modal-root');
  if (!root) return;

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      closeNoteModal();
    }
  };

  const closeBtn = el(
    'button',
    {
      type: 'button',
      className: 'note-close-btn',
      'aria-label': 'Close note',
      onClick: closeNoteModal
    },
    'Esc · Close'
  );

  const backdrop = el(
    'div',
    {
      className: 'note-backdrop',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'note-dialog-title',
      onClick: (event) => {
        if (event.target === backdrop) closeNoteModal();
      }
    },
    el(
      'article',
      { className: 'note-dialog' },
      el(
        'div',
        { className: 'note-dialog-head' },
        el('span', { className: 'note-dialog-meta' }, `${entry.date} · ${entry.readTime}`),
        closeBtn
      ),
      el('h2', { id: 'note-dialog-title', className: 'note-dialog-title' }, entry.title),
      el(
        'div',
        { className: 'note-dialog-body' },
        entry.body.map((paragraph) => el('p', {}, paragraph))
      )
    )
  );

  root.replaceChildren(backdrop);
  document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', onKeyDown);
  closeBtn.focus();

  activeModalCleanup = () => {
    document.removeEventListener('keydown', onKeyDown);
    document.body.style.overflow = '';
    root.replaceChildren();
    if (triggerEl && typeof triggerEl.focus === 'function') {
      triggerEl.focus();
    }
  };
}

async function copyEmail(badgeEl) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(PROFILE.email);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = PROFILE.email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.append(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }

    if (badgeEl) {
      badgeEl.textContent = 'Copied ✓';
      window.setTimeout(() => {
        badgeEl.textContent = 'Copy';
      }, 2000);
    }
    showToast(`Copied ${PROFILE.email}`);
  } catch {
    showToast(PROFILE.email);
  }
}

function buildTopbar(clockRef) {
  const themeBtn = el(
    'button',
    {
      type: 'button',
      className: 'theme-toggle',
      dataset: { cursor: 'Theme', magnetic: '' },
      'aria-label': 'Toggle light and dark theme',
      onClick: (event) => toggleTheme(event.currentTarget)
    },
    el('span', { className: 'theme-toggle-swatch', 'aria-hidden': 'true' }),
    el('span', { dataset: { themeLabel: '' } }, getTheme() === 'dark' ? 'Obsidian' : 'Ivory')
  );

  const navItems = [
    { id: 'perspective', label: 'Perspective' },
    { id: 'craft', label: 'Craft' },
    { id: 'notes', label: 'Notes' },
    { id: 'contact', label: 'Contact' }
  ];

  const clockEl = el('span', { className: 'live-clock' }, 'LHE · --:--:-- PKT');
  clockRef.current = clockEl;

  return el(
    'header',
    { className: 'topbar' },
    el(
      'div',
      { className: 'container topbar-inner' },
      el(
        'a',
        { href: '#top', className: 'brand', dataset: { cursor: 'Top' } },
        el('span', { className: 'brand-mark', 'aria-hidden': 'true' }, PROFILE.monogram),
        el('span', {}, PROFILE.name)
      ),
      el(
        'nav',
        { className: 'topbar-nav', 'aria-label': 'Primary' },
        navItems.map((item) =>
          el(
            'a',
            {
              href: `#${item.id}`,
              className: 'nav-link',
              dataset: { section: item.id }
            },
            item.label
          )
        )
      ),
      el(
        'div',
        { className: 'topbar-controls' },
        el(
          'div',
          { className: 'live-clock', title: 'Local time in Lahore, Pakistan' },
          el('span', { className: 'status-dot', 'aria-hidden': 'true' }),
          clockEl
        ),
        themeBtn
      )
    )
  );
}

function buildHero() {
  const { hero } = PROFILE;
  return el(
    'section',
    { id: 'top', className: 'hero' },
    el(
      'div',
      { className: 'container' },
      el(
        'div',
        { className: 'hero-meta-row' },
        el('span', { className: 'eyebrow' }, hero.eyebrow),
        el('span', { className: 'availability-pill' }, PROFILE.availability)
      ),
      el(
        'h1',
        { className: 'hero-title' },
        el('span', { className: 'line-mask' }, el('span', { className: 'line-inner', style: { '--delay': '40ms' } }, hero.headlineTop)),
        el(
          'span',
          { className: 'line-mask' },
          el('span', { className: 'line-inner', style: { '--delay': '130ms' } }, el('em', {}, hero.headlineAccent))
        ),
        el('span', { className: 'line-mask' }, el('span', { className: 'line-inner', style: { '--delay': '220ms' } }, hero.headlineBottom))
      ),
      el(
        'div',
        { className: 'hero-bottom' },
        el('p', { className: 'hero-lead', dataset: { reveal: '' }, style: { '--reveal-delay': '180ms' } }, hero.lead),
        el(
          'div',
          { className: 'hero-actions', dataset: { reveal: '' }, style: { '--reveal-delay': '240ms' } },
          el(
            'a',
            {
              href: '#contact',
              className: 'btn btn-primary',
              dataset: { cursor: 'Write', magnetic: '' }
            },
            'Get in touch →'
          ),
          el(
            'a',
            {
              href: '#notes',
              className: 'btn btn-ghost',
              dataset: { cursor: 'Read', magnetic: '' }
            },
            'Field notes ↓'
          )
        )
      )
    )
  );
}

function buildPerspective() {
  const { about } = PROFILE;
  return el(
    'section',
    { id: 'perspective', className: 'section' },
    el(
      'div',
      { className: 'container editorial-grid' },
      el(
        'aside',
        { className: 'section-aside', dataset: { reveal: '' } },
        el('span', { className: 'section-index' }, about.index),
        el('h2', { className: 'section-heading' }, about.heading),
        el('blockquote', { className: 'marginalia' }, about.marginalia)
      ),
      el(
        'div',
        { dataset: { reveal: '' }, style: { '--reveal-delay': '90ms' } },
        el(
          'div',
          { className: 'prose-stack' },
          about.paragraphs.map((text) => el('p', {}, text))
        ),
        el(
          'dl',
          { className: 'facts-ledger' },
          about.facts.map((fact) =>
            el(
              'div',
              { className: 'fact-row' },
              el('dt', { className: 'fact-label' }, fact.label),
              el('dd', { className: 'fact-value', style: { margin: 0 } }, fact.value)
            )
          )
        )
      )
    )
  );
}

function buildCraft() {
  const { craft } = PROFILE;
  const itemNodes = [];

  const list = el(
    'div',
    { className: 'discipline-list', dataset: { reveal: '' }, style: { '--reveal-delay': '90ms' } },
    craft.disciplines.map((item, idx) => {
      const isDefaultOpen = idx === 0;
      const panelId = `craft-panel-${item.num}`;

      const trigger = el(
        'button',
        {
          type: 'button',
          className: 'discipline-trigger',
          'aria-expanded': String(isDefaultOpen),
          'aria-controls': panelId,
          dataset: { cursor: 'Toggle' }
        },
        el('span', { className: 'discipline-num' }, item.num),
        el(
          'span',
          { className: 'discipline-main' },
          el('span', { className: 'discipline-title' }, item.title),
          el('span', { className: 'discipline-summary' }, item.summary)
        ),
        el('span', { className: 'discipline-plus', 'aria-hidden': 'true' }, '+')
      );

      const wrapper = el(
        'div',
        { className: `discipline-item${isDefaultOpen ? ' is-open' : ''}` },
        trigger,
        el(
          'div',
          { id: panelId, className: 'discipline-panel' },
          el(
            'div',
            { className: 'discipline-panel-inner' },
            el(
              'div',
              { className: 'discipline-panel-content' },
              el('p', { className: 'discipline-detail' }, item.detail),
              el(
                'div',
                { className: 'tag-row' },
                item.tags.map((tag) => el('span', { className: 'tag-chip' }, tag))
              )
            )
          )
        )
      );

      trigger.addEventListener('click', () => {
        const opening = !wrapper.classList.contains('is-open');
        itemNodes.forEach(({ node, btn }) => {
          node.classList.remove('is-open');
          btn.setAttribute('aria-expanded', 'false');
        });
        if (opening) {
          wrapper.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });

      itemNodes.push({ node: wrapper, btn: trigger });
      return wrapper;
    })
  );

  return el(
    'section',
    { id: 'craft', className: 'section' },
    el(
      'div',
      { className: 'container editorial-grid' },
      el(
        'aside',
        { className: 'section-aside', dataset: { reveal: '' } },
        el('span', { className: 'section-index' }, craft.index),
        el('h2', { className: 'section-heading' }, craft.heading),
        el('p', { className: 'section-intro' }, craft.intro)
      ),
      list
    )
  );
}

function buildNotes() {
  const { notes } = PROFILE;
  return el(
    'section',
    { id: 'notes', className: 'section' },
    el(
      'div',
      { className: 'container editorial-grid' },
      el(
        'aside',
        { className: 'section-aside', dataset: { reveal: '' } },
        el('span', { className: 'section-index' }, notes.index),
        el('h2', { className: 'section-heading' }, notes.heading),
        el('p', { className: 'section-intro' }, notes.intro)
      ),
      el(
        'div',
        { className: 'notes-list', dataset: { reveal: '' }, style: { '--reveal-delay': '90ms' } },
        notes.entries.map((entry) => {
          const btn = el(
            'button',
            {
              type: 'button',
              className: 'note-row',
              dataset: { cursor: 'Read' },
              onClick: (event) => openNoteModal(entry, event.currentTarget)
            },
            el('span', { className: 'note-date' }, `${entry.date} · ${entry.readTime}`),
            el(
              'span',
              { className: 'note-body-preview' },
              el('span', { className: 'note-title' }, entry.title),
              el('span', { className: 'note-excerpt' }, entry.excerpt)
            ),
            el('span', { className: 'note-arrow', 'aria-hidden': 'true' }, 'Read →')
          );
          return btn;
        })
      )
    )
  );
}

function buildContact(copyBadgeRef) {
  const { contact } = PROFILE;
  const copyBadge = el('span', { className: 'copy-badge' }, 'Copy');
  copyBadgeRef.current = copyBadge;

  const currentAccent = document.documentElement.dataset.accent || 'terracotta';

  return el(
    'footer',
    { id: 'contact', className: 'contact-section' },
    el(
      'div',
      { className: 'container' },
      el(
        'div',
        { className: 'contact-grid', dataset: { reveal: '' } },
        el(
          'div',
          {},
          el('span', { className: 'section-index' }, contact.index),
          el('h2', { className: 'contact-heading' }, contact.heading),
          el('p', { className: 'contact-subtext' }, contact.subtext)
        ),
        el(
          'div',
          { className: 'contact-box' },
          el(
            'button',
            {
              type: 'button',
              className: 'email-copy-btn',
              dataset: { cursor: 'Copy', magnetic: '' },
              onClick: () => copyEmail(copyBadge)
            },
            el('span', {}, PROFILE.email),
            copyBadge
          ),
          el(
            'div',
            { className: 'social-row' },
            PROFILE.links.map((link) =>
              el(
                'a',
                {
                  href: link.href,
                  className: 'social-link',
                  target: link.external ? '_blank' : undefined,
                  rel: link.external ? 'noreferrer noopener' : undefined,
                  dataset: { cursor: link.external ? 'Open' : 'Mail' }
                },
                `${link.label} ↗`
              )
            )
          )
        )
      ),
      el(
        'div',
        { className: 'colophon' },
        el('span', {}, `© ${new Date().getFullYear()} ${PROFILE.name} · ${PROFILE.location}`),
        el(
          'div',
          { className: 'accent-switcher', role: 'group', 'aria-label': 'Ink accent color' },
          el('span', { className: 'accent-label' }, 'Ink'),
          ACCENTS.map((item) =>
            el('button', {
              type: 'button',
              className: `accent-swatch${item.id === currentAccent ? ' is-active' : ''}`,
              title: item.label,
              'aria-label': `Use ${item.label} accent`,
              'aria-pressed': String(item.id === currentAccent),
              dataset: { setAccent: item.id },
              onClick: () => setAccent(item.id)
            })
          )
        ),
        el(
          'div',
          { className: 'kbd-hints', 'aria-label': 'Keyboard shortcuts' },
          el('span', {}, el('kbd', {}, 'T'), ' Theme'),
          el('span', {}, el('kbd', {}, 'C'), ' Copy email'),
          el('span', {}, el('kbd', {}, '1–4'), ' Jump')
        )
      )
    )
  );
}

function registerShortcuts(copyBadgeRef) {
  const sectionMap = {
    1: 'perspective',
    2: 'craft',
    3: 'notes',
    4: 'contact'
  };

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = event.target instanceof Element ? event.target.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (document.getElementById('note-modal-root')?.children.length) return;

    const key = event.key.toLowerCase();
    if (key === 't') {
      toggleTheme(document.querySelector('.theme-toggle'));
    } else if (key === 'c') {
      copyEmail(copyBadgeRef.current);
    } else if (sectionMap[key]) {
      document.getElementById(sectionMap[key])?.scrollIntoView({ behavior: 'smooth' });
    }
  });
}

const PROJECT_GRAPHICS = [
  `<svg viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="24" y="24" width="76" height="72" rx="8" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.5"/>
    <circle cx="62" cy="52" r="10" stroke="var(--accent)" stroke-width="2"/>
    <line x1="44" y1="76" x2="80" y2="76" stroke="currentColor" stroke-opacity="0.35" stroke-width="2" stroke-linecap="round"/>
    <path d="M100 60 H148" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="4 4"/>
    <rect x="148" y="24" width="148" height="72" rx="8" fill="var(--bg)" stroke="currentColor" stroke-opacity="0.2" stroke-width="1.5"/>
    <line x1="164" y1="44" x2="220" y2="44" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="164" y1="60" x2="274" y2="60" stroke="currentColor" stroke-opacity="0.3" stroke-width="2" stroke-linecap="round"/>
    <line x1="164" y1="76" x2="250" y2="76" stroke="currentColor" stroke-opacity="0.2" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  `<svg viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="24" y="18" width="272" height="84" rx="8" fill="var(--bg)" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.5"/>
    <circle cx="42" cy="34" r="3.5" fill="var(--accent)"/>
    <circle cx="54" cy="34" r="3.5" fill="currentColor" fill-opacity="0.25"/>
    <circle cx="66" cy="34" r="3.5" fill="currentColor" fill-opacity="0.25"/>
    <line x1="24" y1="48" x2="296" y2="48" stroke="currentColor" stroke-opacity="0.14"/>
    <line x1="42" y1="66" x2="136" y2="66" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="148" y1="66" x2="220" y2="66" stroke="currentColor" stroke-opacity="0.25" stroke-width="2" stroke-linecap="round"/>
    <line x1="42" y1="82" x2="196" y2="82" stroke="currentColor" stroke-opacity="0.2" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  `<svg viewBox="0 0 320 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="28" y="22" width="80" height="76" rx="8" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.5"/>
    <rect x="120" y="22" width="80" height="76" rx="8" stroke="var(--accent)" stroke-opacity="0.65" stroke-width="1.5"/>
    <rect x="212" y="22" width="80" height="76" rx="8" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.5"/>
    <circle cx="68" cy="60" r="14" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.5"/>
    <circle cx="160" cy="60" r="14" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>
    <circle cx="252" cy="60" r="14" stroke="currentColor" stroke-opacity="0.3" stroke-width="1.5"/>
  </svg>`
];

function buildProjects() {
  const cards = PROFILE.projects.items.map((item, idx) => {
    const preview = el('div', { className: 'project-preview' });
    preview.innerHTML = PROJECT_GRAPHICS[idx % PROJECT_GRAPHICS.length];

    return el(
      'a',
      {
        className: 'project-card reveal',
        href: item.href,
        target: '_blank',
        rel: 'noopener noreferrer'
      },
      preview,
      el(
        'div',
        { className: 'project-card-head' },
        el('span', { className: 'project-year mono' }, item.year),
        el('span', { className: 'project-arrow', 'aria-hidden': 'true' }, '↗')
      ),
      el('h3', { className: 'project-title' }, item.title),
      el('p', { className: 'project-summary' }, item.summary),
      el('p', { className: 'project-outcome' }, item.outcome),
      el(
        'ul',
        { className: 'project-tags' },
        item.tools.map((tool) => el('li', {}, tool))
      )
    );
  });

  return el(
    'section',
    { id: 'projects', className: 'section container' },
    el(
      'div',
      { className: 'section-head' },
      el('span', { className: 'section-index mono' }, PROFILE.projects.index),
      el('h2', { className: 'section-heading' }, PROFILE.projects.heading),
      el('p', { className: 'section-intro' }, PROFILE.projects.intro)
    ),
    el('div', { className: 'projects-grid' }, cards)
  );
}

function mount() {
  initPreferences();

  const app = document.getElementById('app');
  if (!app) return;

  const clockRef = { current: null };
  const copyBadgeRef = { current: null };

  const shell = el(
    'div',
    { className: 'site-shell' },
    buildTopbar(clockRef),
    el(
      'main',
      { id: 'main-content' },
      buildHero(),
      buildProjects(),
      buildPerspective(),
      buildCraft(),
      buildNotes()
    ),
    buildContact(copyBadgeRef)
  );

  app.replaceChildren(shell);

  startClock(clockRef.current, PROFILE.timezone);
  initEffects();
  registerShortcuts(copyBadgeRef);
}

mount();
