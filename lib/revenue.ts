export function getMonthlyRevenue(clients: { monthlyRetainer: number | null; status: string }[]) {
  return clients
    .filter((c) => c.status === "ACTIVE")
    .reduce((sum, c) => sum + (c.monthlyRetainer ?? 0), 0);
}
