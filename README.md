# Bioengineering Lab Website

Academic website for the **Bioengineering Lab** (Department of Chemical Engineering, Loughborough University), built with **Astro 5**, **Preact**, **Tailwind CSS v4**, and **Pagefind** static search.

**Research Identity:** Systems Biology · Bioinformatics · Synthetic Biology · Metabolic Engineering
**Official GitHub Portal:** [github.com/bioengineeringlab](https://github.com/bioengineeringlab)

## Features

- **Static-first multi-page architecture**: Home, About (mission, 3 core themes, collaborators & affiliations), Research & Open Science (projects, computational stack, FAIR standards), Team (individual profiles with GitHub, Google Scholar, LinkedIn & Loughborough links), Publications (18 peer-reviewed journal articles, 2010–2026), News timeline, and branded `404` page.
- **Type-safe Content Collections**: Markdown collections validated via Zod in `src/content.config.ts` (`projects`, `publications`, `team`, `news`).
- **Publications explorer**: Live search, year filter with counts, expandable abstracts, topic tags, DOI links, Loughborough University central database link, and one-click BibTeX copy with accessible confirmation.
- **Global search**: Client-side full-text search powered by Pagefind (`Ctrl+K` / `Cmd+K`) with focus trap and focus restoration.
- **Dark mode**: Flash-free theme initialization respecting system preferences and `localStorage` (`bioeng-theme` with migration fallback from the previous key).
- **Contact form**: Supports an optional form backend via `PUBLIC_CONTACT_ENDPOINT`; otherwise opens a pre-filled email draft to `a.islam@lboro.ac.uk` with a one-click copy fallback so inquiries are never lost.
- **SEO & Accessibility**: `en-GB` locale, canonical URLs, Open Graph / Twitter Card metadata, `ResearchOrganization` JSON-LD with `sameAs` links, sitemap, `robots.txt`, skip link, CSP meta policy, and `prefers-reduced-motion` support.
- **Content Integrity CI**: Built-in `node:test` suite verifying branding, team roster, verified profile links, unique publication DOIs, icon hygiene, and dark-mode contrast regressions before deployment.

## Research Team

- **Dr Ahsan Islam** — Principal Investigator (Senior Lecturer in Biochemical Engineering)
- **Dr Supreeta Vijayakumar** — Postdoctoral Researcher (Computational Bioengineering, Genome-Scale Modelling)
- **Tamoghna Das** — PhD Researcher (Computational Bioengineering, AI/ML & Cell Factory Modelling)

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
│   ├── pages/              # File-based routes (incl. 404.astro)
│   └── styles/             # Tailwind v4 entry, component styles, animations, dark mode
├── tests/unit/             # Node built-in content integrity tests
├── .github/workflows/      # GitHub Pages CI/CD (runs npm test && npm run build)
├── CITATION.cff            # Machine-readable software citation metadata
├── LICENSE                 # MIT License
└── astro.config.mjs        # Astro + Preact + Sitemap + Tailwind Vite plugin config
```

## Development

```sh
npm install
npm test          # Run content integrity & regression checks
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

## Transferring Hosting to `bioengineeringlab`

This repository currently deploys to `https://Tamoghna12.github.io/metabolic_lab_website`. If transferred to the `bioengineeringlab` GitHub organisation (`https://bioengineeringlab.github.io`), update:

1. `site` and `base` in `astro.config.mjs`
2. The `Sitemap:` URL in `public/robots.txt`
3. `repository-code` in `CITATION.cff`

## Adding Content

- **Publications**: Add a `.md` file under `src/content/publications/` with `title`, `authors`, `venue`, `year`, `doi`, and optional `abstract`, `tags`.
- **Projects**: Add a `.md` file under `src/content/projects/` with `title`, `summary`, `status`, `featured`, and optional `theme`, `doi`, `repo`, `image`.
- **Team**: Add a `.md` file under `src/content/team/` with `name`, `role`, `title`, `bio`, `order`, and optional `email`, `website`, `github`, `scholar`, `orcid`, `linkedin`, `image`, `qualifications`, `achievements`, `researchFocus`.
- **News**: Add a `.md` file under `src/content/news/` with `title`, `summary`, `date` (`YYYY-MM-DD`), and optional `authors`, `doi`, `url`, `image`.

## Open Science & Licence

Source code is released under the [MIT License](LICENSE). See [CITATION.cff](CITATION.cff) for citation metadata.
