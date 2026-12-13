# ryuk0x01 — Portfolio

A standalone, static portfolio for **Soufiane Hachimi (ryuk0x01)** — penetration tester and CTF player focused on web, API and Active Directory security.

Monochrome editorial design: near-black canvas, off-white type, hairline rules, and oversized serif headlines. No build step, no runtime dependencies.

Write-ups are hosted separately at **https://ryuk0x01.netlify.app/** and linked from the site.

## Preview

```bash
# from the project root
python3 -m http.server 8099
# then visit http://localhost:8099
```

Opening `index.html` directly also works, with one caveat: `file://` blocks `localStorage`, so the theme choice will not persist.

## What's here

- **Home** (`index.html`) — hero, about, expertise, latest write-ups, contact.
- **404** (`404.html`) — matching empty-state page with routes back into the site.

## Features

- **Light / dark theme** — toggle in the nav, persisted in `localStorage` (`ryuk0x01-theme`). An inline script in `<head>` applies the stored (or system) theme before first paint, so there is no flash. `?theme=light` / `?theme=dark` overrides for one page load without saving. `<meta name="theme-color">` tracks the active theme.
- **Command palette** — `⌘K` / `Ctrl+K` (or the nav search button) opens a filterable list of sections and links. Arrow keys navigate, `↵` opens, `Esc` closes.
- **Copy email** — the contact address has its own copy control with a clipboard fallback for non-secure contexts.
- **Accessibility & motion** — skip link, keyboard-operable menu and palette, visible focus states, `aria-expanded` / `aria-pressed` wired up, and every animation disabled under `prefers-reduced-motion`.
- **Print styles** — the page prints cleanly without nav or palette chrome.

## Structure

```
ryuk0x01.github.com/
├── index.html        # home page
├── 404.html          # not-found page
├── styles.css        # design system, layout, responsive + print rules
├── script.js         # theme, command palette, nav, reveals, scrollspy, copy-email
└── assets/
    ├── favicon.svg
    └── images/       # avatar
```

## Design notes

- **Type:** Instrument Serif (display), Inter (body), JetBrains Mono (labels and metadata) — loaded from Google Fonts with a local system fallback.
- **Palette:** dark theme is `#080808` background with `#f2f2ee` foreground; light theme is warm paper `#f4f4ef` with near-black ink. No accent colours.
- **Motion:** scroll reveals and nav scrollspy — all disabled under `prefers-reduced-motion`.

## Editing

- Text, links and write-up entries live in `index.html`.
- Colours, spacing and typography are CSS custom properties at the top of `styles.css`. Theme-specific values live under `[data-theme="light"]`.
- The command palette list is defined in `script.js`; add a matching entry there when you add a link.
- When adding a page, include the inline theme script in `<head>`, the `#themeColor` meta tag, and the nav tools block.

## Deploy

**GitHub Pages (root):** the repo publishes directly to `https://ryuk0x01.github.io/` — all asset paths are relative, so it works as-is. Canonical, Open Graph and Twitter image URLs in `index.html` are already absolute against that origin; update them if the site ever moves.

## Credits

Designed & built by Soufiane Hachimi.
