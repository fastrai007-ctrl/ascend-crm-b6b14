"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, Zap, DollarSign } from "lucide-react";

type Client = { id: string; companyName: string };
type Flow = {
  id: string;
  name: string;
  clientId: string;
  client: Client;
  type: string;
  status: string;
  revenueGenerated: number | null;
  emailCount: number | null;
  notes: string | null;
  createdAt: string;
};

const STATUS_STYLES: Record<string, { bg: string; color: string }> = {
  DRAFT:  { bg: "rgba(117,136,163,0.12)", color: "#7b87a8" },
  ACTIVE: { bg: "rgba(18,110,222,0.12)",  color: "#60a5fa" },
  PAUSED: { bg: "rgba(239,68,68,0.08)",   color: "#f87171" },
};

const TYPE_STYLES: Record<string, { bg: string; color: string }> = {
  WELCOME:          { bg: "rgba(44,221,203,0.1)",  color: "#2CDDCB" },
  ABANDONED_CART:   { bg: "rgba(239,68,68,0.08)",  color: "#f87171" },
  BROWSE_ABANDON:   { bg: "rgba(168,85,247,0.1)",  color: "#c084fc" },
  WINBACK:          { bg: "rgba(245,158,11,0.1)",  color: "#fbbf24" },
  POST_PURCHASE:    { bg: "rgba(18,110,222,0.12)", color: "#60a5fa" },
  VIP:              { bg: "rgba(251,191,36,0.1)",  color: "#fbbf24" },
};

const FLOW_TYPES = ["WELCOME", "ABANDONED_CART", "BROWSE_ABANDON", "WINBACK", "POST_PURCHASE", "VIP"];
const STATUSES = ["DRAFT", "ACTIVE", "PAUSED"];

const TYPE_LABELS: Record<string, string> = {
  WELCOME: "Welcome",
  ABANDONED_CART: "Abandoned Cart",
  BROWSE_ABANDON: "Browse Abandon",
  WINBACK: "Winback",
  POST_PURCHASE: "Post-Purchase",
  VIP: "VIP",
};

export function FlowsPageClient({ flows, clients }: { flows: Flow[]; clients: Client[] }) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", clientId: "", type: "WELCOME", status: "DRAFT",
    revenueGenerated: "", emailCount: "", notes: "",
  });

  const totalRevenue = flows.reduce((s, f) => s + (f.revenueGenerated ?? 0), 0);
  const activeFlows = flows.filter((f) => f.status === "ACTIVE").length;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.clientId) return;
    setLoading(true);
    await fetch("/api/flows", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    setShowModal(false);
    setForm({ name: "", clientId: "", type: "WELCOME", status: "DRAFT", revenueGenerated: "", emailCount: "", notes: "" });
    router.refresh();
  }

  return (
    <div className="fade-up">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28, gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>Flows</h1>
          <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--text-secondary)" }}>
            {flows.length} flow{flows.length !== 1 ? "s" : ""} · automated email sequences
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={15} /> Add Flow
        </button>
      </div>

      {/* Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Total Flows", value: String(flows.length), icon: Zap },
          { label: "Active Flows", value: String(activeFlows), icon: Zap },
          { label: "Revenue Generated", value: `$${totalRevenue.toLocaleString()}`, icon: DollarSign },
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

      {/* Flow grid */}
      {flows.length === 0 ? (
        <div className="card" style={{ padding: "60px 24px", textAlign: "center" }}>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>No flows yet — add your first flow above</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {flows.map((flow) => {
            const statusStyle = STATUS_STYLES[flow.status] ?? STATUS_STYLES.DRAFT;
            const typeStyle = TYPE_STYLES[flow.type] ?? TYPE_STYLES.WELCOME;
            return (
              <div key={flow.id} className="card" style={{ padding: "20px 22px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 100, background: typeStyle.bg, color: typeStyle.color, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    {TYPE_LABELS[flow.type] ?? flow.type}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 100, background: statusStyle.bg, color: statusStyle.color }}>
                    {flow.status}
                  </span>
                </div>

                <h3 style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>{flow.name}</h3>
                <p style={{ margin: "0 0 12px", fontSize: 13, color: "var(--text-secondary)" }}>{flow.client.companyName}</p>

                {flow.notes && (
                  <p style={{ margin: "0 0 12px", fontSize: 12, color: "var(--text-muted)", lineHeight: 1.5 }}>{flow.notes}</p>
                )}

                <div style={{ display: "flex", gap: 16, paddingTop: 10, borderTop: "1px solid rgba(18,110,222,0.08)" }}>
                  {flow.emailCount != null && (
                    <div>
                      <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 2 }}>EMAILS</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>{flow.emailCount}</div>
                    </div>
                  )}
                  {flow.revenueGenerated != null && (
                    <div>
                      <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 2 }}>REVENUE</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "var(--accent)" }}>${flow.revenueGenerated.toLocaleString()}</div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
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
          <div className="card" style={{ width: "100%", maxWidth: 480, padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>Add Flow</h2>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 4 }}><X size={18} /></button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Flow Name *</label>
                <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Welcome Series" />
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
                    {FLOW_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Status</label>
                  <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Emails</label>
                  <input className="input" type="number" value={form.emailCount} onChange={(e) => setForm({ ...form, emailCount: e.target.value })} placeholder="5" />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Revenue ($)</label>
                  <input className="input" type="number" value={form.revenueGenerated} onChange={(e) => setForm({ ...form, revenueGenerated: e.target.value })} placeholder="8000" />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Notes</label>
                <textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes about this flow..." style={{ resize: "vertical" }} />
              </div>

              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
                <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={loading || !form.clientId}>
                  {loading ? "Saving…" : "Add Flow"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
