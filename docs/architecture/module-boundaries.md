# Module Boundaries and Responsibilities

**Status:** Accepted blueprint (Phase 0)  
**Implementation status:** Organization domain module implemented; the remaining seven domain boundaries are approved and will be scaffolded with their first real domain artifacts.

## Application layers

- **Presentation (app and components):** routes, layouts, accessible UI, dashboard views, and Virtual Office rendering. No privileged database or provider access.
- **Domain modules (modules):** domain types, validation, policies, and use-case coordination for bounded capabilities.
- **Server services (server/services):** authenticated application workflows and orchestration.
- **Repositories (server/repositories):** persistence boundary; enforce owner scoping and use server-only credentials where applicable.
- **Workers (server/workers):** asynchronous task execution, maintenance, retries, and event processing.
- **Shared libraries (lib):** configuration, schema validation, security primitives, and framework-independent utilities.

## Bounded modules

| Module        | Owns                                                           | Must not own                          |
| ------------- | -------------------------------------------------------------- | ------------------------------------- |
| Organization  | Role definitions, hierarchy, department metadata               | Runtime process lifecycle             |
| Agents        | Agent instance configuration, capabilities, status             | Task dependency scheduling            |
| Tasks         | Task records, dependencies, lifecycle, artifact metadata       | Provider-specific HTTP details        |
| Workflows     | Multi-step workflow definitions and execution plans            | Owner approval decisions              |
| Communication | Structured agent messages, channels, delivery state            | Unrestricted cross-role access        |
| Knowledge     | Indexed knowledge, provenance, access labels, retrieval policy | Secrets or unrestricted memory        |
| Approvals     | Approval requests, decisions, expiry, audit references         | Performing the gated action           |
| Monitoring    | Operational events, health, usage, cost, alerts                | Unauthorized business-record mutation |

## Integration rules

1. Modules communicate through typed service interfaces or domain events, not another module's internal tables or implementation.
2. Validate external input at boundaries with shared schemas.
3. Enforce authorization in server services and at the database layer (RLS); UI visibility is not authorization.
4. Emit events after the owning module commits its state transition.
5. Define transaction boundaries and recovery for cross-module operations.
6. Provider adapters are infrastructure interfaces used by Agent Runtime; domain modules must not depend on vendor SDKs directly.
7. Virtual Office components visualize operational state; actions route through authorized application services.

## Suggested implementation shape

Use a modular monolith and create layers only when required by concrete behavior:

- `domain/`: owned entities, value objects, and domain rules.
- `application/`: use cases and orchestration contracts.
- `contracts/`: stable public types or ports consumed outside the module.
- `infrastructure/`: provider or persistence adapters owned by the module.

Each implemented module exposes a narrow public `index.ts` entry point. Avoid empty placeholder folders and premature infrastructure layers. The worker remains a separately planned execution unit.
