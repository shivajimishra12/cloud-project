import type { IaasTier } from "./pricing";

export interface RecommendationInput {
  users: number;
  peakRps: number;
  storageGb: number;
  needsOsControl: boolean;
  dataStaysOnCampus: boolean;
}

export interface TriggeredRule {
  id: string;
  title: string;
  detail: string;
}

export interface RecommendationResult {
  serviceModel: "IaaS" | "PaaS" | "SaaS";
  deploymentModel: "Private" | "Hybrid" | "Public";
  suggestedIaasTier: IaasTier;
  reason: string;
  rules: TriggeredRule[];
}

export const ALL_RECOMMENDATION_RULES: TriggeredRule[] = [
  {
    id: "R1_CAMPUS_PRIVATE",
    title: "Campus data residency -> Private deployment",
    detail: "Data must stay on campus and OS-level control is required, so choose Private deployment.",
  },
  {
    id: "R2_CAMPUS_HYBRID",
    title: "Campus data + managed app -> Hybrid deployment",
    detail: "Data must stay on campus without full OS management, so choose Hybrid deployment.",
  },
  {
    id: "R3_PUBLIC_DEFAULT",
    title: "No campus lock-in -> Public deployment",
    detail: "No on-campus residency requirement, so default to Public cloud.",
  },
  {
    id: "R4_OS_IAAS",
    title: "OS-level control -> IaaS",
    detail: "Custom kernel, networking, or root access maps to IaaS.",
  },
  {
    id: "R5_SAAS_FIT",
    title: "Small team + low throughput + no OS need -> SaaS",
    detail: "Low traffic (<= 25 req/s) without OS control can favor SaaS.",
  },
  {
    id: "R6_PAAS_DEFAULT",
    title: "Standard web/API workload -> PaaS",
    detail: "Managed runtime scaling without OS maintenance defaults to PaaS.",
  },
];

export function recommendModels(input: RecommendationInput): RecommendationResult {
  const rules: TriggeredRule[] = [];

  let deploymentModel: RecommendationResult["deploymentModel"] = "Public";
  if (input.dataStaysOnCampus && input.needsOsControl) {
    deploymentModel = "Private";
    rules.push(ALL_RECOMMENDATION_RULES[0]);
  } else if (input.dataStaysOnCampus) {
    deploymentModel = "Hybrid";
    rules.push(ALL_RECOMMENDATION_RULES[1]);
  } else {
    rules.push(ALL_RECOMMENDATION_RULES[2]);
  }

  let serviceModel: RecommendationResult["serviceModel"] = "PaaS";
  if (input.needsOsControl) {
    serviceModel = "IaaS";
    rules.push(ALL_RECOMMENDATION_RULES[3]);
  } else if (input.peakRps <= 25 && input.users <= 100 && !input.dataStaysOnCampus) {
    serviceModel = "SaaS";
    rules.push(ALL_RECOMMENDATION_RULES[4]);
  } else {
    serviceModel = "PaaS";
    rules.push(ALL_RECOMMENDATION_RULES[5]);
  }

  const suggestedIaasTier: IaasTier =
    input.peakRps > 280 ? "large" : input.peakRps > 140 ? "medium" : "small";

  return {
    serviceModel,
    deploymentModel,
    suggestedIaasTier,
    reason: rules.map((r) => r.detail).join(" "),
    rules,
  };
}
