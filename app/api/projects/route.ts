import { NextResponse } from "next/server";

// Projects don't exist in Ascend CRM — use /api/campaigns or /api/flows instead
export async function GET() {
  return NextResponse.json({ error: "Use /api/campaigns or /api/flows" }, { status: 404 });
}

export async function POST() {
  return NextResponse.json({ error: "Use /api/campaigns or /api/flows" }, { status: 404 });
}
