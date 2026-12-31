# Codebase Structure

**Analysis Date:** 2026-12-31

## Directory Layout

```text
metabolic_lab_website/
├── .github/
│   └── workflows/
│       └── deploy.yml                   # GitHub Pages build & deploy workflow
├── .vscode/
│   ├── extensions.json                  # Recommended VS Code extensions
│   └── launch.json                      # Local `astro dev` launch config
├── conductor/
│   └── migration-to-astro.md            # Historical migration plan (superseded; references Astro 4 & removed files)
├── public/                              # Static files copied verbatim into `dist/`
│   ├── favicon.ico                      # Legacy favicon
│   ├── favicon.svg                      # Molecular/neural node brand mark SVG
│   ├── robots.txt                       # Crawler policy + sitemap URL
│   └── images/
│       └── og-image.png                 # Default Open Graph / Twitter preview image
├── src/
│   ├── content.config.ts                # Astro 5 Content Layer schemas & `glob()` loaders
│   ├── components/
│   │   ├── Header.astro                 # Sticky navigation bar, mobile drawer, search trigger
│   │   ├── Footer.astro                 # Footer brand, Discover/Connect links, copyright
│   │   ├── Hero.astro                   # Home page hero section
│   │   ├── ProjectCard.astro            # Project summary card used on `/`
│   │   ├── SEO.astro                    # Meta tags, OG/Twitter tags, ResearchOrganization JSON-LD
│   │   ├── forms/
│   │   │   └── ContactForm.jsx          # Preact island: endpoint POST or mailto/copy fallback
│   │   └── ui/
│   │       ├── DarkModeToggle.jsx       # Preact island: light/dark theme toggle
│   │       └── PublicationList.jsx      # Preact island: search, year filter, abstract, BibTeX
│   ├── content/                         # Markdown Content Collections (validated by Zod)
│   │   ├── news/                        # 4 lab news/event entries (*.md)
│   │   ├── projects/                    # 5 research project entries (*.md)
│   │   ├── publications/                # 6 peer-reviewed publication entries (*.md)
│   │   └── team/                        # 2 team member entries (*.md)
│   ├── layouts/
│   │   └── BaseLayout.astro             # HTML shell, CSP, fonts, Pagefind modal, ClientRouter
│   ├── pages/                           # File-based static routes
│   │   ├── 404.astro                    # Custom 404 page (excluded from Pagefind)
│   │   ├── about.astro                  # Mission, vision, pillars, stats, domains
│   │   ├── index.astro                  # Landing page (Hero, Featured Projects, Team, News, Contact)
│   │   ├── news.astro                   # Year-grouped alternating news timeline
│   │   ├── publications.astro           # Hosts `PublicationList` island + external record link
│   │   ├── research.astro               # Active vs. other projects + methodology grid
│   │   └── team/
│   │       ├── index.astro              # Team overview grid + Join Us CTA
│   │       └── [id].astro               # Dynamic SSG member bio page
│   └── styles/
│       ├── animations.css               # Scroll-reveal, keyframes, spinner, reduced-motion
│       ├── components.css               # Hero styles and `.accent-highlight`
│       ├── dark-mode.css                # `:root[data-theme='dark']` token & component overrides
│       └── styles.css                   # Tailwind v4 entry, tokens, `@theme inline`, base & UI classes
├── tests/                               # Empty test scaffolding (no runner configured yet)
│   ├── e2e/.gitkeep
│   ├── integration/.gitkeep
│   └── unit/.gitkeep
├── .gitignore                           # Ignores `dist/`, `.astro/`, `node_modules/`, `.env*`, `.qwen/`
├── astro.config.mjs                     # Site URL, base path, Preact/Sitemap/Tailwind config
├── package.json                         # Dependencies and npm scripts (`dev`, `build`, `preview`)
├── package-lock.json                    # Locked npm dependency tree
├── README.md                            # Project overview, commands, content authoring notes
├── tsconfig.json                        # Extends `astro/tsconfigs/strict`
└── UI-REVIEW.md                         # Point-in-time 6-pillar UI audit (commit `7e12435`)
```

## Directory Purposes

**`src/pages/`:**
- Purpose: Defines every public route via Astro file-based routing.
- Contains: Static `.astro` pages and one dynamic route (`src/pages/team/[id].astro`).
- Key files: `src/pages/index.astro`, `src/pages/about.astro`, `src/pages/research.astro`, `src/pages/publications.astro`, `src/pages/news.astro`, `src/pages/team/index.astro`, `src/pages/team/[id].astro`, `src/pages/404.astro`.

**`src/layouts/`:**
- Purpose: Centralizes the document `<head>`, global stylesheets, CSP, dark-mode bootstrap, `ClientRouter`, search modal, and scroll-reveal script.
- Contains: Single shared layout component.
- Key files: `src/layouts/BaseLayout.astro`.

**`src/components/`:**
- Purpose: Reusable UI building blocks split between static Astro components (root) and hydrated Preact `.jsx` islands (`forms/`, `ui/`).
- Contains: Layout chrome (`Header.astro`, `Footer.astro`, `SEO.astro`), landing/card partials (`Hero.astro`, `ProjectCard.astro`), and 3 Preact interactive islands.
- Key files: `src/components/Header.astro`, `src/components/SEO.astro`, `src/components/ui/PublicationList.jsx`, `src/components/forms/ContactForm.jsx`, `src/components/ui/DarkModeToggle.jsx`.

**`src/content/`:**
- Purpose: Git-tracked Markdown database powering projects, publications, team profiles, and news.
- Contains: Four collection directories matching keys exported from `src/content.config.ts`.
- Key files:
  - `src/content/team/`: `dr-ahsan-islam.md`, `tamoghna-das.md` *(missing `dr-supreeta-vijayakumar.md`)*
  - `src/content/projects/`: `c1-gas-fermentation-engineering.md`, `dehalococcoides-systems-analysis.md`, `digital-twin-for-bioprocess-optimization.md`, `meg-production-from-synthesis-gas.md`, `sustainable-biopolymer-production.md`
  - `src/content/publications/`: 6 `.md` files (missing 4 verified DOIs — see gaps below)
  - `src/content/news/`: `acs-synthetic-biology-paper-published.md`, `dr-ahsan-islam-promoted-to-senior-lecturer.md`, `major-publication-in-nature-metabolism.md`, `new-phd-student-joins-the-lab.md`

**`src/styles/`:**
- Purpose: Layered global CSS pipeline imported in fixed order inside `src/layouts/BaseLayout.astro:4-7`.
- Contains: Tailwind v4 entry + tokens (`styles.css`), hero presentation (`components.css`), motion (`animations.css`), and dark mode overrides (`dark-mode.css`).
- Key files: `src/styles/styles.css`, `src/styles/dark-mode.css`.

**`public/`:**
- Purpose: Unprocessed static assets copied directly to `dist/` at build time.
- Contains: Favicons, Open Graph image, `robots.txt`.
- Key files: `public/favicon.svg`, `public/images/og-image.png`, `public/robots.txt`.
- Note: Team portraits are currently hotlinked from `lh3.googleusercontent.com` rather than stored under `public/images/team/`.

**`tests/`:**
- Purpose: Reserved directory structure for unit, integration, and end-to-end tests.
- Contains: Only `.gitkeep` placeholders in `tests/unit/`, `tests/integration/`, and `tests/e2e/`.

**`conductor/`:**
- Purpose: Historical planning documentation.
- Contains: `conductor/migration-to-astro.md` (outdated; mentions Astro 4, `src/content/config.ts`, `GrantGenerator.jsx`, and `APIKeyManager.jsx`, none of which exist in the current repo).

**`.github/workflows/`:**
- Purpose: Automated deployment to GitHub Pages.
- Contains: `.github/workflows/deploy.yml` (runs `withastro/action@v3` on `main`/`master` pushes and `workflow_dispatch`).

## Key File Locations

**Entry Points:**
- `astro.config.mjs`: Framework, integrations, site URL, and `/metabolic_lab_website` base path.
- `src/layouts/BaseLayout.astro`: Global HTML shell, CSP, View Transitions, search modal, and theme script.
- `src/pages/index.astro`: Home route (`/`).

**Configuration:**
- `package.json`: Dependencies (`astro`, `preact`, `@astrojs/preact`, `@astrojs/sitemap`, `tailwindcss`, `@tailwindcss/vite`, `lucide-preact`, `pagefind`) and scripts.
- `tsconfig.json`: Strict Astro TypeScript configuration.
- `src/content.config.ts`: Content collection schemas and glob loaders.
- `.github/workflows/deploy.yml`: CI/CD pipeline configuration.

**Core Logic:**
- `src/components/ui/PublicationList.jsx`: Client-side publication search, year filtering, abstract toggle, and BibTeX generation.
- `src/components/forms/ContactForm.jsx`: Contact submission flow (`PUBLIC_CONTACT_ENDPOINT` or `mailto:` + clipboard fallback).
- `src/components/ui/DarkModeToggle.jsx`: Client-side theme switcher synchronized with `localStorage` and `data-theme`.
- `src/components/SEO.astro`: Canonical URL, Open Graph, Twitter Card, and `ResearchOrganization` JSON-LD generator.

**Testing:**
- `tests/unit/`, `tests/integration/`, `tests/e2e/`: Placeholder directories only (no test config or test files exist yet).

## Naming Conventions

**Files:**
- **Astro pages & components:** `PascalCase.astro` for components (`src/components/ProjectCard.astro`), `lowercase.astro` for route pages (`src/pages/research.astro`, `src/pages/about.astro`, `src/pages/news.astro`), and `[id].astro` for dynamic routes (`src/pages/team/[id].astro`).
- **Preact interactive islands:** `PascalCase.jsx` placed under role subdirectories (`src/components/forms/ContactForm.jsx`, `src/components/ui/PublicationList.jsx`, `src/components/ui/DarkModeToggle.jsx`).
- **Stylesheets:** `kebab-case.css` (`src/styles/dark-mode.css`, `src/styles/styles.css`).
- **Content Markdown files:** `kebab-case.md` derived from title or person name (`dr-ahsan-islam.md`, `c1-gas-fermentation-engineering.md`). Note: publication filenames mirror full article titles, producing very long slugs (e.g., `new-insights-into-dehalococcoides-mccartyi-metabolism-from-a-reconstructed-metabolic-network-based-systems-level-analysis-of-d-mccartyi-transcriptomes.md`). Files prefixed with `_` are excluded by the `**/[^_]*.md` glob pattern in `src/content.config.ts`.

**Directories:**
- Lowercase, plural for grouped content/modules (`src/pages/`, `src/components/forms/`, `src/content/publications/`, `src/styles/`, `tests/unit/`).

## Where to Add New Code

**New Page / Route (e.g., Software & Open Science):**
- Route file: `src/pages/software.astro` (or `src/pages/open-science.astro`)
- Navigation link: Add entry to `navLinks` in `src/components/Header.astro:4-11` and link columns in `src/components/Footer.astro:20-37`
- Search indexing: Put `data-pagefind-body` on `<main id="main-content">` so Pagefind indexes it automatically.

**New Content Collection (e.g., `software` / code archives / datasets):**
- Schema definition: Register `defineCollection({ loader: glob({ pattern: '**/[^_]*.md', base: './src/content/software' }), schema: z.object({...}) })` in `src/content.config.ts` and export inside `collections`.
- Content entries: `src/content/software/<repo-slug>.md`

**New Content Record (Existing Collections):**
- Team member (e.g., Dr Supreeta Vijayakumar): `src/content/team/dr-supreeta-vijayakumar.md` (matches `order` sort; set `order: 1` and shift `tamoghna-das.md` to `order: 2`).
- Publication (e.g., missing DOIs): `src/content/publications/<short-kebab-slug>.md` (keep filenames concise rather than full-title slugs; populate optional `tags` array).
- Project: `src/content/projects/<kebab-slug>.md` (`status: "Active"` renders in top Active section on `/research`; `featured: true` surfaces on `/`).
- News item: `src/content/news/<kebab-slug>.md` (`date` must be ISO `YYYY-MM-DD` so UTC year grouping in `src/pages/news.astro:28-35` works reliably).

**New Component / Interactive Island:**
- Static Astro component: `src/components/<ComponentName>.astro`
- Interactive Preact island: `src/components/ui/<ComponentName>.jsx` or `src/components/forms/<ComponentName>.jsx` (hydrate explicitly with `client:load`, `client:visible`, or `client:idle`).

**Shared Utilities (recommended new directory):**
- Create `src/lib/site.ts` (or `src/utils/`) for shared `baseUrl`/`withBase()`, `resolveImage()`, and `formatDate()` helpers currently duplicated across `index.astro`, `news.astro`, `research.astro`, and `ProjectCard.astro`.

**Static Assets (e.g., real headshots, project diagrams):**
- Lab headshots: `public/images/team/<member-slug>.webp` (or `.jpg`) referenced as `/images/team/<member-slug>.webp` with `baseUrl` prefixing. Note: update `src/pages/index.astro`, `src/pages/team/index.astro`, and `src/pages/team/[id].astro` to resolve local image paths via `baseUrl` (currently they pass `data.image` directly to `<img src={...}>` without prefixing `baseUrl`!).
- Project figures: `public/images/projects/<project-slug>.webp` (already supported by `resolveImage()` in `src/pages/research.astro:9-10` and `src/components/ProjectCard.astro:9-11`).

**Tests:**
- Unit tests: `tests/unit/`
- Integration tests: `tests/integration/`
- E2E tests: `tests/e2e/`

## Missing Directories & Structural Gaps

Relative to the authoritative **Bioengineering Lab** source (`https://github.com/bioengineeringlab` & Loughborough University), the following directories, files, and schema fields do not yet exist:

- **Missing directory:** `src/content/software/` — no collection for open-source bioinformatics pipelines, COBRApy/SBML tools, Zenodo datasets, `MIT`/`CC-BY-4.0` licenses, or `CITATION.cff` references.
- **Missing route:** `src/pages/software.astro` (or `src/pages/open-science.astro`) — no dedicated Software / Open Science / Code Archives page.
- **Missing route:** `src/pages/projects/[id].astro` and `src/pages/news/[id].astro` — no standalone detail pages for projects or news items.
- **Missing team member file:** `src/content/team/dr-supreeta-vijayakumar.md` (Dr Supreeta Vijayakumar, Post-Doc Researcher; `github.com/svijayakumar32`, Google Scholar `KZn12tYAAAAJ`, LinkedIn `supreeta-vijayakumar`).
- **Missing team schema fields:** `github`, `scholar`, and `orcid` in `src/content.config.ts:29-45` and sidebar rendering in `src/pages/team/[id].astro:50-71`.
- **Missing publication files (4 verified DOIs):**
  - Jácome et al., *Environmental Science & Technology* (2019), `10.1021/acs.est.9b02339`
  - Islam et al., *Microbial Biotechnology* (2016), `10.1111/1751-7915.12315`
  - Islam et al., *Integrative Biology* (2015), `10.1039/c5ib00095e`
  - Islam, Edwards, Mahadevan, *PLoS Computational Biology* (2010), `10.1371/journal.pcbi.1000887`
- **Missing central publication directory link:** `http://publications.lboro.ac.uk/publications/all/collated/cgmi2.html` in `src/pages/publications.astro:24`.
- **Missing local image directories:** `public/images/team/` and `public/images/projects/` (avatars currently hotlink `lh3.googleusercontent.com`).
- **Missing shared utility directory:** `src/lib/` (no centralized `withBase`, `resolveImage`, or `formatDate`).
- **Missing repository standard files:** `CITATION.cff` and `LICENSE` (MIT / CC-BY-4.0 metadata) at project root if aligning with the lab's Open Science standards.

## Special Directories

**`dist/`:**
- Purpose: Production build output including static HTML, bundled CSS/JS, `sitemap-index.xml`, and `pagefind/` search index.
- Generated: Yes (`npm run build`).
- Committed: No (listed in `.gitignore:2`).

**`.astro/`:**
- Purpose: Astro generated TypeScript definitions and Content Layer data store cache.
- Generated: Yes (`astro dev` / `astro build` / `astro sync`).
- Committed: No (listed in `.gitignore:4`).

**`node_modules/`:**
- Purpose: Installed npm packages.
- Generated: Yes (`npm install`).
- Committed: No (listed in `.gitignore:7`).

---

*Structure analysis: 2026-12-31*
