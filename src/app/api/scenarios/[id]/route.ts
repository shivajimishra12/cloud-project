import { NextResponse } from "next/server";
import { getScenarioById } from "../../../../lib/db";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const scenario = await getScenarioById(id);
  if (!scenario) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ scenario });
}
