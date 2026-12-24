# Ryuk0x01

Personal site of **Soufiane Hachimi (Ryuk0x01)** — portfolio and CTF write-ups.

Built with [Astro](https://astro.build/) and the [MultiTerm](https://github.com/stelcodes/multiterm-astro) theme (MIT License, see `LICENSE.txt`).

## Content

- `src/site.config.ts` — site title, author, social links, menu, themes.
- `src/content/home.md` — Home page intro.
- `src/pages/about.md` — About page.
- `src/content/posts/<slug>/index.md` — write-ups with their images.
- `src/content/addendum.md` — note shown at the end of each post.

## Local development

```bash
npm install
npm run dev
```

Open the URL printed by Astro (usually `http://localhost:4321`).

## Build and preview

```bash
npm run build
npm run preview
```

The built site is in `dist/`.

## Deployment

GitHub Actions builds and deploys the site to GitHub Pages on every push to `main`.
The workflow is in `.github/workflows/astro.yml`.

Site URL: <https://ryuk0x01.github.io>
