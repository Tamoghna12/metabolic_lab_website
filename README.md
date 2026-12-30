# BioAI Lab Website

Academic website for the **BioAI Lab** (Department of Chemical Engineering, Loughborough University), built with **Astro 5**, **Preact**, **Tailwind CSS v4**, and **Pagefind** static search.

## Features

- **Static-first multi-page architecture**: Home, About, Research, Team (with individual bio pages), Publications, and News timeline.
- **Type-safe Content Collections**: Markdown collections validated via Zod in `src/content.config.ts` (`projects`, `publications`, `team`, `news`).
- **Publications explorer**: Live search, year filter with counts, expandable abstracts, DOI links, and one-click BibTeX copy with accessible confirmation.
- **Global search**: Client-side full-text search powered by Pagefind (`Ctrl+K` / `Cmd+K`).
- **Dark mode**: Flash-free theme initialization respecting system preferences and `localStorage`.
- **Contact form**: Supports an optional form backend via `PUBLIC_CONTACT_ENDPOINT`; otherwise opens a pre-filled email draft to `a.islam@lboro.ac.uk` with a one-click copy fallback so inquiries are never lost.
- **SEO & Accessibility**: Canonical URLs, Open Graph / Twitter Card metadata, `ResearchOrganization` JSON-LD, sitemap, `robots.txt`, skip navigation link, and `prefers-reduced-motion` support.

## Project Structure

```text
/
├── public/                 # Static assets (favicon.svg, robots.txt, images/og-image.png)
├── src/
│   ├── components/         # Astro layout components & Preact interactive islands
│   │   ├── forms/          # ContactForm.jsx
│   │   └── ui/             # DarkModeToggle.jsx, PublicationList.jsx
│   ├── content/            # Markdown collections (projects, publications, team, news)
│   ├── content.config.ts   # Zod schemas & Astro 5 glob loaders
│   ├── layouts/            # BaseLayout.astro (SEO, CSP, ClientRouter, search modal)
│   ├── pages/              # File-based routes
│   └── styles/             # Tailwind v4 entry, component styles, animations, dark mode
├── .github/workflows/      # GitHub Pages deployment workflow
└── astro.config.mjs        # Astro + Preact + Sitemap + Tailwind Vite plugin config
```

## Development

```sh
npm install
npm run dev       # Local dev server at http://localhost:4321/metabolic_lab_website
npm run build     # Builds static site to dist/ and generates Pagefind search index
npm run preview   # Previews the production build locally
```

## Optional Contact Form Backend

By default, submitting the contact form prepares a pre-filled `mailto:` email draft (plus a copy button) so no messages are ever silently dropped on a static host.

To submit directly via a form service (e.g., Formspree or Web3Forms), set the environment variable at build time:

```sh
PUBLIC_CONTACT_ENDPOINT=https://formspree.io/f/your-form-id
```

In GitHub Actions, you can configure `PUBLIC_CONTACT_ENDPOINT` as a repository variable/secret and pass it to the build step in `.github/workflows/deploy.yml`.

## Adding Content

- **Publications**: Add a `.md` file under `src/content/publications/` with `title`, `authors`, `venue`, `year`, and optional `abstract`, `doi`, `tags`.
- **Projects**: Add a `.md` file under `src/content/projects/` with `title`, `summary`, `status`, `featured`, and optional `image`.
- **Team**: Add a `.md` file under `src/content/team/` with `name`, `role`, `title`, `bio`, `order`, and optional profile links/qualifications/achievements.
- **News**: Add a `.md` file under `src/content/news/` with `title`, `summary`, `date` (`YYYY-MM-DD`), and optional `image`, `authors`.

## Deployment

Pushes to `main` or `master` automatically build and deploy to GitHub Pages via `.github/workflows/deploy.yml` (`withastro/action@v3` runs `npm run build`, which builds Astro and indexes `dist/` with Pagefind).
