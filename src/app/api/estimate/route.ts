import { NextResponse } from "next/server";
import { calculateMonthlyCosts, type IaasTier } from "../../../lib/pricing";
import { recommendModels } from "../../../lib/recommender";

interface EstimateRequestBody {
  users: number;
  curve24h: number[];
  storageGb: number;
  transferOutGb: number;
  needsOsControl: boolean;
  dataStaysOnCampus: boolean;
  iaasTier?: IaasTier;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<EstimateRequestBody>;

    if (
      typeof body.users !== "number" ||
      body.users < 0 ||
      !Array.isArray(body.curve24h) ||
      body.curve24h.length !== 24 ||
      typeof body.storageGb !== "number" ||
      body.storageGb < 0 ||
      typeof body.transferOutGb !== "number" ||
      body.transferOutGb < 0
    ) {
      return NextResponse.json(
        { error: "Invalid input. Provide users, curve24h (24 numbers), storageGb, and transferOutGb." },
        { status: 400 }
      );
    }

    const curve24h = body.curve24h.map((v) => Math.max(0, Number(v) || 0));
    const peakRps = Math.max(...curve24h);
    const needsOsControl = Boolean(body.needsOsControl);
    const dataStaysOnCampus = Boolean(body.dataStaysOnCampus);

    const recommendation = recommendModels({
      users: body.users,
      peakRps,
      storageGb: body.storageGb,
      needsOsControl,
      dataStaysOnCampus,
    });

    const iaasTier = body.iaasTier ?? recommendation.suggestedIaasTier;

    const costs = calculateMonthlyCosts({
      users: body.users,
      curve24h,
      storageGb: body.storageGb,
      transferOutGb: body.transferOutGb,
      iaasTier,
    });

    return NextResponse.json({
      input: {
        users: body.users,
        curve24h,
        storageGb: body.storageGb,
        transferOutGb: body.transferOutGb,
        needsOsControl,
        dataStaysOnCampus,
        iaasTier,
      },
      recommendation,
      costs,
    });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
}
