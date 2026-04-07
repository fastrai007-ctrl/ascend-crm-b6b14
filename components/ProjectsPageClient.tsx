"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, Calendar, CheckSquare } from "lucide-react";

type Task = { id: string; status: string };
type Client = { id: string; companyName: string };
type Project = {
  id: string;
  name: string;
  type: string;
  status: string;
  description: string | null;
  dueDate: string | null;
  clientId: string;
  client: Client;
  tasks: Task[];
  createdAt: string;
};

const STATUS_BADGE: Record<string, string> = {
  IN_PROGRESS: "badge-blue",
  COMPLETED: "badge-green",
  PLANNING: "badge-amber",
  ON_HOLD: "badge-muted",
};

const STATUS_LABELS: Record<string, string> = {
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  PLANNING: "Planning",
  ON_HOLD: "On Hold",
};

const TYPE_COLORS: Record<string, { bg: string; color: string }> = {
  "AI Agent": { bg: "rgba(44,221,203,0.1)", color: "#2CDDCB" },
  "Lead Gen & Sales": { bg: "rgba(59,130,246,0.1)", color: "#60a5fa" },
  "Onboarding & CS": { bg: "rgba(168,85,247,0.1)", color: "#c084fc" },
  "Funnel": { bg: "rgba(245,158,11,0.1)", color: "#fbbf24" },
  "Custom": { bg: "rgba(117,136,163,0.1)", color: "#7588A3" },
};

const TYPES = ["AI Agent", "Lead Gen & Sales", "Onboarding & CS", "Funnel", "Custom"];
const STATUSES = ["IN_PROGRESS", "PLANNING", "COMPLETED", "ON_HOLD"];

export function ProjectsPageClient({
  projects,
  clients,
}: {
  projects: Project[];
  clients: Client[];
}) {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "AI Agent",
    clientId: "",
    status: "IN_PROGRESS",
    description: "",
    dueDate: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.clientId) return;
    setLoading(true);
    await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    setShowModal(false);
    setForm({ name: "", type: "AI Agent", clientId: "", status: "IN_PROGRESS", description: "", dueDate: "" });
    router.refresh();
  }

  return (
    <div className="fade-up">
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28, gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", letterSpacing: "-0.02em" }}>
            Projects
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--text-secondary)" }}>
            {projects.length} project{projects.length !== 1 ? "s" : ""} · track deliverables and progress
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={15} />
          Add Project
        </button>
      </div>

      {/* Grid */}
      {projects.length === 0 ? (
        <div className="card" style={{ padding: "60px 24px", textAlign: "center" }}>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>No projects yet — add your first project above</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {projects.map((project) => {
            const typeStyle = TYPE_COLORS[project.type] ?? TYPE_COLORS["Custom"];
            const completedTasks = project.tasks.filter((t) => t.status === "DONE").length;

            return (
              <div key={project.id} className="card" style={{ padding: "20px 22px" }}>
                {/* Type + Status */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                  <span style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: 100,
                    background: typeStyle.bg,
                    color: typeStyle.color,
                    fontFamily: "'Space Grotesk', sans-serif",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}>
                    {project.type}
                  </span>
                  <span className={`badge ${STATUS_BADGE[project.status] ?? "badge-muted"}`}>
                    {STATUS_LABELS[project.status] ?? project.status}
                  </span>
                </div>

                {/* Name */}
                <h3 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", color: "var(--text-primary)" }}>
                  {project.name}
                </h3>

                {/* Client */}
                <p style={{ margin: "0 0 10px", fontSize: 13, color: "var(--text-secondary)" }}>
                  {project.client.companyName}
                </p>

                {/* Description */}
                {project.description && (
                  <p style={{ margin: "0 0 12px", fontSize: 12, color: "rgba(117,136,163,0.7)", lineHeight: 1.5 }}>
                    {project.description}
                  </p>
                )}

                {/* Footer */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto", paddingTop: 12, borderTop: "1px solid rgba(44,221,203,0.06)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--text-secondary)" }}>
                    <CheckSquare size={13} />
                    {completedTasks}/{project.tasks.length} tasks
                  </div>
                  {project.dueDate && (
                    <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--text-secondary)" }}>
                      <Calendar size={12} />
                      {new Date(project.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Project Modal */}
      {showModal && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 50,
          background: "rgba(0,0,0,0.7)",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: 16,
          backdropFilter: "blur(4px)",
        }} onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="card" style={{ width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto", padding: 28 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontFamily: "'Space Grotesk', sans-serif" }}>Add Project</h2>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: 4 }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Project Name *</label>
                <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="AI Agent Build — Phase 1" />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Type</label>
                  <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Client *</label>
                  <select className="input" required value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
                    <option value="">— Select client —</option>
                    {clients.map((c) => <option key={c.id} value={c.id}>{c.companyName}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Status</label>
                  <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Due Date</label>
                  <input className="input" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>Description</label>
                <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What does this project involve?" style={{ resize: "vertical" }} />
              </div>

              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
                <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={loading || !form.clientId}>
                  {loading ? "Saving…" : "Add Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
