export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { CampaignsPageClient } from "@/components/CampaignsPageClient";

export default async function CampaignsPage() {
  const [campaigns, clients] = await Promise.all([
    prisma.campaign.findMany({
      include: { client: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.client.findMany({
      select: { id: true, companyName: true },
      orderBy: { companyName: "asc" },
    }),
  ]);

  return (
    <CampaignsPageClient
      campaigns={JSON.parse(JSON.stringify(campaigns))}
      clients={JSON.parse(JSON.stringify(clients))}
    />
  );
}
