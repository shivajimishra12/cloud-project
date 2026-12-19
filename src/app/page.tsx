"use client";

import { useState } from "react";
import Link from "next/link";
import { TRAFFIC_PRESETS } from "../config/rateCard";
import type { IaasTier } from "../lib/pricing";

interface Breakdown {
  compute: number;
  storage: number;
  transfer: number;
  total: number;
}

interface HourRow {
  hour: number;
  rps: number;
  desiredInstances: number;
  activeInstances: number;
  peakFixedInstances: number;
  slaBreach: boolean;
}

interface EstimateResponse {
  recommendation: {
    serviceModel: string;
    deploymentModel: string;
    suggestedIaasTier: IaasTier;
    reason: string;
    rules: { id: string; title: string; detail: string }[];
  };
  costs: {
    iaasTier: IaasTier;
    onDemandIaas: Breakdown;
    reservedIaas: Breakdown;
    paas: Breakdown;
    saas: Breakdown;
    onPremise: Breakdown;
    savingsVsPeakFixed: number;
    cheapestOption: string;
    simulation: {
      overProvisioningWastePct: number;
      slaBreachHours: number[];
      hours: HourRow[];
    };
  };
}

export default function HomePage() {
  const [users, setUsers] = useState(250);
  const [preset, setPreset] = useState<"college_erp" | "food_delivery" | "custom">("college_erp");
  const [curveText, setCurveText] = useState(TRAFFIC_PRESETS.college_erp.join(", "));
  const [storageGb, setStorageGb] = useState(120);
  const [transferOutGb, setTransferOutGb] = useState(80);
  const [needsOsControl, setNeedsOsControl] = useState(false);
  const [dataStaysOnCampus, setDataStaysOnCampus] = useState(true);
  const [iaasTier, setIaasTier] = useState<"" | IaasTier>("");
  const [data, setData] = useState<EstimateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [scenarioName, setScenarioName] = useState("ABES ERP Baseline");
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function applyPreset(next: "college_erp" | "food_delivery") {
    setPreset(next);
    setCurveText(TRAFFIC_PRESETS[next].join(", "));
  }

  async function handleEstimate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedUrl(null);

    const curve24h = curveText
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n));

    if (curve24h.length !== 24) {
      setError("Please enter exactly 24 comma-separated numbers for the traffic curve.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          users: Number(users),
          curve24h,
          storageGb: Number(storageGb),
          transferOutGb: Number(transferOutGb),
          needsOsControl,
          dataStaysOnCampus,
          ...(iaasTier ? { iaasTier } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Estimation failed.");
      } else {
        setData(json);
      }
    } catch {
      setError("Network error while calling /api/estimate.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveScenario() {
    if (!data) return;
    setSaving(true);
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: scenarioName, payload: data }),
      });
      const json = await res.json();
      if (res.ok && json.scenario?.id) {
        setSavedUrl(`/scenario/${json.scenario.id}`);
      } else {
        setError(json.error ?? "Could not save scenario.");
      }
    } catch {
      setError("Network error while saving scenario.");
    } finally {
      setSaving(false);
    }
  }

  const maxInstances = data
    ? Math.max(
        1,
        ...data.costs.simulation.hours.map((h) =>
          Math.max(h.activeInstances, h.peakFixedInstances)
        )
      )
    : 1;

  const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-baseline gap-3">
            <Link href="/" className="text-base font-semibold tracking-tight text-zinc-900">
              CloudWise
            </Link>
            <span className="hidden text-xs text-zinc-500 sm:inline">
              ABES Cloud Rate Card Estimator
            </span>
          </div>
          <nav className="flex items-center gap-6 text-sm text-zinc-600">
            <Link href="/" className="font-medium text-zinc-900">Advisor</Link>
            <Link href="/compare" className="hover:text-zinc-900">Compare</Link>
            <Link href="/how-we-decide" className="hover:text-zinc-900">How we decide</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8 space-y-8">
        <section className="border border-zinc-200 bg-white">
          <div className="border-b border-zinc-200 px-6 py-4">
            <h1 className="text-lg font-semibold tracking-tight">Workload Configuration</h1>
            <p className="mt-0.5 text-xs text-zinc-500">
              All costs are simulated in INR (₹) using the fixed 30-day ABES Cloud rate card.
            </p>
          </div>

          <form onSubmit={handleEstimate} className="p-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-4">
              <label className="space-y-1.5 text-xs font-medium text-zinc-600">
                <span>Users</span>
                <input
                  type="number"
                  min={0}
                  value={users}
                  onChange={(e) => setUsers(Number(e.target.value))}
                  className="w-full border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900"
                />
              </label>

              <label className="space-y-1.5 text-xs font-medium text-zinc-600">
                <span>Storage (GB / mo)</span>
                <input
                  type="number"
                  min={0}
                  value={storageGb}
                  onChange={(e) => setStorageGb(Number(e.target.value))}
                  className="w-full border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900"
                />
              </label>

              <label className="space-y-1.5 text-xs font-medium text-zinc-600">
                <span>Data Out (GB / mo)</span>
                <input
                  type="number"
                  min={0}
                  value={transferOutGb}
                  onChange={(e) => setTransferOutGb(Number(e.target.value))}
                  className="w-full border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900"
                />
              </label>

              <label className="space-y-1.5 text-xs font-medium text-zinc-600">
                <span>IaaS VM Size</span>
                <select
                  value={iaasTier}
                  onChange={(e) => setIaasTier(e.target.value as "" | IaasTier)}
                  className="w-full border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900"
                >
                  <option value="">Auto (peak RPS)</option>
                  <option value="small">Small (₹4/hr)</option>
                  <option value="medium">Medium (₹8/hr)</option>
                  <option value="large">Large (₹16/hr)</option>
                </select>
              </label>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-600">
                  24-Hour Traffic Curve (requests/sec)
                </span>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-zinc-500">Preset:</span>
                  <button
                    type="button"
                    onClick={() => applyPreset("college_erp")}
                    className={`border px-2.5 py-1 ${
                      preset === "college_erp"
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    College ERP
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset("food_delivery")}
                    className={`border px-2.5 py-1 ${
                      preset === "food_delivery"
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    Food Delivery
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                value={curveText}
                onChange={(e) => {
                  setPreset("custom");
                  setCurveText(e.target.value);
                }}
                className="w-full border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-800"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-4">
              <div className="flex flex-wrap items-center gap-6 text-sm text-zinc-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={needsOsControl}
                    onChange={(e) => setNeedsOsControl(e.target.checked)}
                    className="h-4 w-4 accent-zinc-900"
                  />
                  OS-level control required
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dataStaysOnCampus}
                    onChange={(e) => setDataStaysOnCampus(e.target.checked)}
                    className="h-4 w-4 accent-zinc-900"
                  />
                  Data must stay on campus
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="border border-zinc-900 bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
              >
                {loading ? "Calculating..." : "Calculate Estimate"}
              </button>
            </div>

            {error && (
              <div className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}
          </form>
        </section>

        {data && (
          <div className="space-y-6">
            <section className="grid gap-px border border-zinc-200 bg-zinc-200 sm:grid-cols-4">
              <div className="bg-white p-5">
                <div className="text-xs text-zinc-500">Service Model</div>
                <div className="mt-1 text-xl font-semibold text-zinc-900">
                  {data.recommendation.serviceModel}
                </div>
              </div>
              <div className="bg-white p-5">
                <div className="text-xs text-zinc-500">Deployment Model</div>
                <div className="mt-1 text-xl font-semibold text-zinc-900">
                  {data.recommendation.deploymentModel}
                </div>
              </div>
              <div className="bg-white p-5">
                <div className="text-xs text-zinc-500">Lowest Monthly Cost</div>
                <div className="mt-1 text-xl font-semibold text-zinc-900">
                  {data.costs.cheapestOption}
                </div>
              </div>
              <div className="bg-white p-5">
                <div className="text-xs text-zinc-500">Elasticity Savings</div>
                <div className="mt-1 text-xl font-semibold text-zinc-900">
                  {fmt(data.costs.savingsVsPeakFixed)}
                </div>
              </div>
            </section>

            <section className="border border-zinc-200 bg-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-xl text-sm text-zinc-700">
                <span className="font-medium text-zinc-900">Rationale: </span>
                {data.recommendation.reason}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={scenarioName}
                  onChange={(e) => setScenarioName(e.target.value)}
                  placeholder="Scenario name"
                  className="border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900"
                />
                <button
                  type="button"
                  onClick={handleSaveScenario}
                  disabled={saving}
                  className="border border-zinc-300 bg-white px-3.5 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Scenario"}
                </button>
                {savedUrl && (
                  <Link href={savedUrl} className="text-xs font-medium text-zinc-900 underline">
                    View {savedUrl}
                  </Link>
                )}
              </div>
            </section>

            <section className="border border-zinc-200 bg-white">
              <div className="border-b border-zinc-200 px-6 py-3">
                <h2 className="text-sm font-semibold">Monthly Cost Comparison (30 Days)</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3">Option</th>
                      <th className="px-6 py-3 text-right">Compute</th>
                      <th className="px-6 py-3 text-right">Storage</th>
                      <th className="px-6 py-3 text-right">Transfer</th>
                      <th className="px-6 py-3 text-right">Total / mo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200">
                    {(
                      [
                        ["On-Demand IaaS", data.costs.onDemandIaas],
                        ["Reserved IaaS", data.costs.reservedIaas],
                        ["PaaS", data.costs.paas],
                        ["SaaS", data.costs.saas],
                        ["On-Premise", data.costs.onPremise],
                      ] as const
                    ).map(([label, b]) => {
                      const isBest = label === data.costs.cheapestOption;
                      return (
                        <tr key={label} className={isBest ? "bg-zinc-50" : ""}>
                          <td className="px-6 py-3 font-medium text-zinc-900">
                            {label}
                            {isBest && (
                              <span className="ml-2 border border-zinc-300 bg-white px-1.5 py-0.5 text-[10px] font-normal uppercase tracking-wide text-zinc-600">
                                Lowest
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-3 text-right font-mono text-zinc-700">{fmt(b.compute)}</td>
                          <td className="px-6 py-3 text-right font-mono text-zinc-700">{fmt(b.storage)}</td>
                          <td className="px-6 py-3 text-right font-mono text-zinc-700">{fmt(b.transfer)}</td>
                          <td className="px-6 py-3 text-right font-mono font-semibold text-zinc-900">{fmt(b.total)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="border border-zinc-200 bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-zinc-200 pb-3">
                <h2 className="text-sm font-semibold">24-Hour Elasticity Simulation</h2>
                <div className="flex flex-wrap gap-6 text-xs text-zinc-600">
                  <span>
                    Over-provisioning waste:{" "}
                    <strong className="text-zinc-900">
                      {data.costs.simulation.overProvisioningWastePct.toFixed(1)}%
                    </strong>
                  </span>
                  <span>
                    SLA breach hours:{" "}
                    <strong className="text-zinc-900">
                      {data.costs.simulation.slaBreachHours.length
                        ? data.costs.simulation.slaBreachHours.map((h) => `${h}:00`).join(", ")
                        : "None"}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="flex items-end gap-1 h-44 pt-2">
                {data.costs.simulation.hours.map((h) => {
                  const heightPct = Math.round((h.activeInstances / maxInstances) * 100);
                  const peakPct = Math.round((h.peakFixedInstances / maxInstances) * 100);
                  return (
                    <div key={h.hour} className="flex-1 flex flex-col items-center h-full justify-end">
                      <div className="relative w-full h-full flex items-end justify-center">
                        <div
                          style={{ height: `${peakPct}%` }}
                          className="absolute bottom-0 w-full bg-zinc-100 border-t border-dashed border-zinc-300"
                        />
                        <div
                          title={`Hour ${h.hour}:00 | Active: ${h.activeInstances} | Peak Fixed: ${h.peakFixedInstances} | RPS: ${h.rps}${h.slaBreach ? " (SLA Breach)" : ""}`}
                          style={{ height: `${Math.max(4, heightPct)}%` }}
                          className={`relative w-full ${
                            h.slaBreach ? "bg-red-700" : "bg-zinc-800"
                          }`}
                        />
                      </div>
                      <span className="mt-1.5 text-[10px] font-mono text-zinc-500">
                        {h.hour}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-5 pt-2 text-xs text-zinc-500">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 bg-zinc-800" /> Active instances
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 bg-red-700" /> SLA breach (scale-up lag)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 bg-zinc-100 border border-dashed border-zinc-400" /> Peak-fixed baseline
                </span>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
