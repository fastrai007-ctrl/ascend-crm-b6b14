"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Project = {
  id: string;
  name: string;
  client: { id: string; companyName: string } | null;
};

type Task = {
  id: string;
  title: string;
  status: string;
  dueDate: string | null;
  project: Project | null;
};

const STATUS_COLORS: Record<string, string> = {
  TODO: "#7588A3",
  IN_PROGRESS: "#2CDDCB",
  DONE: "#4ade80",
  BLOCKED: "#f87171",
};

const STATUS_BG: Record<string, string> = {
  TODO: "rgba(117,136,163,0.15)",
  IN_PROGRESS: "rgba(44,221,203,0.15)",
  DONE: "rgba(74,222,128,0.12)",
  BLOCKED: "rgba(248,113,113,0.12)",
};

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function ScaleFlowCalendar({ tasks }: { tasks: Task[] }) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(now.getDate());

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
    setSelectedDay(null);
  }

  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
    setSelectedDay(null);
  }

  const daysInMonth = getDaysInMonth(year, month);
  const firstDow = getFirstDayOfWeek(year, month);

  // Tasks keyed by day number
  const tasksByDay: Record<number, Task[]> = {};
  for (const task of tasks) {
    if (!task.dueDate) continue;
    const d = new Date(task.dueDate);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const day = d.getDate();
      if (!tasksByDay[day]) tasksByDay[day] = [];
      tasksByDay[day].push(task);
    }
  }

  const selectedTasks = selectedDay ? (tasksByDay[selectedDay] ?? []) : [];

  // Summary counts
  const statusCounts: Record<string, number> = {};
  for (const task of tasks) {
    statusCounts[task.status] = (statusCounts[task.status] ?? 0) + 1;
  }

  const totalWithDue = tasks.filter((t) => t.dueDate).length;

  return (
    <div className="fade-up">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", letterSpacing: "-0.02em" }}>
          Calendar
        </h1>
        <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--text-secondary)" }}>
          {totalWithDue} task{totalWithDue !== 1 ? "s" : ""} with due dates
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20, alignItems: "start" }}>
        {/* Calendar Grid */}
        <div className="card" style={{ padding: "22px 20px" }}>
          {/* Month nav */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <button onClick={prevMonth} style={{ background: "none", border: "1px solid rgba(44,221,203,0.12)", borderRadius: 8, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--text-secondary)" }}>
              <ChevronLeft size={16} />
            </button>
            <h2 style={{ margin: 0, fontSize: 18, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700 }}>
              {MONTH_NAMES[month]} {year}
            </h2>
            <button onClick={nextMonth} style={{ background: "none", border: "1px solid rgba(44,221,203,0.12)", borderRadius: 8, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--text-secondary)" }}>
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Day headers */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2, marginBottom: 4 }}>
            {DAY_NAMES.map((d) => (
              <div key={d} style={{
                textAlign: "center",
                fontSize: 10,
                fontWeight: 700,
                color: "var(--text-secondary)",
                padding: "4px 0",
                fontFamily: "'Space Grotesk', sans-serif",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}>
                {d}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 }}>
            {/* Empty cells before first day */}
            {Array.from({ length: firstDow }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}

            {/* Day cells */}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const dayTasks = tasksByDay[day] ?? [];
              const isToday = day === now.getDate() && month === now.getMonth() && year === now.getFullYear();
              const isSelected = day === selectedDay;

              return (
                <div
                  key={day}
                  onClick={() => setSelectedDay(day === selectedDay ? null : day)}
                  style={{
                    minHeight: 52,
                    borderRadius: 8,
                    padding: "6px 6px 4px",
                    cursor: "pointer",
                    background: isSelected
                      ? "rgba(44,221,203,0.1)"
                      : isToday
                        ? "rgba(44,221,203,0.05)"
                        : "transparent",
                    border: isSelected
                      ? "1px solid rgba(44,221,203,0.3)"
                      : isToday
                        ? "1px solid rgba(44,221,203,0.15)"
                        : "1px solid transparent",
                    transition: "all 120ms ease",
                  }}
                >
                  <div style={{
                    fontSize: 12,
                    fontWeight: isToday ? 700 : 500,
                    color: isToday ? "var(--accent)" : isSelected ? "var(--text-primary)" : "var(--text-secondary)",
                    marginBottom: 3,
                    textAlign: "right",
                  }}>
                    {day}
                  </div>

                  {/* Task dots */}
                  {dayTasks.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 2, justifyContent: "flex-end" }}>
                      {dayTasks.slice(0, 4).map((t) => (
                        <div
                          key={t.id}
                          title={t.title}
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            background: STATUS_COLORS[t.status] ?? "#7588A3",
                          }}
                        />
                      ))}
                      {dayTasks.length > 4 && (
                        <div style={{ fontSize: 9, color: "var(--text-secondary)", lineHeight: "6px" }}>
                          +{dayTasks.length - 4}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Selected day tasks */}
          <div className="card" style={{ padding: "18px 20px" }}>
            <h3 style={{ margin: "0 0 12px", fontSize: 14, fontFamily: "'Space Grotesk', sans-serif", color: "var(--text-secondary)" }}>
              {selectedDay
                ? `${MONTH_NAMES[month]} ${selectedDay}`
                : "Click a day to view tasks"}
            </h3>

            {selectedDay && selectedTasks.length === 0 && (
              <p style={{ fontSize: 13, color: "rgba(117,136,163,0.5)", margin: 0 }}>No tasks due on this day</p>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {selectedTasks.map((task) => (
                <div key={task.id} style={{
                  padding: "10px 12px",
                  borderRadius: 9,
                  background: STATUS_BG[task.status] ?? "rgba(117,136,163,0.08)",
                  border: `1px solid ${STATUS_COLORS[task.status] ?? "#7588A3"}22`,
                }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", marginBottom: 3 }}>
                    {task.title}
                  </div>
                  {task.project?.client && (
                    <div style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                      {task.project.client.companyName}
                    </div>
                  )}
                  <div style={{ marginTop: 5 }}>
                    <span style={{
                      fontSize: 9,
                      fontWeight: 700,
                      padding: "1px 6px",
                      borderRadius: 100,
                      background: STATUS_BG[task.status] ?? "rgba(117,136,163,0.08)",
                      color: STATUS_COLORS[task.status] ?? "#7588A3",
                      border: `1px solid ${STATUS_COLORS[task.status] ?? "#7588A3"}44`,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}>
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Summary */}
          <div className="card" style={{ padding: "18px 20px" }}>
            <h3 style={{ margin: "0 0 12px", fontSize: 14, fontFamily: "'Space Grotesk', sans-serif", color: "var(--text-secondary)" }}>
              Task Summary
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {Object.entries(STATUS_COLORS).map(([status, color]) => {
                const count = statusCounts[status] ?? 0;
                return (
                  <div key={status} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
                      <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                        {status.replace("_", " ")}
                      </span>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
                      {count}
                    </span>
                  </div>
                );
              })}

              <div style={{ borderTop: "1px solid rgba(44,221,203,0.08)", paddingTop: 8, marginTop: 4, display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)" }}>Total</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>
                  {tasks.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
