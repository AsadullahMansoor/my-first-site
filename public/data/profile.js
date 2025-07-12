/**
 * Editable personal site configuration.
 * Update copy, links, disciplines, and notes here without touching layout code.
 */
export const PROFILE = {
  name: 'Asadullah',
  monogram: 'A.',
  handle: '@AsadullahMansoor',
  role: 'Computer Science Student & Developer',
  location: 'Lahore, Pakistan',
  timezone: 'Asia/Karachi',
  email: 'l240663@lhr.nu.edu.pk',
  availability: 'Open to internships & thoughtful collaborations',
  links: [
    { label: 'GitHub', href: 'https://github.com/AsadullahMansoor', external: true },
    { label: 'Email', href: 'mailto:l240663@lhr.nu.edu.pk', external: false }
  ],
  hero: {
    eyebrow: 'Personal Index · Vol. 01',
    headlineTop: 'Software built with',
    headlineAccent: 'restraint,',
    headlineBottom: 'clarity, and pace.',
    lead:
      'I study computer science in Lahore and spend most of my time building quiet tools, clean interfaces, and dependable backend systems from scratch.'
  },
  about: {
    index: '01 / Perspective',
    marginalia: 'Good software feels obvious only after the unnecessary parts are removed.',
    heading: 'Less theatre, better fundamentals.',
    paragraphs: [
      'Most software gets slower and louder than it needs to be. I prefer small surfaces, honest typography, and codebases where you can trace a request from socket to pixel without losing the thread.',
      'Right now I am focused on systems programming, web architecture without bloat, and interaction details that respond immediately to the person using them.'
    ],
    facts: [
      { label: 'Based in', value: 'Lahore (UTC+5)' },
      { label: 'Studying', value: 'B.S. Computer Science · FAST-NUCES' },
      { label: 'Current focus', value: 'Systems, HTTP internals & interface craft' },
      { label: 'Reading', value: 'Designing Data-Intensive Applications' }
    ]
  },
  craft: {
    index: '02 / Craft',
    heading: 'Where I spend my hours',
    intro: 'Select any discipline below to read how I approach it.',
    disciplines: [
      {
        num: '01',
        title: 'Interface Engineering',
        summary: 'Editorial layout systems, responsive motion, and zero-jank DOM updates.',
        tags: ['HTML5', 'Modern CSS', 'ES Modules', 'Accessibility'],
        detail:
          'I care about how a page settles into place, how focus rings behave on keyboard navigation, and why 60fps transitions feel calm instead of distracting. Every hover state should earn its keep.'
      },
      {
        num: '02',
        title: 'Backend & Protocols',
        summary: 'HTTP routers, auth primitives, streaming updates, and predictable state.',
        tags: ['Node.js', 'REST', 'SSE', 'Security'],
        detail:
          'Before reaching for heavy abstractions, I like understanding the wire format—cookies, timing-safe crypto, clean validation boundaries, and atomic persistence that stays readable under load.'
      },
      {
        num: '03',
        title: 'Algorithms & Systems',
        summary: 'Data structures, memory layout, and reasoning about complexity.',
        tags: ['C++', 'Python', 'Linux', 'Git'],
        detail:
          'University coursework and independent tinkering keep me close to lower-level constraints—profiling bottlenecks, writing clean tests, and letting data structures dictate the code.'
      },
      {
        num: '04',
        title: 'Visual Restraint',
        summary: 'Warm typography, grid rhythm, and color palettes with breathing room.',
        tags: ['Typography', 'Swiss Grid', 'Color Theory', 'Micro-copy'],
        detail:
          'A personal site should feel like a printed notebook rather than a template dashboard. Generous whitespace, deliberate contrast, and quiet accents do more work than decorative clutter.'
      }
    ]
  },
  notes: {
    index: '03 / Field Notes',
    heading: 'Short notes on building',
    intro: 'Brief thoughts I keep returning to while writing code and designing pages.',
    entries: [
      {
        id: 'quiet-interfaces',
        date: 'Oct 2025',
        readTime: '2 min read',
        title: 'Why quiet interfaces age better',
        excerpt: 'Trendy chrome fades in six months; legible hierarchy and fast feedback hold up for years.',
        body: [
          'Every year brings a new visual cliché—glowing borders, oversized gradients, cards inside cards. They photograph well for ten seconds and feel exhausting to actually read.',
          'When you strip away decoration and rely on spacing, contrast, and crisp motion curves, the page stops competing with the words on it. Restraint is rarely the easiest option, which is usually why it stands out.'
        ]
      },
      {
        id: 'understanding-the-stack',
        date: 'Sep 2025',
        readTime: '2 min read',
        title: 'Building one layer deeper than you need',
        excerpt: 'Writing a small router or state store by hand changes how you use frameworks later.',
        body: [
          'Using a framework productively is much easier once you have built a toy version of what it hides from you. Parsing headers, handling static ETags, or writing an optimistic UI update manually demystifies the magic.',
          'You do not have to reinvent everything in production, but knowing what sits underneath makes debugging calm instead of superstitious.'
        ]
      },
      {
        id: 'speed-as-respect',
        date: 'Aug 2025',
        readTime: '1 min read',
        title: 'Latency is part of the aesthetic',
        excerpt: 'Typography means less if the page stalls or blocks interaction for two seconds.',
        body: [
          'Visual polish and engineering performance are the same conversation. Small payloads, clean CSS tokens, and non-blocking scripts make a site feel tactile the instant it opens.',
          'Respecting the visitor’s battery and attention is the simplest form of craft.'
        ]
      }
    ]
  },
  contact: {
    index: '04 / Correspondence',
    heading: 'Always glad to talk shop.',
    subtext:
      'Whether it is software engineering, systems coursework, or design details—send a note anytime.'
  }
};
