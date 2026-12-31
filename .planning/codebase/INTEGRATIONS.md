# External Integrations

**Analysis Date:** 2026-12-31

## APIs & External Services

**Typography / Font CDN:**
- Google Fonts - Loads `Inter` (weights 400, 500, 600, 700) and `Space Grotesk` (weights 400, 600, 700) with `<link rel="preconnect">` hints (`src/layouts/BaseLayout.astro:36-38`)
  - SDK/Client: Browser stylesheet `<link>`
  - Auth: None (public CDN)
  - CSP allowance: `style-src` permits `https://fonts.googleapis.com`; `font-src` permits `https://fonts.gstatic.com` (`src/layouts/BaseLayout.astro:20-21`)

**External Image Hosting:**
- Google User Content (`lh3.googleusercontent.com/aida-public/...`) - Hosts team member headshots referenced directly in frontmatter (`src/content/team/dr-ahsan-islam.md:6`, `src/content/team/tamoghna-das.md:6`)
  - SDK/Client: Standard HTML `<img>` tags with `referrerpolicy="no-referrer"` (`src/pages/index.astro:83`, `src/pages/team/index.astro:35`, `src/pages/team/[id].astro:37`)
  - Auth: None (signed/opaque public URLs; fragile external dependency — see note below)
  - CSP allowance: `img-src 'self' https://lh3.googleusercontent.com data:` (`src/layouts/BaseLayout.astro:22`)
  - Risk: Remote `aida-public` URLs are not stored in `public/images/` and could expire or be rate-limited outside repo control.

**Contact Form Submission (Optional):**
- Generic JSON POST form endpoint (e.g., Formspree or Web3Forms per `README.md:47`)
  - SDK/Client: Browser `fetch()` POST with `Accept: application/json` and `Content-Type: application/json` (`src/components/forms/ContactForm.jsx:48-56`)
  - Auth/Config: Build-time env var `PUBLIC_CONTACT_ENDPOINT` (`src/components/forms/ContactForm.jsx:5`)
  - Spam mitigation: Hidden honeypot field `_gotcha` (`src/components/forms/ContactForm.jsx:33-35,146`)
  - Current state: **Not configured** in `.github/workflows/deploy.yml`. Falls back to `mailto:a.islam@lboro.ac.uk` pre-filled draft plus clipboard copy button (`src/components/forms/ContactForm.jsx:78-96`).
  - CSP allowance: `connect-src 'self' https:` and `form-action 'self' mailto: https:` (`src/layouts/BaseLayout.astro:23,26`)

**Scholarly Identifier & Citation Linking:**
- DOI Resolver (`https://doi.org/{doi}`) - Outbound links on publication cards (`src/components/ui/PublicationList.jsx:181`) and completed/published project cards (`src/pages/research.astro:99`)
  - SDK/Client: Static `<a href="..." target="_blank" rel="noopener noreferrer">`
  - Auth: None
- BibTeX export - Generated client-side and copied via `navigator.clipboard.writeText()` (`src/components/ui/PublicationList.jsx:36-52`); no external citation API.

**Client-Side Search:**
- Pagefind (self-hosted static WASM/JS bundle) - Built into `dist/pagefind/` by `npm run build` (`package.json:8`) and loaded via `<link>` + `<script is:inline>` (`src/layouts/BaseLayout.astro:41-42`). Initialized in `astro:page-load` inside the global `Ctrl+K` / `Cmd+K` modal (`src/layouts/BaseLayout.astro:211-224`). No external search SaaS.

## Data Storage

**Databases:**
- None (fully static site)

**Content Store:**
- Local Markdown files with YAML frontmatter validated at build time by Zod in `src/content.config.ts`:
  - `src/content/publications/*.md` (6 files currently indexed)
  - `src/content/projects/*.md` (5 files currently indexed: 2 Active, 3 Completed/Published/Review)
  - `src/content/team/*.md` (2 files currently indexed: `dr-ahsan-islam.md`, `tamoghna-das.md`)
  - `src/content/news/*.md` (4 entries rendered on `/news/`, dated 2019–2024)

**Client-Side Storage:**
- `localStorage` key `'bioai-theme'` - Stores `'dark'` or `'light'` user theme preference (`src/layouts/BaseLayout.astro:56,67`, `src/components/ui/DarkModeToggle.jsx:10,22,45`)

**File Storage:**
- Local static assets in `public/` (`public/favicon.svg`, `public/robots.txt`, `public/images/og-image.png`) plus externally hosted team avatars on `lh3.googleusercontent.com`
- Note: `public/images/og-image.png` currently renders **"BioAI Lab"** branding (`Advancing Intelligent Biology` / `Metabolic Engineering · Systems Biology · Artificial Intelligence` / `Department of Chemical Engineering · a.islam@lboro.ac.uk`) and will need regeneration when rebranding to **Bioengineering Lab**.

**Caching:**
- Static CDN caching managed automatically by GitHub Pages (no custom cache headers or service worker)

## Authentication & Identity

**Auth Provider:**
- None (public read-only academic website; no login, sessions, or protected routes)

## Monitoring & Observability

**Error Tracking:**
- None (no Sentry, Bugsnag, or client telemetry)

**Analytics:**
- None (no Google Analytics, Plausible, Umami, or GitHub Pages telemetry configured)

**Logs:**
- GitHub Actions build/deploy workflow logs only (`.github/workflows/deploy.yml`)

## CI/CD & Deployment

**Hosting:**
- GitHub Pages (`https://tamoghna12.github.io/metabolic_lab_website/`)
- Site URL configured in `astro.config.mjs:8-9` (`site: 'https://Tamoghna12.github.io'`, `base: '/metabolic_lab_website'`)
- Origin casing discrepancy: `astro.config.mjs:8` and `public/robots.txt:4` use capital `T` (`Tamoghna12.github.io`), whereas generated `dist/sitemap-index.xml`, `dist/sitemap-0.xml`, and canonical `<link>` tags normalize to lowercase `tamoghna12.github.io` via `URL` serialization.

**CI Pipeline:**
- GitHub Actions (`.github/workflows/deploy.yml`)
  - Triggers: `push` to `main` or `master`; manual `workflow_dispatch`
  - Permissions: `contents: read`, `pages: write`, `id-token: write`
  - Build job (`ubuntu-latest`): `actions/checkout@v4` → `withastro/action@v3` (detects `package-lock.json`, runs `npm run build` including `pagefind --site dist`, uploads artifact)
  - Deploy job (`ubuntu-latest`, environment `github-pages`): `actions/deploy-pages@v4`
  - Missing wiring: `PUBLIC_CONTACT_ENDPOINT` is not passed in `.github/workflows/deploy.yml` (documented as optional manual addition in `README.md:53`).
  - No CI test, lint, type-check (`astro check`), or link-check step exists.

## Environment Configuration

**Required env vars:**
- None required for default static build and deployment

**Optional env vars:**
- `PUBLIC_CONTACT_ENDPOINT` - Build-time public URL for contact form POST submissions (`src/components/forms/ContactForm.jsx:5`)

**Secrets location:**
- None stored in repo; `.gitignore:17-18` ignores `.env` and `.env.production`. If `PUBLIC_CONTACT_ENDPOINT` is enabled, `README.md:53` recommends storing it as a GitHub Actions repository variable/secret.

## Security Headers & Structured Data

**Content Security Policy (`src/layouts/BaseLayout.astro:17-27`):**
Delivered via `<meta http-equiv="Content-Security-Policy">` (since GitHub Pages does not allow custom HTTP response headers):
- `default-src 'self'`
- `script-src 'self' 'unsafe-inline'` (required for inline dark-mode init, Pagefind loader, and Astro island hydration scripts)
- `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`
- `font-src 'self' https://fonts.gstatic.com data:`
- `img-src 'self' https://lh3.googleusercontent.com data:`
- `connect-src 'self' https:`
- `object-src 'none'`
- `base-uri 'self'`
- `form-action 'self' mailto: https:`

**SEO & Schema.org (`src/components/SEO.astro`):**
- JSON-LD `@type: "ResearchOrganization"` (`src/components/SEO.astro:25-44`):
  - Currently declares `name: "BioAI Lab"`, `email: "a.islam@lboro.ac.uk"`, `parentOrganization: Loughborough University / Department of Chemical Engineering` (`https://www.lboro.ac.uk/departments/chemical/`), `addressLocality: "Loughborough"`, `addressCountry: "GB"`.
  - Missing `sameAs` links to authoritative lab GitHub (`https://github.com/bioengineeringlab`), ORCID (`https://orcid.org/0009-0004-9627-3915`), and Loughborough publications database.
- Open Graph / Twitter Card tags referencing `public/images/og-image.png`
- Sitemap (`dist/sitemap-index.xml`, `dist/sitemap-0.xml`) linked in `src/layouts/BaseLayout.astro` via `src/components/SEO.astro:51` and `public/robots.txt:4`

## Webhooks & Callbacks

**Incoming:**
- None

**Outgoing:**
- Optional HTTP `POST` to `PUBLIC_CONTACT_ENDPOINT` with JSON body `{ name, email, subject, message }` when configured (`src/components/forms/ContactForm.jsx:37-56`)

## Current vs. Authoritative External Links & Lab Identity Audit

Authoritative sources: `https://github.com/bioengineeringlab` (`bioengineeringlab/bioengineeringlab` profile repo) and Loughborough University.

### Organization & Branding

| Attribute | Current Repo Value (with File Path) | Authoritative Value | Status |
|---|---|---|---|
| Lab Name | `BioAI Lab` (`package.json:2,4`, `src/components/SEO.astro:19,28`, `src/components/Header.astro:27`, `src/components/Footer.astro:16,39`, `public/images/og-image.png`, `README.md:1`) | **Bioengineering Lab** | Mismatch |
| Affiliation | Department of Chemical Engineering, Loughborough University, UK (`https://www.lboro.ac.uk/departments/chemical/` in `src/components/SEO.astro:36`, `src/components/Footer.astro:32`) | Department of Chemical Engineering, Loughborough University, UK (`https://www.lboro.ac.uk/departments/chemical/`) | Aligned |
| Tagline | `Metabolic Engineering · Systems Biology · Artificial Intelligence` (`public/images/og-image.png`, `src/pages/about.astro:22`) | **Systems Biology · Bioinformatics · Synthetic Biology · Metabolic Engineering** | Mismatch |
| Research Mission | Focuses on "BioAI" / "biological intelligence" (`src/components/SEO.astro:13`, `src/components/Hero.astro:13`) | Integrates systems biology, bioinformatics, machine learning, and synthetic biology to design, model, and optimise microbial cell factories for sustainable bioprocessing | Needs alignment |
| Core Research Themes (3) | `Metabolic Engineering`, `Systems Biology`, `Artificial Intelligence` (`src/pages/about.astro:59-79`) | 1. Constraint-Based & Hybrid Modelling (GEMs, flux balance analysis, mechanistic–AI hybrid frameworks); 2. Synthetic Biology & Pathway Engineering; 3. Computational Bioengineering & Reproducible Workflows (open-source bioinformatics pipelines, FAIR-compliant research software) | Needs alignment |
| Lab GitHub Portal | Not linked anywhere in `src/` | `https://github.com/bioengineeringlab` (`bioengineeringlab/bioengineeringlab`) | Missing |
| Lab / PI ORCID | Not linked anywhere in `src/` | `https://orcid.org/0009-0004-9627-3915` | Missing |
| Central Publications DB | Staff page link only: `https://www.lboro.ac.uk/departments/chemical/staff/ahsan-islam` (`src/pages/publications.astro:24`) | `http://publications.lboro.ac.uk/publications/all/collated/cgmi2.html` (authoritative collated DB; staff page also valid) | Missing |
| Open Science Metadata | No `LICENSE` or `CITATION.cff` in repo | MIT License (code), CC-BY-4.0 (datasets), Zenodo DOIs, `CITATION.cff`, FAIR principles | Missing |

### Team Profiles & External Links

Notice `src/content.config.ts:29-45` schema currently supports only `email`, `website`, and `linkedin` — it has **no** fields for `github`, `scholar`, `orcid`, `collaborators`, or `affiliations`.

| Member | Current Repo File & Links | Authoritative Profile Links & Facts | Gaps / Mismatches |
|---|---|---|---|
| **Dr Ahsan Islam** (PI, Senior Lecturer in Biochemical Engineering) | `src/content/team/dr-ahsan-islam.md`<br>- Email: `a.islam@lboro.ac.uk`<br>- Website: `https://www.lboro.ac.uk/departments/chemical/staff/ahsan-islam` (no trailing slash)<br>- LinkedIn: `https://linkedin.com/in/ahsan-islam` (also hardcoded in `src/components/Footer.astro:33`)<br>- Image: `lh3.googleusercontent.com/aida-public/...` | - Loughborough: `https://www.lboro.ac.uk/departments/chemical/staff/ahsan-islam/`<br>- Google Scholar: `https://scholar.google.co.uk/citations?user=5YyHS5MAAAAJ&hl=en`<br>- GitHub: `https://github.com/bioengineeringlab`<br>- ORCID: `https://orcid.org/0009-0004-9627-3915`<br>- Career: Senior Lecturer, Loughborough (2022–Present); Lecturer (2017–2022); Postdoc, MIT (2014–2017, Profs. G. Stephanopoulos & K. L. J. Prather); PhD, Univ. of Toronto (2014, Profs. R. Mahadevan & E. Edwards); MSc & DIC, Imperial College London (2005, Commonwealth Scholar); BSc Eng., BUET (2003)<br>- Collaborators: MIT, EPFL; Affiliations: ASM, CSChE | Missing Scholar, GitHub, ORCID, Lecturer/Postdoc/DIC/Commonwealth Scholar details, MIT/EPFL collaborators, ASM/CSChE affiliations. Footer hardcodes LinkedIn URL without trailing slash/www. |
| **Dr Supreeta Vijayakumar** (Post-Doc Researcher) | **Not present** in `src/content/team/` (absent from `dist/sitemap-0.xml` and `/team/`) | - Focus: Computational bioengineering, Genome Scale Modelling<br>- GitHub: `https://github.com/svijayakumar32`<br>- Google Scholar: `https://scholar.google.com/citations?hl=en&user=KZn12tYAAAAJ`<br>- LinkedIn: `https://www.linkedin.com/in/supreeta-vijayakumar/` | Entire profile missing from content collection and site navigation/grid (grid in `src/pages/team/index.astro:25` is explicitly tuned for 2 columns). |
| **Tamoghna Das** (PhD Researcher) | `src/content/team/tamoghna-das.md`<br>- Email: `t.das@lboro.ac.uk`<br>- Website: `https://www.lboro.ac.uk/departments/chemical/staff/tamoghna-das`<br>- LinkedIn: `https://linkedin.com/in/tamoghna-das`<br>- Image: `lh3.googleusercontent.com/aida-public/...` | - Focus: Computational bioengineering, AI/ML & cell factory modelling<br>- GitHub: `https://github.com/Tamoghna12`<br>- Google Scholar: `https://scholar.google.com/citations?user=fnuuBMwAAAAJ&hl=en`<br>- LinkedIn: `https://www.linkedin.com/in/tamoghnadas12/` | **Broken/mismatched LinkedIn slug** (`tamoghna-das` vs `tamoghnadas12`). Missing GitHub and Google Scholar links. |

### Scholarly Publications (DOI Links)

**Currently on site (6 files in `src/content/publications/`):**
1. Bourgade, Minton, Islam (2021) — *FEMS Microbiology Reviews* — DOI `10.1093/femsre/fuab008` (`src/content/publications/genetic-and-metabolic-engineering-challenges-of-c1-gas-fermenting-acetogenic-chassis-organisms.md`)
2. Vila-Santa, Islam, Ferreira, Prather, Mira (2021) — *ACS Synthetic Biology* — DOI `10.1021/acssynbio.0c00518` (`src/content/publications/prospecting-biochemical-pathways-to-implement-microbe-based-production-of-the-new-to-nature-platform-chemical-levulinic-acid.md`)
3. Park et al., incl. Islam (2019) — *Nature Metabolism* — DOI `10.1038/s42255-019-0077-0` (`src/content/publications/synergistic-substrate-cofeeding-stimulates-reductive-metabolism.md`)
4. Anderson, Islam, Prather (2018) — *Journal of Biological Chemistry* — DOI `10.1074/jbc.tm117.000368` (`src/content/publications/synthetic-biology-strategies-for-improving-microbial-synthesis-of-green-biopolymers.md`)
5. Islam et al. (2017) — *Metabolic Engineering* — DOI `10.1016/j.ymben.2017.04.005` (`src/content/publications/exploring-biochemical-pathways-for-mono-ethylene-glycol-meg-synthesis-from-synthesis-gas.md`)
6. Islam et al. (2014) — *PLoS ONE* — DOI `10.1371/journal.pone.0094808` (`src/content/publications/new-insights-into-dehalococcoides-mccartyi-metabolism-from-a-reconstructed-metabolic-network-based-systems-level-analysis-of-d-mccartyi-transcriptomes.md`)

**Verified authoritative publications currently missing from site (4):**
1. Jácome et al. (2019) — *Environmental Science & Technology* — DOI `10.1021/acs.est.9b02339`
2. Islam et al. (2016) — *Microbial Biotechnology* — DOI `10.1111/1751-7915.12315`
3. Islam et al. (2015) — *Integrative Biology* — DOI `10.1039/c5ib00095e`
4. Islam, Edwards, Mahadevan (2010) — *PLoS Computational Biology* — DOI `10.1371/journal.pcbi.1000887`

**Central publications database missing from `src/pages/publications.astro`:**
- `http://publications.lboro.ac.uk/publications/all/collated/cgmi2.html`

---

*Integration audit: 2026-12-31*
