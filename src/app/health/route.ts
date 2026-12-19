import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    roll_no: process.env.ROLL_NO ?? "PENDING",
    problem: 2,
    commit: process.env.COMMIT_SHA ?? process.env.VERCEL_GIT_COMMIT_SHA ?? "local",
  });
}
