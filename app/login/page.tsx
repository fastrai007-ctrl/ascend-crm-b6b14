"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      router.push("/clients");
      router.refresh();
    } else {
      setError("Incorrect password");
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-primary)" }}>
      <div style={{ width: "100%", maxWidth: 360, padding: "0 16px" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <svg viewBox="0 0 48 42" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: 48, height: 42, margin: "0 auto 12px" }}>
            <rect x="1" y="9" width="34" height="25" rx="3" stroke="#126EDE" strokeWidth="2.5"/>
            <path d="M1 15l17 11 17-11" stroke="#126EDE" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M30 2l9 9h-5v6" stroke="#126EDE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "0.08em" }}>ASCEND</h1>
          <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--text-muted)" }}>Marketing Dashboard</p>
        </div>
        <form onSubmit={handleSubmit} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 12, padding: 24 }}>
          <div className="form-row">
            <label>Password</label>
            <input className="input" type="password" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
          </div>
          {error && <p style={{ color: "#f87171", fontSize: 13, margin: "0 0 12px" }}>{error}</p>}
          <button className="btn-primary" type="submit" style={{ width: "100%" }}>Sign In</button>
        </form>
      </div>
    </div>
  );
}
