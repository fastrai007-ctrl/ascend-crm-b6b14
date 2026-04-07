import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(leads);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const lead = await prisma.lead.create({
      data: {
        name: body.name ?? "Unknown",
        email: body.email ?? null,
        phone: body.phone ?? null,
        company: body.company ?? body.companyName ?? null,
        platform: body.platform ?? null,
        monthlyRevenue: body.monthlyRevenue ? Number(body.monthlyRevenue) : null,
        source: body.source ?? null,
        stage: body.stage ?? "NEW",
        notes: body.notes ?? null,
      },
    });
    return NextResponse.json({ success: true, lead });
  } catch (err) {
    console.error("Create lead error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
