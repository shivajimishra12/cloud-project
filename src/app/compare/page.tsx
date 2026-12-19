"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Breakdown {
  compute: number;
  storage: number;
  transfer: number;
  total: number;
}

interface ScenarioItem {
  id: string;
  name: string;
  payload: {
    recommendation?: { serviceModel?: string; deploymentModel?: string };
    costs?: {
      onDemandIaas?: Breakdown;
      reservedIaas?: Breakdown;
      paas?: Breakdown;
      saas?: Breakdown;
      onPremise?: Breakdown;
    };
  };
}

export default function ComparePage() {
  const [items, setItems] = useState<ScenarioItem[]>([]);
  const [leftId, setLeftId] = useState("");
  const [rightId, setRightId] = useState("");

  useEffect(() => {
    fetch("/api/scenarios")
      .then((r) => r.json())
      .then((d) => {
        const list: ScenarioItem[] = d.scenarios ?? [];
        setItems(list);
        if (list[0]) setLeftId(list[0].id);
        if (list[1]) setRightId(list[1].id);
      });
  }, []);

  const left = items.find((i) => i.id === leftId);
  const right = items.find((i) => i.id === rightId);

  const rows: [string, keyof NonNullable<ScenarioItem["payload"]["costs"]>][] = [
    ["On-Demand IaaS", "onDemandIaas"],
    ["Reserved IaaS", "reservedIaas"],
    ["PaaS", "paas"],
    ["SaaS", "saas"],
    ["On-Premise", "onPremise"],
  ];

  const fmt = (n?: number) =>
    typeof n === "number" ? `₹${n.toLocaleString("en-IN")}` : "—";

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-base font-semibold tracking-tight text-zinc-900">
            CloudWise
          </Link>
          <nav className="flex items-center gap-6 text-sm text-zinc-600">
            <Link href="/" className="hover:text-zinc-900">Advisor</Link>
            <Link href="/compare" className="font-medium text-zinc-900">Compare</Link>
            <Link href="/how-we-decide" className="hover:text-zinc-900">How we decide</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Scenario Comparison</h1>
          <p className="mt-1 text-sm text-zinc-600">
            Compare monthly total cost breakdowns across any two saved scenarios.
          </p>
        </div>

        {items.length < 2 ? (
          <div className="border border-zinc-200 bg-white p-6 text-sm text-zinc-600">
            Save at least two scenarios from the <Link href="/" className="underline text-zinc-900">Advisor</Link> page to compare them side by side.
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs font-medium text-zinc-600">
                <span>Scenario A</span>
                <select
                  value={leftId}
                  onChange={(e) => setLeftId(e.target.value)}
                  className="w-full border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900"
                >
                  {items.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.id})
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-xs font-medium text-zinc-600">
                <span>Scenario B</span>
                <select
                  value={rightId}
                  onChange={(e) => setRightId(e.target.value)}
                  className="w-full border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900"
                >
                  {items.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.id})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {left && right && (
              <div className="border border-zinc-200 bg-white overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3">Hosting Option</th>
                      <th className="px-5 py-3 text-right">{left.name}</th>
                      <th className="px-5 py-3 text-right">{right.name}</th>
                      <th className="px-5 py-3 text-right">Difference (B − A)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200">
                    {rows.map(([label, key]) => {
                      const a = left.payload.costs?.[key]?.total;
                      const b = right.payload.costs?.[key]?.total;
                      const diff =
                        typeof a === "number" && typeof b === "number" ? b - a : undefined;
                      return (
                        <tr key={label}>
                          <td className="px-5 py-3.5 font-medium text-zinc-900">{label}</td>
                          <td className="px-5 py-3.5 text-right font-mono text-zinc-700">{fmt(a)}</td>
                          <td className="px-5 py-3.5 text-right font-mono text-zinc-700">{fmt(b)}</td>
                          <td className="px-5 py-3.5 text-right font-mono text-zinc-600">
                            {typeof diff === "number"
                              ? `${diff > 0 ? "+" : ""}₹${diff.toLocaleString("en-IN")}`
                              : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
