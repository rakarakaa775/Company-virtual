# Vendrith AI — Asset Production Organization

**Status:** Current simplified production model
**Execution model:** One coordinating agent with four sequential skills

## Owner authority

The human owner provides the asset brief, sets priorities, and retains final
acceptance authority. The agent may prepare work and report QA results, but it
must not represent an asset as owner-approved or release it without explicit
approval.

## Asset Production Agent

The Asset Production Agent coordinates the production lifecycle. It executes
specialized skills sequentially within one bounded task context. Skills are
capabilities of the same agent, not independent always-running agents.

## Production skills

1. **Design & Brief** — implemented as a deterministic brief builder that
   validates required fields, dimensions, alpha/color-mode compatibility, and
   per-axis tiling requirements, then produces explicit acceptance criteria.
2. **Asset Creation** — implemented as a provider-neutral adapter contract.
   It builds a generation prompt from the approved brief, passes the brief,
   prompt, and cancellation signal to an injected provider, and preserves the
   returned asset bytes and provider/model metadata. No provider is connected.
3. **Asset Engineering** — implemented PNG decoding and validation for media type,
   dimensions, 8-bit depth, RGB/RGBA mode, pixel alpha policy, and SHA-256 integrity.
4. **Quality Assurance** — run deterministic automated checks, prepare
   independent visual review, record failures and fixes, and escalate uncertain
   rights or quality findings to the owner.

## Asset lifecycle

1. Owner submits a brief.
2. Design & Brief prepares acceptance criteria.
3. Asset Creation requests a candidate from the configured provider.
4. Asset Engineering validates and records the output.
5. Quality Assurance performs automated and visual review.
6. Owner approves or rejects the deliverable.
7. Approved deliverables are stored with provenance, rights evidence, checksums,
   QA results, and archive history.

A QA pass is not equivalent to owner approval.

## Vendrith terrain requirements

- V1 is the raw/base terrain master.
- V2 is a separate detailed version derived from V1; V1 remains unchanged.
- V3, V4, and V5 are separate planned version stages and must not be implied to
  exist before they are produced.
- Master PNG: 64×64, RGBA, 8-bit, alpha 255, crisp nearest-neighbor pixel art.
- Avoid anti-aliasing, blur, gradients, and interpolation.
- Tiling requirements are defined per asset and per axis.
- QA includes automated checks, independent visual review, and owner approval.
- Provenance must reflect actual evidence; do not reconstruct missing history.
- Rights are assessed per asset. CC BY 4.0 authorization requires supporting
  rights evidence and owner approval.
- Preserve manifests, SHA256 records, release packages, and archived versions.

## Runtime status

The minimal sequential runner is implemented in
`modules/organization/application/run-production-workflow.ts`. It executes the
four configured skills in order, passes each stage output to the next stage,
records in-memory stage results, and stops on failure, cancellation, or timeout.
Cancellation and timeout are exposed to the active skill through an
`AbortSignal`; an executor must honor that signal to stop its underlying work.

The Design & Brief builder is available at
`modules/organization/application/design-brief.ts`.
The Asset Creation adapter is available at
`modules/organization/application/asset-creation.ts`. It defines the provider
interface and prompt construction, but does not generate an image by itself.
No Ollama or other generation provider is connected. The generic runner remains an in-memory sequential executor; durable persistence
is performed by a separate typed application use case after Engineering and QA.
Asset Engineering is available at
`modules/organization/application/asset-engineering.ts`; it validates decoded PNG
pixels and returns an in-memory technical report with a SHA-256 checksum.

Quality Assurance is available at
`modules/organization/application/quality-assurance.ts`. It returns a separate
QA report, checks exact opposite-edge pixel equality only for required tiling
axes, and lists subjective visual and rights checks for manual review. QA pass
does not constitute owner approval or licensing authorization.

## Production records and owner approval

`modules/organization/application/production-records.ts` defines the artifact
record, provenance and checksum metadata, a repository persistence port, and an
explicit pending/approved/rejected owner-decision lifecycle. Record creation
verifies that the asset bytes still match the engineering byte length and
SHA-256 and that QA references the same checksum. Only passing engineering and
QA reports may enter the approval lifecycle. The local adapter below implements this port. No database or hosted service is
connected.

## Local persistence adapter

`modules/organization/infrastructure/local-production-record-repository.ts`
implements the production-record repository using JSON files for artifact and
approval metadata, plus binary files for generated assets. The storage root is
provided by the caller; identifiers and asset paths are checked to prevent
writing outside that root. Tests use temporary directories and verify that
records and asset bytes can be reopened.

This adapter stores original asset bytes below `assets/`, preview bytes
separately below `previews/`, and source/rights evidence bytes below `evidence/`.
`savePreview`/`getPreview` and `saveEvidenceFile`/`getEvidenceFile` use the same
root-confined path validation as asset storage. Evidence-file storage keys are
relative to the `evidence/` directory. Preview storage keys recorded in
`evidence.visualReview.previewStorageKey` must match the supplied preview bytes;
when a key is present without bytes, persistence fails before any write. The
persistence sequence is original asset, supplied evidence files, optional
preview, artifact metadata, then pending owner approval. Preview bytes are not
substituted for or mixed with the production master. Missing preview or evidence
files return `undefined`, while other filesystem errors propagate.

This adapter is intended for local development and a persistent Node.js
filesystem only. It is not suitable for ephemeral/serverless filesystems or
concurrent multi-instance production use. No cloud storage, database, provider,
authentication, or licensing service is connected.

## Persistence orchestration

`modules/organization/application/persist-production-artifact.ts` provides a
typed persistence use case for a generated asset, brief, engineering report, and
QA report. It rejects non-passing reports before any write, then saves asset
bytes, supplied evidence-file bytes, optional preview bytes, artifact metadata,
and pending owner approval in that order. Evidence-file metadata records the
file name, media type, source-material association when supplied, capture time,
byte length, storage key, and SHA-256 computed from the exact bytes being saved.
Evidence-file metadata cannot be inserted without corresponding bytes; file
identifiers and storage keys must be unique within an artifact. Metadata references the exact storage keys used for both binary
files. If a write fails,
subsequent writes stop and the error propagates; a failure after the asset write
can leave an orphaned binary file because cross-file transactions and rollback
are not implemented. The generic workflow runner is intentionally unchanged.

## Server-side production orchestration

`modules/organization/application/run-and-persist-production.ts` wraps the
sequential skill runner. It accepts an injected skill executor, requires the
completed workflow output to contain the asset, brief, artifact ID, and storage
key, recalculates Engineering and QA on the server-side path, and invokes the
persistence use case only when both reports pass. Every terminal workflow run now writes a durable run journal under `runs/<run-id>.json`, including failed, cancelled, timed-out, quality-failing, and persistence-failing outcomes. The journal records stage IDs, stage statuses, stage errors, timestamps, and available artifact/engineering/QA status references. It deliberately excludes stage output payloads and binary asset bytes to avoid duplicating sensitive or large data. Only passing Engineering and QA results proceed to artifact and pending-approval persistence. A run journal is operational evidence, not proof of input rights or licensing authorization. Missing evidence must remain marked as not provided/not reviewed; it must never be inferred from a successful QA result. No CC BY 4.0 authorization is produced by this implementation. Each artifact now has a structured `evidence` object: `files` (source/reference, license/permission, or other evidence-file metadata), `sourceMaterials` (origin and rights status), `generation` (provider/model version, parameters, seed, request ID, terms reference and timestamp when supplied), `revisions` (version lineage and change summary), `visualReview` (reviewer, findings and preview storage key), and `rightsReview` (review status, reviewer, notes and evidence references). Empty records default to empty collections and `not-reviewed` statuses; the schema does not invent evidence. Workflow executors can pass this object through `ProductionExecutionState.evidence` to artifact persistence. These fields are storage contracts only: the system does not yet collect provider metadata automatically, validate source-rights documents, or enforce a licensing decision. Preview bytes can now be supplied explicitly to the persistence use case and are stored separately from production masters. Source-material and rights evidence bytes can also be supplied explicitly; their SHA-256 and byte length are calculated during persistence and stored in the artifact evidence manifest. The repository stores these binaries separately under `evidence/`. This records files but does not establish that their contents are authentic, sufficient, or legally valid. Artifact creation now validates evidence consistency: claimed source rights require a license statement; verified source rights require a license and evidence reference; completed visual reviews require a reviewer and valid timestamp; cleared rights reviews require reviewer, timestamp, notes, and evidence references; rejected rights reviews require reviewer, timestamp, and notes. Revision entries require a version, change summary, and valid timestamp. Incomplete evidence remains representable as not-provided, pending, or not-reviewed rather than being promoted to a completed claim.

`modules/organization/infrastructure/server-production-service.ts` is the
Node/server-only entry point. It constructs the local repository using the
server environment variable `VENDRITH_ASSET_STORAGE_DIR` and stores production
data below its `production/` directory. The variable must point to a persistent,
private writable directory. This entry point is not exported from the general
organization barrel so client components cannot accidentally import Node file
system code. No public route or server action is exposed. The application still
requires a configured skill executor/provider; none is connected yet, so the UI
does not start production jobs.

## Evidence retrieval and integrity verification

`modules/organization/application/verify-production-evidence.ts` reads the
artifact manifest and retrieves each referenced evidence binary through the
repository port. It recomputes SHA-256 and byte length from the retrieved bytes
and reports each file as `verified`, `missing`, or `integrity-failed`; a missing
artifact is reported separately. A verified result means only that the retrieved
bytes match the stored manifest. It does not prove document authenticity,
ownership, permission, or legal sufficiency. Verification is read-only and does
not repair, replace, or rewrite evidence files or manifests.

## Production evidence audit report

`modules/organization/application/production-evidence-audit.ts` builds a
read-only, deterministic report for one stored artifact. It combines the
artifact's Engineering and QA results, visual-review and rights-review states,
source-material rights-status counts, evidence-file integrity verification,
and the separately stored owner-approval decision. The report distinguishes
missing or unverified rights information from verified source claims and lists
concrete findings for unresolved items. An owner decision is reported exactly
as stored; the audit does not create or change approvals, grant a license, or
infer legal sufficiency. `ready-for-owner-review` means the recorded technical,
visual, rights, and evidence-integrity gates are clear; it is not an automatic
owner approval or license grant.

## Production dashboard read model

`getProductionDashboardSnapshot()` is a read-only application query that
aggregates persisted run journal and artifact records. It returns run totals
by terminal status, artifact totals by evidence/owner-review status, and
chronologically sorted recent runs and artifact audit summaries. The recent
record limit defaults to 10 and must be a non-negative safe integer. The local
repository lists only JSON record files from its `runs/` and `artifacts/`
directories; missing directories are treated as empty collections. Each
artifact summary uses the existing evidence audit and integrity verifier.

`getLocalProductionDashboardSnapshot()` is the server-only entry point and
uses `VENDRITH_ASSET_STORAGE_DIR`, matching the existing local production
service. The query does not start production jobs, mutate records, change owner
approvals, or connect an external database. The home page now renders a
server-side, read-only production dashboard using this snapshot: run and asset
counts, pending approvals, blocked evidence, recent runs, and recent artifact
audit states. The route is forced dynamic so it reads the configured local
storage directory at request time rather than freezing an empty build-time
snapshot. When `VENDRITH_ASSET_STORAGE_DIR` is not configured, the page shows an
explicit storage-not-configured state instead of fabricated production data.
The dashboard does not expose asset mutation or approval-decision controls.
