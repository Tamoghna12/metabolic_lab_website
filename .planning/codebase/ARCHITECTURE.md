<!-- refreshed: 2026-12-31 -->
# Architecture

**Analysis Date:** 2026-12-31

## System Overview

```text
┌──────────────────────────────────────────────────────────────────────┐
│                     Build & Indexing Pipeline                        │
│  `astro.config.mjs` · `.github/workflows/deploy.yml` · `package.json`│
│         Astro 5 SSG (`astro build`) → Pagefind (`pagefind --site`)   │
└───────────────────────────────┬──────────────────────────────────────┘
                                │
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│                        Content Layer (Zod)                           │
│  `src/content.config.ts` (`glob()` loaders, Astro 5 Content Layer)   │
│  ┌──────────────┬───────────────┬──────────────┬──────────────────┐  │
│  │ `projects/`  │`publications/`│   `team/`    │     `news/`      │  │
│  │  (5 `.md`)   │   (6 `.md`)   │  (2 `.md`)   │    (4 `.md`)     │  │
│  └──────────────┴───────────────┴──────────────┴──────────────────┘  │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ getCollection() / render()
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│                   Presentation & Routing Layer                       │
│  Layout: `src/layouts/BaseLayout.astro` (SEO, CSP, ClientRouter,     │
│          inline theme init, Pagefind search modal, reveal observer)  │
│  Pages:  `src/pages/*.astro` + `src/pages/team/{index,[id]}.astro`   │
│  Static: `src/components/{Header,Footer,Hero,ProjectCard,SEO}.astro` │
│  Styles: `src/styles/{styles,components,animations,dark-mode}.css`   │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ Selective Hydration
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    Preact Interactive Islands                        │
│  ┌─────────────────────┬───────────────────────┬──────────────────┐  │
│  │ `DarkModeToggle.jsx`│ `PublicationList.jsx` │ `ContactForm.jsx`│  │
│  │    `client:load`    │     `client:load`     │ `client:visible` │  │
│  └─────────────────────┴───────────────────────┴──────────────────┘  │
└───────────────────────────────┬──────────────────────────────────────┘
                                │
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│                 Static Output & Browser Runtime                      │
│  `dist/` (HTML, CSS, JS, `sitemap-index.xml`, `pagefind/*` index)    │
│  Hosted on GitHub Pages (`/metabolic_lab_website` base path)         │
└──────────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Site Config | Configures `site`, `base`, Preact, Sitemap, and Tailwind v4 Vite plugin | `astro.config.mjs` |
| Content Schemas | Defines 4 Zod-validated Astro 5 Content Layer collections using `glob()` | `src/content.config.ts` |
| Root Layout | Wraps every route with CSP, SEO, fonts, Pagefind assets, flash-free theme script, `ClientRouter`, skip link, search modal, and scroll-reveal observer | `src/layouts/BaseLayout.astro` |
| SEO & Structured Data | Emits canonical URL, Open Graph, Twitter Card tags, sitemap link, and `ResearchOrganization` JSON-LD | `src/components/SEO.astro` |
| Site Header | Sticky translucent navbar, active-route highlighting, mobile drawer, search trigger, and `DarkModeToggle` island | `src/components/Header.astro` |
| Site Footer | Brand summary, Discover/Connect link columns, and dynamic copyright year | `src/components/Footer.astro` |
| Hero Banner | Landing page hero section with gradient headline highlight and primary/secondary CTAs | `src/components/Hero.astro` |
| Project Card | Reusable card for featured projects on `/`, linking to `/research#<id>` | `src/components/ProjectCard.astro` |
| Theme Toggle Island | Hydrated Preact button toggling `data-theme="dark"` and persisting to `localStorage` | `src/components/ui/DarkModeToggle.jsx` |
| Publications Island | Hydrated Preact explorer providing live search, year filtering, abstract expansion, DOI links, and BibTeX copy | `src/components/ui/PublicationList.jsx` |
| Contact Form Island | Hydrated Preact form supporting optional `PUBLIC_CONTACT_ENDPOINT` POST or `mailto:` + clipboard draft fallback | `src/components/forms/ContactForm.jsx` |
| Design Tokens & Base CSS | Tailwind v4 entry, raw `--theme-*` tokens, `@theme inline` bridge, base rules, and component utilities | `src/styles/styles.css` |
| Hero Styles | Gradient background, mesh overlays, title scale, and hero button styling | `src/styles/components.css` |
| Animations | `.reveal` scroll-reveal classes, keyframes (`fadeInUp`, `fadeIn`, `spin`), and `prefers-reduced-motion` overrides | `src/styles/animations.css` |
| Dark Mode Overrides | `:root[data-theme='dark']` token overrides plus header, mobile menu, hero, select caret, footer, and Pagefind tweaks | `src/styles/dark-mode.css` |
| CI/CD Pipeline | Builds via `withastro/action@v3` and deploys `dist/` to GitHub Pages on push to `main`/`master` | `.github/workflows/deploy.yml` |

## Pattern Overview

**Overall:** Static-First Multi-Page Architecture (MPA) with Astro Islands + View Transitions

**Key Characteristics:**
- **Zero-JS by default with targeted hydration:** All content pages, navigation, icons (`lucide-preact` SSR'd in `.astro`), and Markdown rendering emit static HTML; client JS is limited to three Preact islands (`DarkModeToggle.jsx`, `PublicationList.jsx`, `ContactForm.jsx`), small inline/bundled transition scripts in `BaseLayout.astro` and `Header.astro`, and Pagefind search assets.
- **SPA-like navigation over static HTML:** `ClientRouter` (`astro:transitions`) in `src/layouts/BaseLayout.astro:84` intercepts link navigation, swaps DOM fragments, and re-runs `astro:page-load` / `astro:after-swap` hooks.
- **Build-time typed Markdown collections:** Astro 5 Content Layer `glob()` loaders validate frontmatter via Zod at build time in `src/content.config.ts`.
- **Two-stage static search build:** `npm run build` executes `astro build && pagefind --site dist` (`package.json:7`), indexing elements tagged with `data-pagefind-body` while excluding navigation/footer/modal/404 regions tagged `data-pagefind-ignore`.
- **Subpath-aware deployment:** Configured for GitHub Pages subpath hosting (`base: '/metabolic_lab_website'` in `astro.config.mjs:9`). Internal links and local asset paths prefix `baseUrl = import.meta.env.BASE_URL.replace(/\/$/, '')`.

## Layers

**Build & Configuration Layer:**
- Purpose: Compiles Astro/Preact/Tailwind v4 bundles, generates XML sitemap, and builds Pagefind search index.
- Location: `astro.config.mjs`, `package.json`, `tsconfig.json`, `.github/workflows/deploy.yml`
- Contains: Astro integration plugins (`@astrojs/preact`, `@astrojs/sitemap`, `@tailwindcss/vite`), TypeScript strict preset (`astro/tsconfigs/strict`), GitHub Pages workflow.
- Depends on: Node.js environment, npm lockfile (`package-lock.json`).
- Used by: Local dev server (`npm run dev`) and CI deployment pipeline.

**Content Layer:**
- Purpose: Stores structured academic records as Markdown files with Zod-enforced YAML frontmatter.
- Location: `src/content.config.ts`, `src/content/{projects,publications,team,news}/*.md`
- Contains:
  - `projects` (`src/content.config.ts:17-27`): `title`, `summary`, `status`, `image?`, `doi?`, `featured` (default `false`). Currently 5 entries.
  - `publications` (`src/content.config.ts:4-15`): `title`, `authors`, `venue`, `year`, `abstract?`, `doi?`, `tags?`. Currently 6 entries (none populate `tags`).
  - `team` (`src/content.config.ts:29-45`): `name`, `role`, `title`, `bio`, `image?`, `email?`, `website?`, `linkedin?`, `qualifications?`, `achievements?`, `researchFocus?`, `order?`. Currently 2 entries.
  - `news` (`src/content.config.ts:47-56`): `title`, `summary`, `date` (string `YYYY-MM-DD`), `image?`, `authors?`. Currently 4 entries.
- Depends on: `astro:content` (`defineCollection`, `z`) and `astro/loaders` (`glob`).
- Used by: `src/pages/*.astro` and `src/pages/team/*.astro` via `getCollection()` and `render()`.

**Layout & Chrome Layer:**
- Purpose: Shared HTML shell, security headers, SEO tags, theme bootstrap, global search modal, navigation, and footer.
- Location: `src/layouts/BaseLayout.astro`, `src/components/{Header,Footer,SEO}.astro`
- Contains: CSP `<meta>` tag, Google Fonts (`Inter`, `Space Grotesk`), Pagefind UI script/CSS tags, inline FOUC-prevention theme script, `ClientRouter`, skip link, `#search-modal` dialog, and `IntersectionObserver` scroll reveal.
- Depends on: `src/styles/*.css`, `src/components/ui/DarkModeToggle.jsx`.
- Used by: Every route in `src/pages/`.

**Styling Layer (4-file CSS cascade):**
- Purpose: Provides design tokens, Tailwind v4 utilities, dark theme switching, component primitives, and motion rules.
- Location: `src/styles/styles.css` → `components.css` → `animations.css` → `dark-mode.css` (imported in that exact order in `src/layouts/BaseLayout.astro:4-7`).
- Contains:
  1. `src/styles/styles.css`: `@import "tailwindcss"`, `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *))`, raw `:root` `--theme-*` variables, semantic `--color-*` aliases, `@theme inline` Tailwind v4 token bridge, `@layer base` resets, and `@layer components` primitives (`.max-container`, `.section-header`, `.pill-button`, `.card-surface`, `.site-footer`, `.form-*`).
  2. `src/styles/components.css`: `.hero*` layout, radial mesh backdrop, `.accent-highlight` gradient text, and `.hero-button` styles inside `@layer components`.
  3. `src/styles/animations.css`: `.reveal`/`.is-visible`, `[data-stagger]` delays, keyframes, `.spinner`, and `@media (prefers-reduced-motion: reduce)`.
  4. `src/styles/dark-mode.css`: `:root[data-theme='dark']` overrides for `--theme-*` tokens (propagating automatically into Tailwind v4 utilities), shadows, Pagefind CSS vars, header/mobile menu opacity, hero dark gradient, select arrow SVG color, footer border, and `html.no-transitions`.
- Depends on: `@tailwindcss/vite` plugin.
- Used by: `src/layouts/BaseLayout.astro` (plus scoped `<style>` blocks inside `Header.astro`, `Hero.astro`, `ProjectCard.astro`, `research.astro`, `team/index.astro`, `team/[id].astro`).

**Pages / Route Layer:**
- Purpose: Maps file paths to static HTML routes and passes build-time content into templates and Preact islands.
- Location: `src/pages/`
- Route map (8 generated routes across 10 current records of dynamic content):

| Route | Source File | Collections Read | Preact Islands | Pagefind Status |
|-------|-------------|------------------|----------------|-----------------|
| `/` | `src/pages/index.astro` | `projects` (featured, top 3), `team` (sorted by `order`), `news` (top 3) | `DarkModeToggle` (`client:load` in Header), `ContactForm` (`client:visible`) | Indexed (`data-pagefind-body`) |
| `/about` | `src/pages/about.astro` | `projects`, `publications`, `team` (counts only) | `DarkModeToggle` (`client:load` in Header) | Indexed (`data-pagefind-body`) |
| `/research` | `src/pages/research.astro` | `projects` (split `Active` vs. other) | `DarkModeToggle` (`client:load` in Header) | Indexed (`data-pagefind-body`) |
| `/publications` | `src/pages/publications.astro` | `publications` (sorted `year` desc) | `DarkModeToggle` (`client:load` in Header), `PublicationList` (`client:load`) | Indexed (`data-pagefind-body`) |
| `/news` | `src/pages/news.astro` | `news` (grouped by UTC year desc) | `DarkModeToggle` (`client:load` in Header) | Indexed (`data-pagefind-body`) |
| `/team` | `src/pages/team/index.astro` | `team` (sorted by `order`) | `DarkModeToggle` (`client:load` in Header) | Indexed (`data-pagefind-body`) |
| `/team/[id]` | `src/pages/team/[id].astro` | `team` (`getStaticPaths` + `render()`) | `DarkModeToggle` (`client:load` in Header) | Indexed (`data-pagefind-body`) |
| `/404` | `src/pages/404.astro` | None | `DarkModeToggle` (`client:load` in Header) | Excluded (`data-pagefind-ignore`) |

**Interactive Island Layer (Preact):**
- Purpose: Handles client-side state transitions without shipping a full SPA framework.
- Location: `src/components/ui/DarkModeToggle.jsx`, `src/components/ui/PublicationList.jsx`, `src/components/forms/ContactForm.jsx`
- Depends on: `preact/hooks` (`useState`, `useEffect`, `useMemo`), `lucide-preact`.
- Used by: `Header.astro`, `publications.astro`, `index.astro`.

## Data Flow

### Build-Time Static Generation & Search Indexing

1. `npm run build` runs `astro build` (`package.json:7`).
2. Astro loads and validates all `.md` files via `glob()` loaders in `src/content.config.ts:4-56`. Invalid frontmatter fails the build immediately.
3. Each page in `src/pages/` queries `getCollection()` (and `render()` on `src/pages/team/[id].astro:17`), sorts/groups records, and renders static HTML into `dist/`.
4. `@astrojs/sitemap` emits `dist/sitemap-index.xml` using `site` and `base` from `astro.config.mjs:8-9`.
5. `pagefind --site dist` crawls generated HTML, indexes `<main data-pagefind-body>` regions (ignoring `Header`, `Footer`, `#search-modal`, and `/404`), and writes `dist/pagefind/` assets.

### Primary Client Navigation & Global Search Flow

1. User loads any route; inline `<script is:inline>` in `src/layouts/BaseLayout.astro:45-81` reads `localStorage.getItem('bioai-theme')` (or `prefers-color-scheme`) and sets/removes `data-theme="dark"` before first paint.
2. On `astro:page-load`, `src/layouts/BaseLayout.astro:209-265` mounts `new PagefindUI({ element: '#search-modal-content', baseUrl: `${baseUrl}/` })`, binds `[id="search-trigger"]` and `[data-open-search]` click handlers, removes `no-transitions`, and attaches an `IntersectionObserver` to `.reveal:not(.is-visible)` elements.
3. Pressing `Ctrl+K` / `Cmd+K` or clicking search opens `#search-modal`, stores `window.__bioaiLastFocus`, traps `Tab` focus inside the modal, and closes/restores focus on `Escape` or backdrop click (`src/layouts/BaseLayout.astro:144-207`).
4. Clicking an internal link triggers `ClientRouter`; `astro:after-swap` re-applies the active theme (`src/layouts/BaseLayout.astro:76-78`) and clears `no-transitions` (`src/layouts/BaseLayout.astro:267-269`).

### Publications Filtering & BibTeX Flow

1. `src/pages/publications.astro:9-10` fetches and sorts `publications` descending by `year` at build time, passing the array as `initialPublications` to `<PublicationList client:load />` (`src/pages/publications.astro:39`).
2. `PublicationList.jsx` derives unique sorted `years` (`lines 11-14`) and filters by `selectedYear` and case-insensitive substring match over `title`, `authors`, `venue`, and `abstract` (`lines 16-34`).
3. Clicking `Abstract` toggles `expandedAbstract` (`line 161`); clicking `Copy BibTeX` builds a BibTeX string and writes to `navigator.clipboard`, announcing success/failure in an `aria-live="polite"` region (`lines 36-53`, `121-123`).

### Contact Form Submission Flow

1. `ContactForm.jsx` hydrates when scrolled into view (`client:visible` in `src/pages/index.astro:129`).
2. On submit, honeypot field `_gotcha` silently drops bot submissions (`src/components/forms/ContactForm.jsx:33-36`).
3. If `import.meta.env.PUBLIC_CONTACT_ENDPOINT` is defined at build time, it sends a JSON `POST` request (`lines 49-73`). On network/HTTP error, it falls back to `mailto:` + clipboard draft text.
4. When `PUBLIC_CONTACT_ENDPOINT` is unset (current production config in `.github/workflows/deploy.yml`), it builds a pre-filled `mailto:a.islam@lboro.ac.uk` URL, renders an `"Open Email App"` link and `"Copy Message"` button, and triggers `window.location.href = url` (`lines 75-85`).

**State Management:**
- Theme: `localStorage` key `'bioai-theme'` synced to `<html data-theme="dark">` (no global store).
- Page-local UI state: Preact `useState` hooks inside `PublicationList.jsx`, `ContactForm.jsx`, and `DarkModeToggle.jsx`.
- Transition-persistent guards: Module-level flags on `window` (`__bioaiThemeListener`, `__bioaiSearchKeydown`, `__bioaiHeaderKeydown`, `__bioaiLastFocus`).

## Key Abstractions

**Astro 5 Content Layer (`glob()` loader + Zod):**
- Purpose: Single validated schema contract between Markdown frontmatter and TypeScript templates.
- Examples: `src/content.config.ts`
- Pattern: Declarative `defineCollection({ loader: glob(...), schema: z.object(...) })` exported as `collections`.

**Two-Tier CSS Custom Property Bridge:**
- Purpose: Lets CSS variables change under `:root[data-theme='dark']` while keeping Tailwind v4 `@theme inline` utility classes reactive without circular variable references.
- Examples: `src/styles/styles.css:4-129`, `src/styles/dark-mode.css:5-49`
- Pattern: `--theme-*` (raw values) → `--color-*` (aliases & `@theme inline` registrations).

**`window.__bioai*` Listener Guards:**
- Purpose: Prevents duplicate `document`/`window` event listeners when `ClientRouter` swaps pages across navigations.
- Examples: `src/layouts/BaseLayout.astro:65-79`, `src/layouts/BaseLayout.astro:171-207`, `src/components/Header.astro:258-267`
- Pattern: Boolean guard on `window` before registering global `keydown` or `matchMedia` listeners.

**`baseUrl` Path Prefixing Helper (Inline Pattern):**
- Purpose: Ensures internal links and public assets resolve under `/metabolic_lab_website/` on GitHub Pages.
- Examples: `src/layouts/BaseLayout.astro:17`, `src/components/Header.astro:13`, `src/components/Footer.astro:3`, `src/pages/index.astro:10`, `src/pages/research.astro:8`, `src/pages/news.astro:8`
- Pattern: `const baseUrl = import.meta.env.BASE_URL.replace(/\/$/, '');` (currently duplicated inline across files rather than centralized in a `src/lib/` utility).

## Entry Points

**Build-Time Entry Points:**
- Location: `astro.config.mjs` and `src/pages/**/*.astro`
- Triggers: `npm run dev`, `npm run build`, or push to `main`/`master` via `.github/workflows/deploy.yml`
- Responsibilities: Compiles static HTML routes, sitemap, styles, Preact bundles, and Pagefind index.

**Browser Document Entry Point:**
- Location: `src/layouts/BaseLayout.astro`
- Triggers: Direct HTTP load or `ClientRouter` soft navigation
- Responsibilities: Applies CSP, SEO metadata, theme state before paint, Pagefind search modal lifecycle, and scroll-reveal animations.

## Architectural Constraints

- **Static-only hosting:** Deployed to GitHub Pages (`.github/workflows/deploy.yml`); no server runtime, API routes, SSR endpoints, or database exist. Any form submission backend must be external (`PUBLIC_CONTACT_ENDPOINT`).
- **Subpath deployment:** `base: '/metabolic_lab_website'` in `astro.config.mjs:9` requires every internal href, asset src, and Pagefind `baseUrl` to respect `import.meta.env.BASE_URL`.
- **Content Security Policy:** `src/layouts/BaseLayout.astro:18-28` enforces a `<meta>` CSP restricting scripts to `'self' 'unsafe-inline'`, styles to `'self' 'unsafe-inline' https://fonts.googleapis.com`, and images to `'self' https://lh3.googleusercontent.com data:`. Localizing team portraits removes the need for `https://lh3.googleusercontent.com`.
- **View Transitions lifecycle:** Scripts relying on DOM nodes must initialize inside `astro:page-load`, while global `document`/`window` listeners must be guarded against duplicate binding.
- **Global state:** `window.__bioaiThemeListener`, `window.__bioaiSearchKeydown`, `window.__bioaiHeaderKeydown`, and `window.__bioaiLastFocus` hold singleton flags/focus references across soft navigations.
- **Circular imports:** None detected. Dependencies flow strictly downward (`pages` → `layouts`/`components` → `styles`/`content`).
- **Threading:** Pure browser main-thread execution; no Web Workers or service workers.

## Architectural & Schema Gaps vs. Authoritative Lab Reference

The current repository still carries the legacy **"BioAI Lab"** architecture and omits several schemas, routes, and verified records defined by the authoritative **Bioengineering Lab** source (`https://github.com/bioengineeringlab`, Department of Chemical Engineering, Loughborough University):

### 1. Lab Branding & Identity Mismatch (Systemic)
- Current code hardcodes `"BioAI Lab"` and `bioai-*` identifiers across `package.json:2-4`, `src/layouts/BaseLayout.astro`, `src/components/SEO.astro:20,30`, `src/components/Header.astro:21,29`, `src/components/Footer.astro:17,40`, `src/components/forms/ContactForm.jsx:15,69,80`, `src/pages/about.astro`, `src/pages/research.astro`, `src/pages/publications.astro`, `src/pages/news.astro`, `src/pages/team/index.astro`, `src/pages/team/[id].astro`, `src/styles/dark-mode.css`, and `src/content/news/new-phd-student-joins-the-lab.md`.
- Target identity: **Bioengineering Lab** — *Systems Biology · Bioinformatics · Synthetic Biology · Metabolic Engineering*, with GitHub portal `https://github.com/bioengineeringlab` and ORCID `https://orcid.org/0009-0004-9627-3915`.
- `src/components/SEO.astro:27-45` JSON-LD lacks `sameAs` links to the lab GitHub organization and ORCID profile.

### 2. `team` Collection Schema & Template Gaps
- `src/content.config.ts:29-45` only defines `email`, `website`, and `linkedin` for external links. It **lacks** `github`, `scholar`, and `orcid` optional URL fields (and optional `affiliation`/`collaborators` or `careerHistory`).
- `src/pages/team/[id].astro:50-71` only renders `email`, `linkedin`, and `website` in the profile sidebar — no icons or links for GitHub, Google Scholar, or ORCID.
- **Missing 3rd member:** `src/content/team/` contains only `dr-ahsan-islam.md` and `tamoghna-das.md`. **Dr Supreeta Vijayakumar** (Post-Doc Researcher; focus: Computational bioengineering, Genome Scale Modelling; GitHub `svijayakumar32`, Google Scholar `KZn12tYAAAAJ`, LinkedIn `supreeta-vijayakumar`) has no content file.
- **Layout fragility at 3 members:** Both `src/pages/index.astro:71` (`lg:grid-cols-2 max-w-5xl`) and `src/pages/team/index.astro:25` (`md:grid-cols-2 max-w-4xl`) are hardcoded for 2 cards; adding Dr Supreeta Vijayakumar will leave an orphan card unless updated to a 3-column grid (`lg:grid-cols-3`).
- **Stale/incomplete member profiles:** `dr-ahsan-islam.md` lacks MIT Postdoc (2014–2017, Profs. G. Stephanopoulos & K. L. J. Prather), Senior Lecturer (2022–Present) / Lecturer (2017–2022) progression, Commonwealth Scholar note, MIT/EPFL collaborations, ASM/CSChE affiliations, GitHub, and Google Scholar. `tamoghna-das.md` uses `https://linkedin.com/in/tamoghna-das` instead of `https://www.linkedin.com/in/tamoghnadas12/` and lacks GitHub (`https://github.com/Tamoghna12`) and Google Scholar (`https://scholar.google.com/citations?user=fnuuBMwAAAAJ&hl=en`).

### 3. Missing Software / Code Archives & Open Science Architecture
- There is **no** `software` (or `tools` / `open-science`) collection in `src/content.config.ts`, **no** `src/content/software/` directory, and **no** `src/pages/software.astro` (or `/open-science`) route.
- `src/components/Header.astro:4-11` and `src/components/Footer.astro:20-37` expose no link to Software/Code Archives or `https://github.com/bioengineeringlab`.
- No architectural home exists for the lab's computational stack (`Python`, `R`, `MATLAB`, `GNU Bash`, `Git`, `COBRApy` / `COBRA Toolbox`, `SBML`, `NumPy`, `SciPy`, `pandas`, `scikit-learn`, `Matplotlib`) or Open Science standards (`FAIR` principles, `MIT` license for code, `CC-BY-4.0` for datasets, Zenodo DOIs, `CITATION.cff`).

### 4. Research Themes & Mission Alignment Gaps
- `src/pages/about.astro:58-77` frames 3 pillars as *Metabolic Engineering*, *Systems Biology*, and *Artificial Intelligence*. The authoritative lab defines 3 core research themes:
  1. **Constraint-Based & Hybrid Modelling** (GEMs, flux balance analysis, mechanistic–AI hybrid frameworks)
  2. **Synthetic Biology & Pathway Engineering** (biosynthetic pathways and regulatory circuits for sustainable biochemical production)
  3. **Computational Bioengineering & Reproducible Workflows** (open-source bioinformatics pipelines, FAIR-compliant research software)
- `src/content.config.ts:17-27` (`projects` schema) has no `themes`, `tags`, `repoUrl`, `zenodoDoi`, or `members` fields to cross-link projects to themes, team members, or repositories.

### 5. `publications` Collection Coverage & Schema Gaps
- `src/content/publications/` has 6 entries, missing at least 4 verified publications:
  - Jácome et al., *Environmental Science & Technology* (2019), DOI `10.1021/acs.est.9b02339`
  - Islam et al., *Microbial Biotechnology* (2016), DOI `10.1111/1751-7915.12315`
  - Islam et al., *Integrative Biology* (2015), DOI `10.1039/c5ib00095e`
  - Islam, Edwards, Mahadevan, *PLoS Computational Biology* (2010), DOI `10.1371/journal.pcbi.1000887`
- `src/pages/publications.astro:24` links only to the staff page (`https://www.lboro.ac.uk/departments/chemical/staff/ahsan-islam`) rather than the central Loughborough publications database (`http://publications.lboro.ac.uk/publications/all/collated/cgmi2.html`).
- `src/content.config.ts:4-15` lacks optional `type` (article/review/preprint), `openAccess`, `codeUrl`, and `dataUrl` (Zenodo DOI) fields needed for Open Science linking.
- None of the 6 existing publication Markdown files populate the already-supported `tags` array.

### 6. Missing Dynamic Detail Routes & Shared Utilities
- No `src/pages/projects/[id].astro` or `src/pages/news/[id].astro` detail routes exist (only `team` has `[id].astro`). Projects link via fragment hashes (`/research#<id>`).
- No `src/lib/` or `src/utils/` module exists, causing duplicated `baseUrl`, `formatDate`, and `resolveImage` helpers across pages and components.

## Anti-Patterns

### Duplicated Route/Asset Helpers
**What happens:** `baseUrl = import.meta.env.BASE_URL.replace(/\/$/, '')` is redefined in 10+ files; `formatDate()` is copy-pasted between `src/pages/index.astro:12-21` and `src/pages/news.astro:12-21`; `resolveImage()` is duplicated between `src/pages/research.astro:9-10` and `src/pages/news.astro:9-10` (and inlined in `src/components/ProjectCard.astro:9-11`).
**Why it's wrong:** Subpath or date-formatting changes require synchronized edits across many files, risking broken links or inconsistent date rendering.
**Do this instead:** Centralize `withBase()`, `resolveAsset()`, and `formatLabDate()` in a shared `src/lib/site.ts` helper and import them in `.astro` templates.

### Hardcoded Grid Symmetry for Current Team Count
**What happens:** `src/pages/index.astro:71` (`lg:grid-cols-2`) and `src/pages/team/index.astro:25` (`md:grid-cols-2`) assume exactly 2 team members; `src/pages/about.astro:100` hardcodes `'3'` for `'Core Pillars'`; `src/pages/index.astro:58` labels the link `Explore All Projects ({allFeatured.length})` instead of counting all projects.
**Why it's wrong:** Adding Dr Supreeta Vijayakumar breaks the team grid layout, and adding a non-featured project causes the Home button count to under-report total projects.
**Do this instead:** Use responsive `md:grid-cols-2 lg:grid-cols-3` for team cards and query `allProjects.length` for total project counts.

### Redundant System-Theme Listeners
**What happens:** Both the inline head script (`src/layouts/BaseLayout.astro:67-75`) and `DarkModeToggle.jsx` (`lines 20-33`) attach `matchMedia('(prefers-color-scheme: dark)').addEventListener('change', ...)`.
**Why it's wrong:** Duplicate state synchronization paths complicate theme debugging and can drift if one listener updates `data-theme` without updating Preact state.
**Do this instead:** Keep `data-theme` mutation in one place (`BaseLayout.astro`) and have `DarkModeToggle.jsx` observe or sync via a `MutationObserver` or custom `theme-change` event.

### BibTeX Citation Key Collisions
**What happens:** `src/components/ui/PublicationList.jsx:37-44` generates BibTeX keys solely as `${lastName}${pub.data.year}`.
**Why it's wrong:** Any author publishing two first-author papers in the same year produces identical BibTeX keys, breaking reference managers on import.
**Do this instead:** Append a disambiguating title word (e.g., `${lastName}${pub.data.year}${firstWord}`) or derive keys from the DOI suffix / entry slug.

## Error Handling

**Strategy:** Fail-fast at build time for schema violations; graceful client-side fallbacks for runtime APIs.

**Patterns:**
- **Content validation:** Zod schemas in `src/content.config.ts` reject malformed Markdown frontmatter during `astro build`.
- **Contact form fallback:** `src/components/forms/ContactForm.jsx:51-85` catches fetch errors and non-OK responses, preserving the user's message inside a `mailto:` link and copyable draft panel.
- **Clipboard fallback:** Both `ContactForm.jsx:88-96` and `PublicationList.jsx:46-52` catch rejected `navigator.clipboard.writeText()` promises and surface explicit error feedback (`aria-live="polite"` / inline message).
- **LocalStorage guard:** `src/layouts/BaseLayout.astro:56-60` wraps `localStorage.getItem` in `try/catch`, though `src/components/ui/DarkModeToggle.jsx:10,22,47` reads/writes `localStorage` without `try/catch`.
- **Avatar fallback:** Missing `data.image` renders initials in `src/pages/index.astro:85-89`, `src/pages/team/index.astro:39-43`, and `src/pages/team/[id].astro:38-42`.

## Cross-Cutting Concerns

**Logging:** None in production; no analytics, error reporting, or console telemetry configured.
**Validation:** Build-time Zod validation on Markdown content collections (`src/content.config.ts`); native HTML5 `required`/`type="email"` validation plus honeypot (`_gotcha`) in `src/components/forms/ContactForm.jsx`.
**Authentication:** Not applicable — fully public static academic site with no user accounts or protected routes.
**Accessibility:** Skip-to-content link (`BaseLayout.astro:99-104`), `aria-current="page"` on active nav links (`Header.astro:45`), focus trap & `Escape` handling in `#search-modal` (`BaseLayout.astro:171-207`), `aria-live` announcements in `PublicationList.jsx` and `ContactForm.jsx`, `aria-hidden="true"` on decorative icons, and `@media (prefers-reduced-motion: reduce)` (`src/styles/animations.css:65-77`).
**Security:** `<meta http-equiv="Content-Security-Policy">` (`BaseLayout.astro:18-28`), `referrerpolicy="no-referrer"` on external avatars, `rel="noopener noreferrer"` on `target="_blank"` links, honeypot spam field on `ContactForm.jsx`.

---

*Architecture analysis: 2026-12-31*
