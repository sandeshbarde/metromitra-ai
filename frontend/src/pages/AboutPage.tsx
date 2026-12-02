export default function AboutPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-wrap items-center gap-4">
        <img
          src="/metromitra-logo.png"
          alt="MetroMitra AI — Pune Pink Line"
          className="h-20 w-auto rounded-xl border border-[var(--mm-border)] bg-white p-2 object-contain"
        />
        <div>
          <h1 className="text-2xl font-bold">About MetroMitra AI</h1>
          <p className="text-sm text-[var(--mm-text-secondary)]">
            Pune Metro Line 3 (Pink Line) Mobility Intelligence · Built by Sandesh Barde
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 space-y-3 text-sm leading-relaxed">
        <h2 className="text-base font-bold">Data Provenance &amp; Network Separation</h2>
        <p>
          MetroMitra AI models <strong>Pune Metro Line 3 (Pink Line)</strong> from Maan (Hinjawadi
          Phase III) to District Court (Civil Court) using the official PMRDA 23-station alignment.
          Pink Line 3 is kept strictly separate from <strong>MahaMetro Line 1 (Purple Line)</strong>{' '}
          and <strong>MahaMetro Line 2 (Aqua Line)</strong>.
        </p>
        <p>
          At <strong>District Court</strong>, verified interchange walkways connect Line 3 with
          operational MahaMetro Lines 1 and 2. Stations in project alignment are explicitly tagged{' '}
          <code>PROJECT_PLANNED</code> or <code>SERVICE_STATUS_UNKNOWN</code> and are never
          misrepresented as live passenger service.
        </p>
      </section>

      <section className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] p-5 space-y-3 text-sm leading-relaxed">
        <h2 className="text-base font-bold">Architecture &amp; AI Safety</h2>
        <p>
          Route calculations are performed deterministically on the backend using Dijkstra shortest
          path over verified station connections. Google Gemini runs exclusively on the backend and
          is constrained to verified mobility tools with response schema validation and station ID
          verification.
        </p>
      </section>
    </div>
  );
}
