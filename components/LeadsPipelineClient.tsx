"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";

type Lead = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  platform: string | null;
  monthlyRevenue: number | null;
  source: string | null;
  stage: string;
  notes: string | null;
  createdAt: string;
};

const STAGES = ["NEW", "CONTACTED", "QUALIFIED", "PROPOSAL", "CLOSED_WON", "CLOSED_LOST"];

const STAGE_LABELS: Record<string, string> = {
  NEW: "New", CONTACTED: "Contacted", QUALIFIED: "Qualified",
  PROPOSAL: "Proposal", CLOSED_WON: "Won", CLOSED_LOST: "Lost",
};

const STAGE_COLORS: Record<string, string> = {
  NEW: "rgba(117,136,163,0.12)", CONTACTED: "rgba(18,110,222,0.1)",
  QUALIFIED: "rgba(245,158,11,0.1)", PROPOSAL: "rgba(168,85,247,0.1)",
  CLOSED_WON: "rgba(44,221,203,0.1)", CLOSED_LOST: "rgba(239,68,68,0.08)",
};

const STAGE_BORDER: Record<string, string> = {
  NEW: "rgba(117,136,163,0.2)", CONTACTED: "rgba(18,110,222,0.2)",
  QUALIFIED: "rgba(245,158,11,0.2)", PROPOSAL: "rgba(168,85,247,0.2)",
  CLOSED_WON: "rgba(44,221,203,0.2)", CLOSED_LOST: "rgba(239,68,68,0.15)",
};

const STAGE_HEADER: Record<string, string> = {
  NEW: "#7b87a8", CONTACTED: "#60a5fa", QUALIFIED: "#fbbf24",
  PROPOSAL: "#c084fc", CLOSED_WON: "#2CDDCB", CLOSED_LOST: "#f87171",
};

const PLATFORMS = ["Shopify", "WooCommerce", "Klaviyo", "BigCommerce", "Magento", "Other"];
const SOURCES = ["Referral", "Website", "Social", "Cold Outreach", "Agency Partner"];

export function LeadsPipelineClient({ leads }: { leads: Lead[] }) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", phone: "", company: "",
    platform: "", monthlyRevenue: "", source: "", stage: "NEW", notes: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    setShowModal(false);
    setForm({ name: "", email: "", phone: "", company: "", platform: "", monthlyRevenue: "", source: "", stage: "NEW", notes: "" });
    router.refresh();
  }

  async function moveStage(lead: Lead, newStage: string) {
    await fetch(`/api/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: newStage }),
    });
    router.refresh();
  }

  return (
    <div className="fade-up">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28, gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>Leads Pipeline</h1>
          <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--text-secondary)" }}>
            {leads.length} lead{leads.length !== 1 ? "s" : ""} · track ecom prospects through the funnel
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={15} /> Add Lead
        </button>
      </div>

      {/* Kanban */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14 }}>
        {STAGES.map((stage) => {
          const stageLeads = leads.filter((l) => l.stage === stage);
          return (
            <div key={stage} style={{
              background: STAGE_COLORS[stage],
              border: `1px solid ${STAGE_BORDER[stage]}`,
              borderRadius: 14, padding: "14px 12px", minHeight: 200,
            }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: STAGE_HEADER[stage] }}>
                  {STAGE_LABELS[stage]}
                </span>
                <span style={{ fontSize: 11, fontWeight: 600, background: "rgba(0,0,0,0.2)", color: STAGE_HEADER[stage], padding: "1px 7px", borderRadius: 100 }}>
                  {stageLeads.length}
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {stageLeads.map((lead) => (
                  <div key={lead.id} style={{
                    background: "rgba(7,9,26,0.5)", border: "1px solid rgba(18,110,222,0.08)",
                    borderRadius: 10, padding: "10px 12px",
                  }}>
                    <div style={{ fontWeight: 600, fontSize: 13, color: "var(--text-primary)", marginBottom: 2 }}>{lead.name}</div>
                    {lead.company && <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 4 }}>{lead.company}</div>}
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: lead.platform || lead.monthlyRevenue ? 6 : 0 }}>
                      {lead.platform && (
                        <span style={{ fontSize: 10, padding: "1px 7px", borderRadius: 100, background: "rgba(18,110,222,0.12)", color: "var(--accent)", border: "1px solid rgba(18,110,222,0.2)", fontWeight: 600 }}>
                          {lead.platform}
                        </span>
                      )}
                      {lead.monthlyRevenue != null && (
                        <span style={{ fontSize: 10, padding: "1px 7px", borderRadius: 100, background: "rgba(117,136,163,0.1)", color: "var(--text-secondary)", border: "1px solid rgba(117,136,163,0.15)", fontWeight: 600 }}>
                          ${lead.monthlyRevenue.toLocaleString()}/mo
                        </span>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: 4, marginTop: 6, flexWrap: "wrap" }}>
                      {STAGES.filter((s) => s !== stage).slice(0, 3).map((s) => (
                        <button key={s} onClick={() => moveStage(lead, s)} style={{
                          fontSize: 9, padding: "2px 6px", borderRadius: 6,
                          background: "rgba(18,110,222,0.06)", border: "1px solid rgba(18,110,222,0.12)",
                          color: "rgba(18,110,222,0.7)", cursor: "pointer", fontWeight: 600,
                        }}>
                          → {STAGE_LABELS[s]}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                {stageLeads.length === 0 && (
                  <p style={{ fontSize: 12, color: "rgba(117,136,163,0.4)", textAlign: "center", margin: "16px 0" }}>Empty</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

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
              <h2 style={{ margin: 0, fontSize: 18 }}>Add Lead</h2>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 4 }}><X size={18} /></button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Name *</label>
                  <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Doe" />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Company</label>
                  <input className="input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Brand Co" />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Email</label>
                  <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@brand.co" />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Phone</label>
                  <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555 000 0000" />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Platform</label>
                  <select className="input" value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}>
                    <option value="">— Select —</option>
                    {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Monthly Revenue ($)</label>
                  <input className="input" type="number" value={form.monthlyRevenue} onChange={(e) => setForm({ ...form, monthlyRevenue: e.target.value })} placeholder="50000" />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Source</label>
                  <select className="input" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                    <option value="">— Select —</option>
                    {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Stage</label>
                  <select className="input" value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>
                    {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABELS[s]}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Notes</label>
                <textarea className="input" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes about this lead..." style={{ resize: "vertical" }} />
              </div>

              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
                <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? "Saving…" : "Add Lead"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
