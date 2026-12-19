import { RATE_CARD } from "../config/rateCard";
import { simulateElasticity } from "./simulator";

export type IaasTier = "small" | "medium" | "large";

export interface PricingInput {
  users: number;
  curve24h: number[];
  storageGb: number;
  transferOutGb: number;
  iaasTier: IaasTier;
}

export interface OptionCostBreakdown {
  compute: number;
  storage: number;
  transfer: number;
  total: number;
}

export interface PricingComparison {
  iaasTier: IaasTier;
  onDemandIaas: OptionCostBreakdown;
  reservedIaas: OptionCostBreakdown;
  paas: OptionCostBreakdown;
  saas: OptionCostBreakdown;
  onPremise: OptionCostBreakdown;
  simulation: ReturnType<typeof simulateElasticity>;
  savingsVsPeakFixed: number;
  cheapestOption: string;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function makeBreakdown(
  compute: number,
  storageGb: number,
  transferOutGb: number
): OptionCostBreakdown {
  const storage = storageGb * RATE_CARD.storagePerGbMonth;
  const transfer = transferOutGb * RATE_CARD.transferOutPerGb;
  return {
    compute: round2(compute),
    storage: round2(storage),
    transfer: round2(transfer),
    total: round2(compute + storage + transfer),
  };
}

export function calculateMonthlyCosts(input: PricingInput): PricingComparison {
  const { monthHours, reservedDiscount, paas, saas, onPrem, iaas } = RATE_CARD;
  const tier = iaas[input.iaasTier];
  const sim = simulateElasticity(input.curve24h, tier.capacityRps);

  const onDemandInstanceHours = sim.totalOnDemandInstances * 30;
  const peakFixedInstanceHours = sim.totalPeakFixedInstances * 30;

  const onDemandCompute = onDemandInstanceHours * tier.pricePerHour;
  const peakFixedCompute = peakFixedInstanceHours * tier.pricePerHour;

  const reservedRate = tier.pricePerHour * (1 - reservedDiscount);
  const reservedCompute = sim.hours[0].peakFixedInstances * monthHours * reservedRate;

  const paasSim = simulateElasticity(input.curve24h, paas.capacityRps);
  const paasCompute = paasSim.totalOnDemandInstances * 30 * paas.pricePerHour;

  const saasCompute = input.users * saas.pricePerUserMonth;
  const onPremCompute = onPrem.oneTimeCost / onPrem.amortizeMonths + onPrem.monthlyUpkeep;

  const onDemandIaas = makeBreakdown(onDemandCompute, input.storageGb, input.transferOutGb);
  const reservedIaas = makeBreakdown(reservedCompute, input.storageGb, input.transferOutGb);
  const paasCost = makeBreakdown(paasCompute, input.storageGb, input.transferOutGb);
  const saasCost = makeBreakdown(saasCompute, input.storageGb, input.transferOutGb);
  const onPremise = makeBreakdown(onPremCompute, input.storageGb, input.transferOutGb);

  const entries: [string, number][] = [
    ["On-Demand IaaS", onDemandIaas.total],
    ["Reserved IaaS", reservedIaas.total],
    ["PaaS", paasCost.total],
    ["SaaS", saasCost.total],
    ["On-Premise", onPremise.total],
  ];
  entries.sort((a, b) => a[1] - b[1]);

  return {
    iaasTier: input.iaasTier,
    onDemandIaas,
    reservedIaas,
    paas: paasCost,
    saas: saasCost,
    onPremise,
    simulation: sim,
    savingsVsPeakFixed: round2(Math.max(0, peakFixedCompute - onDemandCompute)),
    cheapestOption: entries[0][0],
  };
}
