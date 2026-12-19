export const RATE_CARD = {
  targetUtilization: 0.7,
  minInstances: 1,
  scaleUpDelayHours: 1,
  monthHours: 720, // 30 days * 24 hours
  iaas: {
    small: { label: "IaaS VM Small (2 vCPU, 4 GB)", pricePerHour: 4, capacityRps: 100 },
    medium: { label: "IaaS VM Medium (4 vCPU, 8 GB)", pricePerHour: 8, capacityRps: 200 },
    large: { label: "IaaS VM Large (8 vCPU, 16 GB)", pricePerHour: 16, capacityRps: 400 },
  },
  reservedDiscount: 0.4, // 40% off, charged for all 720 hours
  paas: { pricePerHour: 6, capacityRps: 150 },
  saas: { pricePerUserMonth: 150 },
  onPrem: {
    oneTimeCost: 240_000,
    amortizeMonths: 36,
    monthlyUpkeep: 3_000,
    capacityRps: 400,
  },
  storagePerGbMonth: 2,
  transferOutPerGb: 5,
} as const;

export const TRAFFIC_PRESETS = {
  college_erp: [
    5, 4, 3, 3, 5, 12, 35, 80, 160, 240, 260, 230,
    210, 245, 220, 175, 120, 85, 60, 40, 25, 18, 12, 8,
  ],
  food_delivery: [
    30, 20, 15, 12, 15, 25, 45, 70, 95, 110, 130, 190,
    280, 260, 170, 140, 185, 270, 360, 390, 340, 210, 110, 60,
  ],
} as const;
