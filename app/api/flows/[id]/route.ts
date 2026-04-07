import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const flow = await prisma.flow.update({
      where: { id: params.id },
      data: {
        name: body.name ?? undefined,
        type: body.type ?? undefined,
        status: body.status ?? undefined,
        revenueGenerated: body.revenueGenerated !== undefined ? Number(body.revenueGenerated) : undefined,
        emailCount: body.emailCount !== undefined ? Number(body.emailCount) : undefined,
        notes: body.notes ?? undefined,
      },
    });
    return NextResponse.json({ success: true, flow });
  } catch (err) {
    console.error("Update flow error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.flow.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete flow error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
