# Codebase Concerns

**Analysis Date:** 2026-12-31

> **Audit Scope:** Full read of every tracked file under `src/`, `public/`, `astro.config.mjs`, `package.json`, `README.md`, `.github/workflows/deploy.yml`, `tsconfig.json`, `UI-REVIEW.md`, `conductor/migration-to-astro.md`, and `tests/` (clean working tree at commit `d8f9252`). No website source files were modified during this audit.

## Executive Summary: Placeholder-vs-Reality Matrix

| Domain | Current Website State | Authoritative Lab Reference (`github.com/bioengineeringlab` & Loughborough) | Severity |
|--------|----------------------|-----------------------------------------------------------------------------|----------|
| **Lab Name & Brand** | `"BioAI Lab"` / `bioai-lab` / `bioai-theme` / `"Intelligent Biology"` / `"Biological Intelligence"` across 30+ locations including `public/images/og-image.png` | **Bioengineering Lab** — *Systems Biology · Bioinformatics · Synthetic Biology · Metabolic Engineering* | **Critical** |
| **Team Roster** | 2 members (`dr-ahsan-islam.md`, `tamoghna-das.md`); grid sized for 2 columns | **3 real members** — **Dr Supreeta Vijayakumar** (Post-Doc Researcher) is completely absent | **Critical** |
| **Profile & Social Links** | Wrong LinkedIn for Tamoghna Das (`linkedin.com/in/tamoghna-das`); unverified `lboro.ac.uk/.../tamoghna-das` and `linkedin.com/in/ahsan-islam`; zero GitHub/Google Scholar/ORCID links; `team` schema lacks fields | Verified LinkedIn `tamoghnadas12`, GitHub (`bioengineeringlab`, `svijayakumar32`, `Tamoghna12`), Google Scholar (`5YyHS5MAAAAJ`, `KZn12tYAAAAJ`, `fnuuBMwAAAAJ`), ORCID (`0009-0004-9627-3915`) | **Critical** |
| **Team Avatars** | Hotlinked ephemeral AI-illustrated `lh3.googleusercontent.com/aida-public/...` URLs requiring an external CSP exception | Local verified academic headshots stored in `public/images/` | **High** |
| **Publications** | 6 selected papers (2014–2021); zero `tags`; links to PI staff page without trailing slash | At least **4 more verified papers** missing (2010, 2015, 2016, 2019) + central DB `http://publications.lboro.ac.uk/publications/all/collated/cgmi2.html` | **High** |
| **Themes, Stack & Open Science** | Generic AI/Bio-Intelligence pillars; no COBRApy/SBML/Python/R/MATLAB/Bash/Git stack; no FAIR/MIT/CC-BY-4.0/Zenodo/`CITATION.cff`; no MIT/EPFL collaborators or ASM/CSChE affiliations | 3 defined themes, full computational stack, Open Science/FAIR standards, MIT/EPFL collaborators, ASM & CSChE affiliations | **High** |
| **Hosting & Origin** | `Tamoghna12.github.io/metabolic_lab_website` in `astro.config.mjs:8-9`, `public/robots.txt:4`, `README.md:36` | Official org portal: `https://github.com/bioengineeringlab` (confirm target domain/repo transfer) | **Medium** |
| **Language Locale** | `lang="en"` with US spellings (`modeling`, `optimize`, `optimization`, `Specializes`) mixed with `en-GB` date formatting | UK institution (Loughborough University) — `lang="en-GB"` and UK English prose (`modelling`, `optimise`, `optimisation`, `specialises`) | **Medium** |
| **Contact Backend & Ops** | No `PUBLIC_CONTACT_ENDPOINT` configured (falls back to `mailto:` + copy); `deploy.yml` omits env var | Configure form endpoint or explicitly ratify `mailto:` fallback as permanent policy | **Medium** |
| **Tests & CI Quality Gates** | `tests/{unit,integration,e2e}/` contain only `.gitkeep`; no test runner, `astro check`, lint, or `npm audit` CI step | Automated build/typecheck, link/schema validation, and dependency audit in CI | **Medium** |

---

## Tech Debt

### Complete `"BioAI Lab"` Branding Mismatch Inventory

- **Issue:** Every layer of the codebase — package metadata, SEO/JSON-LD, header/footer, hero copy, page titles/descriptions, email subject templates, `localStorage` keys, `window` globals, CSS comments, content entries, OG image artwork, and docs — brands the lab as **"BioAI Lab"** instead of **"Bioengineering Lab"**.
- **Impact:** Misrepresents the lab's official Loughborough University and GitHub identity to funders, prospective PhD/postdoc applicants, collaborators, and search engines.
- **Exact Occurrences (`file:line`):**

| File | Line(s) | Current Text / Identifier | Required Replacement / Action |
|------|---------|---------------------------|-------------------------------|
| `package.json` | `2`, `4` | `"name": "bioai-lab"`, `"description": "Academic website for the BioAI Lab using Astro + Preact"` | Rename to `"bioengineering-lab"` and update description |
| `package-lock.json` | `2`, `8` | `"name": "bioai-lab"` | Regenerate via `npm install` after updating `package.json` |
| `README.md` | `1`, `3` | `# BioAI Lab Website`, `Academic website for the **BioAI Lab**` | Rebrand to **Bioengineering Lab** |
| `src/components/Header.astro` | `20`, `29` | `aria-label="BioAI Lab home"`, `<span class="brand-name">BioAI Lab</span>` | Change to `"Bioengineering Lab"` |
| `src/components/Header.astro` | `249`, `261`, `262` | `window.__bioaiHeaderKeydown` | Rename to `__bioengHeaderKeydown` |
| `src/components/Footer.astro` | `17`, `18`, `40` | `BioAI Lab`, `"Crafting intelligent, ethical, and sustainable biological systems..."`, `&copy; ... BioAI Lab, Loughborough University.` | Rebrand to **Bioengineering Lab** and align tagline with lab mission |
| `src/components/Hero.astro` | `11`, `13-15` | `<span class="accent-highlight">Intelligent Biology</span>`, AI-centric description (`"...optimize biological systems."`) | Replace with **Bioengineering Lab** headline, tagline (*Systems Biology · Bioinformatics · Synthetic Biology · Metabolic Engineering*), and mission statement (UK English) |
| `src/components/SEO.astro` | `14`, `20`, `30` | `description = "The BioAI Lab pioneers..."`, `const siteTitle = "BioAI Lab";`, `name: "BioAI Lab",` | Rebrand metadata and `ResearchOrganization` JSON-LD; add `sameAs` (`https://github.com/bioengineeringlab`, `https://orcid.org/0009-0004-9627-3915`, Loughborough URL) |
| `src/components/forms/ContactForm.jsx` | `15`, `70`, `83` | `` `[BioAI Lab] ${SUBJECT_LABELS[subject] || 'Inquiry'} — ${name}` `` | Replace `[BioAI Lab]` with `[Bioengineering Lab]` |
| `src/components/ui/DarkModeToggle.jsx` | `10`, `22`, `47` | `localStorage.getItem('bioai-theme')` / `setItem('bioai-theme', ...)` | Migrate to `bioeng-theme` with read fallback from legacy `bioai-theme` |
| `src/layouts/BaseLayout.astro` | `58`, `70` | `localStorage.getItem('bioai-theme')` | Match `DarkModeToggle.jsx` migration |
| `src/layouts/BaseLayout.astro` | `66`, `67` | `window.__bioaiThemeListener` | Rename to `__bioengThemeListener` |
| `src/layouts/BaseLayout.astro` | `140`, `141`, `155`, `166`, `167`, `176`, `177` | `window.__bioaiSearchKeydown`, `window.__bioaiLastFocus` | Rename to `__bioengSearchKeydown`, `__bioengLastFocus` |
| `src/pages/index.astro` | `68` | `"dedicated to advancing biological intelligence."` | Rewrite around systems biology, bioinformatics, synthetic biology & metabolic engineering |
| `src/pages/about.astro` | `14`, `22`, `23`, `42` | `"BioAI Lab"`, `Biological Intelligence`, `"intelligent biological systems"` | Rebrand to **Bioengineering Lab** and align mission/vision copy |
| `src/pages/research.astro` | `17`, `25`, `26` | `"BioAI Lab"`, `Bio-Intelligence`, `"The BioAI Lab develops..."` | Rebrand to **Bioengineering Lab** and align with the 3 core research themes |
| `src/pages/publications.astro` | `13` | `description="Selected peer-reviewed research publications from the BioAI Lab."` | Rebrand to **Bioengineering Lab** |
| `src/pages/news.astro` | `40` | `description="Latest updates and announcements from the BioAI Lab."` | Rebrand to **Bioengineering Lab** |
| `src/pages/team/index.astro` | `13`, `21`, `77` | `"BioAI Lab"`, `"Meet the BioAI Lab Team"`, `"advancing biological intelligence"` | Rebrand to **Bioengineering Lab** |
| `src/pages/team/[id].astro` | `21` | `` description={`${data.name} - ${data.role} at BioAI Lab.`} `` | Rebrand to **Bioengineering Lab** |
| `src/content/news/new-phd-student-joins-the-lab.md` | `3`, `8` | `"Tamoghna Das joins the BioAI Lab..."` | Replace with `"Bioengineering Lab"` |
| `src/styles/dark-mode.css` | `2` | `DARK MODE THEME — BioAI Lab` | Update comment to `Bioengineering Lab` |
| `public/images/og-image.png` | Raster asset | Baked-in text: `"BioAI Lab"`, `"Advancing Intelligent Biology"`, `"Metabolic Engineering · Systems Biology · Artificial Intelligence"` (also subtle compression banding + faint stippled mark bottom-right) | Regenerate PNG with `"Bioengineering Lab"`, real tagline (*Systems Biology · Bioinformatics · Synthetic Biology · Metabolic Engineering*), and crisp gradient |
| `public/favicon.svg` | `13` | `<!-- Connected molecular / neural node motif -->` | Icon itself is brand-agnostic (no `"BioAI"` text); optionally refine motif/comment to reflect metabolic network / bioengineering identity |
| `conductor/migration-to-astro.md` | `1` (entire file) | `# Migration Plan: BioAI Lab Website to Astro + Preact` — references Astro 4.x, `src/content/config.ts`, `GrantGenerator`, `APIKeyManager`, Express server (all removed/superseded) | Archive or delete stale migration doc |
| `UI-REVIEW.md` | `1` (entire file) | `# BioAI Lab Website — 6-Pillar UI Review` — pre-`d8f9252` snapshot citing removed emojis, missing `404.astro`, and old contrast failures | Archive, update to post-`d8f9252` baseline, or remove once tracked in `.planning/` |

### Unaligned Research Themes, Mission, Computational Stack & Open Science

- **Issue:** Site framing emphasizes generic "AI / Biological Intelligence" rather than the lab's authoritative identity, computational tooling, FAIR/open-science practices, and institutional partnerships.
- **Files:** `src/components/Hero.astro:11-15`, `src/pages/about.astro:36-82,124-131`, `src/pages/research.astro:121-147`
- **Specific Gaps:**
  1. **3 core research themes missing:** `src/pages/about.astro:61-79` lists `"Metabolic Engineering"`, `"Systems Biology"`, `"Artificial Intelligence"` instead of:
     - **Constraint-Based & Hybrid Modelling** (GEMs, flux balance analysis, mechanistic–AI hybrid frameworks)
     - **Synthetic Biology & Pathway Engineering** (biosynthetic pathways, regulatory circuits, sustainable biochemical production)
     - **Computational Bioengineering & Reproducible Workflows** (open-source bioinformatics pipelines, automated tooling, FAIR research software)
  2. **Computational stack missing:** `src/pages/research.astro:130-135` lists generic tools (`"CFD"`, `"transformer models"`, `"GNNs"`, `"LCA"`) instead of the lab's documented stack: **Python, R, MATLAB, GNU Bash, Git; COBRApy / COBRA Toolbox, SBML, NumPy, SciPy, pandas, scikit-learn, Matplotlib**.
  3. **Open Science & FAIR standards missing:** Zero mention anywhere in `src/` of FAIR principles, pinned manifests (`requirements.txt`, `environment.yml`, containers), **MIT License** (code), **CC-BY-4.0** (datasets), **Zenodo DOIs**, or **`CITATION.cff`**. The repo itself lacks `LICENSE` and `CITATION.cff` files at the root.
  4. **Verified collaborators & affiliations missing:** `src/pages/about.astro:130` says generically `"UK and international universities and biopharma partners"`. **MIT** and **EPFL** collaborations and **ASM** / **CSChE** affiliations are absent from `/about` and `src/content/team/dr-ahsan-islam.md`.
- **Fix approach:** Rewrite mission, tagline, and 3-pillar section on `/about`, add a dedicated computational stack + Open Science/FAIR section on `/research`, and add `LICENSE` + `CITATION.cff` to the repo root.

### US vs. UK English Spelling Mismatch

- **Issue:** As a UK university lab (`SEO.astro:43` sets `addressCountry: "GB"`, `index.astro:13` and `news.astro:14` format dates with `'en-GB'`), the site declares `lang="en"` (`src/layouts/BaseLayout.astro:32`) and uses US English spellings across UI copy and content summaries:
  - `src/components/Hero.astro:14`: `optimize`
  - `src/pages/index.astro:49`: `modeling`
  - `src/pages/about.astro:36,55,76`: `modeling`
  - `src/pages/research.astro:127,131,132,134,135`: `modeling`, `optimization`, `optimizing`
  - `src/content/team/dr-ahsan-islam.md:5,12,16`: `Specializes`, `modeling`
  - `src/content/team/tamoghna-das.md:5,12,16`: `optimize`, `optimization`, `modeling`
  - `src/content/projects/dehalococcoides-systems-analysis.md:3,8`: `modeling`
  - `src/content/projects/digital-twin-for-bioprocess-optimization.md:2,3,8`: `Optimization`, `optimize`
  - `src/content/news/new-phd-student-joins-the-lab.md:3,8`: `optimization`
- **Impact:** Inconsistent locale tone for a Loughborough University academic site.
- **Fix approach:** Change `BaseLayout.astro:32` to `<html lang="en-GB" ...>` and convert lab-authored prose to UK English (`modelling`, `optimise`, `optimisation`, `optimising`, `specialises`). Keep published journal article titles verbatim (e.g., `src/content/publications/*.md` `title` fields) to preserve bibliographic accuracy.

### Verbatim Content Duplication & Unused CSS

- **Issue:** Frontmatter fields are duplicated verbatim into markdown bodies across every content collection:
  - `bio` duplicated on lines 5 & 16 of `src/content/team/dr-ahsan-islam.md` and `src/content/team/tamoghna-das.md`
  - `summary` duplicated on lines 3 & 8 (or 9) of all 5 files in `src/content/projects/`
  - `summary` duplicated on lines 3 & 8 of all 4 files in `src/content/news/`
  - `abstract` duplicated on lines 6 & 10 of all 6 files in `src/content/publications/`
- **Issue:** Unused `.footer-brand-mark` CSS rule remains in `src/styles/styles.css:375-384` after `Footer.astro` switched to `public/favicon.svg`.
- **Issue:** `src/pages/team/dr-ahsan-islam.md:10-11` omits verified career/training milestones: **Postdoc at MIT (2014–2017, Profs. G. Stephanopoulos & K. L. J. Prather)**, **DIC** alongside MSc at Imperial College London (Commonwealth Scholar), **UofT Graduate Fellow** (Profs. R. Mahadevan & E. Edwards), and **Lecturer (2017–2022) / Senior Lecturer (2022–Present)** dates.
- **Fix approach:** Expand team markdown bodies with rich career narratives (or render `data.bio` directly when body is empty), populate missing Dr Ahsan Islam milestones, and remove dead `.footer-brand-mark`.

---

## Known Bugs

### Wrong & Unverified Profile / Repository URLs

| File | Line | Current URL | Status / Bug | Fix |
|------|------|-------------|--------------|-----|
| `src/content/team/tamoghna-das.md` | `9` | `https://linkedin.com/in/tamoghna-das` | **WRONG** — points to wrong/non-existent slug | Change to `https://www.linkedin.com/in/tamoghnadas12/` |
| `src/content/team/tamoghna-das.md` | `8` | `https://www.lboro.ac.uk/departments/chemical/staff/tamoghna-das` | **UNVERIFIED** — PhD researchers may not have a `/staff/` directory page | Verify live HTTP 200 status; remove or replace if 404 |
| `src/content/team/dr-ahsan-islam.md` | `9` | `https://linkedin.com/in/ahsan-islam` | **UNVERIFIED** — not listed in authoritative reference | Verify live URL before keeping |
| `src/components/Footer.astro` | `34` | `https://linkedin.com/in/ahsan-islam` | **UNVERIFIED** — duplicates unverified PI LinkedIn | Verify or replace with `https://github.com/bioengineeringlab` / Google Scholar / ORCID |
| `src/content/team/dr-ahsan-islam.md` | `8` | `https://www.lboro.ac.uk/departments/chemical/staff/ahsan-islam` | Missing trailing slash (canonical URL is `.../ahsan-islam/`) | Add trailing slash `/` |
| `src/pages/publications.astro` | `24` | `https://www.lboro.ac.uk/departments/chemical/staff/ahsan-islam` | Links to staff bio page instead of central publications database | Link to `http://publications.lboro.ac.uk/publications/all/collated/cgmi2.html` (check HTTPS) |
| `astro.config.mjs` | `8-9` | `site: 'https://Tamoghna12.github.io'`, `base: '/metabolic_lab_website'` | Points to personal GitHub account instead of `https://github.com/bioengineeringlab` org | Confirm whether deployment transfers to `bioengineeringlab.github.io` and update `site`, `base`, `public/robots.txt:4`, and `README.md:36` together |

### Misleading Co-Author Summary in News Item

- **Symptoms:** `src/content/news/major-publication-in-nature-metabolism.md:5` displays `authors: "Park, JO, Islam, MA, et al."`, implying Dr Ahsan Islam is the 2nd author.
- **Files:** `src/content/news/major-publication-in-nature-metabolism.md:5` vs. `src/content/publications/synergistic-substrate-cofeeding-stimulates-reductive-metabolism.md:3`
- **Root cause:** Seven co-authors sit between `Park, JO` (1st) and `Islam, MA` (**9th of 12**).
- **Fix:** Replace with accurate citation text (e.g., `"Park, JO et al. (incl. Islam, MA), Nature Metabolism (2019)"` or full author list).

### Project & News Placeholder Audit

| File | Current Content / Status | Concern |
|------|--------------------------|---------|
| `src/content/projects/c1-gas-fermentation-engineering.md` | `status: "Active"`, `featured: true`, no `image`, no `doi` | Verify current active grant/project scope and link to related review (`10.1093/femsre/fuab008`) or repository |
| `src/content/projects/digital-twin-for-bioprocess-optimization.md` | `status: "Active"`, `featured: true`, no `image`, no `doi` | Active PhD project (Tamoghna Das); US spelling (`Optimization`, `optimize`); link to lead researcher/methods or repo when public |
| `src/content/projects/dehalococcoides-systems-analysis.md` | `status: "Completed"`, `featured: true`, `doi: "10.1371/journal.pone.0094808"` | 2014 work marked `featured: true` (takes 3rd homepage slot); US spelling (`modeling`); no `image` |
| `src/content/projects/meg-production-from-synthesis-gas.md` | `status: "Published"`, `featured: true`, `doi: "10.1016/j.ymben.2017.04.005"` | 2017 paper marked `featured: true`; no `image` |
| `src/content/projects/sustainable-biopolymer-production.md` | `status: "Review"`, `featured: true`, `doi: "10.1074/jbc.tm117.000368"` | 2018 review marked `featured: true`; no `image` |
| `src/content/news/new-phd-student-joins-the-lab.md` | `date: "2024-09-01"`, mentions `"BioAI Lab"` | Rebrand `"BioAI Lab"` → `"Bioengineering Lab"`; US spelling (`optimization`); verify exact start date; **no companion post for Dr Supreeta Vijayakumar joining** |
| `src/content/news/dr-ahsan-islam-promoted-to-senior-lecturer.md` | `date: "2022-01-15"`, empty `authors: ""` | Verify exact promotion date (authoritative source confirms year `2022`); no source link |
| `src/content/news/acs-synthetic-biology-paper-published.md` | `date: "2021-04-20"`, empty `authors: ""` | Verify publication date; no DOI link (`news` schema lacks `doi`/`url`) |
| `src/content/news/major-publication-in-nature-metabolism.md` | `date: "2019-06-25"`, misleading `authors: "Park, JO, Islam, MA, et al."` | Fix author line; add DOI link (`10.1038/s42255-019-0077-0`); no recent 2025/2026 news items |

---

## Security Considerations

### Ephemeral External Avatar Hotlinks & CSP Exception

- **Risk:** `src/content/team/dr-ahsan-islam.md:6` and `src/content/team/tamoghna-das.md:6` hotlink AI-illustrated portraits from `https://lh3.googleusercontent.com/aida-public/...`. These third-party URLs are ephemeral, leak visitor referrer/IP context (partially mitigated by `referrerpolicy="no-referrer"`), hurt academic credibility, and force a wider CSP `img-src` policy.
- **Files:** `src/content/team/dr-ahsan-islam.md:6`, `src/content/team/tamoghna-das.md:6`, `src/layouts/BaseLayout.astro:23`
- **Current mitigation:** `referrerpolicy="no-referrer"` on `<img>` tags (`src/pages/index.astro:79`, `src/pages/team/index.astro:34`, `src/pages/team/[id].astro:37`).
- **Recommendations:** Download/replace with consented local real academic headshots under `public/images/team/` and remove `https://lh3.googleusercontent.com` from `img-src` in `src/layouts/BaseLayout.astro:23`.

### Broad Content Security Policy Directives

- **Risk:** `src/layouts/BaseLayout.astro:20-24` sets `script-src 'self' 'unsafe-inline'`, `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`, and `connect-src 'self' https:`.
- **Current mitigation:** `object-src 'none'`, `base-uri 'self'`, `form-action 'self' mailto: https:`, no user-generated HTML sinks found in Preact islands.
- **Recommendations:** Scope `connect-src` to `'self'` plus the configured `PUBLIC_CONTACT_ENDPOINT` origin once set, and evaluate moving the inline theme script to a hashed CSP directive if static hosting moves to a host supporting HTTP CSP headers.

### Insecure `http://` External Publications Link Target

- **Risk:** The authoritative central Loughborough publications URL is listed as `http://publications.lboro.ac.uk/publications/all/collated/cgmi2.html`.
- **Recommendations:** Verify whether `https://publications.lboro.ac.uk/publications/all/collated/cgmi2.html` serves cleanly before linking; avoid mixed-scheme downgrades if HTTPS works.

### Static Contact Form Endpoint & Spam Controls

- **Risk:** `PUBLIC_CONTACT_ENDPOINT` is unset in `.github/workflows/deploy.yml`, so `ContactForm.jsx:81-86` always executes the `mailto:` fallback. If an endpoint is later enabled without rate limiting/CAPTCHA on the provider side, the client-side `_gotcha` honeypot (`ContactForm.jsx:35,146`) alone will not stop targeted bot spam.
- **Files:** `src/components/forms/ContactForm.jsx:5,35,51-76,146`, `.github/workflows/deploy.yml:22-28`
- **Recommendations:** If enabling Formspree/Web3Forms, configure server-side spam protection, pass `PUBLIC_CONTACT_ENDPOINT` explicitly in `.github/workflows/deploy.yml`, and tighten CSP `connect-src`.

---

## Performance Bottlenecks

### Unoptimized External Avatars & Eager Global Search Assets

- **Problem:** Team portraits load external unoptimized images from `lh3.googleusercontent.com` with no `srcset`, format optimization, or guaranteed cache lifetime.
- **Problem:** `src/layouts/BaseLayout.astro:42-43` eagerly loads `pagefind-ui.css` and `pagefind-ui.js` (and `BaseLayout.astro:39` loads Google Fonts) on every page even when the user never opens search (`Ctrl+K`).
- **Files:** `src/layouts/BaseLayout.astro:39,42-43`, `src/content/team/*.md:6`
- **Improvement path:** Move team headshots into `src/assets/` (Astro `<Image />`) or optimized WebP/AVIF files in `public/images/team/`; consider lazy-loading Pagefind assets on modal open or button hover/focus; keep `public/images/og-image.png` cleanly compressed when regenerated.

### Hydration Strategy

- **Observation:** `DarkModeToggle` (`src/components/Header.astro:58`) and `PublicationList` (`src/pages/publications.astro:38`) use `client:load`; `ContactForm` (`src/pages/index.astro:128`) uses `client:visible`. Acceptable at current site size, though `PublicationList` remains lightweight only while collection size is small.

---

## Fragile Areas

### Team Content Schema & Layout Coupling

- **Files:** `src/content.config.ts:29-44`, `src/pages/team/index.astro:25-26`, `src/pages/team/[id].astro:52-71`, `src/pages/index.astro:71`
- **Why fragile:**
  1. `src/content.config.ts:29-44` only accepts `email`, `website`, and `linkedin` — adding GitHub, Google Scholar, or ORCID links requires extending the Zod schema AND updating `src/pages/team/[id].astro` (plus optionally `Footer.astro`).
  2. `src/pages/team/index.astro:26` hardcodes `md:grid-cols-2 max-w-4xl mx-auto` with a comment `"balanced 2 columns for current team size"`. Adding **Dr Supreeta Vijayakumar** immediately creates an unbalanced **2+1 orphan row**.
  3. `src/pages/index.astro:71` similarly uses `lg:grid-cols-2`, creating a **2+1 orphan row** once 3 team members exist.
- **Safe modification:** Extend `team` schema with optional `github`, `scholar`, `orcid` URL fields (`z.string().url().optional()`), update both team grids to balanced 3-column layouts (`md:grid-cols-2 lg:grid-cols-3` / `lg:grid-cols-3 max-w-6xl`), and add `dr-supreeta-vijayakumar.md` with `order: 1` (shifting `tamoghna-das.md` to `order: 2`).
- **Test coverage:** None.

### Theme Storage Key Migration (`bioai-theme`)

- **Files:** `src/layouts/BaseLayout.astro:58,70`, `src/components/ui/DarkModeToggle.jsx:10,22,47`
- **Why fragile:** Key is duplicated in two independent scripts (inline head script + Preact island). Renaming `'bioai-theme'` to `'bioeng-theme'` in only one file breaks persistence and causes flash-of-wrong-theme on reload.
- **Safe modification:** Update both files atomically and read `localStorage.getItem('bioeng-theme') ?? localStorage.getItem('bioai-theme')` during migration.

### Hardcoded Site/Base Paths Across Config & Static Files

- **Files:** `astro.config.mjs:8-9`, `public/robots.txt:4`, `README.md:36`
- **Why fragile:** Moving the repo from `Tamoghna12/metabolic_lab_website` to `bioengineeringlab` requires updating `site`, `base`, and `public/robots.txt` sitemap URL simultaneously; a mismatch breaks canonical URLs, OG images, sitemap generation, and Pagefind search index URLs.

### `projects` & `news` Card Navigation Assumptions

- **Files:** `src/pages/index.astro:25-27,58`, `src/components/ProjectCard.astro:25`, `src/pages/research.astro:43,82`, `src/pages/news.astro:74`
- **Why fragile:** All 5 projects have `featured: true` (including 2014/2017/2018 historical work), so homepage `Explore All Projects ({allFeatured.length})` counts historical papers as featured projects. News cards have no `#id` anchors or detail pages.

---

## Scaling Limits

### Client-Side Publications Explorer

- **Current capacity:** 6 publication markdown files filtered in memory (`src/components/ui/PublicationList.jsx:16-34`).
- **Limit:** Comfortable up to ~100–200 publications with current simple `.toLowerCase().includes()` filtering and no pagination; once full lab record (30+ papers) is imported, rendering all full abstracts inside one DOM list increases page weight and scroll length.
- **Scaling path:** Import the missing 4+ papers now and consider tag filtering, author filter, or pagination once count exceeds ~25–30 entries.

### Manual Publication & News Maintenance

- **Current capacity:** Hand-authored `.md` files in `src/content/`.
- **Limit:** Dr Ahsan Islam's bio states `"30+ publications"` (`src/content/team/dr-ahsan-islam.md:5`), while only 6 are checked in. Without an ORCID/DOI/BibTeX import helper, the site steadily drifts behind Loughborough's central record (`cgmi2.html`).
- **Scaling path:** Add a small build-time or manual script importing from ORCID/DOI JSON into `src/content/publications/`, keeping `tags` and BibTeX metadata consistent.

---

## Dependencies at Risk

| Package / Action | Version | Risk | Impact | Recommended Action |
|------------------|---------|------|--------|--------------------|
| Direct/transitive npm tree (`package-lock.json`) | Locked (`astro ^5.4.1`, `@astrojs/preact ^4.1.1`, `@astrojs/sitemap ^3.7.2`, `@tailwindcss/vite ^4.3.5`, `lucide-preact ^0.477.0`, `preact ^10.26.4`, `pagefind ^1.5.2`) | Prior `npm audit` findings flagged before this audit; **could not be re-run in this session** due to an unrelated sandbox mount error on `F:\Darjeeling` | Potentially vulnerable build/dev transitive dependencies (note: runtime is pure static HTML/CSS/JS) | Run `npm audit` locally / in CI, apply safe `npm audit fix` upgrades, and enable Dependabot |
| `withastro/action` & `actions/checkout` | `@v3` / `@v4` (`.github/workflows/deploy.yml:21,23`) | Major-tag pinning without SHA pinning or periodic update automation | Unannounced minor/patch action changes in CI | Review latest `withastro/action` release and enable Dependabot for `github-actions` |
| `typescript` | Not listed in `package.json` `devDependencies` | `tsconfig.json:2` extends `astro/tsconfigs/strict`, yet there is no `astro check` script or explicit `typescript` devDependency | Type errors in `.astro` / `.ts` files can slip into `main` unchecked | Add `@astrojs/check` + `typescript` and run `astro check` in CI |

---

## Missing Critical Features

### Missing Real Team Member: Dr Supreeta Vijayakumar

- **Problem:** **Dr Supreeta Vijayakumar** (Post-Doc Researcher; focus: Computational bioengineering, Genome Scale Modelling) is completely absent from `src/content/team/`, `/team`, `/`, and `/news`.
- **Authoritative Profiles to Include:**
  - GitHub: `https://github.com/svijayakumar32`
  - Google Scholar: `https://scholar.google.com/citations?hl=en&user=KZn12tYAAAAJ`
  - LinkedIn: `https://www.linkedin.com/in/supreeta-vijayakumar/`
- **Blocks:** Accurate representation of lab personnel, Post-Doc expertise, and balanced 3-member team presentation.

### Missing Real Publications (4+ Verified Papers) & Central Database Link

- **Problem:** `src/content/publications/` contains only 6 papers (2014, 2017, 2018, 2019, 2021 × 2) and lacks `tags` on all 6 entries. At least 4 verified publications from Dr Ahsan Islam's Loughborough record are missing:
  1. Jácome et al., *Environmental Science & Technology* (2019) — DOI `10.1021/acs.est.9b02339`
  2. Islam et al., *Microbial Biotechnology* (2016) — DOI `10.1111/1751-7915.12315`
  3. Islam et al., *Integrative Biology* (2015) — DOI `10.1039/c5ib00095e`
  4. Islam, Edwards, Mahadevan, *PLoS Computational Biology* (2010) — DOI `10.1371/journal.pcbi.1000887`
- **Problem:** `src/pages/publications.astro:24` does not link to the central Loughborough publications database (`http://publications.lboro.ac.uk/publications/all/collated/cgmi2.html`).
- **Blocks:** Credible publication coverage aligned with `"30+ publications"` claims (`src/content/team/dr-ahsan-islam.md:5,11`).

### Missing Team & Lab Research Profile Links

- **Problem:** Zero GitHub, Google Scholar, or ORCID links appear anywhere in `src/content/team/`, `src/pages/team/[id].astro`, `src/components/Footer.astro`, or `src/components/SEO.astro` JSON-LD:
  - **Lab:** GitHub `https://github.com/bioengineeringlab`, ORCID `https://orcid.org/0009-0004-9627-3915`
  - **Dr Ahsan Islam:** Loughborough `https://www.lboro.ac.uk/departments/chemical/staff/ahsan-islam/`, Google Scholar `https://scholar.google.co.uk/citations?user=5YyHS5MAAAAJ&hl=en`, GitHub `https://github.com/bioengineeringlab`
  - **Dr Supreeta Vijayakumar:** GitHub, Google Scholar, LinkedIn (listed above)
  - **Tamoghna Das:** GitHub `https://github.com/Tamoghna12`, Google Scholar `https://scholar.google.com/citations?user=fnuuBMwAAAAJ&hl=en`, LinkedIn `https://www.linkedin.com/in/tamoghnadas12/`

### Missing Open Science & Repository Governance Files

- **Problem:** No `LICENSE` or `CITATION.cff` exists at repository root, and no Open Science / FAIR / MIT / CC-BY-4.0 / Zenodo documentation section exists on the website.
- **Blocks:** Alignment with the lab's stated FAIR-compliant research software standards.

### Missing Real Imagery & Contact Endpoint

- **Problem:** Zero real photographs exist for team members (`dr-ahsan-islam.md:6`, `tamoghna-das.md:6` use AI illustrations); zero project figures/diagrams exist in `src/content/projects/` (0/5 have `image`); zero news images exist in `src/content/news/` (0/4 have `image`); `PUBLIC_CONTACT_ENDPOINT` is not configured in `.github/workflows/deploy.yml`.
- **Blocks:** Academic authenticity, rich visual previews on `/research` & `/news`, and direct web-form submission without relying on desktop mail clients.

---

## Test Coverage Gaps

| Untested Area | Files | What's Missing | Risk | Priority |
|---------------|-------|----------------|------|----------|
| **Automated Test Suite** | `tests/unit/.gitkeep`, `tests/integration/.gitkeep`, `tests/e2e/.gitkeep`, `package.json:6-11` | Zero test files and no test runner (`vitest` / `playwright`) or `test` script | Regressions in search, dark mode, BibTeX copy, filtering, and routing go undetected | **High** |
| **Type & Content Schema CI Gate** | `.github/workflows/deploy.yml:17-28`, `src/content.config.ts` | No `astro check`, PR build workflow, or schema/frontmatter assertion checking for required links, valid DOIs, or `"BioAI"` brand regressions | Broken links, wrong URLs, or stale branding deploy straight to GitHub Pages | **High** |
| **External Link & Asset Verification** | `src/content/team/*.md`, `src/pages/publications.astro:24`, `src/components/Footer.astro:34` | No link checker catching wrong LinkedIn slugs, 404 staff URLs, or broken `lh3.googleusercontent.com` avatars | Visitors encounter dead or incorrect profile links and broken portrait images | **High** |
| **Interactive Preact Islands** | `src/components/forms/ContactForm.jsx`, `src/components/ui/PublicationList.jsx`, `src/components/ui/DarkModeToggle.jsx` | Zero unit/component tests for `mailto:` fallback, honeypot, clipboard error state, year/search filtering, and `localStorage` theme migration | Silent breakage during refactors or rebrand migrations | **Medium** |
| **Accessibility & Visual Regression** | `src/layouts/BaseLayout.astro`, `src/pages/**/*.astro` | No automated axe/Lighthouse or screenshot checks (note: `UI-REVIEW.md` predates `d8f9252`) | Contrast, focus-trap, or grid-orphan regressions when adding 3rd team member / new papers | **Medium** |

---

*Concerns audit: 2026-12-31*
