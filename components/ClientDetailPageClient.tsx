"use client";

import Link from "next/link";
import { ArrowLeft, Mail, Phone, Globe, Send, Zap } from "lucide-react";

type Campaign = {
  id: string;
  name: string;
  type: string;
  status: string;
  subject: string | null;
  sendDate: string | null;
  openRate: number | null;
  revenue: number | null;
};

type Flow = {
  id: string;
  name: string;
  type: string;
  status: string;
  revenueGenerated: number | null;
  emailCount: number | null;
};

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
  startDate: string;
  campaigns: Campaign[];
  flows: Flow[];
};

const STATUS_STYLES: Record<string, { bg: string; color: string }> = {
  ACTIVE:     { bg: "rgba(18,110,222,0.12)", color: "#60a5fa" },
  ONBOARDING: { bg: "rgba(245,158,11,0.1)",  color: "#fbbf24" },
  PAUSED:     { bg: "rgba(117,136,163,0.12)", color: "#7b87a8" },
  CHURNED:    { bg: "rgba(239,68,68,0.08)",   color: "#f87171" },
};

export function ClientDetailPageClient({ client }: { client: Client }) {
  const badge = STATUS_STYLES[client.status] ?? STATUS_STYLES.PAUSED;
  const totalRevenue = [
    ...client.campaigns.map((c) => c.revenue ?? 0),
    ...client.flows.map((f) => f.revenueGenerated ?? 0),
  ].reduce((s, v) => s + v, 0);

  return (
    <div className="fade-up">
      <Link href="/clients" style={{
        display: "inline-flex", alignItems: "center", gap: 6,
        fontSize: 13, color: "var(--text-secondary)", textDecoration: "none", marginBottom: 20,
      }}>
        <ArrowLeft size={14} /> All Clients
      </Link>

      {/* Header card */}
      <div className="card" style={{ padding: "24px 28px", marginBottom: 20, borderColor: "rgba(18,110,222,0.2)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>{client.companyName}</h1>
              <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 100, background: badge.bg, color: badge.color }}>
                {client.status}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>
              {client.contactName} · {client.platform}
            </p>
          </div>

          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            {client.monthlyRetainer && (
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: "var(--text-secondary)", marginBottom: 2 }}>Monthly Retainer</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "var(--accent)" }}>${client.monthlyRetainer.toLocaleString()}</div>
              </div>
            )}
            {client.listSize && (
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: "var(--text-secondary)", marginBottom: 2 }}>List Size</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)" }}>{client.listSize.toLocaleString()}</div>
              </div>
            )}
            {totalRevenue > 0 && (
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: "var(--text-secondary)", marginBottom: 2 }}>Revenue Attributed</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#4ade80" }}>${totalRevenue.toLocaleString()}</div>
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, marginTop: 16, flexWrap: "wrap" }}>
          <a href={`mailto:${client.email}`} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-secondary)", textDecoration: "none" }}>
            <Mail size={13} color="var(--accent)" /> {client.email}
          </a>
          {client.phone && (
            <a href={`tel:${client.phone}`} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-secondary)", textDecoration: "none" }}>
              <Phone size={13} color="var(--accent)" /> {client.phone}
            </a>
          )}
          {client.website && (
            <a href={client.website} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-secondary)", textDecoration: "none" }}>
              <Globe size={13} color="var(--accent)" /> {client.website.replace(/^https?:\/\//, "")}
            </a>
          )}
        </div>

        {client.notes && (
          <div style={{ marginTop: 14, padding: "10px 14px", background: "rgba(18,110,222,0.04)", borderRadius: 8, border: "1px solid rgba(18,110,222,0.1)" }}>
            <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{client.notes}</p>
          </div>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" }}>
        {/* Campaigns */}
        <div className="card" style={{ padding: "20px 22px" }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <Send size={15} color="var(--accent)" /> Campaigns ({client.campaigns.length})
          </h2>
          {client.campaigns.length === 0 ? (
            <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>No campaigns yet</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {client.campaigns.map((c) => (
                <div key={c.id} className="table-row" style={{ padding: "10px 12px", borderRadius: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{c.name}</div>
                    {c.subject && <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{c.subject}</div>}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    {c.revenue != null && <div style={{ fontSize: 13, fontWeight: 600, color: "var(--accent)" }}>${c.revenue.toLocaleString()}</div>}
                    {c.openRate != null && <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{c.openRate}% open</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Flows */}
        <div className="card" style={{ padding: "20px 22px" }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <Zap size={15} color="var(--accent)" /> Flows ({client.flows.length})
          </h2>
          {client.flows.length === 0 ? (
            <p style={{ fontSize: 13, color: "var(--text-secondary)" }}>No flows yet</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {client.flows.map((f) => (
                <div key={f.id} className="table-row" style={{ padding: "10px 12px", borderRadius: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{f.name}</div>
                    <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{f.type.replace("_", " ")} · {f.status}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    {f.revenueGenerated != null && <div style={{ fontSize: 13, fontWeight: 600, color: "var(--accent)" }}>${f.revenueGenerated.toLocaleString()}</div>}
                    {f.emailCount != null && <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{f.emailCount} emails</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
