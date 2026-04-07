export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { FinancialsPageClient } from "@/components/FinancialsPageClient";

export default async function FinancialsPage() {
  const [clients, expenses] = await Promise.all([
    prisma.client.findMany({ orderBy: { companyName: "asc" } }),
    prisma.expense.findMany({ orderBy: { month: "desc" } }),
  ]);

  return <FinancialsPageClient clients={JSON.parse(JSON.stringify(clients))} expenses={JSON.parse(JSON.stringify(expenses))} />;
}
