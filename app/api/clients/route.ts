import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const clients = await prisma.client.findMany({
    include: { campaigns: true, flows: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(clients);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const client = await prisma.client.create({
      data: {
        companyName: body.companyName,
        contactName: body.contactName,
        email: body.email,
        phone: body.phone ?? null,
        platform: body.platform ?? "Shopify",
        monthlyRetainer: body.monthlyRetainer ? Number(body.monthlyRetainer) : null,
        setupFee: body.setupFee ? Number(body.setupFee) : null,
        status: body.status ?? "ACTIVE",
        listSize: body.listSize ? Number(body.listSize) : null,
        revenueTarget: body.revenueTarget ? Number(body.revenueTarget) : null,
        website: body.website ?? null,
        notes: body.notes ?? null,
      },
    });
    return NextResponse.json({ success: true, client });
  } catch (err) {
    console.error("Create client error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
