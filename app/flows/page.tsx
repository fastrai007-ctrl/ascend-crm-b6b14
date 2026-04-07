export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { FlowsPageClient } from "@/components/FlowsPageClient";

export default async function FlowsPage() {
  const [flows, clients] = await Promise.all([
    prisma.flow.findMany({
      include: { client: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.client.findMany({
      select: { id: true, companyName: true },
      orderBy: { companyName: "asc" },
    }),
  ]);

  return (
    <FlowsPageClient
      flows={JSON.parse(JSON.stringify(flows))}
      clients={JSON.parse(JSON.stringify(clients))}
    />
  );
}
