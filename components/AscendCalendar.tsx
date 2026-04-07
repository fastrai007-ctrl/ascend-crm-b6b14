"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Send, Zap } from "lucide-react";

type Client = { id: string; companyName: string };
type Campaign = {
  id: string; name: string; status: string; sendDate: string | null; client: Client;
};
type Flow = {
  id: string; name: string; status: string; client: Client; createdAt: string;
};

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAY_NAMES = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

export function AscendCalendar({ campaigns, flows }: { campaigns: Campaign[]; flows: Flow[] }) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  function prev() {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  }
  function next() {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  }

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfWeek(year, month);
  const today = now.getDate();
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month;

  // Build campaign map by day
  const campaignsByDay: Record<number, Campaign[]> = {};
  campaigns.forEach((c) => {
    if (!c.sendDate) return;
    const d = new Date(c.sendDate);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const day = d.getDate();
      if (!campaignsByDay[day]) campaignsByDay[day] = [];
      campaignsByDay[day].push(c);
    }
  });

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="fade-up">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>Calendar</h1>
        <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--text-secondary)" }}>
          Campaign send schedule and flow activity
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20, alignItems: "start" }}>
        {/* Calendar Grid */}
        <div className="card" style={{ padding: "20px 22px" }}>
          {/* Nav */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <button onClick={prev} style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", padding: 6 }}><ChevronLeft size={18} /></button>
            <span style={{ fontWeight: 700, fontSize: 16 }}>{MONTH_NAMES[month]} {year}</span>
            <button onClick={next} style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", padding: 6 }}><ChevronRight size={18} /></button>
          </div>

          {/* Day headers */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 8 }}>
            {DAY_NAMES.map((d) => (
              <div key={d} style={{ textAlign: "center", fontSize: 11, fontWeight: 600, color: "var(--text-muted)", padding: "4px 0" }}>{d}</div>
            ))}
          </div>

          {/* Day cells */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
            {cells.map((day, i) => {
              const dayItems = day ? (campaignsByDay[day] || []) : [];
              const isToday = isCurrentMonth && day === today;
              return (
                <div key={i} style={{
                  minHeight: 64, padding: "6px 4px", borderRadius: 8,
                  background: isToday ? "rgba(18,110,222,0.12)" : day ? "rgba(255,255,255,0.015)" : "transparent",
                  border: isToday ? "1px solid rgba(18,110,222,0.3)" : "1px solid transparent",
                }}>
                  {day && (
                    <>
                      <div style={{ fontSize: 12, fontWeight: isToday ? 700 : 400, color: isToday ? "var(--accent)" : "var(--text-secondary)", textAlign: "center", marginBottom: 4 }}>
                        {day}
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        {dayItems.slice(0, 2).map((c) => (
                          <div key={c.id} style={{
                            fontSize: 9, padding: "1px 4px", borderRadius: 3,
                            background: "rgba(18,110,222,0.15)", color: "#60a5fa",
                            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                            fontWeight: 600,
                          }}>
                            {c.name}
                          </div>
                        ))}
                        {dayItems.length > 2 && (
                          <div style={{ fontSize: 9, color: "var(--text-muted)", textAlign: "center" }}>+{dayItems.length - 2}</div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Upcoming campaigns */}
          <div className="card" style={{ padding: "18px 20px" }}>
            <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
              <Send size={14} color="var(--accent)" /> Upcoming Campaigns
            </h3>
            {campaigns.filter((c) => c.sendDate && new Date(c.sendDate) >= now).slice(0, 5).length === 0 ? (
              <p style={{ fontSize: 12, color: "var(--text-muted)" }}>No upcoming campaigns</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {campaigns
                  .filter((c) => c.sendDate && new Date(c.sendDate) >= now)
                  .slice(0, 5)
                  .map((c) => (
                    <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{c.client.companyName}</div>
                      </div>
                      <div style={{ fontSize: 11, color: "var(--accent)", fontWeight: 600, whiteSpace: "nowrap" }}>
                        {new Date(c.sendDate!).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Active flows */}
          <div className="card" style={{ padding: "18px 20px" }}>
            <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
              <Zap size={14} color="var(--accent)" /> Active Flows
            </h3>
            {flows.filter((f) => f.status === "ACTIVE").length === 0 ? (
              <p style={{ fontSize: 12, color: "var(--text-muted)" }}>No active flows</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {flows.filter((f) => f.status === "ACTIVE").slice(0, 5).map((f) => (
                  <div key={f.id}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{f.name}</div>
                    <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>{f.client.companyName}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
