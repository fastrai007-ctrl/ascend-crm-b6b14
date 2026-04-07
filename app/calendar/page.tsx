export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { AscendCalendar } from "@/components/AscendCalendar";

export default async function CalendarPage() {
  const [campaigns, flows] = await Promise.all([
    prisma.campaign.findMany({
      include: { client: true },
      orderBy: { sendDate: "asc" },
    }),
    prisma.flow.findMany({
      include: { client: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return (
    <AscendCalendar
      campaigns={JSON.parse(JSON.stringify(campaigns))}
      flows={JSON.parse(JSON.stringify(flows))}
    />
  );
}
