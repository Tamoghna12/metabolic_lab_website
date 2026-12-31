# Coding Conventions

**Analysis Date:** 2026-12-31

## Naming Patterns

**Files:**
- Astro layout & static components: PascalCase — `src/layouts/BaseLayout.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/Hero.astro`, `src/components/ProjectCard.astro`, `src/components/SEO.astro`.
- Preact interactive islands: PascalCase `.jsx` — `src/components/forms/ContactForm.jsx`, `src/components/ui/PublicationList.jsx`, `src/components/ui/DarkModeToggle.jsx`.
- Astro routes: lowercase kebab-case — `src/pages/index.astro`, `src/pages/about.astro`, `src/pages/research.astro`, `src/pages/publications.astro`, `src/pages/news.astro`, `src/pages/404.astro`, `src/pages/team/index.astro`, `src/pages/team/[id].astro`.
- Stylesheets: lowercase kebab-case — `src/styles/styles.css`, `src/styles/components.css`, `src/styles/animations.css`, `src/styles/dark-mode.css`.
- Content collection entries: lowercase kebab-case `.md` matching entity name or publication title slug — e.g., `src/content/team/dr-ahsan-islam.md`, `src/content/projects/digital-twin-for-bioprocess-optimization.md`, `src/content/news/new-phd-student-joins-the-lab.md`. Prefix unpublished templates or drafts with `_` so the `glob({ pattern: '**/[^_]*.md' })` loader ignores them (`src/content.config.ts`).

**Functions:**
- Use camelCase for all functions and handlers: `formatDate` (`src/pages/index.astro`), `resolveImage` (`src/pages/research.astro`, `src/pages/news.astro`), `buildMailtoUrl`, `handleSubmit`, `handleCopyDraft` (`src/components/forms/ContactForm.jsx`), `handleCopyBibTeX` (`src/components/ui/PublicationList.jsx`), `getFocusable`, `openSearchModal`, `closeSearchModal` (`src/layouts/BaseLayout.astro`), `closeMobileMenu` (`src/components/Header.astro`), `applyTheme`, `toggleTheme` (`src/components/ui/DarkModeToggle.jsx`).

**Variables & State:**
- Use camelCase for local variables, derived collections, and Preact state hooks: `baseUrl`, `allProjects`, `featuredProjects`, `sortedTeam`, `selectedYear`, `searchQuery`, `expandedAbstract`, `copiedId`, `copyErrorId`.
- Use `UPPER_SNAKE_CASE` for module-level configuration constants: `CONTACT_EMAIL`, `CONTACT_ENDPOINT`, `SUBJECT_LABELS` (`src/components/forms/ContactForm.jsx`).
- Global window guards use double-underscore prefix to prevent duplicate listeners across Astro view transitions: `window.__bioaiThemeListener`, `window.__bioaiSearchKeydown`, `window.__bioaiLastFocus` (`src/layouts/BaseLayout.astro`), `window.__bioaiHeaderKeydown` (`src/components/Header.astro`). Rename these prefixes (e.g., `__lab*` or `__bioeng*`) and the `localStorage` key `'bioai-theme'` (`src/layouts/BaseLayout.astro`, `src/components/ui/DarkModeToggle.jsx`) together when completing the lab rebrand.

**Types & Interfaces:**
- Define component props with `interface Props` in Astro frontmatter (`src/layouts/BaseLayout.astro`, `src/components/ProjectCard.astro`, `src/components/SEO.astro`).
- Avoid `any` for content collection props. Replace `project: any` in `src/components/ProjectCard.astro` with `import type { CollectionEntry } from 'astro:content';` and `project: CollectionEntry<'projects'>`.

## Lab Branding, Terminology & UK English Standards

Align all copy, metadata, and code identifiers to the authoritative lab reference (`https://github.com/bioengineeringlab` and Loughborough University):

- **Lab name:** Use **Bioengineering Lab** — NOT the placeholder **BioAI Lab**. Current residual `"BioAI Lab"` / `"bioai-lab"` references remain in `package.json`, `README.md`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/SEO.astro`, `src/components/forms/ContactForm.jsx`, `src/styles/dark-mode.css`, `src/pages/about.astro`, `src/pages/research.astro`, `src/pages/publications.astro`, `src/pages/team/index.astro`, `src/pages/team/[id].astro`, `src/pages/news.astro`, and `src/content/news/new-phd-student-joins-the-lab.md`.
- **Affiliation & portal:** Department of Chemical Engineering, Loughborough University, UK (`https://www.lboro.ac.uk/departments/chemical/`); GitHub organisation `https://github.com/bioengineeringlab`; ORCID listed on GitHub profile `https://orcid.org/0009-0004-9627-3915`.
- **Canonical tagline:** *Systems Biology · Bioinformatics · Synthetic Biology · Metabolic Engineering*.
- **Core research themes (3):**
  1. Constraint-Based & Hybrid Modelling (GEMs, flux balance analysis, mechanistic–AI hybrid frameworks)
  2. Synthetic Biology & Pathway Engineering (biosynthetic pathways and regulatory circuits for sustainable biochemical production)
  3. Computational Bioengineering & Reproducible Workflows (open-source bioinformatics pipelines, FAIR-compliant research software)
- **Team naming & academic style:** Omit the period after `Dr` in UK academic convention (`Dr Ahsan Islam`, `Dr Supreeta Vijayakumar`, `Tamoghna Das`). Currently `src/content/team/dr-ahsan-islam.md` uses `Dr. Ahsan Islam`, and **Dr Supreeta Vijayakumar** (Post-Doc Researcher) is missing from `src/content/team/`. Authoritative LinkedIn URL for Tamoghna Das is `https://www.linkedin.com/in/tamoghnadas12/` (currently `https://linkedin.com/in/tamoghna-das` in `src/content/team/tamoghna-das.md`).
- **UK English spelling:** Use UK English across all authored prose, headings, metadata, UI strings, and content summaries (`modelling`, `optimise`, `optimisation`, `specialises`, `recognised`, `catalogue`, `programme`, `favour`). Current files mix US spellings (`modeling`, `optimization`, `optimize`, `Specializes`) in `src/components/Hero.astro`, `src/pages/index.astro`, `src/pages/about.astro`, `src/pages/research.astro`, `src/content/team/dr-ahsan-islam.md`, `src/content/team/tamoghna-das.md`, and `src/content/projects/*.md`. **Exception:** preserve published journal paper titles and verbatim abstracts in `src/content/publications/*.md` exactly as printed by the publisher.
- **Computational stack & open-science terms:** When documenting lab software or methods, reference the canonical stack (Python, R, MATLAB, GNU Bash, Git; COBRApy / COBRA Toolbox, SBML, NumPy, SciPy, pandas, scikit-learn, Matplotlib) and FAIR conventions (MIT License for code, CC-BY-4.0 for datasets, Zenodo DOIs, `CITATION.cff`).

## Code Style

**TypeScript:**
- `tsconfig.json` extends `astro/tsconfigs/strict`, includes `[".astro/types.d.ts", "**/*"]`, and excludes `["dist"]`.
- No path aliases (`@/*`) are configured; use relative imports (`../components/Header.astro`).

**Formatting:**
- **No formatter is configured** (no `.prettierrc*`, `biome.json`, or `.editorconfig` detected).
- Observed drift to standardize:
  - Line endings: most files use `CRLF`, while `src/pages/404.astro` and `public/robots.txt` use `LF`.
  - Indentation: `4` spaces in most `.astro`, `.jsx`, and `.css` files vs. `2` spaces in `src/content.config.ts`, `src/components/SEO.astro`, and frontmatter blocks of `src/pages/index.astro` and `src/pages/team/[id].astro`.
  - Semicolons: used consistently across `.ts`, `.js`, `.jsx`, and `.astro` frontmatter.
  - Quotes: single quotes for JS/TS imports and string literals; double quotes for HTML/JSX attributes and YAML frontmatter strings.
- Prescriptive target: add `.editorconfig` (`end_of_line = lf`, `indent_size = 2` or `4` uniformly) and Prettier (`prettier-plugin-astro`) or Biome before expanding the codebase.

**Linting:**
- **No linter is configured** (no `eslint.config.*` or `.eslintrc*` detected).
- Recommended: add `eslint` with `eslint-plugin-astro` and `eslint-plugin-jsx-a11y`, plus `@astrojs/check` for Astro/TS diagnostics.

## Astro & Preact Conventions

**Base URL Handling:**
- `astro.config.mjs` sets `site: 'https://Tamoghna12.github.io'` and `base: '/metabolic_lab_website'`.
- Always compute `const baseUrl = import.meta.env.BASE_URL.replace(/\/$/, '');` and prefix every internal link and asset path (`${baseUrl}/research`, `${baseUrl}/favicon.svg`). Never hardcode root-relative `/research` links.
- Extract duplicated image-path resolution (`resolveImage` in `src/pages/research.astro`, `src/pages/news.astro`, `src/components/ProjectCard.astro`, `src/components/SEO.astro`) into a shared utility (e.g., `src/utils/paths.ts`).

**Preact Islands (`@astrojs/preact` ^4.1.1):**
- Use HTML attribute names **`class=`** and **`for=`** — NOT React's `className=` or `htmlFor=` (see `src/components/forms/ContactForm.jsx`, `src/components/ui/PublicationList.jsx`, `src/components/ui/DarkModeToggle.jsx`).
- Choose minimal hydration directives:
  - `client:load` for immediately visible controls/primary widgets (`DarkModeToggle` in `src/components/Header.astro`, `PublicationList` in `src/pages/publications.astro`).
  - `client:visible` for below-the-fold islands (`ContactForm` in `src/pages/index.astro`).
- Guard client-only theme reads against hydration mismatch using a `mounted` state flag and fixed-size placeholder (`src/components/ui/DarkModeToggle.jsx`).

```jsx
// Correct Preact attribute and hook convention (from src/components/ui/PublicationList.jsx)
<label for="pub-search" class="text-xs font-bold uppercase tracking-wider text-text-tertiary mb-3 block">
    Search
</label>
<input
    id="pub-search"
    type="search"
    value={searchQuery}
    onInput={(e) => setSearchQuery(e.currentTarget.value)}
    class="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface-alt text-text text-sm"
/>
```

**Icons & Media:**
- Use `lucide-preact` (`^0.477.0`) or inline accessible SVG with `aria-hidden="true"` for all UI icons. **Do not use raw Unicode emojis** (they render as missing-glyph boxes on headless Linux).
- Store real team headshots and project figures under `public/images/` and avoid ephemeral third-party hotlinks (`lh3.googleusercontent.com` currently in `src/content/team/dr-ahsan-islam.md` and `src/content/team/tamoghna-das.md`).

**View Transitions (`<ClientRouter />`):**
- Re-bind page-scoped DOM listeners inside `document.addEventListener('astro:page-load', ...)` (`src/layouts/BaseLayout.astro`, `src/components/Header.astro`).
- Bind `document`-level `keydown` and `window.matchMedia` listeners **exactly once** behind a `window.__*` guard flag to avoid listener leaks across navigations.
- Re-apply `data-theme` inside `astro:after-swap` to prevent light-mode flash during page transitions (`src/layouts/BaseLayout.astro`).

**Date Formatting:**
- Always format dates via `Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })` using `.formatToParts()` and `.slice(0, 3)` on the month (`src/pages/index.astro`, `src/pages/news.astro`). This avoids both negative-UTC off-by-one shifts and `en-GB` rendering `"Sept"` alongside 3-letter months. Extract this duplicated helper into a shared `src/utils/dates.ts` module.

## Tailwind CSS v4 & CSS Token Rules

**Entry & Dark Mode Variant:**
- Tailwind v4 runs via `@tailwindcss/vite` (`^4.3.5`) in `astro.config.mjs`.
- `src/styles/styles.css` defines `@import "tailwindcss";` and `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));`.

**Two-Layer Semantic Token Architecture:**
- Raw palette tokens use `--theme-*` in `:root` (`src/styles/styles.css`) and are overridden in `:root[data-theme='dark']` (`src/styles/dark-mode.css`).
- `@theme inline` (`src/styles/styles.css`) maps Tailwind colour utilities (`bg-primary`, `text-text-secondary`, `border-border`) to `var(--theme-*)` to prevent circular CSS variable references.
- Component CSS rules in `src/styles/styles.css`, `src/styles/components.css`, and scoped `<style>` blocks reference semantic aliases (`--color-primary`, `--color-surface`, `--color-text-inverse`).

**Prescriptive Colour & Contrast Rules:**
- **Always pair `bg-primary` with `text-text-inverse`** — NEVER `text-white`. Dark mode `--theme-primary` is light mint (`hsl(160 45% 62%)`), so `text-white` fails WCAG AA; `--theme-text-inverse` automatically switches to dark ink (`hsl(165 20% 6%)`).
- **Use `text-accent-dark dark:text-accent`** for small accent labels on card/light surfaces (`src/pages/index.astro`, `src/pages/team/index.astro`, `src/components/ui/PublicationList.jsx`).
- **Do not use raw Tailwind palette colours** (e.g., `text-yellow-400`, `bg-slate-900`); use semantic tokens (`text-accent-light`, `bg-surface-alt`).
- Keep footer top margin at `0` (`.site-footer` in `src/styles/styles.css`); let preceding `<section>` elements own vertical spacing via `py-16`.
- Keep all reusable card/button classes inside `@layer components` in `src/styles/styles.css` so Tailwind utilities can override them cleanly.

**Typography & Motion:**
- Display font: `Space Grotesk` (`font-display`, weights 400/600/700); body font: `Inter` (`font-sans`, weights 400/500/600/700). Only load weights actively used (`src/layouts/BaseLayout.astro`).
- Minimum UI/badge font size is `text-xs` (`12px`); avoid arbitrary `text-[10px]` / `text-[11px]`.
- Subpage hero H1s standardize on `text-4xl md:text-5xl font-bold font-display` with `.accent-highlight` gradient spans.
- Put scroll-reveal and keyframe animations in `src/styles/animations.css`, and keep `@media (prefers-reduced-motion: reduce)` disabling transforms, opacity hides, and infinite spins.

## Accessibility & CSP Conventions

**Content Security Policy (`src/layouts/BaseLayout.astro`):**
- Delivered via `<meta http-equiv="Content-Security-Policy" content={cspPolicy} />`:
  - `default-src 'self'`
  - `script-src 'self' 'unsafe-inline'` (required for inline dark-mode FOUC-prevention script and Astro scripts)
  - `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`
  - `font-src 'self' https://fonts.gstatic.com data:`
  - `img-src 'self' https://lh3.googleusercontent.com data:` (remove `https://lh3.googleusercontent.com` once team portraits migrate to `public/images/`)
  - `connect-src 'self' https:`
  - `object-src 'none'`
  - `base-uri 'self'`
  - `form-action 'self' mailto: https:`
- Any new external asset host MUST be explicitly justified and added to the matching directive in `src/layouts/BaseLayout.astro`.
- Hotlinked external images currently include `referrerpolicy="no-referrer"` (`src/pages/index.astro`, `src/pages/team/index.astro`, `src/pages/team/[id].astro`).

**Accessibility & Pagefind Markers:**
- Keep the skip link targeting `#main-content` with `focus:bg-primary focus:text-text-inverse` (`src/layouts/BaseLayout.astro`).
- Mark `<main id="main-content" data-pagefind-body>` on indexable pages; mark `Header.astro`, `Footer.astro`, `#search-modal`, and `404.astro` with `data-pagefind-ignore`.
- Modals (`#search-modal` in `src/layouts/BaseLayout.astro`) must set `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, trap `Tab`/`Shift+Tab` inside visible focusable descendants, close on `Escape` or backdrop click, and restore focus to the triggering element (`window.__bioaiLastFocus`).
- Interactive controls must expose state: `aria-current="page"` on active nav links, `aria-expanded` + `aria-controls` on mobile menu (`src/components/Header.astro`), `aria-expanded` on abstract toggles and `aria-pressed` on year filters (`src/components/ui/PublicationList.jsx`).
- Async feedback uses `role="status"` / `role="alert"` and `aria-live="polite"` / `"assertive"` (`src/components/forms/ContactForm.jsx`), or an `sr-only` `aria-live="polite"` region for transient clipboard confirmations (`src/components/ui/PublicationList.jsx`).
- Decorative images and `lucide-preact` icons must include `aria-hidden="true"` (and `alt=""` on decorative `<img>`).
- All external links (`target="_blank"`) must include `rel="noopener noreferrer"`.

## Content Collection Frontmatter Rules

All collections are validated at build time via Zod in `src/content.config.ts`:

| Collection | Path | Required Fields | Optional / Default Fields | Conventions & Pitfalls |
|------------|------|-----------------|---------------------------|------------------------|
| `publications` | `src/content/publications/*.md` | `title`, `authors`, `venue`, `year` (number) | `abstract`, `doi`, `tags` (`string[]`) | Store **bare DOIs** (e.g., `10.1038/s42255-019-0077-0`), never `https://doi.org/...` — templates prepend the resolver URL. Preserve exact publisher spelling. |
| `projects` | `src/content/projects/*.md` | `title`, `summary`, `status` | `image`, `doi`, `featured` (`false`) | `status` values used: `Active`, `Completed`, `Published`, `Review`. Add `.project-status.completed` style in `src/components/ProjectCard.astro` or formalize `z.enum(...)` in `src/content.config.ts`. |
| `team` | `src/content/team/*.md` | `name`, `role`, `title`, `bio` | `image`, `email`, `website`, `linkedin`, `qualifications`, `achievements`, `researchFocus`, `order` | Omit optional arrays/strings instead of leaving empty values when unused; extend schema with `github`, `scholar`, `orcid` to represent authoritative member profiles. Markdown body renders on `/team/[id]` — write an extended biography rather than duplicating `bio` verbatim. |
| `news` | `src/content/news/*.md` | `title`, `summary`, `date` (string) | `image`, `authors` | Use ISO `YYYY-MM-DD` dates (`z.string().regex(/^\d{4}-\d{2}-\d{2}$/)` recommended). Omit `authors` when unset rather than setting `authors: ""` (currently in 3 of 4 news files). |

**Note on `UI-REVIEW.md` vs. Current Source:** `UI-REVIEW.md` (dated `2026-12-30`, commit `7e12435`) is partially superseded. The following items are **already resolved** in the current working tree: `text-text-inverse` on `bg-primary`, `lucide-preact` icon migration, `src/pages/404.astro`, `.site-footer { margin-top: 0 }`, dark Pagefind placeholder contrast, `#search-modal` focus trap + return focus, visible clipboard error states, UTC-safe `formatDate`, balanced 2-col `/team` grid & aligned dividers, alternating `/news` timeline, `DarkModeToggle` semantic token (`hover:text-accent-light`), `dr-ahsan-islam.md` co-author wording & populated `researchFocus`. Remaining open conventions gaps are branding (`BioAI Lab` → `Bioengineering Lab`), UK English spelling, `Dr` style, local team headshots + CSP host removal, missing **Dr Supreeta Vijayakumar** profile, and content body deduplication.

## Import Organization

**Order (observed across `.astro` and `.jsx` files):**
1. Framework/runtime imports (`astro:content`, `astro:transitions`, `preact/hooks`).
2. Third-party library imports (`lucide-preact`).
3. Local layouts & components (`../layouts/BaseLayout.astro`, `../components/Header.astro`).
4. Global stylesheets (imported once inside `src/layouts/BaseLayout.astro` in cascade order: `styles.css`, `components.css`, `animations.css`, `dark-mode.css`).

**Path Aliases:**
- None configured. Use relative imports.

## Error Handling

**Patterns:**
- **Clipboard API:** Chain `.then(...).catch(...)` on `navigator.clipboard.writeText()` and expose explicit UI error state (`copyState === 'error'` in `src/components/forms/ContactForm.jsx`; `copyErrorId` in `src/components/ui/PublicationList.jsx`). Never swallow rejections silently.
- **`localStorage`:** Wrap reads/writes in `try { ... } catch {}` to handle restricted storage/private browsing. Currently guarded in `src/layouts/BaseLayout.astro`, **missing** in `src/components/ui/DarkModeToggle.jsx`.
- **Form submission:** When `PUBLIC_CONTACT_ENDPOINT` is configured, handle non-OK HTTP status and network exceptions with `role="alert"` plus `mailto:` + copyable draft fallback (`src/components/forms/ContactForm.jsx`). When unset, honestly label the CTA `"Prepare Email"` and include a disclosure note. Honeypot field `_gotcha` silently ignores bot submissions.

## Logging

**Framework:** None (zero `console.*` calls in `src/`).

**Patterns:**
- Do not leave debug `console.log` calls in production client scripts or Preact islands. Surface user-recoverable failures in accessible DOM state (`role="alert"`, `aria-live="polite"`).

## Comments

**When to Comment:**
- Add concise inline comments explaining *why* non-obvious code exists — e.g., FOUC prevention (`src/layouts/BaseLayout.astro`), view-transition listener-leak guards (`src/components/Header.astro`, `src/layouts/BaseLayout.astro`), descending numeric year-key sorting (`src/pages/news.astro`), and static `mailto:` fallback intent (`src/components/forms/ContactForm.jsx`).

**JSDoc/TSDoc:**
- Not currently used. Prefer clear TypeScript `interface Props` and Zod schemas over JSDoc comments.

## Function Design

**Size:** Keep event handlers and pure helpers focused (10–35 lines).
**Parameters:** Destructure props in Astro frontmatter and Preact components (`export default function PublicationList({ initialPublications })`).
**Return Values:** Use `useMemo` for derived filtered/sorted arrays in Preact islands (`src/components/ui/PublicationList.jsx`); guard empty collections with conditional rendering (`otherProjects.length > 0` in `src/pages/research.astro`).

## Module Design

**Exports:**
- Default export for every Preact component (`ContactForm.jsx`, `PublicationList.jsx`, `DarkModeToggle.jsx`).
- Named export `collections` in `src/content.config.ts`.
- Named export `getStaticPaths` in dynamic routes (`src/pages/team/[id].astro`).

**Barrel Files:**
- Not used. Import components and helpers directly by path.

---

*Convention analysis: 2026-12-31*
