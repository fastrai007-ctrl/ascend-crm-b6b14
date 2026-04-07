import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const expenses = await prisma.expense.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(expenses);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const expense = await prisma.expense.create({
      data: {
        title: body.title,
        amount: Number(body.amount),
        purpose: body.purpose ?? null,
        month: body.month,
      },
    });
    return NextResponse.json({ success: true, expense });
  } catch (err) {
    console.error("Create expense error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
