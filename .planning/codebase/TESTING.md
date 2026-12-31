# Testing Patterns

**Analysis Date:** 2026-12-31

## Test Framework

**Runner:**
- **Not configured / Not installed.** No test runner (`vitest`, `jest`, `playwright`, `@testing-library/preact`, or `@astrojs/check`) appears in `package.json`.
- Config: None present (no `vitest.config.*`, `playwright.config.*`, or `jest.config.*`).

**Assertion Library:**
- Not detected.

**Current Verification Commands:**
```bash
npm run dev       # Local Astro dev server (http://localhost:4321/metabolic_lab_website)
npm run build     # astro build && pagefind --site dist (validates Zod content schemas + builds static output + search index)
npm run preview   # Serve built dist/ locally for manual inspection
```

**CI Verification (`.github/workflows/deploy.yml`):**
- Runs `withastro/action@v3` on push to `main`/`master` and `workflow_dispatch`, then deploys to GitHub Pages via `actions/deploy-pages@v4`.
- **No** lint, typecheck (`astro check`), unit test, link check, or accessibility check currently runs in CI.

**Recommended Setup (zero impact on production bundle):**
```bash
# Typechecking + unit/component tests + browser E2E/a11y checks
npm install -D @astrojs/check typescript vitest @testing-library/preact happy-dom @playwright/test @axe-core/playwright
npx playwright install chromium
```

Recommended `package.json` scripts (once installed):
```json
{
  "check": "astro check",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:e2e": "playwright test",
  "test:ci": "npm run check && npm run test && npm run build && npm run test:e2e"
}
```

## Test File Organization

**Location:**
- Separate `tests/` directory already exists with three **empty placeholder `.gitkeep` stubs**:
  - `tests/unit/.gitkeep` (0 bytes)
  - `tests/integration/.gitkeep` (0 bytes)
  - `tests/e2e/.gitkeep` (0 bytes)

**Naming (recommended standard):**
- Unit tests: `tests/unit/<module>.test.ts`
- Integration / component / schema tests: `tests/integration/<component-or-check>.test.ts(x)`
- End-to-end / smoke / a11y tests: `tests/e2e/<flow>.spec.ts`

**Structure:**
```text
tests/
├── unit/
│   ├── dates.test.ts             # formatDate UTC & month truncation
│   ├── paths.test.ts             # baseUrl / resolveImage helpers
│   └── mailto.test.ts            # buildMailtoUrl encoding & subject labels
├── integration/
│   ├── content-schemas.test.ts   # Frontmatter integrity, bare DOIs, UK English & branding checks
│   ├── publication-list.test.tsx # Search, year filter, abstract toggle, BibTeX copy + failure state
│   └── contact-form.test.tsx     # Honeypot, endpoint POST/error fallback, mailto draft copy
└── e2e/
    ├── smoke.spec.ts             # All routes render 200, 404 route works, no console/CSP errors
    ├── links.spec.ts             # Internal baseUrl links, #anchor targets, local assets exist
    ├── search.spec.ts            # Ctrl+K modal, Pagefind index query, Tab focus trap, Esc return focus
    └── a11y.spec.ts              # @axe-core/playwright in light + dark themes & 375/800/1280px viewports
```

## Test Structure

No automated tests currently exist in the repository. Use the patterns below when populating `tests/`.

**Unit Test Pattern (`tests/unit/dates.test.ts` — recommended after extracting `formatDate` from `src/pages/index.astro` and `src/pages/news.astro`):**
```typescript
import { describe, it, expect } from 'vitest';
import { formatDate } from '../../src/utils/dates';

describe('formatDate', () => {
  it('normalizes September to 3-letter abbreviation in en-GB', () => {
    expect(formatDate('2024-09-01')).toBe('1 Sep 2024');
  });

  it('formats dates in UTC without off-by-one shifts', () => {
    expect(formatDate('2022-01-15')).toBe('15 Jan 2022');
    expect(formatDate('2019-06-25')).toBe('25 Jun 2019');
  });
});
```

**Component Integration Pattern (`tests/integration/publication-list.test.tsx`):**
```tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/preact';
import PublicationList from '../../src/components/ui/PublicationList.jsx';

const samplePubs = [
  {
    id: 'pub-1',
    data: {
      title: 'C1-gas fermentation review',
      authors: 'Bourgade, B, Minton, NP, Islam, MA',
      venue: 'FEMS Microbiology Reviews',
      year: 2021,
      abstract: 'Review of acetogenic chassis organisms.',
      doi: '10.1093/femsre/fuab008',
    },
  },
];

describe('PublicationList', () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });
  });

  it('filters by search query and year and copies BibTeX', async () => {
    const { getByLabelText, getByRole, getByText } = render(
      <PublicationList initialPublications={samplePubs} />
    );

    fireEvent.input(getByLabelText(/search/i), { target: { value: 'acetogenic' } });
    expect(getByText('C1-gas fermentation review')).toBeTruthy();

    fireEvent.click(getByRole('button', { name: /copy bibtex/i }));
    await waitFor(() => expect(getByText(/copied bibtex/i)).toBeTruthy());
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      expect.stringContaining('doi={10.1093/femsre/fuab008}')
    );
  });
});
```

**Content & Frontmatter Integrity Pattern (`tests/integration/content-schemas.test.ts`):**
```typescript
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const readMarkdownFiles = (dir: string) =>
  fs.readdirSync(dir)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => ({ file: f, content: fs.readFileSync(path.join(dir, f), 'utf8') }));

describe('content collection hygiene', () => {
  it('stores bare DOIs in publications (not full URLs)', () => {
    for (const { file, content } of readMarkdownFiles('src/content/publications')) {
      const match = content.match(/^doi:\s*["']?([^"'\r\n]+)["']?/m);
      if (match) {
        expect(match[1], file).not.toMatch(/^https?:\/\//);
        expect(match[1], file).toMatch(/^10\.\d{4,9}\//);
      }
    }
  });

  it('uses ISO YYYY-MM-DD dates in news entries', () => {
    for (const { file, content } of readMarkdownFiles('src/content/news')) {
      const match = content.match(/^date:\s*["']?([^"'\r\n]+)["']?/m);
      expect(match?.[1], file).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('does not hotlink ephemeral Google-hosted avatars in team profiles', () => {
    for (const { file, content } of readMarkdownFiles('src/content/team')) {
      expect(content, file).not.toContain('lh3.googleusercontent.com');
    }
  });
});
```

**E2E Smoke, Link & Accessibility Pattern (`tests/e2e/smoke.spec.ts`):**
```typescript
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASE = '/metabolic_lab_website';
const ROUTES = [
  `${BASE}/`,
  `${BASE}/about`,
  `${BASE}/research`,
  `${BASE}/team`,
  `${BASE}/team/dr-ahsan-islam`,
  `${BASE}/team/tamoghna-das`,
  `${BASE}/publications`,
  `${BASE}/news`,
];

for (const route of ROUTES) {
  test(`smoke + a11y + zero CSP errors on ${route}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    const response = await page.goto(route);
    expect(response?.status()).toBe(200);

    // Light theme accessibility audit
    const lightResults = await new AxeBuilder({ page }).analyze();
    expect(lightResults.violations).toEqual([]);

    // Dark theme accessibility audit (catches contrast regressions like text-white on bg-primary)
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    const darkResults = await new AxeBuilder({ page }).analyze();
    expect(darkResults.violations).toEqual([]);

    // Zero horizontal overflow
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });
}
```

## Mocking

**Framework:** Not yet configured (use `vi` from Vitest when added).

**Patterns (recommended for existing browser APIs):**
- **Clipboard API:** Stub `navigator.clipboard.writeText` to test both resolved (`copied` state) and rejected (`copyErrorId` / `copyState === 'error'`) paths in `src/components/ui/PublicationList.jsx` and `src/components/forms/ContactForm.jsx`.
- **`fetch`:** Stub `globalThis.fetch` and mock `import.meta.env.PUBLIC_CONTACT_ENDPOINT` to verify `POST` payload, `success` reset, and HTTP error fallback to `mailto:` in `src/components/forms/ContactForm.jsx`.
- **`localStorage` & `matchMedia`:** Stub throwing `localStorage.getItem`/`setItem` to verify graceful degradation in `src/layouts/BaseLayout.astro` and `src/components/ui/DarkModeToggle.jsx`.

**What to Mock:**
- External network calls (`PUBLIC_CONTACT_ENDPOINT`), browser clipboard API, `window.location.href` assignment on `mailto:`, `localStorage` failure cases, and `prefers-color-scheme` media queries.

**What NOT to Mock:**
- Astro static rendering and `src/content.config.ts` Zod validation (run `npm run build` against real content files).
- Pagefind indexing in E2E search tests (assert against real `dist/pagefind/` output).
- Theme CSS custom properties and computed contrast ratios in Playwright/axe tests.

## Fixtures and Factories

**Current State:** No fixtures directory exists.

**Location (recommended):**
- Place minimal sample objects inline in unit/component tests, or share typed collection factories under `tests/fixtures/` when multiple test files need realistic `publications`, `projects`, `team`, or `news` entries.

## Coverage

**Requirements:** None enforced.

**Target baseline (once Vitest is installed):**
- Run `vitest run --coverage` (`@vitest/coverage-v8`).
- Require 100% coverage on extracted pure helpers (`src/utils/*`) and high branch coverage on `src/components/forms/ContactForm.jsx` and `src/components/ui/PublicationList.jsx`.
- Enforce zero `axe-core` critical/serious violations across both light and dark themes on every route.

## Test Types

**Unit Tests:**
- Scope: pure helpers once extracted (`formatDate`, `resolveImage`, `buildMailtoUrl`, BibTeX formatter) and Zod schema edge cases.
- Location: `tests/unit/`. Currently empty (`.gitkeep` only).

**Integration Tests:**
- Scope: Preact islands (`PublicationList.jsx`, `ContactForm.jsx`, `DarkModeToggle.jsx`) and Markdown frontmatter / terminology hygiene rules across `src/content/`.
- Location: `tests/integration/`. Currently empty (`.gitkeep` only).

**E2E Tests:**
- Scope: Playwright against `astro preview` serving `dist/` (built with `npm run build` so Pagefind exists). Verify route status codes, `404.astro`, internal `${baseUrl}` links & `#anchor` targets (e.g., `/research#<project-id>`), `Ctrl+K` / `Esc` / `Tab` focus trap in `#search-modal`, theme persistence across Astro `<ClientRouter />` navigations, CSP/console cleanliness, and `axe-core` light/dark contrast.
- Location: `tests/e2e/`. Currently empty (`.gitkeep` only).

**Manual / Historical Audit Artifact:**
- `UI-REVIEW.md` records a one-off Blood Browser 6-pillar visual audit (`800×600`, light + dark themes, commit `7e12435`, dated `2026-12-30`). It is not re-run automatically and is partially superseded by subsequent source fixes; convert its durable invariants into automated checks above.

## Common Patterns

**Async & Error Testing (recommended):**
```typescript
it('displays visible error feedback when clipboard copy rejects', async () => {
  Object.assign(navigator, {
    clipboard: { writeText: vi.fn().mockRejectedValue(new Error('Permission denied')) },
  });
  const { getByRole, getByText } = render(
    <PublicationList initialPublications={samplePubs} />
  );

  fireEvent.click(getByRole('button', { name: /copy bibtex/i }));
  await waitFor(() => expect(getByText(/copy failed/i)).toBeTruthy());
});
```

## Prioritized Test Coverage Gaps

| Priority | Gap / Check | Target Files | What It Catches |
|----------|-------------|--------------|-----------------|
| **High** | Build-time typecheck (`astro check`) in CI | `tsconfig.json`, `.github/workflows/deploy.yml` | Broken imports, untyped props (`ProjectCard.astro`), Astro template errors |
| **High** | Route, `baseUrl` link & anchor smoke tests | `src/pages/**`, `src/components/Header.astro`, `src/components/Footer.astro` | Dead links under `/metabolic_lab_website`, broken `/research#<id>` anchors, missing `404.astro` |
| **High** | A11y & light/dark contrast checks (`@axe-core/playwright`) | `src/styles/styles.css`, `src/styles/dark-mode.css`, all pages | Regressions like `text-white` on `bg-primary` (`1.92:1` dark mode), missing labels, focus-trap regressions |
| **High** | Content schema & authoritative data checks | `src/content.config.ts`, `src/content/**/*.md` | Malformed DOIs, non-ISO dates, empty `authors: ""`, missing team members, residual `"BioAI Lab"` / US spelling drift, `lh3.googleusercontent.com` hotlinks |
| **Medium** | `PublicationList` & `ContactForm` component tests | `src/components/ui/PublicationList.jsx`, `src/components/forms/ContactForm.jsx` | Broken search/filter logic, silent clipboard errors, honeypot bypass, `mailto:` fallback regressions |
| **Medium** | Pagefind search modal & index verification | `src/layouts/BaseLayout.astro`, `dist/pagefind/` | Missing Pagefind assets after build, `Ctrl+K` / `Esc` / `Tab` trap bugs, listener leaks across view transitions |
| **Low** | CSP violation & external link audit | `src/layouts/BaseLayout.astro`, all templates | Blocked fonts/images/scripts, missing `rel="noopener noreferrer"`, broken DOI links |
| **Low** | Pure helper unit tests (after extraction) | `formatDate`, `resolveImage`, `buildMailtoUrl` | UTC off-by-one dates, `"Sept"` inconsistency, double-slash `baseUrl` joins |

---

*Testing analysis: 2026-12-31*
