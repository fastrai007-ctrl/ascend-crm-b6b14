import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const campaigns = await prisma.campaign.findMany({
    include: { client: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(campaigns);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const campaign = await prisma.campaign.create({
      data: {
        name: body.name,
        clientId: body.clientId,
        type: body.type ?? "PROMO",
        status: body.status ?? "DRAFT",
        subject: body.subject ?? null,
        sendDate: body.sendDate ? new Date(body.sendDate) : null,
        openRate: body.openRate ? Number(body.openRate) : null,
        clickRate: body.clickRate ? Number(body.clickRate) : null,
        revenue: body.revenue ? Number(body.revenue) : null,
        notes: body.notes ?? null,
      },
    });
    return NextResponse.json({ success: true, campaign });
  } catch (err) {
    console.error("Create campaign error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
