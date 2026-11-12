# Testing and CI Foundation

## Test layers

- **Unit/component tests:** Vitest, jsdom, and React Testing Library. Keep these fast and deterministic; mock external boundaries rather than connecting hosted services.
- **Browser end-to-end tests:** Playwright against the local Next.js development server. Tests must not require Supabase, provider credentials, production data, or external accounts.
- **Quality checks:** Prettier verification, ESLint, and TypeScript strict type-checking.
- **Build and dependency checks:** optimized Next.js production build and npm audit.

## Local commands

```bash
npm run check
npm run test
npm run test:watch
npm run test:e2e
npm run build
npm audit --audit-level=low
npm run verify
```

Playwright requires Chromium and its operating-system libraries. On a supported Linux machine with package-install privileges, install them with:

```bash
npx playwright install --with-deps chromium
```

On other platforms, use `npx playwright install chromium` after installing the browser dependencies documented by Playwright.

## Test organization

- `tests/setup.ts`: shared test matchers and cleanup.
- `tests/unit/`: unit and component tests.
- `tests/e2e/`: browser journeys.
- `vitest.config.mts`: unit/component test configuration.
- `playwright.config.ts`: browser test and local web-server configuration.

## CI behavior

GitHub Actions workflow `.github/workflows/ci.yml` runs for pull requests targeting `main`, pushes to `main`, and manual dispatch. It installs dependencies with `npm ci`, installs Chromium and its system dependencies, and runs quality checks, unit tests, browser tests, the production build, and the dependency audit.

The workflow has read-only repository permissions and does not deploy or access hosted application services.

## Required check and merge protection

The CI job is named **Quality, tests, and build**. To make failed checks block merges, configure repository branch protection or a ruleset for `main` and require the status check **CI / Quality, tests, and build**.

That repository setting is intentionally not changed by this local implementation. A workflow file alone reports check results but does not enforce branch protection.

## Safety rules

- Tests use local code and local services only.
- Do not place provider API keys or hosted Supabase credentials in test fixtures.
- Do not run browser tests against Production or hosted Non-Production.
- Do not make tests depend on network availability unless the test explicitly targets a controlled local mock.
- Keep test reports and browser artifacts out of version control unless explicitly needed for diagnosis.
