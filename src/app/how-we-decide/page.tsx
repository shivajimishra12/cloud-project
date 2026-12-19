import Link from "next/link";
import { ALL_RECOMMENDATION_RULES } from "../../lib/recommender";
import { RATE_CARD } from "../../config/rateCard";

export default function HowWeDecidePage() {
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
            <Link href="/how-we-decide" className="font-medium text-zinc-900">How we decide</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10 space-y-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Decision Rules &amp; Parameters</h1>
          <p className="mt-1 text-sm text-zinc-600">
            Every rule and pricing constant used by the CloudWise engine. All figures come from <code className="font-mono text-xs bg-zinc-100 px-1 py-0.5 rounded">src/config/rateCard.ts</code>.
          </p>
        </div>

        <section className="border border-zinc-200 bg-white">
          <div className="border-b border-zinc-200 px-5 py-3">
            <h2 className="text-sm font-semibold">Recommendation Rules</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3">Rule ID</th>
                  <th className="px-5 py-3">Condition / Outcome</th>
                  <th className="px-5 py-3">Explanation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {ALL_RECOMMENDATION_RULES.map((rule) => (
                  <tr key={rule.id}>
                    <td className="px-5 py-3.5 font-mono text-xs text-zinc-600 whitespace-nowrap">{rule.id}</td>
                    <td className="px-5 py-3.5 font-medium text-zinc-900">{rule.title}</td>
                    <td className="px-5 py-3.5 text-zinc-600">{rule.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="border border-zinc-200 bg-white">
          <div className="border-b border-zinc-200 px-5 py-3">
            <h2 className="text-sm font-semibold">System Parameters</h2>
          </div>
          <div className="grid grid-cols-2 divide-x divide-y divide-zinc-200 sm:grid-cols-4 sm:divide-y-0">
            <div className="p-5">
              <div className="text-xs text-zinc-500">Target Utilisation</div>
              <div className="mt-1 text-xl font-semibold">{RATE_CARD.targetUtilization * 100}%</div>
            </div>
            <div className="p-5">
              <div className="text-xs text-zinc-500">Minimum Instances</div>
              <div className="mt-1 text-xl font-semibold">{RATE_CARD.minInstances}</div>
            </div>
            <div className="p-5">
              <div className="text-xs text-zinc-500">Scale-up Delay</div>
              <div className="mt-1 text-xl font-semibold">{RATE_CARD.scaleUpDelayHours} hr</div>
            </div>
            <div className="p-5">
              <div className="text-xs text-zinc-500">Billing Month</div>
              <div className="mt-1 text-xl font-semibold">{RATE_CARD.monthHours} hrs</div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
