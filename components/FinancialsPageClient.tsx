"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DollarSign, TrendingUp, CreditCard, Plus, X } from "lucide-react";

type Client = {
  id: string;
  companyName: string;
  status: string;
  monthlyRetainer: number | null;
  setupFee: number | null;
  startDate: string;
};

type Expense = {
  id: string;
  title: string;
  amount: number;
  purpose: string | null;
  month: string;
  createdAt: string;
};

function getLastSixMonths(): string[] {
  const months = [];
  const now = new Date();
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return months;
}

function formatMonth(m: string) {
  const [year, month] = m.split("-");
  const d = new Date(Number(year), Number(month) - 1, 1);
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function FinancialsPageClient({
  clients,
  expenses,
}: {
  clients: Client[];
  expenses: Expense[];
}) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    amount: "",
    purpose: "",
    month: getLastSixMonths()[0],
  });

  const activeClients = clients.filter((c) => c.status === "ACTIVE");
  const monthlyRevenue = activeClients.reduce((sum, c) => sum + (c.monthlyRetainer ?? 0), 0);
  const totalSetupFees = clients.reduce((sum, c) => sum + (c.setupFee ?? 0), 0);

  const currentMonth = getLastSixMonths()[0];
  const currentMonthExpenses = expenses
    .filter((e) => e.month === currentMonth)
    .reduce((sum, e) => sum + e.amount, 0);

  const months = getLastSixMonths();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, amount: Number(form.amount) }),
    });
    setLoading(false);
    setShowModal(false);
    setForm({ title: "", amount: "", purpose: "", month: getLastSixMonths()[0] });
    router.refresh();
  }

  return (
    <div className="fade-up">
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28, gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", letterSpacing: "-0.02em" }}>
            Financials
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--text-secondary)" }}>
            Revenue from active client retainers + expense tracking
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={15} />
          Add Expense
        </button>
      </div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 28 }}>
        <div className="card card-accent" style={{ padding: "20px 22px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(44,221,203,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <TrendingUp size={15} color="var(--accent)" />
            </div>
            <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>Monthly Revenue</span>
          </div>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", color: "var(--accent)" }}>
            ${monthlyRevenue.toLocaleString()}
          </p>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--text-secondary)" }}>
            {activeClients.length} active client{activeClients.length !== 1 ? "s" : ""}
          </p>
        </div>

        <div className="card card-accent" style={{ padding: "20px 22px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(44,221,203,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <DollarSign size={15} color="var(--accent)" />
            </div>
            <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>Total Setup Fees</span>
          </div>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", color: "var(--text-primary)" }}>
            ${totalSetupFees.toLocaleString()}
          </p>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--text-secondary)" }}>all time</p>
        </div>

        <div className="card card-accent" style={{ padding: "20px 22px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(239,68,68,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <CreditCard size={15} color="#f87171" />
            </div>
            <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>Expenses This Month</span>
          </div>
          <p style={{ margin: 0, fontSize: 28, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", color: "#f87171" }}>
            ${currentMonthExpenses.toLocaleString()}
          </p>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--text-secondary)" }}>
            {formatMonth(currentMonth)}
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "start" }}>
        {/* Active Client Revenue */}
        <div className="card" style={{ padding: "22px 24px" }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>
            Active Client Revenue
          </h2>
          {activeClients.length === 0 ? (
            <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>No active clients yet</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {activeClients.map((client) => (
                <div key={client.id} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "10px 12px", borderRadius: 8,
                  transition: "background 120ms ease",
                }} className="table-row">
                  <span style={{ fontSize: 13, color: "var(--text-primary)" }}>{client.companyName}</span>
                  <span style={{ fontSize: 14, fontWeight: 600, color: "var(--accent)", fontFamily: "'Space Grotesk', sans-serif" }}>
                    ${(client.monthlyRetainer ?? 0).toLocaleString()}/mo
                  </span>
                </div>
              ))}
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "10px 12px", borderTop: "1px solid rgba(44,221,203,0.1)", marginTop: 4,
              }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>Total MRR</span>
                <span style={{ fontSize: 16, fontWeight: 700, color: "var(--accent)", fontFamily: "'Space Grotesk', sans-serif" }}>
                  ${monthlyRevenue.toLocaleString()}/mo
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Expenses */}
        <div className="card" style={{ padding: "22px 24px" }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>
            Expenses
          </h2>

          {/* Filter by month tabs */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
            {months.map((m) => {
              const monthTotal = expenses.filter((e) => e.month === m).reduce((s, e) => s + e.amount, 0);
              return (
                <div key={m} style={{
                  fontSize: 11,
                  padding: "3px 10px",
                  borderRadius: 100,
                  background: m === currentMonth ? "rgba(44,221,203,0.1)" : "transparent",
                  border: `1px solid ${m === currentMonth ? "rgba(44,221,203,0.25)" : "rgba(44,221,203,0.08)"}`,
                  color: m === currentMonth ? "var(--accent)" : "var(--text-secondary)",
                  fontWeight: 500,
                }}>
                  {formatMonth(m)} · ${monthTotal.toLocaleString()}
                </div>
              );
            })}
          </div>

          {expenses.length === 0 ? (
            <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>No expenses recorded yet</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {expenses.slice(0, 15).map((exp) => (
                <div key={exp.id} className="table-row" style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "9px 10px", borderRadius: 8,
                }}>
                  <div>
                    <div style={{ fontSize: 13, color: "var(--text-primary)" }}>{exp.title}</div>
                    {exp.purpose && <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{exp.purpose}</div>}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#f87171" }}>${exp.amount.toLocaleString()}</div>
                    <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{formatMonth(exp.month)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Expense Modal */}
      {showModal && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 50,
          background: "rgba(0,0,0,0.7)",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: 16,
          backdropFilter: "blur(4px)",
        }} onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="card" style={{ width: "100%", maxWidth: 420, padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontFamily: "'Space Grotesk', sans-serif" }}>Add Expense</h2>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 4 }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Title *</label>
                <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Software subscription" />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Amount ($) *</label>
                  <input className="input" required type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="500" />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Month *</label>
                  <select className="input" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })}>
                    {months.map((m) => <option key={m} value={m}>{formatMonth(m)}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Purpose</label>
                <input className="input" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} placeholder="Tools, hosting, ads, etc." />
              </div>

              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
                <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? "Saving…" : "Add Expense"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
