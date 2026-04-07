export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { ClientsPageClient } from "@/components/ClientsPageClient";

export default async function ClientsPage() {
  const clients = await prisma.client.findMany({
    include: { campaigns: true, flows: true },
    orderBy: { createdAt: "desc" },
  });

  return <ClientsPageClient clients={JSON.parse(JSON.stringify(clients))} />;
}
