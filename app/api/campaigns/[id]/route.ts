import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const campaign = await prisma.campaign.update({
      where: { id: params.id },
      data: {
        name: body.name ?? undefined,
        type: body.type ?? undefined,
        status: body.status ?? undefined,
        subject: body.subject ?? undefined,
        sendDate: body.sendDate ? new Date(body.sendDate) : undefined,
        openRate: body.openRate !== undefined ? Number(body.openRate) : undefined,
        clickRate: body.clickRate !== undefined ? Number(body.clickRate) : undefined,
        revenue: body.revenue !== undefined ? Number(body.revenue) : undefined,
        notes: body.notes ?? undefined,
      },
    });
    return NextResponse.json({ success: true, campaign });
  } catch (err) {
    console.error("Update campaign error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.campaign.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete campaign error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
