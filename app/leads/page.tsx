export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { LeadsPipelineClient } from "@/components/LeadsPipelineClient";

export default async function LeadsPage() {
  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <LeadsPipelineClient leads={JSON.parse(JSON.stringify(leads))} />;
}
