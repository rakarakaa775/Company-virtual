const departments = [
  { name: "Engineering", roles: 4 },
  { name: "Infrastructure", roles: 4 },
  { name: "Security & Quality", roles: 4 },
  { name: "Research & Intelligence", roles: 4 },
  { name: "Product & Design", roles: 4 },
  { name: "Business & Operations", roles: 4 },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-10 px-6 py-10 md:px-10">
      <header className="flex flex-col gap-3 border-b border-[var(--border)] pb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">
          Virtual AI Headquarters
        </p>
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
          Vendrith AI
        </h1>
        <p className="max-w-2xl text-base leading-7 text-[var(--muted)]">
          A private command center for coordinating a governed, 30-role AI organization.
          This is the initial application foundation.
        </p>
      </header>

      <section aria-labelledby="overview-heading" className="grid gap-4 sm:grid-cols-3">
        <h2 id="overview-heading" className="sr-only">
          Organization overview
        </h2>
        {[
          ["Foundation roles", "06"],
          ["Specialist roles", "24"],
          ["Total role definitions", "30"],
        ].map(([label, value]) => (
          <article
            key={label}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
          >
            <p className="text-sm text-[var(--muted)]">{label}</p>
            <p className="mt-3 text-3xl font-semibold tabular-nums">{value}</p>
          </article>
        ))}
      </section>

      <section aria-labelledby="departments-heading" className="flex flex-col gap-5">
        <div>
          <h2 id="departments-heading" className="text-xl font-semibold">
            Specialist departments
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Six departments with four specialist role definitions each.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((department) => (
            <article
              key={department.name}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <h3 className="font-medium">{department.name}</h3>
              <p className="mt-2 text-sm text-[var(--muted)]">
                {department.roles} specialist roles · Not yet provisioned as agents
              </p>
            </article>
          ))}
        </div>
      </section>

      <footer className="mt-auto border-t border-[var(--border)] pt-5 text-xs text-[var(--muted)]">
        Phase 0 scaffold · Local development foundation · No external services connected
      </footer>
    </main>
  );
}
