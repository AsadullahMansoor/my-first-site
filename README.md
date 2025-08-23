# Asadullah — Personal Site

An editorial personal website built with zero external dependencies using semantic HTML, CSS custom properties, modular ES6 JavaScript, and a lightweight Node.js static server.

## Design Notes

- **Typography & Grid**: `Instrument Serif` display headings paired with `Plus Jakarta Sans` body text and `JetBrains Mono` tabular metadata on a Swiss asymmetric layout.
- **Themes & Ink Accents**: Warm archival Ivory (`#f6f3ec`) default with an Obsidian (`#121110`) dark toggle using radial View Transitions, plus selectable Terracotta, Sage, and Cobalt accents.
- **Motion & Tactility**: Masked line-by-line hero reveal, subtle grain texture, pointer-aware editorial cursor, magnetic primary controls, expandable discipline ledger, and modal field-note reader.
- **Single Config**: All personal copy, links, disciplines, and notes live in [`public/data/profile.js`](public/data/profile.js).

## Running Locally

Requires **Node.js >= 18.18.0**.

```bash
npm start
# Open http://127.0.0.1:3000
```

## Tests

```bash
npm test
```
