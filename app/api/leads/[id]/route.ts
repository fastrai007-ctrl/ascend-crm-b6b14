import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const lead = await prisma.lead.update({
      where: { id: params.id },
      data: {
        stage: body.stage ?? undefined,
        notes: body.notes ?? undefined,
      },
    });
    return NextResponse.json({ success: true, lead });
  } catch (err) {
    console.error("Update lead error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.lead.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete lead error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
