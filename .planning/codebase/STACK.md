# Technology Stack

**Analysis Date:** 2026-12-31

## Languages

**Primary:**
- Astro (`.astro`) - Static site pages, layouts, and server-rendered UI components (`src/layouts/BaseLayout.astro`, `src/pages/*.astro`, `src/pages/team/*.astro`, `src/components/*.astro`)
- JavaScript / JSX (`.jsx`) - Client-hydrated Preact interactive islands (`src/components/forms/ContactForm.jsx`, `src/components/ui/DarkModeToggle.jsx`, `src/components/ui/PublicationList.jsx`)
- TypeScript (`.ts` & inline Astro scripts) - Content collection schemas (`src/content.config.ts`), component `Props` interfaces, and typed browser scripts (`src/layouts/BaseLayout.astro`, `src/components/Header.astro`)
- CSS - Tailwind CSS v4 CSS-first configuration, design tokens, animations, and dark mode overrides (`src/styles/styles.css`, `src/styles/components.css`, `src/styles/animations.css`, `src/styles/dark-mode.css`)

**Secondary:**
- Markdown + YAML Frontmatter (`.md`) - Structured content collections (`src/content/publications/*.md`, `src/content/projects/*.md`, `src/content/team/*.md`, `src/content/news/*.md`)
- SVG - Vector favicon/logo mark (`public/favicon.svg`) and UI icons rendered via `lucide-preact` and inline `<svg>`
- YAML - GitHub Actions deployment workflow (`.github/workflows/deploy.yml`)
- XML / plain text (build output & crawler config) - `public/robots.txt`, generated `dist/sitemap-index.xml`, `dist/sitemap-0.xml`

## Runtime

**Environment:**
- Node.js - Required engine per `node_modules/astro/package.json` and `node_modules/@astrojs/preact/package.json`: `18.20.8 || ^20.3.0 || >=22.0.0` (CI uses `withastro/action@v3` on `ubuntu-latest`, which defaults to Node 20; `node-version: 22` is commented out in `.github/workflows/deploy.yml:26`). No `.nvmrc` or `.node-version` file is present.
- Module system: ES Modules (`"type": "module"` in `package.json:5`).

**Package Manager:**
- npm (`>=9.6.5` per `node_modules/astro/package.json` engines; `pnpm >=7.1.0` also supported by Astro)
- Lockfile: present (`package-lock.json`, `lockfileVersion: 3`)

## Frameworks

**Core:**
- `astro` `^5.4.1` (installed `5.18.1`) - Static-first multi-page web framework with Content Layer API (`glob()` loader), View Transitions (`ClientRouter`), and island architecture (`astro.config.mjs`, `src/content.config.ts`)
- `preact` `^10.26.4` (installed `10.29.1`) - Lightweight React-compatible UI library powering interactive islands (`src/components/forms/ContactForm.jsx`, `src/components/ui/DarkModeToggle.jsx`, `src/components/ui/PublicationList.jsx`)
- `@astrojs/preact` `^4.1.1` (installed `4.1.3`) - Astro integration for SSR and client hydration of Preact components (`astro.config.mjs:2,10`)
- `tailwindcss` `^4.3.5` (installed `4.3.5`) - Utility-first CSS framework configured CSS-first via `@import "tailwindcss"`, `@custom-variant dark`, and `@theme inline` (`src/styles/styles.css:1-2,99-131`)

**Testing:**
- Not detected (no `vitest`, `jest`, `playwright`, or test scripts configured in `package.json`; no `vitest.config.*`, `jest.config.*`, or `playwright.config.*` present)

**Build/Dev:**
- `@tailwindcss/vite` `^4.3.5` (installed `4.3.5`) - Tailwind CSS v4 Vite plugin (`astro.config.mjs:4,12`)
- `@astrojs/sitemap` `^3.7.2` (installed `3.7.2`) - Build-time XML sitemap generator producing `dist/sitemap-index.xml` and `dist/sitemap-0.xml` (`astro.config.mjs:3,10`)
- `pagefind` `^1.5.2` (installed `1.5.2`, `devDependencies`) - Post-build static full-text search indexer invoked via `pagefind --site dist` (`package.json:8`)
- `vite` `7.3.2` (transitive via `astro`; note `@astrojs/preact@4.1.3` nests `vite@6.4.2`)
- `esbuild` `0.27.7` (transitive via `astro`; `@astrojs/preact@4.1.3` nests `esbuild@0.25.12`)
- `typescript` `5.9.3` (transitive; not listed in `package.json` `devDependencies`)
- `@astrojs/compiler` `2.13.1` (transitive `.astro` template compiler)
- `sharp` `0.34.5` (transitive Astro image processing dependency)

## Key Dependencies

**Critical:**
- `astro` `^5.4.1` (`5.18.1` installed) - Static site generation, routing, `ClientRouter` view transitions, and Zod-validated content collections (`src/content.config.ts`)
- `preact` `^10.26.4` (`10.29.1` installed) - Client-side state and interactivity for publication filtering/BibTeX copy, dark mode toggle, and contact form
- `@astrojs/preact` `^4.1.1` (`4.1.3` installed) - Connects Preact islands using `client:load` (`src/components/Header.astro:58`, `src/pages/publications.astro:38`) and `client:visible` (`src/pages/index.astro:129`)
- `@tailwindcss/vite` `^4.3.5` + `tailwindcss` `^4.3.5` - Styling system with custom HSL design tokens mapped via `@theme inline` (`src/styles/styles.css:4-131`) and `[data-theme="dark"]` overrides (`src/styles/dark-mode.css:5-50`)
- `lucide-preact` `^0.477.0` (`0.477.0` installed) - Icon library used across both `.astro` pages and `.jsx` islands (`src/pages/about.astro:3`, `src/pages/research.astro:3`, `src/pages/news.astro:3`, `src/pages/team/index.astro:3`, `src/pages/team/[id].astro:3`, `src/pages/publications.astro:3`, `src/pages/404.astro:2`, `src/components/forms/ContactForm.jsx:2`, `src/components/ui/DarkModeToggle.jsx:2`, `src/components/ui/PublicationList.jsx:2`)
- `pagefind` `^1.5.2` (`1.5.2` installed) - Generates `dist/pagefind/` assets indexed from `[data-pagefind-body]` regions and excluding `[data-pagefind-ignore]` regions (header, footer, search modal, 404 page)
- `zod` `3.25.76` (transitive via `astro/content`; `@astrojs/sitemap@3.7.2` nests `zod@4.3.6`) - Frontmatter schema validation in `src/content.config.ts`

**Infrastructure:**
- `@astrojs/sitemap` `^3.7.2` (`3.7.2` installed) - Automatically emits `sitemap-index.xml` and `sitemap-0.xml` using `site` and `base` from `astro.config.mjs`

**Dependency & Metadata Notes:**
- `package.json:2,4` still uses `"name": "bioai-lab"` and `"description": "Academic website for the BioAI Lab using Astro + Preact"` rather than the authoritative lab name **Bioengineering Lab**.
- Dual transitive versions exist for `vite` (`7.3.2` root vs `6.4.2` nested under `@astrojs/preact`), `esbuild` (`0.27.7` root vs `0.25.12` nested), and `zod` (`3.25.76` root vs `4.3.6` nested under `@astrojs/sitemap`, which also lists `astro: "6.1.0"` in its `devDependencies`). No build breakage is observed, though upgrading Astro or plugins should keep these peer/nested boundaries in mind.
- No linter or formatter is installed (`eslint.config.*`, `.prettierrc`, `biome.json` not present) and no `astro check` script or `@astrojs/check` devDependency is configured.
- No repository `LICENSE` or `CITATION.cff` file exists yet (authoritative lab Open Science standards specify MIT License for code, CC-BY-4.0 for datasets, and `CITATION.cff`).

## Scripts

Defined in `package.json:6-11`:
- `npm run dev` - Starts local Astro dev server (`astro dev`) at `http://localhost:4321/metabolic_lab_website` (note: Pagefind UI assets in `dist/pagefind/` are only produced by `build`).
- `npm run build` - Runs `astro build && pagefind --site dist`, emitting static HTML/CSS/JS, sitemaps, and the Pagefind search index into `dist/`.
- `npm run preview` - Serves the production `dist/` directory locally (`astro preview`).
- `npm run astro` - Direct passthrough to the Astro CLI.

## Configuration

**Environment:**
- Optional build-time public variable: `PUBLIC_CONTACT_ENDPOINT` (`src/components/forms/ContactForm.jsx:5`). When unset, `ContactForm` prepares a `mailto:` draft to `a.islam@lboro.ac.uk` with a clipboard copy fallback.
- Astro built-in: `import.meta.env.BASE_URL` (set to `/metabolic_lab_website` via `astro.config.mjs:9`) is stripped of trailing slash and prepended to internal links, images, favicon, sitemap link, and Pagefind assets.
- `.gitignore:17-18` ignores `.env` and `.env.production`. No `.env.example` template exists in the repo.

**Build:**
- `astro.config.mjs` - Configures:
  - `site: 'https://Tamoghna12.github.io'` (note capital `T`; Astro/URL serialization normalizes generated canonical URLs and sitemaps to `https://tamoghna12.github.io/...`)
  - `base: '/metabolic_lab_website'`
  - `integrations: [preact(), sitemap()]`
  - `vite: { plugins: [tailwindcss()] }`
- `tsconfig.json` - Extends `astro/tsconfigs/strict` (which inherits `base.json`: `target: "ESNext"`, `module: "ESNext"`, `moduleResolution: "Bundler"`, `verbatimModuleSyntax: true`, `isolatedModules: true`, `noEmit: true`, `forceConsistentCasingInFileNames: true`, `jsx: "preserve"`, `strict: true`). Includes `[".astro/types.d.ts", "**/*"]`, excludes `["dist"]`.
- `src/content.config.ts` - Defines 4 Astro 5 Content Layer collections using `glob()` loaders (`**/[^_]*.md`): `publications`, `projects`, `team`, `news`.
- No `tailwind.config.*` or `postcss.config.*` is used (Tailwind v4 runs purely via `@tailwindcss/vite` and `src/styles/styles.css`).
- `.github/workflows/deploy.yml` - GitHub Pages CI/CD pipeline.

## Built Output & Routes

Verified from `dist/sitemap-0.xml` (8 indexed routes) plus custom `src/pages/404.astro`:
- `/metabolic_lab_website/` (`src/pages/index.astro`)
- `/metabolic_lab_website/about/` (`src/pages/about.astro`)
- `/metabolic_lab_website/research/` (`src/pages/research.astro`)
- `/metabolic_lab_website/team/` (`src/pages/team/index.astro`)
- `/metabolic_lab_website/team/dr-ahsan-islam/` (`src/pages/team/[id].astro` from `src/content/team/dr-ahsan-islam.md`)
- `/metabolic_lab_website/team/tamoghna-das/` (`src/pages/team/[id].astro` from `src/content/team/tamoghna-das.md`)
- `/metabolic_lab_website/publications/` (`src/pages/publications.astro`)
- `/metabolic_lab_website/news/` (`src/pages/news.astro`)
- `404.html` (`src/pages/404.astro`, excluded from Pagefind via `data-pagefind-ignore`)

## Platform Requirements

**Development:**
- Node.js `18.20.8`, `^20.3.0`, or `>=22.0.0` and npm `>=9.6.5`
- Pre-built `dist/pagefind/` assets required for the global `Ctrl+K` / `Cmd+K` search modal to populate during local preview (run `npm run build` before `npm run preview`)

**Production:**
- Static hosting on GitHub Pages (`https://tamoghna12.github.io/metabolic_lab_website/`)
- Deployed automatically on push to `main` or `master` (or manual `workflow_dispatch`) via `.github/workflows/deploy.yml`
- No server-side runtime, SSR adapter, or backend database required

**Authoritative Lab Computational Stack (Research Domain — distinct from Website Stack):**
- Languages & tooling used by the Bioengineering Lab's research workflows (not installed in this website repo): Python, R, MATLAB, GNU Bash, Git; COBRApy / COBRA Toolbox, SBML, NumPy, SciPy, pandas, scikit-learn, Matplotlib.
- Open Science standards: FAIR principles, MIT License (code), CC-BY-4.0 (datasets), Zenodo DOIs, `CITATION.cff`.

---

*Stack analysis: 2026-12-31*
