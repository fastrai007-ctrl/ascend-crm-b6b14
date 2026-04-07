"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, Send, TrendingUp } from "lucide-react";

type Client = { id: string; companyName: string };
type Campaign = {
  id: string;
  name: string;
  clientId: string;
  client: Client;
  type: string;
  status: string;
  subject: string | null;
  sendDate: string | null;
  openRate: number | null;
  clickRate: number | null;
  revenue: number | null;
  notes: string | null;
  createdAt: string;
};

const STATUS_STYLES: Record<string, { bg: string; color: string }> = {
  DRAFT:     { bg: "rgba(117,136,163,0.12)", color: "#7b87a8" },
  SCHEDULED: { bg: "rgba(245,158,11,0.1)",  color: "#fbbf24" },
  SENT:      { bg: "rgba(18,110,222,0.12)", color: "#60a5fa" },
  PAUSED:    { bg: "rgba(239,68,68,0.08)",  color: "#f87171" },
};

const TYPE_STYLES: Record<string, { bg: string; color: string }> = {
  PROMO:     { bg: "rgba(18,110,222,0.12)", color: "#126EDE" },
  WELCOME:   { bg: "rgba(44,221,203,0.1)",  color: "#2CDDCB" },
  SALE:      { bg: "rgba(239,68,68,0.08)",  color: "#f87171" },
  ABANDONED: { bg: "rgba(168,85,247,0.1)",  color: "#c084fc" },
  FLASH:     { bg: "rgba(245,158,11,0.1)",  color: "#fbbf24" },
};

const TYPES = ["PROMO", "WELCOME", "SALE", "ABANDONED", "FLASH"];
const STATUSES = ["DRAFT", "SCHEDULED", "SENT", "PAUSED"];

export function CampaignsPageClient({ campaigns, clients }: { campaigns: Campaign[]; clients: Client[] }) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", clientId: "", type: "PROMO", status: "DRAFT",
    subject: "", sendDate: "", openRate: "", clickRate: "", revenue: "", notes: "",
  });

  const totalRevenue = campaigns.reduce((s, c) => s + (c.revenue ?? 0), 0);
  const sentCampaigns = campaigns.filter((c) => c.status === "SENT");
  const avgOpen = sentCampaigns.length
    ? (sentCampaigns.reduce((s, c) => s + (c.openRate ?? 0), 0) / sentCampaigns.length).toFixed(1)
    : "—";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.clientId) return;
    setLoading(true);
    await fetch("/api/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    setShowModal(false);
    setForm({ name: "", clientId: "", type: "PROMO", status: "DRAFT", subject: "", sendDate: "", openRate: "", clickRate: "", revenue: "", notes: "" });
    router.refresh();
  }

  return (
    <div className="fade-up">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28, gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>Campaigns</h1>
          <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--text-secondary)" }}>
            {campaigns.length} campaign{campaigns.length !== 1 ? "s" : ""} · track sends and performance
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={15} /> Add Campaign
        </button>
      </div>

      {/* Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Total Campaigns", value: String(campaigns.length), icon: Send },
          { label: "Revenue Attributed", value: `$${totalRevenue.toLocaleString()}`, icon: TrendingUp },
          { label: "Avg Open Rate", value: avgOpen !== "—" ? `${avgOpen}%` : "—", icon: TrendingUp },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="card card-accent" style={{ padding: "20px 22px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(18,110,222,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={15} color="var(--accent)" />
              </div>
              <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>{label}</span>
            </div>
            <p style={{ margin: 0, fontSize: 24, fontWeight: 700, color: "var(--text-primary)" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Campaign list */}
      {campaigns.length === 0 ? (
        <div className="card" style={{ padding: "60px 24px", textAlign: "center" }}>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>No campaigns yet — add your first campaign above</p>
        </div>
      ) : (
        <div className="card" style={{ overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(18,110,222,0.1)" }}>
                  {["Campaign", "Client", "Type", "Status", "Send Date", "Open", "Click", "Revenue"].map((h) => (
                    <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => {
                  const statusStyle = STATUS_STYLES[c.status] ?? STATUS_STYLES.DRAFT;
                  const typeStyle = TYPE_STYLES[c.type] ?? TYPE_STYLES.PROMO;
                  return (
                    <tr key={c.id} className="table-row" style={{ borderBottom: "1px solid rgba(18,110,222,0.05)" }}>
                      <td style={{ padding: "14px 16px" }}>
                        <div style={{ fontWeight: 600, fontSize: 13, color: "var(--text-primary)" }}>{c.name}</div>
                        {c.subject && <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{c.subject}</div>}
                      </td>
                      <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{c.client.companyName}</td>
                      <td style={{ padding: "14px 16px" }}>
                        <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 100, background: typeStyle.bg, color: typeStyle.color, textTransform: "uppercase", letterSpacing: "0.06em" }}>{c.type}</span>
                      </td>
                      <td style={{ padding: "14px 16px" }}>
                        <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 100, background: statusStyle.bg, color: statusStyle.color }}>{c.status}</span>
                      </td>
                      <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-secondary)" }}>
                        {c.sendDate ? new Date(c.sendDate).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"}
                      </td>
                      <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{c.openRate != null ? `${c.openRate}%` : "—"}</td>
                      <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{c.clickRate != null ? `${c.clickRate}%` : "—"}</td>
                      <td style={{ padding: "14px 16px", fontSize: 13, fontWeight: 600, color: "var(--accent)" }}>{c.revenue != null ? `$${c.revenue.toLocaleString()}` : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 50,
          background: "rgba(0,0,0,0.7)",
          display: "flex", alignItems: "flex-start", justifyContent: "center",
          padding: "60px 16px 40px", overflowY: "auto",
          backdropFilter: "blur(4px)",
        }} onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="card" style={{ width: "100%", maxWidth: 520, padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>Add Campaign</h2>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 4 }}><X size={18} /></button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Campaign Name *</label>
                <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Black Friday Email Blast" />
              </div>

              <div>
                <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Subject Line</label>
                <input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="🔥 50% off — today only" />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Client *</label>
                  <select className="input" required value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
                    <option value="">— Select client —</option>
                    {clients.map((c) => <option key={c.id} value={c.id}>{c.companyName}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Type</label>
                  <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Status</label>
                  <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Send Date</label>
                  <input className="input" type="date" value={form.sendDate} onChange={(e) => setForm({ ...form, sendDate: e.target.value })} />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Open Rate (%)</label>
                  <input className="input" type="number" step="0.1" value={form.openRate} onChange={(e) => setForm({ ...form, openRate: e.target.value })} placeholder="32.5" />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Click Rate (%)</label>
                  <input className="input" type="number" step="0.1" value={form.clickRate} onChange={(e) => setForm({ ...form, clickRate: e.target.value })} placeholder="4.2" />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Revenue ($)</label>
                  <input className="input" type="number" value={form.revenue} onChange={(e) => setForm({ ...form, revenue: e.target.value })} placeholder="12000" />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Notes</label>
                <textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes about this campaign..." style={{ resize: "vertical" }} />
              </div>

              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
                <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={loading || !form.clientId}>
                  {loading ? "Saving…" : "Add Campaign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
