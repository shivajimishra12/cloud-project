import { RATE_CARD } from "../config/rateCard";

export interface HourSimulation {
  hour: number;
  rps: number;
  desiredInstances: number;
  activeInstances: number;
  peakFixedInstances: number;
  effectiveCapacityRps: number;
  slaBreach: boolean;
}

export interface SimulationResult {
  hours: HourSimulation[];
  totalOnDemandInstances: number;
  totalPeakFixedInstances: number;
  overProvisioningWastePct: number;
  slaBreachHours: number[];
}

export function simulateElasticity(
  curve24h: number[],
  capacityRps: number
): SimulationResult {
  const { targetUtilization, minInstances, scaleUpDelayHours } = RATE_CARD;
  const effectivePerInstance = capacityRps * targetUtilization;

  const desired = curve24h.map((rps) =>
    Math.max(minInstances, Math.ceil(rps / effectivePerInstance))
  );
  const peakFixedInstances = Math.max(...desired);

  let activeInstances: number = minInstances;
  const pendingQueue: number[] = Array(scaleUpDelayHours).fill(minInstances);

  const hours: HourSimulation[] = curve24h.map((rps, hour) => {
    const desiredInstances = desired[hour];
    const effectiveCapacityRps = activeInstances * effectivePerInstance;
    const slaBreach = rps > effectiveCapacityRps;

    const row: HourSimulation = {
      hour,
      rps,
      desiredInstances,
      activeInstances,
      peakFixedInstances,
      effectiveCapacityRps,
      slaBreach,
    };

    pendingQueue.push(desiredInstances);
    activeInstances = Math.max(minInstances, pendingQueue.shift() ?? minInstances);

    return row;
  });

  const totalOnDemandInstances = hours.reduce((s, h) => s + h.activeInstances, 0);
  const totalPeakFixedInstances = peakFixedInstances * hours.length;
  const wasteNumerator = Math.max(0, totalPeakFixedInstances - totalOnDemandInstances);
  const overProvisioningWastePct =
    totalPeakFixedInstances === 0 ? 0 : (wasteNumerator / totalPeakFixedInstances) * 100;

  return {
    hours,
    totalOnDemandInstances,
    totalPeakFixedInstances,
    overProvisioningWastePct,
    slaBreachHours: hours.filter((h) => h.slaBreach).map((h) => h.hour),
  };
}
