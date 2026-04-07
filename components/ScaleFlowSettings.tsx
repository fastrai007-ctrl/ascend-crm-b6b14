"use client";

import { useState } from "react";
import { Save, Check } from "lucide-react";

const FIELDS = [
  { key: "agencyName",      label: "Agency Name",        placeholder: "Ascend Marketing AS" },
  { key: "contactName",     label: "Contact Name",        placeholder: "Your name" },
  { key: "email",           label: "Email",               placeholder: "you@ascendmarketing.no", type: "email" },
  { key: "phone",           label: "Phone",               placeholder: "+1 555 000 0000" },
  { key: "website",         label: "Website",             placeholder: "https://ascendmarketing.no" },
  { key: "klaviyoAccount",  label: "Klaviyo Account ID",  placeholder: "XXXXXX" },
  { key: "servicesOffered", label: "Services Offered",    placeholder: "Email flows, campaigns, list growth, deliverability", multiline: true },
  { key: "targetIndustries",label: "Target Industries",   placeholder: "Ecom, DTC brands, Shopify stores", multiline: true },
  { key: "notes",           label: "Internal Notes",      placeholder: "Any internal notes…", multiline: true },
];

export function ScaleFlowSettings({ initial }: { initial: Record<string, string> }) {
  const [form, setForm] = useState<Record<string, string>>(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="fade-up">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>Settings</h1>
        <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--text-secondary)" }}>
          Configure your agency profile and CRM preferences
        </p>
      </div>

      <form onSubmit={handleSave}>
        <div className="card" style={{ padding: "26px 28px", maxWidth: 640 }}>
          <h2 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 700 }}>Agency Profile</h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {FIELDS.map((field) => (
              <div key={field.key}>
                <label style={{ fontSize: 12, color: "var(--text-secondary)", display: "block", marginBottom: 4 }}>{field.label}</label>
                {field.multiline ? (
                  <textarea
                    className="input"
                    rows={3}
                    value={form[field.key] ?? ""}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                    style={{ resize: "vertical" }}
                  />
                ) : (
                  <input
                    className="input"
                    type={field.type ?? "text"}
                    value={form[field.key] ?? ""}
                    onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                  />
                )}
              </div>
            ))}
          </div>

          <div style={{ marginTop: 24 }}>
            <button type="submit" className="btn-primary" disabled={saving} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {saved ? <Check size={14} /> : <Save size={14} />}
              {saved ? "Saved!" : saving ? "Saving…" : "Save Settings"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
