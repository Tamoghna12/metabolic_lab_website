# BioAI Lab Website — 6-Pillar UI Review

**Site URL:** https://tamoghna12.github.io/metabolic_lab_website/
**Commit:** `7e12435` (`feat: audit remediation, Tailwind v4 migration, and cleanup`)
**Audit Date:** 2026-12-30
**Baseline:** Abstract 6-pillar UI/UX standards (no `UI-SPEC.md` present)
**Viewport & Theme Scope:** `800×600` (Blood Browser live audit, light + dark themes) + full static source review of Astro 5, Preact, Tailwind CSS v4, CSS tokens, and content collections
**Screenshots:** Live Blood Browser captures reviewed (`steps/324`, `339`, `343`, `349`, `353`, `358`, `362`, `368`, `372`, `387`, `395`, `403`, `407`, `418` — referenced from orchestrator audit session; not committed to repo)

> **Scope Note:** Legacy site files, `APIKeyManager.jsx`, and `GrantGenerator.jsx` were already removed in commit `7e12435`. This review audits only the current Astro 5 + Preact + Tailwind CSS v4 codebase and live deployment.

---

## 6-Pillar Scorecard

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | **2/4** | Factual discrepancy (`Nature Metabolism lead author` vs. 9th of 12 authors), misplaced PhD scholarship under PI, unreconciled `30+` vs. `6` publications, and verbatim duplicate text across pages/content. |
| 2. Visuals | **2/4** | 27 raw Unicode emojis render as broken tofu boxes on headless Linux; hotlinked AI-illustrated avatars hurt credibility; empty `BIOAI` watermark banners bloat `/research`; footer uses plain `AI` box instead of `favicon.svg`. |
| 3. Color | **2/4** | Severe dark mode WCAG fail (`1.92:1`) on `bg-primary text-white` in 5 places; light mode accent (`3.50:1`), primary button (`4.32:1`), and tertiary text (`4.18:1`) all fall below 4.5:1 AA; dark Pagefind placeholder is low contrast. |
| 4. Typography | **3/4** | Strong `Inter` + `Space Grotesk` pairing and readable body leading (`1.7`), but 12 distinct font sizes (including `text-[10px]`/`text-[11px]` micro-type), inconsistent H1 scale across subpages, and unused font weights loaded. |
| 5. Spacing | **2/4** | Zero horizontal overflow (`scrollWidth === innerWidth === 800`), but ~144px double gap above footer, 3+2 / 2+1 grid orphans, misaligned `/team` card footers (~60px offset), one-sided `/news` timeline, and cramped 800px card grids. |
| 6. Experience Design | **3/4** | Strong post-`7e12435` foundations (`Ctrl+K` Pagefind, CSP, skip-link, honest `mailto:`/copy fallback, BibTeX copy, `prefers-reduced-motion`), but no `404.astro`, no project/news detail routes, no modal focus trap, and silent clipboard `.catch()`. |

**Overall: 14/24**

---

## Top 3 Quick Wins

1. **Replace `text-white` with `text-text-inverse` on all `bg-primary` elements (~5 lines, 5 min):** Fixes a severe `1.92:1` dark mode WCAG AA failure and instantly lifts contrast to **`9.84:1` (AAA)** on `/publications` filter buttons (`PublicationList.jsx:77,90`), `/news` year badges (`news.astro:46`), the skip link (`BaseLayout.astro:100`), and qualification icon hovers (`team/[id].astro:100`).
2. **Replace all 27 Unicode emojis with `lucide-preact` icons (~30 min, zero new deps):** Eliminates broken tofu/missing-glyph boxes on Linux and non-emoji environments across 7 files (`about.astro`, `research.astro`, `team/index.astro`, `team/[id].astro`, `news.astro`, `ContactForm.jsx`, `PublicationList.jsx`) and gives the site a cohesive, publication-grade scientific aesthetic.
3. **Fix footer gap, `/team` divider alignment, and `/news` timeline alternation (~15 min):** Remove `margin-top: 5rem` from `.site-footer` (`styles.css:355`) to eliminate the ~144px dead gap above the footer, move `researchFocus` tags above the `mt-auto` footer block in `team/index.astro:47–63` so dividers align horizontally, and replace per-year `index % 2 === 0` in `news.astro:54` with a running global index so cards alternate left/right.

---

## Detailed Per-Pillar Breakdown

### Pillar 1: Copywriting (2/4)

#### What's Working
- Hero headline and value proposition (`src/components/Hero.astro:9–15`) clearly communicate the lab's positioning at the intersection of metabolic engineering, synthetic biology, and AI.
- `ContactForm.jsx:191` honestly labels its static fallback button `"Prepare Email"` when `PUBLIC_CONTACT_ENDPOINT` is unset instead of faking a server send.
- Page `<title>` and meta descriptions across all routes are clean, specific, and wired to JSON-LD in `src/components/SEO.astro:25–43`.

#### Findings
- **BLOCKER — Factual attribution mismatch:** `src/content/team/dr-ahsan-islam.md:11` lists `"Nature Metabolism lead author, 2019"` under `achievements`, but `src/content/publications/synergistic-substrate-cofeeding-stimulates-reductive-metabolism.md:3` lists `Islam, MA` **9th of 12 authors** (`Park, JO` is first author, `Stephanopoulos, G` is senior author). Unless documented as equal-contribution co-first author, change to `"Nature Metabolism co-author, 2019"` or clarify the specific contribution.
- **WARNING — Misplaced credential on PI profile:** `src/content/team/dr-ahsan-islam.md:11` includes `"UKRI Scholarship for PhD studies"` under the PI's `achievements`, which conflicts with his `qualifications` (Ph.D. University of Toronto, 2014) and mirrors Tamoghna Das's `title: "UKRI Scholarship Student"` (`src/content/team/tamoghna-das.md:4`). Verify and remove/correct.
- **WARNING — Unreconciled publication count:** `src/content/team/dr-ahsan-islam.md:5,11` states `"30+ publications"` / `"30+ peer-reviewed publications"`, while `/about` (`src/pages/about.astro:93`) displays `6` labeled `"Publications"` and `/publications` shows 6 items with no `"Selected Publications"` disclaimer or Google Scholar/ORCID link explaining the subset.
- **WARNING — Empty `researchFocus` & `achievements` fields:** `src/content/team/dr-ahsan-islam.md:12` has `researchFocus: []` (causing visual misalignment on `/team` and no focus tags on his profile), while `src/content/team/tamoghna-das.md:11` has `achievements: []`.
- **WARNING — Verbatim duplication in content & pages:**
  - `bio` frontmatter is copied verbatim into the markdown body of both `dr-ahsan-islam.md` and `tamoghna-das.md` (lines 5 & 16).
  - `summary` is copied verbatim into the markdown body of all 5 files in `src/content/projects/` (lines 3 & 8) and all 4 files in `src/content/news/` (lines 3 & 8).
  - `abstract` is copied verbatim into the markdown body of all 6 files in `src/content/publications/` (lines 6 & 10).
  - `src/pages/about.astro:49` (`"We operate at the nexus of three primary domains, ensuring a holistic approach to biological problem-solving."`) is duplicated nearly verbatim in `src/pages/research.astro:125` (`"Our lab operates at the nexus of three primary domains, ensuring a holistic approach to biological problem-solving."`).
  - `/about` (`about.astro:111–128`) and `/research` (`research.astro:121–145`) repeat overlapping 6-card focus-area grids (e.g., `"Digital Twins for Bioprocesses"` vs. `"Digital Twins"`). Consolidate high-level mission/pillars on `/about` and technical tools/methods on `/research`.
- **WARNING — Repetitive card CTAs and generic badges:**
  - On `/`, all 3 news cards repeat identical `"Read all news →"` links (`src/pages/index.astro:104`).
  - On `/research`, all active project cards hardcode identical generic badges `"AI-Driven"` and `"Bio-Systems"` (`src/pages/research.astro:59–61`) instead of project-specific tags.
- **WARNING — Inconsistent month abbreviation:** `src/pages/news.astro:53` formats `"2024-09-01"` as `"1 SEPT 2024"` alongside `"15 JAN 2022"` and `"20 APR 2021"` due to `en-GB` ICU shortening September to 4 letters while other months use 3.

---

### Pillar 2: Visuals (2/4)

#### What's Working
- Dark mode Hero (`steps/368/media_0.png`) delivers strong focal hierarchy, clean teal→amber gradient highlight, and a luminous primary CTA with dark ink.
- Card surface system (`.card-surface` in `src/styles/styles.css:320–328`) uses consistent borders, radii (`24px` desktop / `16px` mobile), and soft shadows.
- Global search modal (`steps/372/media_0.png`) renders cleanly with backdrop blur, focus ring, and `<kbd>` shortcut hint pills.
- A well-crafted custom molecular/neural node SVG already exists at `public/favicon.svg`.

#### Findings
- **BLOCKER — 27 raw Unicode emojis render as broken tofu / missing-glyph boxes:** Live Blood Browser captures (`steps/353`, `358`, `362`) confirm missing-glyph boxes on headless Linux and systems without color emoji fonts. Because `lucide-preact` (`^0.477.0`) is already installed in `package.json`, replace every emoji across these 7 files:
  - `src/pages/about.astro`: lines `30` (🎯), `35` (🔭), `55` (🧬), `61` (📊), `67` (🤖), `117` (🔄), `118` (🧪), `119` (💨), `120` (🔬), `121` (📈), `122` (🌿) — **11 emojis**
  - `src/pages/research.astro`: lines `129` (🔄), `130` (🧬), `131` (📊), `132` (🤖), `133` (🏭), `134` (🌱) — **6 emojis**
  - `src/pages/team/[id].astro`: lines `53` (✉️), `59` (💼), `65` (🌐), `101` (🎓), `119` (🏆) — **5 emojis**
  - `src/components/forms/ContactForm.jsx`: lines `110` (📍), `117` (📧), `124` (🌐) — **3 emojis**
  - `src/pages/team/index.astro`: line `71` (🔬) — **1 emoji**
  - `src/pages/news.astro`: line `89` (📬) — **1 emoji**
  - `src/components/ui/PublicationList.jsx`: line `121` (🔍) — **1 emoji**
- **WARNING — Hotlinked AI-illustrated team portraits:** `src/content/team/dr-ahsan-islam.md:6` and `src/content/team/tamoghna-das.md:6` hotlink `512×512` illustrated avatars from ephemeral `lh3.googleusercontent.com/aida-public/...` URLs (requiring an extra CSP allowance in `src/layouts/BaseLayout.astro:23`). Replace with local real academic headshots stored in `public/images/` to build credibility and eliminate link-rot risk.
- **WARNING — Oversized portrait on `/team/[id]` at `800px` (`steps/407/media_0.png`):** `src/pages/team/[id].astro:25,28` uses `flex-col lg:flex-row` and `lg:w-1/3 w-full`, so at `800px` tablet width the sidebar expands full width and upscales the `512×512` illustration to ~688×688px, pushing name/role/bio completely below the fold.
- **WARNING — Empty watermark banners bloat `/research` (`steps/387/media_0.png`):** None of the 5 project markdown files specify an `image` field, so `src/pages/research.astro:39–55` (`h-48`) and `86–108` (`h-36`) render repetitive gradient boxes displaying only a faint `BIOAI` watermark (`opacity-15`). Either supply real figures/diagrams or remove the empty banner when `!imgUrl` and keep status pills inline.
- **WARNING — Footer & Header brand mark mismatch:** `src/components/Footer.astro:9` renders a plain `"AI"` text box (`.footer-brand-mark`) and `src/components/Header.astro:20` is wordmark-only instead of reusing the custom molecular node mark from `public/favicon.svg`.
- **WARNING — Hero highlight inconsistency:** `/` (`src/components/Hero.astro:11`, `src/styles/components.css:59–69`) applies the teal→amber gradient `.accent-highlight` class, while `/about`, `/research`, `/publications`, `/team`, and `/news` use solid `text-primary` on their H1 accent spans.

---

### Pillar 3: Color (2/4)

#### What's Working
- Clean Tailwind v4 `@theme inline` token layer (`src/styles/styles.css:93–128`) backed by CSS custom properties overridden cleanly in `src/styles/dark-mode.css:5–48`.
- Core body and surface pairings achieve AAA/AA compliance:
  - Light mode `text` on `background`: **`18.02:1` (AAA)**
  - Light mode `text-secondary` on white surface: **`8.86:1` (AAA)**
  - Dark mode `text` on surface: **`15.04:1` (AAA)**
  - Dark mode `text-secondary` on surface: **`9.33:1` (AAA)**
  - Dark mode `text-tertiary` on surface: **`5.97:1` (AA)**

#### Measured Contrast Audit & Findings

| Pairing / Element | Theme | Measured Ratio | WCAG AA (4.5:1) | Source Location |
|-------------------|-------|----------------|-----------------|-----------------|
| `bg-primary` + `text-white` (active filter, year badges, skip link) | Dark | **`1.92:1`** | **FAIL (Severe)** | `PublicationList.jsx:77,90`, `news.astro:46`, `BaseLayout.astro:100`, `team/[id].astro:100` |
| `bg-primary` + `text-text-inverse` *(recommended fix)* | Dark | **`9.84:1`** | **AAA** | `dark-mode.css:13` (`--theme-text-inverse: hsl(165 20% 6%)`) |
| `text-white` on `--theme-primary` | Light | **`4.32:1`** | **FAIL** (borderline) | `styles.css:12` (`hsl(160 30% 40%)`) |
| `text-accent` on white surface (role labels, year/status pills) | Light | **`3.50:1`** | **FAIL** | `index.astro:79`, `team/index.astro:45`, `PublicationList.jsx:133`, `research.astro:102` |
| `text-text-tertiary` on white surface | Light | **`4.18:1`** | **FAIL** (borderline) | `styles.css:8` (`hsl(224 7% 50%)`) |
| `text` on `background` | Light | `18.02:1` | AAA | `styles.css:6,27` |
| `text-secondary` on white surface | Light | `8.86:1` | AAA | `styles.css:7,29` |
| `text` on `surface` | Dark | `15.04:1` | AAA | `dark-mode.css:9,32` |
| `text-secondary` on `surface` | Dark | `9.33:1` | AAA | `dark-mode.css:10,32` |
| `text-tertiary` on `surface` | Dark | `5.97:1` | AA | `dark-mode.css:11,32` |

- **BLOCKER — Hardcoded `text-white` on `bg-primary` (5 sites):** Dark mode `--theme-primary` is bright mint (`hsl(160 45% 62%)` / `rgb(114, 204, 168)`), so white text drops to **`1.92:1`**. Replace `text-white` with `text-text-inverse` in:
  1. `src/components/ui/PublicationList.jsx:77` (`All` filter button)
  2. `src/components/ui/PublicationList.jsx:90` (year filter buttons)
  3. `src/pages/news.astro:46` (timeline year badges)
  4. `src/layouts/BaseLayout.astro:100` (skip-to-main-content link)
  5. `src/pages/team/[id].astro:100` (qualification icon hover state)
- **WARNING — Light mode token nudges required for AA:** Darken `--theme-primary` slightly from `hsl(160 30% 40%)` (currently `4.32:1` with white), darken `--theme-text-tertiary` from `hsl(224 7% 50%)` (currently `4.18:1`), and use `text-accent-dark` (`hsl(25 65% 38%)`) for small `text-xs`/`text-sm` accent text on light backgrounds instead of `text-accent` (`3.50:1`).
- **WARNING — Low-contrast Pagefind placeholder in dark mode (`steps/372/media_0.png`):** `src/layouts/BaseLayout.astro:86–93` and `src/styles/dark-mode.css:43–47` theme Pagefind surface/text variables but do not override `.pagefind-ui__search-input::placeholder`, leaving `"Search"` dim against `#151e1c`.
- **WARNING — Stray hardcoded Tailwind color:** `src/components/ui/DarkModeToggle.jsx:65` uses `hover:text-yellow-400` instead of a semantic token (e.g., `hover:text-accent-light`).

---

### Pillar 4: Typography (3/4)

#### What's Working
- Google Fonts loaded reliably with zero fallback flash: `Inter` (400/500/600/700) and `Space Grotesk` (400/600/700).
- Measured computed scale on `/` (`800×600`): `h1` `44px` Space Grotesk 700 (`47.52px` line-height, `1.08`), `h2` `32px` Space Grotesk, `p` `16.8px` Inter (`28.56px` line-height, `1.7`).
- Font weight usage across utility classes is disciplined (`font-medium` 500, `font-semibold` 600, `font-bold` 700 + base 400).

#### Findings
- **WARNING — 12 distinct font sizes including sub-12px arbitrary values:** Across `.astro`/`.jsx` templates, classes span `text-xs` through `text-6xl` plus arbitrary pixel sizes:
  - `text-[10px]` in `src/pages/research.astro:102` and `src/pages/team/index.astro:54,59`
  - `text-[11px]` in `src/pages/team/[id].astro:77`
  Standardize these micro-badges to `text-xs` (`12px`) for improved legibility and strict scale consistency.
- **WARNING — Inconsistent H1 sizing across subpages:**
  - `src/components/Hero.astro` (`.hero-title` in `src/styles/components.css:48–50`): `clamp(2.5rem, 5.5vw, 4.5rem)`
  - `src/pages/about.astro:21`, `src/pages/research.astro:22`, `src/pages/publications.astro:19`: `text-4xl md:text-6xl`
  - `src/pages/team/index.astro:20`, `src/pages/news.astro:32`: `text-4xl md:text-5xl`
  Align all subpage H1s to one shared scale (e.g., `text-4xl md:text-5xl`).
- **WARNING — Unused font weights downloaded:** `src/layouts/BaseLayout.astro:39` requests `Inter:wght@300;400;500;600;700` and `Space+Grotesk:wght@300;400;500;600;700`. Weight `300` (Inter) and weights `300`/`500` (Space Grotesk) are unused — removing them trims webfont payload.
- **WARNING — Aggressive truncation/wrapping at `800px`:** On `/` team cards (`src/pages/index.astro:81`), `line-clamp-3` cuts bios off after ~6 words inside the squeezed column, and on `/` news cards (`src/pages/index.astro:96`), titles wrap onto 3 lines inside `md:grid-cols-3`.

---

### Pillar 5: Spacing (2/4)

#### What's Working
- **Zero horizontal overflow** confirmed across every audited page at `800×600` (`scrollWidth === innerWidth === 800`).
- Consistent container system (`--container-max: 1200px`, responsive padding in `src/styles/styles.css:192–204`) and sticky header height (`72px`).

#### Findings
- **WARNING — Double blank gap (~144px) above footer (`steps/353`, `358`, `362`):** `src/components/forms/ContactForm.jsx:97` applies `py-16` (`64px` bottom padding) and `.site-footer` (`src/styles/styles.css:355`) adds `margin-top: 5rem;` (`80px`), stacking into ~144px of dead space on `/` (and double bottom spacing on every subpage). Set `.site-footer { margin-top: 0; }` (or manage spacing exclusively on the preceding section).
- **WARNING — Grid orphans on featured projects and team:**
  - `src/pages/index.astro:39`: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` renders **5** featured projects → **3+2** orphan row on desktop and **2+2+1** orphan on tablet (`steps/339/media_0.png`). Switch to a 2-column featured grid or feature 3 or 6 items (or add span balance).
  - `src/pages/team/index.astro:25`: `lg:grid-cols-3` with **2** team members leaves an empty 1/3 column on desktop (`steps/418/media_0.png`). Use `md:grid-cols-2 max-w-4xl mx-auto` until a 3rd member joins.
- **WARNING — Misaligned `/team` card footers (`steps/418/media_0.png`):** In `src/pages/team/index.astro:47–63`, optional `researchFocus` tags render *below* the `mt-auto` `"View Full Profile →"` block. Because Dr. Islam has `researchFocus: []` and Tamoghna Das has 5 tags, Dr. Islam's horizontal divider sits **~60px lower**. Move the tags *above* the `mt-auto` divider container.
- **WARNING — One-sided `/news` timeline (`steps/403/media_0.png`):** `src/pages/news.astro:54` calculates `const isLeft = index % 2 === 0;` inside each year group. Because 2024, 2022, 2021, and 2019 each hold exactly 1 item (`index === 0`), **all 4 cards render on the left side**, leaving the right half of the desktop timeline empty. Track a global running counter across years so items alternate left/right.
- **WARNING — Cramped `800px` tablet breakpoints:**
  - `/` team cards (`src/pages/index.astro:58–83`): `md:grid-cols-2` + `sm:flex-row` next to `w-28 h-28` leaves only ~160px for text, wrapping `"PRINCIPAL INVESTIGATOR"`, `"Dr. Ahsan Islam"`, and `"Tamoghna Das"` to 2 lines. Use `lg:flex-row` or `grid-cols-1 lg:grid-cols-2`.
  - `/` news cards (`src/pages/index.astro:96`): `md:grid-cols-3` squeezes titles to 3 lines at `800px`. Use `md:grid-cols-2 lg:grid-cols-3` (with balanced layout) or switch to `lg:grid-cols-3`.
  - `/team/[id]` (`src/pages/team/[id].astro:25,28`): `lg:flex-row` / `lg:w-1/3` waits until `1024px`, blowing the portrait card full width at `800px`. Switch to `md:flex-row` / `md:w-1/3` or constrain image width with `max-w-xs mx-auto lg:max-w-none`.
- **WARNING — Repetitive dead vertical space on `/research`:** Empty `h-48` (`192px`) and `h-36` (`144px`) placeholder banners (`src/pages/research.astro:39–55, 86–108`) inflate card height with no real media.

---

### Pillar 6: Experience Design (3/4)

#### What's Working
- Global search (`Ctrl+K` / `Cmd+K` and `Esc` close) powered by Pagefind works cleanly across all routes, with document-level listener leak prevention (`window.__bioaiSearchKeydown` in `src/layouts/BaseLayout.astro:155`).
- Theme toggle (`src/components/ui/DarkModeToggle.jsx`) prevents hydration mismatch, persists preference in `localStorage`, syncs with `prefers-color-scheme`, and avoids FOUC via inline head script (`BaseLayout.astro:45–79`).
- `ContactForm.jsx` handles optional `PUBLIC_CONTACT_ENDPOINT`, honeypot spam field (`_gotcha`), loading/disabled state, `role="status"` / `role="alert"` live regions, and honest `mailto:` + copy-draft fallback.
- `PublicationList.jsx` provides live search, year filter with `aria-pressed`, expandable abstracts with `aria-expanded`, BibTeX clipboard copy with `sr-only` `aria-live="polite"`, and an empty-state panel.
- Respects `prefers-reduced-motion` (`src/styles/animations.css:62–77`), includes a CSP meta policy (`BaseLayout.astro:17–27`), and includes a skip-to-content link (`BaseLayout.astro:96–102`).

#### Findings
- **WARNING — Missing custom `404.astro` page:** `src/pages/` contains no `404.astro`, so invalid URLs fall back to GitHub Pages' unstyled generic 404 page instead of offering navigation/search back into the site.
- **WARNING — Missing detail routes & dead-end cards:**
  - `src/pages/projects/` does not exist; `"Learn More →"` on active project cards (`src/pages/research.astro:62`) sends users to `/#contact` instead of project details or linked papers.
  - `Other Projects` cards (`src/pages/research.astro:105–108`) have no links at all, even though `meg-production-from-synthesis-gas` and `dehalococcoides-systems-analysis` match existing DOIs in `src/content/publications/`.
  - News items have no detail pages or `#id` anchors, causing all 3 homepage cards to repeat `/news` (`src/pages/index.astro:104`).
- **WARNING — Search modal focus management (`src/layouts/BaseLayout.astro:107–182`):** Opening focuses the input, but there is no `Tab` focus trap inside the `role="dialog"` modal and closing via `Esc` or button does not return focus to `#search-trigger`.
- **WARNING — Silent clipboard error handling:** Both `src/components/forms/ContactForm.jsx:90` and `src/components/ui/PublicationList.jsx:46` swallow clipboard failures via `.catch(() => {})` with no visible error state.
- **WARNING — Unused spinner & pre-submit expectation gap (`ContactForm.jsx`):** `src/styles/animations.css:47–55` defines `.spinner`, but `ContactForm.jsx:191` only swaps text to `"Sending..."`. Also, when `PUBLIC_CONTACT_ENDPOINT` is unset, users get no brief note explaining that submitting opens their default email client rather than posting to a server.
- **WARNING — Tablet nav collapses early (`src/components/Header.astro:25`):** Primary nav uses `hidden lg:flex`, collapsing 6 short links into a hamburger menu at `800px` tablet width where horizontal space is ample.
- **WARNING — UTC date shift edge case (`src/pages/news.astro:53`):** `new Date("2024-09-01").toLocaleDateString('en-GB', ...)` omits `timeZone: 'UTC'`, which can display dates one day early for visitors in negative UTC offsets.
- **WARNING — Skip-link dark mode contrast:** `src/layouts/BaseLayout.astro:100` uses `focus:bg-primary focus:text-white` (`1.92:1` in dark mode).

---

## Prioritized Fix Registry

| Priority | Issue | Effort | Exact Target File(s) |
|----------|-------|--------|----------------------|
| **High** | Fix `1.92:1` dark mode contrast (`text-white` → `text-text-inverse` on `bg-primary`) | XS (~5 min) | `src/components/ui/PublicationList.jsx:77,90`, `src/pages/news.astro:46`, `src/layouts/BaseLayout.astro:100`, `src/pages/team/[id].astro:100` |
| **High** | Replace 27 broken Unicode emojis with `lucide-preact` / inline SVG icons | M (~30 min) | `about.astro`, `research.astro`, `team/index.astro`, `team/[id].astro`, `news.astro`, `ContactForm.jsx`, `PublicationList.jsx` |
| **High** | Correct `"Nature Metabolism lead author"` factual mismatch & verify `"UKRI Scholarship"` entry | XS (~5 min) | `src/content/team/dr-ahsan-islam.md:11` |
| **High** | Fix light mode AA contrast (`--theme-primary`, `--theme-text-tertiary`, small `text-accent` → `text-accent-dark`) | S (~15 min) | `src/styles/styles.css:8,12`, `src/pages/index.astro:79`, `src/pages/team/index.astro:45`, `PublicationList.jsx:133`, `research.astro:102` |
| **High** | Replace ephemeral AI-illustrated `lh3.googleusercontent.com` avatars with local academic headshots & drop Google host from CSP | S (~15 min + photos) | `src/content/team/dr-ahsan-islam.md:6`, `src/content/team/tamoghna-das.md:6`, `src/layouts/BaseLayout.astro:23` |
| **Medium** | Remove ~144px double gap above footer (`margin-top: 0` on `.site-footer`) | XS (~2 min) | `src/styles/styles.css:355` |
| **Medium** | Align `/team` card footers (move `researchFocus` tags above `mt-auto` divider) & switch grid to 2 cols while team has 2 members | XS (~5 min) | `src/pages/team/index.astro:25,47–63` |
| **Medium** | Fix one-sided `/news` timeline alternation using a global running index + `timeZone: 'UTC'` + consistent 3-letter month | S (~10 min) | `src/pages/news.astro:42–55` |
| **Medium** | Fix `800px` cramped grids (`/` team `sm:flex-row` → `lg:flex-row`, `/` news `md:grid-cols-3`, `/team/[id]` oversized portrait) | S (~15 min) | `src/pages/index.astro:58,96`, `src/pages/team/[id].astro:25,28` |
| **Medium** | Eliminate 3+2 / 2+2+1 featured projects orphan grid on `/` | S (~10 min) | `src/pages/index.astro:39` |
| **Medium** | Remove empty `h-48`/`h-36` `BIOAI` watermark banners on `/research` (or add real images) & link `Other Projects` to DOIs | S (~20 min) | `src/pages/research.astro:39–55, 86–108` |
| **Medium** | Improve dark mode Pagefind `.pagefind-ui__search-input::placeholder` contrast | XS (~5 min) | `src/layouts/BaseLayout.astro:86–93`, `src/styles/dark-mode.css:43–47` |
| **Medium** | Reconcile `"30+ publications"` vs. `6` listed (`"Selected Publications"` framing + Google Scholar link) & populate `dr-ahsan-islam.md` `researchFocus` | XS (~10 min) | `src/pages/about.astro:93`, `src/pages/publications.astro:19–20`, `src/content/team/dr-ahsan-islam.md:12` |
| **Medium** | Deduplicate verbatim `"nexus of three primary domains"` copy and overlapping focus areas between `/about` and `/research` | S (~15 min) | `src/pages/about.astro:49,111–128`, `src/pages/research.astro:121–145` |
| **Low** | Replace Footer plain `"AI"` box with `public/favicon.svg` and add mark next to Header wordmark | S (~10 min) | `src/components/Footer.astro:9`, `src/components/Header.astro:20` |
| **Low** | Unify hero accent treatment (`.accent-highlight` vs. `text-primary`) & subpage H1 scale | XS (~10 min) | `about.astro:21`, `research.astro:22`, `publications.astro:19`, `team/index.astro:20`, `news.astro:32` |
| **Low** | Standardize `text-[10px]`/`text-[11px]` badges to `text-xs` & trim unused Google Font weights (`300`, `Space Grotesk 500`) | XS (~5 min) | `research.astro:102`, `team/index.astro:54,59`, `team/[id].astro:77`, `BaseLayout.astro:39` |
| **Low** | Add custom `src/pages/404.astro`, search modal focus trap + return focus, and visible clipboard error toast | M (~25 min) | `src/pages/404.astro`, `BaseLayout.astro:107–182`, `ContactForm.jsx:90`, `PublicationList.jsx:46` |
| **Low** | Add brief pre-submit email-client note + reuse `.spinner` in `ContactForm.jsx`; replace `hover:text-yellow-400` in `DarkModeToggle.jsx:65`; adjust `/` news card CTAs | XS (~10 min) | `ContactForm.jsx:191`, `DarkModeToggle.jsx:65`, `index.astro:104` |
| **Low** | Keep desktop nav visible at `md` (`768px+`) or tune spacing so tablet users don't lose primary links | XS (~5 min) | `src/components/Header.astro:25,51,60` |

---

## Files Audited

- **Config & Assets:** `package.json`, `astro.config.mjs`, `src/content.config.ts`, `public/favicon.svg`
- **Layouts:** `src/layouts/BaseLayout.astro`
- **Pages:** `src/pages/index.astro`, `src/pages/about.astro`, `src/pages/research.astro`, `src/pages/publications.astro`, `src/pages/team/index.astro`, `src/pages/team/[id].astro`, `src/pages/news.astro`
- **Components:** `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/Hero.astro`, `src/components/ProjectCard.astro`, `src/components/SEO.astro`, `src/components/forms/ContactForm.jsx`, `src/components/ui/PublicationList.jsx`, `src/components/ui/DarkModeToggle.jsx`
- **Styles:** `src/styles/styles.css`, `src/styles/components.css`, `src/styles/animations.css`, `src/styles/dark-mode.css`
- **Content Collections:**
  - Team (2): `dr-ahsan-islam.md`, `tamoghna-das.md`
  - Projects (5): `c1-gas-fermentation-engineering.md`, `dehalococcoides-systems-analysis.md`, `digital-twin-for-bioprocess-optimization.md`, `meg-production-from-synthesis-gas.md`, `sustainable-biopolymer-production.md`
  - News (4): `acs-synthetic-biology-paper-published.md`, `dr-ahsan-islam-promoted-to-senior-lecturer.md`, `major-publication-in-nature-metabolism.md`, `new-phd-student-joins-the-lab.md`
  - Publications (6): `exploring-biochemical-pathways-for-mono-ethylene-glycol-meg-synthesis-from-synthesis-gas.md`, `genetic-and-metabolic-engineering-challenges-of-c1-gas-fermenting-acetogenic-chassis-organisms.md`, `new-insights-into-dehalococcoides-mccartyi-metabolism-from-a-reconstructed-metabolic-network-based-systems-level-analysis-of-d-mccartyi-transcriptomes.md`, `prospecting-biochemical-pathways-to-implement-microbe-based-production-of-the-new-to-nature-platform-chemical-levulinic-acid.md`, `synergistic-substrate-cofeeding-stimulates-reductive-metabolism.md`, `synthetic-biology-strategies-for-improving-microbial-synthesis-of-green-biopolymers.md`
