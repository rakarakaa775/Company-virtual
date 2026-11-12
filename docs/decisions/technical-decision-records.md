# Technical Decision Records (TDR)

**Status:** Accepted blueprint decisions  
**Version:** 1.0  
Acceptance records architectural direction; it does not mean implementation, provisioning, or vendor configuration is complete.

## TDR-001 — Modular monolith and background worker

**Decision:** Primary application is a modular monolith with explicit domain boundaries and a separately deployable background worker.  
**Reason:** Preserve delivery simplicity while isolating asynchronous execution.  
**Consequences:** Define module interfaces and task contracts; do not introduce microservices without measured need.

## TDR-002 — Web application stack

**Decision:** Next.js App Router, React, TypeScript, Tailwind CSS, Zustand, TanStack Query, and Zod.  
**Reason:** Typed component-based application with clear server/client and data-fetching boundaries.  
**Consequences:** Validate framework compatibility and versions during scaffolding; avoid duplicating server state in client stores.

## TDR-003 — Data, identity, and storage

**Decision:** Supabase PostgreSQL, Auth, Storage, and Realtime, with RLS mandatory.  
**Reason:** Integrated identity, relational persistence, file storage, and event delivery.  
**Consequences:** Separate Local, Non-Production, and Production configuration. No hosted project is connected in Phase 0.

## TDR-004 — AI provider abstraction

**Decision:** Define provider adapters for OpenAI, Anthropic Claude, and Google Gemini.  
**Reason:** Avoid coupling orchestration to one provider.  
**Consequences:** Normalize supported request/response, streaming, tool, error, and usage semantics. Verify current model/API features before implementation. Credentials remain server-side.

## TDR-005 — Agent Runtime

**Decision:** Bounded Agent Runtime with explicit role permissions, scoped context/tools, timeout, cancellation, and cost limits.  
**Reason:** Make execution controllable, auditable, and safe.  
**Consequences:** No unrestricted agent access to shell, databases, external services, or secrets.

## TDR-006 — Task Orchestrator

**Decision:** Centralize task creation, dependencies, queueing, retries, artifacts, and review state.  
**Reason:** Consistent lifecycle and recovery semantics.  
**Consequences:** Tasks need idempotency, deadlines, retry limits, and durable event history.

## TDR-007 — Controlled autonomy and approval gates

**Decision:** Agents may autonomously perform permitted low-risk work. Require owner approval for deployment, production changes, paid spending beyond approved limits, data deletion, and sensitive permission changes.  
**Reason:** Preserve useful autonomy without surrendering owner control.  
**Consequences:** Approval checks are enforced server-side immediately before action.

## TDR-008 — Communication and layered memory

**Decision:** Structured, attributable agent messages and layered memory with access controls and provenance.  
**Reason:** Prevent ambiguous instructions and uncontrolled context sharing.  
**Consequences:** Memory scope, retention, visibility, and deletion rules must be explicit.

## TDR-009 — Virtual Office visualization

**Decision:** Three.js and React Three Fiber for the 3D office.  
**Reason:** Interactive spatial representation of departments and desks.  
**Consequences:** Render only backend-grounded state; never fabricate activity with decorative animations.

## TDR-010 — Security, audit, and observability

**Decision:** Server-side secret handling, least privilege, RLS, audit trails, and operational telemetry.  
**Reason:** Sensitive multi-agent execution needs traceability and defense in depth.  
**Consequences:** Redact credentials and minimize sensitive log data.

## TDR-011 — Usage and cost controls

**Decision:** Track usage and cost at task, role, and organization levels, with configurable limits.  
**Reason:** Prevent runaway usage and support transparent budgeting.  
**Consequences:** Enforce budgets before and during execution where provider telemetry permits.

## TDR-012 — Environment separation and recovery

**Decision:** Maintain Local, Non-Production, and Production environments with explicit approvals and a recovery plan.  
**Reason:** Prevent development activity from affecting live data or services.  
**Consequences:** Local QA must not silently target hosted databases; production release requires explicit owner approval and verified recovery procedures.
