import { Badge, Card, SectionHeading } from "../components/ui";
import { assetProductionAgent } from "../modules/organization";

export const dynamic = "force-dynamic";

function formatStatus(status: string) {
  return status.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default async function HomePage() {
  const dashboard = process.env.VENDRITH_ASSET_STORAGE_DIR
    ? await (async () => {
        const { getLocalProductionDashboardSnapshot } =
          await import("../modules/organization/infrastructure/server-production-service");
        return getLocalProductionDashboardSnapshot();
      })()
    : null;

  return (
    <main className="page-shell flex min-h-screen flex-col py-6 sm:py-8 lg:py-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-5">
        <a
          aria-label="Vendrith AI home"
          className="flex items-center gap-3"
          href="#overview"
        >
          <span className="grid size-10 place-items-center rounded-xl border border-brand/25 bg-brand/10 text-lg font-bold text-brand">
            V
          </span>
          <span>
            <span className="block text-sm font-semibold tracking-wide text-foreground">
              VENDRITH AI
            </span>
            <span className="block text-xs text-subtle">Asset production system</span>
          </span>
        </a>
        <nav aria-label="Main navigation" className="flex items-center gap-2 text-sm">
          <a
            className="rounded-control px-3 py-2 text-muted transition hover:bg-surface-raised hover:text-foreground"
            href="#overview"
          >
            Overview
          </a>
          <a
            className="rounded-control px-3 py-2 text-muted transition hover:bg-surface-raised hover:text-foreground"
            href="#dashboard"
          >
            Dashboard
          </a>
          <a
            className="rounded-control px-3 py-2 text-muted transition hover:bg-surface-raised hover:text-foreground"
            href="#production"
          >
            Production workflow
          </a>
        </nav>
      </header>

      <section
        aria-labelledby="page-title"
        className="grid gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end"
        id="overview"
      >
        <div className="max-w-3xl">
          <p className="eyebrow mb-4">Owner-governed asset production</p>
          <h1
            className="text-4xl font-semibold tracking-[-0.045em] text-foreground sm:text-5xl lg:text-6xl"
            id="page-title"
          >
            Vendrith AI
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
            One production agent coordinates a sequential workflow to create, engineer,
            and review Vendrith assets. The owner retains final approval.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 lg:items-end">
          <Badge tone="success">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
            Foundation ready
          </Badge>
          <p className="text-xs text-subtle">
            Local environment · AI provider not connected
          </p>
        </div>
      </section>

      <section aria-label="Production overview" className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm font-medium text-muted">Production agents</p>
          <p className="mt-3 text-4xl font-semibold tracking-tight tabular-nums text-foreground">
            01
          </p>
          <p className="mt-2 text-xs text-subtle">Single coordinating agent</p>
        </Card>
        <Card>
          <p className="text-sm font-medium text-muted">Sequential skills</p>
          <p className="mt-3 text-4xl font-semibold tracking-tight tabular-nums text-foreground">
            04
          </p>
          <p className="mt-2 text-xs text-subtle">Specialized production stages</p>
        </Card>
        <Card>
          <p className="text-sm font-medium text-muted">Final authority</p>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
            Owner
          </p>
          <p className="mt-2 text-xs text-subtle">Approval required before release</p>
        </Card>
      </section>

      <section
        aria-labelledby="dashboard-title"
        className="flex flex-col gap-6 py-12 sm:py-14"
        id="dashboard"
      >
        <SectionHeading
          description="Read-only snapshot from the local production records. This view does not change assets or owner decisions."
          eyebrow="Live production records"
          id="dashboard-title"
          title="Production dashboard"
        />
        {dashboard ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <p className="text-sm text-muted">Production runs</p>
                <p className="mt-2 text-3xl font-semibold tabular-nums text-foreground">
                  {dashboard.runs.total}
                </p>
                <p className="mt-1 text-xs text-subtle">
                  {dashboard.runs.completed} completed · {dashboard.runs.failed} failed
                </p>
              </Card>
              <Card>
                <p className="text-sm text-muted">Recorded assets</p>
                <p className="mt-2 text-3xl font-semibold tabular-nums text-foreground">
                  {dashboard.artifacts.total}
                </p>
                <p className="mt-1 text-xs text-subtle">Persisted artifact records</p>
              </Card>
              <Card>
                <p className="text-sm text-muted">Pending approval</p>
                <p className="mt-2 text-3xl font-semibold tabular-nums text-foreground">
                  {dashboard.artifacts.pendingApproval}
                </p>
                <p className="mt-1 text-xs text-subtle">Awaiting owner decision</p>
              </Card>
              <Card>
                <p className="text-sm text-muted">Blocked evidence</p>
                <p className="mt-2 text-3xl font-semibold tabular-nums text-foreground">
                  {dashboard.artifacts.blocked}
                </p>
                <p className="mt-1 text-xs text-subtle">
                  Requires evidence or QA follow-up
                </p>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-foreground">
                    Recent production runs
                  </h3>
                  <span className="text-xs text-subtle">
                    {dashboard.runs.total} total
                  </span>
                </div>
                {dashboard.runs.recent.length ? (
                  <ul className="divide-y divide-border-subtle">
                    {dashboard.runs.recent.map((run) => (
                      <li
                        className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                        key={run.id}
                      >
                        <div className="min-w-0">
                          <p className="truncate font-mono text-xs text-foreground">
                            {run.id}
                          </p>
                          <p className="mt-1 text-xs text-subtle">
                            {run.stages.length} stages · {formatDate(run.finishedAt)}
                          </p>
                        </div>
                        <Badge
                          tone={
                            run.status === "completed"
                              ? "success"
                              : run.status === "failed" ||
                                  run.status === "quality-failed" ||
                                  run.status === "persistence-failed"
                                ? "warning"
                                : "neutral"
                          }
                        >
                          {formatStatus(run.status)}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-xl border border-dashed border-border p-5 text-sm text-muted">
                    No production runs have been recorded.
                  </p>
                )}
              </Card>

              <Card>
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-foreground">Recent assets</h3>
                  <span className="text-xs text-subtle">
                    {dashboard.artifacts.total} total
                  </span>
                </div>
                {dashboard.artifacts.recent.length ? (
                  <ul className="divide-y divide-border-subtle">
                    {dashboard.artifacts.recent.map(({ artifact, audit }) => (
                      <li className="py-3 first:pt-0 last:pb-0" key={artifact.id}>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-medium text-foreground">
                              {artifact.assetName}
                            </p>
                            <p className="mt-1 truncate font-mono text-xs text-subtle">
                              {artifact.id} · {artifact.version}
                            </p>
                          </div>
                          <Badge
                            tone={
                              audit.status === "owner-approved"
                                ? "success"
                                : audit.status === "blocked" ||
                                    audit.status === "owner-rejected"
                                  ? "warning"
                                  : "neutral"
                            }
                          >
                            {formatStatus(audit.status)}
                          </Badge>
                        </div>
                        <p className="mt-2 text-xs text-muted">
                          Engineering: {formatStatus(audit.engineering)} · QA:{" "}
                          {formatStatus(audit.quality)} · Approval:{" "}
                          {formatStatus(audit.ownerApproval)}
                        </p>
                        <p className="mt-1 text-xs text-subtle">
                          {formatDate(artifact.createdAt)}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-xl border border-dashed border-border p-5 text-sm text-muted">
                    No asset records have been persisted.
                  </p>
                )}
              </Card>
            </div>
          </>
        ) : (
          <Card>
            <Badge tone="warning">Storage not configured</Badge>
            <p className="mt-3 font-medium text-foreground">
              Production records are not connected to this application environment.
            </p>
            <p className="mt-1 text-sm leading-6 text-muted">
              Set VENDRITH_ASSET_STORAGE_DIR on the server to the existing local
              production storage directory. The dashboard will then read the saved runs,
              assets, approvals, and evidence audits.
            </p>
          </Card>
        )}
      </section>

      <section
        aria-labelledby="production-title"
        className="flex flex-col gap-6 py-12 sm:py-14"
        id="production"
      >
        <SectionHeading
          description="The production agent executes each skill in order. A skill is a capability of the same agent, not a separate always-running agent."
          eyebrow="Single-agent workflow"
          id="production-title"
          title="Asset production workflow"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {assetProductionAgent.skills.map((skill, index) => (
            <Card
              className="group flex min-h-36 flex-col justify-between"
              key={skill.id}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="mb-2 font-mono text-[0.6875rem] text-subtle">
                    SKILL · 0{index + 1}
                  </p>
                  <h3 className="font-semibold tracking-tight text-foreground">
                    {skill.name}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    {skill.responsibility}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-xl border border-border bg-surface-raised text-sm font-semibold text-brand"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="mt-6 flex items-center justify-between gap-3">
                <p className="text-xs text-muted">{assetProductionAgent.name}</p>
                <Badge>Defined</Badge>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="approval-title" className="pb-12">
        <SectionHeading
          description="The workflow can prepare and review deliverables, but final acceptance remains with the owner."
          eyebrow="Governance"
          id="approval-title"
          title="Owner approval"
        />
      </section>

      <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle py-5 text-xs text-subtle">
        <span>Vendrith AI · Asset production foundation</span>
        <span>Controlled autonomy · Owner-governed</span>
      </footer>
    </main>
  );
}
