import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const flows = await prisma.flow.findMany({
    include: { client: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(flows);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const flow = await prisma.flow.create({
      data: {
        name: body.name,
        clientId: body.clientId,
        type: body.type ?? "WELCOME",
        status: body.status ?? "DRAFT",
        revenueGenerated: body.revenueGenerated ? Number(body.revenueGenerated) : null,
        emailCount: body.emailCount ? Number(body.emailCount) : null,
        notes: body.notes ?? null,
      },
    });
    return NextResponse.json({ success: true, flow });
  } catch (err) {
    console.error("Create flow error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
