export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ClientDetailPageClient } from "@/components/ClientDetailPageClient";

export default async function ClientDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const client = await prisma.client.findUnique({
    where: { id: params.id },
    include: {
      campaigns: { orderBy: { createdAt: "desc" } },
      flows: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!client) notFound();

  return <ClientDetailPageClient client={JSON.parse(JSON.stringify(client))} />;
}
