# Vendrith AI — System Architecture Overview

**Status:** Accepted blueprint (Phase 0)  
**Version:** 1.0  
**Implementation status:** Not implemented; this records approved design intent.

## 1. Product vision

Vendrith AI is a private, single-owner virtual AI headquarters combining a professional SaaS dashboard with an interactive 3D Virtual Office. The office visualizes real system state, not a decorative simulation.

The organization has 6 Foundation Roles and 24 Specialist Roles (30 official role definitions). Role definitions, agent instances, runtime sessions, and task assignments are separate concepts. Thirty roles do not mean thirty continuously running processes.

## 2. Architectural style

Use a **modular monolith** for the primary application and a separately deployable **background worker** for asynchronous work. Keep module boundaries explicit so components can be extracted later if measured scale requires it; do not begin with unnecessary microservices.

Logical flow:

1. Owner interacts with the Next.js dashboard.
2. Application services authenticate, authorize, validate, and record requests.
3. Task Orchestrator creates and schedules work.
4. Agent Runtime executes tasks under role permissions, budgets, and timeouts.
5. Provider adapters call configured AI providers.
6. Results become versioned artifacts and structured events.
7. Quality and governance gates review work where required.
8. Dashboard and Virtual Office display persisted, authorized state.

## 3. Technology direction

These are approved choices for implementation planning, not evidence that dependencies or services have been installed.

- Web: Next.js App Router, React, TypeScript.
- UI/client state: Tailwind CSS, Zustand, TanStack Query, Zod.
- Data/identity: Supabase PostgreSQL, Auth, Storage, and Realtime with Row Level Security.
- AI integrations: provider adapters for OpenAI, Anthropic Claude, and Google Gemini. Verify current model/API capabilities before implementation.
- 3D office: Three.js with React Three Fiber.
- Optional semantic retrieval: pgvector, only when a concrete need is defined.
- Asynchronous execution: background worker with a durable task queue.

## 4. Core runtime concepts

- **Role definition:** approved responsibilities, capabilities, boundaries, and reporting line.
- **Agent instance:** configured worker identity based on a role definition.
- **Session:** one bounded execution context with its own lifecycle.
- **Task:** unit of work with owner, inputs, dependencies, budget, status, and outcome.
- **Artifact:** durable output with provenance and review state.
- **Event:** operational fact used for audit and UI updates.
- **Approval:** explicit owner authorization for a gated action.

## 5. Reliability

Tasks need explicit states, deadlines, retry limits, idempotency, and failure handling. Retries must not duplicate irreversible side effects. Long-running work belongs in the worker, not request handlers. Preserve task inputs, outputs, provider/model metadata, and usage records subject to retention policy.

## 6. Security boundaries

The browser is untrusted. Secrets remain server-side. Every data access is authenticated and authorized; database access is protected by RLS. Provider credentials are never sent to clients. Agents receive only the minimum scoped context and tools required. See ../security/controlled-autonomy.md.

## 7. Environments

Maintain separate Local, Non-Production, and Production environments. Local development and tests must not silently target hosted databases. Non-Production is for controlled integration validation. Production changes require explicit owner approval, a recovery plan, and verified release evidence.

## 8. Observability

Record task lifecycle, agent/session identity, provider/model, usage measurements when available, duration, retries, approval decisions, and errors. Do not log secrets or unnecessary personal data. Provide per-task, per-role, and organization-level usage and cost views.

## 9. Phase 0 non-goals

Phase 0 does not deploy the application, connect Supabase or AI providers, provision infrastructure, create production data, or implement the 3D office. It establishes a consistent, reviewable foundation.
