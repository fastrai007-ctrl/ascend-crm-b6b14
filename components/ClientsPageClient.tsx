"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users, DollarSign, Mail, X } from "lucide-react";

type Campaign = { id: string; status: string };
type Flow = { id: string; status: string };

type Client = {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string | null;
  platform: string;
  monthlyRetainer: number | null;
  setupFee: number | null;
  status: string;
  listSize: number | null;
  revenueTarget: number | null;
  website: string | null;
  notes: string | null;
  campaigns: Campaign[];
  flows: Flow[];
  createdAt: string;
};

const STATUS_BADGE: Record<string, { bg: string; color: string }> = {
  ACTIVE:      { bg: "rgba(18,110,222,0.12)", color: "#60a5fa" },
  ONBOARDING:  { bg: "rgba(245,158,11,0.1)",  color: "#fbbf24" },
  PAUSED:      { bg: "rgba(117,136,163,0.12)", color: "#7b87a8" },
  CHURNED:     { bg: "rgba(239,68,68,0.08)",   color: "#f87171" },
};

const PLATFORMS = ["Shopify", "WooCommerce", "Klaviyo", "BigCommerce", "Magento", "Other"];
const STATUSES = ["ACTIVE", "ONBOARDING", "PAUSED", "CHURNED"];

export function ClientsPageClient({ clients }: { clients: Client[] }) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    platform: "Shopify",
    monthlyRetainer: "",
    setupFee: "",
    status: "ACTIVE",
    listSize: "",
    revenueTarget: "",
    website: "",
    notes: "",
  });

  const activeClients = clients.filter((c) => c.status === "ACTIVE");
  const activeMRR = activeClients.reduce((sum, c) => sum + (c.monthlyRetainer ?? 0), 0);
  const totalCampaigns = clients.reduce((sum, c) => sum + c.campaigns.length, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    setShowModal(false);
    setForm({
      companyName: "", contactName: "", email: "", phone: "",
      platform: "Shopify", monthlyRetainer: "", setupFee: "",
      status: "ACTIVE", listSize: "", revenueTarget: "", website: "", notes: "",
    });
    router.refresh();
  }

  return (
    <div className="fade-up">
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28, gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>Clients</h1>
          <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--text-secondary)" }}>
            Manage your email marketing client portfolio
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={15} />
          Add Client
        </button>
      </div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Total Clients", value: String(clients.length), icon: Users, color: "var(--accent)" },
          { label: "Active MRR", value: `$${activeMRR.toLocaleString()}`, icon: DollarSign, color: "var(--accent)" },
          { label: "Campaigns", value: String(totalCampaigns), icon: Mail, color: "var(--accent)" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card card-accent" style={{ padding: "20px 22px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(18,110,222,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={15} color={color} />
              </div>
              <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }}>{label}</span>
            </div>
            <p style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "var(--text-primary)" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(18,110,222,0.1)" }}>
                {["Company", "Contact", "Platform", "List Size", "MRR", "Status", ""].map((h) => (
                  <th key={h} style={{
                    padding: "12px 16px", textAlign: "left",
                    fontSize: 11, fontWeight: 600, textTransform: "uppercase",
                    letterSpacing: "0.08em", color: "var(--text-secondary)", whiteSpace: "nowrap",
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clients.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ padding: "48px 16px", textAlign: "center", color: "var(--text-secondary)", fontSize: 14 }}>
                    No clients yet — add your first client above
                  </td>
                </tr>
              )}
              {clients.map((client) => {
                const badge = STATUS_BADGE[client.status] ?? STATUS_BADGE.PAUSED;
                return (
                  <tr key={client.id} className="table-row" style={{ borderBottom: "1px solid rgba(18,110,222,0.05)" }}>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ fontWeight: 600, fontSize: 14, color: "var(--text-primary)" }}>{client.companyName}</div>
                      {client.website && <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{client.website}</div>}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ fontSize: 13, color: "var(--text-primary)" }}>{client.contactName}</div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{client.email}</div>
                    </td>
                    <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-secondary)" }}>{client.platform}</td>
                    <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--text-secondary)" }}>
                      {client.listSize ? client.listSize.toLocaleString() : "—"}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ fontWeight: 600, color: "var(--accent)", fontSize: 14 }}>
                        {client.monthlyRetainer ? `$${client.monthlyRetainer.toLocaleString()}` : "—"}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 100,
                        background: badge.bg, color: badge.color,
                      }}>{client.status}</span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <a href={`/clients/${client.id}`} style={{ fontSize: 12, color: "var(--accent)", textDecoration: "none", fontWeight: 500 }}>
                        View →
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Client Modal */}
      {showModal && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 50,
          background: "rgba(0,0,0,0.7)",
          display: "flex", alignItems: "flex-start", justifyContent: "center",
          padding: "60px 16px 40px", overflowY: "auto",
          backdropFilter: "blur(4px)",
        }} onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="card" style={{ width: "100%", maxWidth: 540, padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>Add Client</h2>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 4 }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Company Name *</label>
                  <input className="input" required value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} placeholder="Brand Co" />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Contact Name *</label>
                  <input className="input" required value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} placeholder="Jane Smith" />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Email *</label>
                  <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@brand.co" />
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
                    {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Status</label>
                  <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Monthly Retainer ($)</label>
                  <input className="input" type="number" value={form.monthlyRetainer} onChange={(e) => setForm({ ...form, monthlyRetainer: e.target.value })} placeholder="3000" />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Setup Fee ($)</label>
                  <input className="input" type="number" value={form.setupFee} onChange={(e) => setForm({ ...form, setupFee: e.target.value })} placeholder="1500" />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>List Size</label>
                  <input className="input" type="number" value={form.listSize} onChange={(e) => setForm({ ...form, listSize: e.target.value })} placeholder="25000" />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Rev Target ($/mo)</label>
                  <input className="input" type="number" value={form.revenueTarget} onChange={(e) => setForm({ ...form, revenueTarget: e.target.value })} placeholder="50000" />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Website</label>
                  <input className="input" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://brand.co" />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Notes</label>
                <textarea className="input" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any notes about this client..." style={{ resize: "vertical" }} />
              </div>

              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
                <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? "Saving…" : "Add Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
