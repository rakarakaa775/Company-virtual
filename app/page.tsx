import { Badge, Card, SectionHeading } from "../components/ui";
import { specialistDepartments } from "../modules/organization";

const organizationMetrics = [
  {
    label: "Foundation roles",
    value: "06",
    detail: "Core leadership & governance",
  },
  {
    label: "Specialist roles",
    value: "24",
    detail: "Across six departments",
  },
  {
    label: "Total role definitions",
    value: "30",
    detail: "Approved organization design",
  },
];

export default function HomePage() {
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
            <span className="block text-xs text-subtle">Private AI headquarters</span>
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
            href="#departments"
          >
            Organization
          </a>
        </nav>
      </header>

      <section
        aria-labelledby="page-title"
        className="grid gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end"
        id="overview"
      >
        <div className="max-w-3xl">
          <p className="eyebrow mb-4">Virtual AI headquarters</p>
          <h1
            className="text-4xl font-semibold tracking-[-0.045em] text-foreground sm:text-5xl lg:text-6xl"
            id="page-title"
          >
            Vendrith AI
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
            A governed command center for a 30-role AI organization. Coordinate people,
            agents, and work through one clear operational foundation.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 lg:items-end">
          <Badge tone="success">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
            Foundation established
          </Badge>
          <p className="text-xs text-subtle">
            Local environment · No providers connected
          </p>
        </div>
      </section>

      <section aria-label="Organization metrics" className="grid gap-4 sm:grid-cols-3">
        {organizationMetrics.map((metric, index) => (
          <Card className="relative overflow-hidden" key={metric.label}>
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/50 to-transparent"
            />
            <p className="text-sm font-medium text-muted">{metric.label}</p>
            <p className="mt-3 text-4xl font-semibold tracking-tight tabular-nums text-foreground">
              {metric.value}
            </p>
            <p className="mt-2 text-xs text-subtle">{metric.detail}</p>
            <span className="absolute right-5 top-5 font-mono text-xs text-subtle">
              0{index + 1}
            </span>
          </Card>
        ))}
      </section>

      <section
        aria-labelledby="departments-title"
        className="flex flex-col gap-6 py-12 sm:py-14"
        id="departments"
      >
        <SectionHeading
          description="Six specialist departments, each with four approved role definitions. Agent instances and live execution will be introduced in later phases."
          eyebrow="Organization structure"
          id="departments-title"
          title="Specialist departments"
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {specialistDepartments.map((department, index) => (
            <Card
              className="group flex min-h-36 flex-col justify-between"
              key={department.id}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="mb-2 font-mono text-[0.6875rem] text-subtle">
                    DEPT · 0{index + 1}
                  </p>
                  <h3 className="font-semibold tracking-tight text-foreground">
                    {department.name}
                  </h3>
                </div>
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-xl border border-border bg-surface-raised text-sm font-semibold text-brand"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="mt-6 flex items-center justify-between gap-3">
                <p className="text-xs text-muted">
                  {department.specialistRoleCount} specialist roles
                </p>
                <Badge>Defined</Badge>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle py-5 text-xs text-subtle">
        <span>Vendrith AI · Phase 0 foundation</span>
        <span>Controlled autonomy · Owner-governed</span>
      </footer>
    </main>
  );
}
