# Code Quality Standards

## Purpose

These standards keep Vendrith AI consistent and make local quality checks repeatable before changes are integrated.

## Required verification

Run the aggregate verification gate before considering a change ready:

```bash
npm run verify
```

The aggregate command runs, in order:

1. `npm run check` — Prettier verification, ESLint, and TypeScript strict type-checking.
2. `npm run test` — Vitest unit and component tests.
3. `npm run test:e2e` — Playwright browser end-to-end tests.
4. `npm run build` — optimized Next.js production build.
5. `npm audit --audit-level=low` — dependency vulnerability audit.

Use `git diff --check` as an additional pre-commit whitespace check. Individual commands are documented in [Testing and CI Foundation](testing.md).

## Formatting

- Prettier is the source of truth for formatting.
- Use two spaces, UTF-8, LF line endings, and a final newline.
- Do not manually reformat generated output or dependency lockfiles.
- Run `npm run format` to apply formatting and `npm run format:check` to verify it.

## TypeScript

- Keep `strict` mode enabled.
- Avoid implicit `any`; use explicit domain types and `unknown` at untrusted boundaries.
- Keep unused locals and parameters out of committed code.
- Prefer exhaustive control flow and safe indexed access.
- Use type-only imports when importing types.

## ESLint

- Next.js Core Web Vitals and TypeScript recommended configurations are enabled.
- Explicit `any` and unused variables are errors.
- Console output is discouraged; `console.warn` and `console.error` remain available for intentional diagnostics.
- Prettier-conflicting stylistic lint rules are disabled.

## Test and CI status

The repository has Vitest unit/component tests, Playwright browser tests, and a GitHub Actions workflow. A successful CI run verifies the configured checks for that commit; it does not imply that every future feature or integration is covered. Add focused tests alongside new behavior and keep tests deterministic.

The CI workflow is a reporting gate. Requiring it before merges needs a separate GitHub branch-protection rule or ruleset; that repository setting is not changed by this project phase.
