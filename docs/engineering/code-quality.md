# Code Quality Standards

## Purpose

These standards keep the Vendrith AI application consistent and make local quality checks repeatable before changes are integrated.

## Required local checks

Run the aggregate quality gate before considering a change ready:

```bash
npm run check
npm run build
npm audit --audit-level=low
git diff --check
```

`npm run check` runs Prettier verification, ESLint, and TypeScript type-checking in sequence. `npm run build` verifies that Next.js can produce the optimized production build. Dependency audit and whitespace checks are separate gates.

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

## Testing and automation status

The current scaffold does not yet contain an implemented unit or end-to-end test suite, and no CI workflow has been established. Do not interpret a passing `npm run check` or production build as feature-level test coverage. Add appropriate tests and CI enforcement as those systems are introduced in later phases.
