# Repository Structure

**Status:** Implemented baseline (P0-06)
**Architecture:** Next.js modular monolith with a separately planned worker.

## Current source layout

```text
app/                         Next.js routes, layouts, global styles
modules/
  organization/
    domain/                  Organization-owned domain data and types
    index.ts                 Public module entry point
tests/
  unit/                      Vitest component and unit tests
  e2e/                       Playwright browser tests
docs/
  architecture/              Architecture and repository boundaries
  decisions/                 Accepted technical decision records
  engineering/               Engineering standards and test guidance
  organization/              Approved organization and role design
  security/                  Security and autonomy policy
.github/workflows/           Continuous integration
```

## Module creation policy

- Create a domain module when it has a real domain artifact or behavior to own.
- Do not commit empty placeholder directories.
- Keep module internals behind the module's public `index.ts` entry point when other modules or the application need them.
- Add `domain/`, `application/`, `infrastructure/`, or `contracts/` only when concrete code requires that layer.
- Keep Next.js route composition in `app/`; move reusable presentation into `components/` when a real reusable component exists.
- Keep shared, framework-independent helpers in `lib/`; do not use it as a catch-all.
- Keep authenticated use cases in `server/services/`, persistence behind `server/repositories/`, and asynchronous execution in `server/workers/`. These directories are introduced with their first implementation, not as empty scaffolding.
- Domain modules must not import vendor SDKs or access privileged persistence directly.

## Current implementation boundary

The organization domain currently owns the specialist department catalog displayed by the home page. The other seven bounded domains remain documented design boundaries and will be introduced when their first real domain types or use cases are implemented.
