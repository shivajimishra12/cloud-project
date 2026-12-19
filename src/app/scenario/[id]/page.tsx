import Link from "next/link";
import { notFound } from "next/navigation";
import { getScenarioById } from "../../../lib/db";

export default async function ScenarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const scenario = await getScenarioById(id);
  if (!scenario) notFound();

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-base font-semibold tracking-tight text-zinc-900">
            CloudWise
          </Link>
          <nav className="flex items-center gap-6 text-sm text-zinc-600">
            <Link href="/" className="hover:text-zinc-900">Advisor</Link>
            <Link href="/compare" className="hover:text-zinc-900">Compare</Link>
            <Link href="/how-we-decide" className="hover:text-zinc-900">How we decide</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{scenario.name}</h1>
            <p className="mt-1 font-mono text-xs text-zinc-500">Scenario ID: {scenario.id}</p>
          </div>
          <Link href="/compare" className="border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50">
            Compare with another scenario
          </Link>
        </div>

        <section className="border border-zinc-200 bg-white">
          <div className="border-b border-zinc-200 px-5 py-3">
            <h2 className="text-sm font-semibold">Saved Snapshot (JSON)</h2>
          </div>
          <pre className="overflow-x-auto p-5 text-xs leading-relaxed text-zinc-700 font-mono">
            {JSON.stringify(scenario.payload, null, 2)}
          </pre>
        </section>
      </main>
    </div>
  );
}
