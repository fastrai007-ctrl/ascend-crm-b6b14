export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { ScaleFlowSettings } from "@/components/ScaleFlowSettings";

export default async function SettingsPage() {
  const rows = await prisma.setting.findMany();
  const settings: Record<string, string> = {};
  for (const r of rows) settings[r.key] = r.value;

  return <ScaleFlowSettings initial={settings} />;
}
