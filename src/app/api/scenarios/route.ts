import { NextResponse } from "next/server";
import { listScenarios, saveScenario } from "../../../lib/db";

export async function GET() {
  try {
    const scenarios = await listScenarios();
    return NextResponse.json({ scenarios });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { name?: string; payload?: unknown };
    const name = (body.name ?? "Untitled Scenario").trim() || "Untitled Scenario";
    if (!body.payload) {
      return NextResponse.json({ error: "payload is required" }, { status: 400 });
    }
    const saved = await saveScenario(name, body.payload);
    return NextResponse.json({ scenario: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
