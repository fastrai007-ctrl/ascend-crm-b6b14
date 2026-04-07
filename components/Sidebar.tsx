"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, UserPlus, Mail, Zap, DollarSign, Calendar, Bot, Settings, X } from "lucide-react";

const NAV = [
  { href: "/clients",    label: "Clients",    icon: Users },
  { href: "/leads",      label: "Leads",      icon: UserPlus },
  { href: "/campaigns",  label: "Campaigns",  icon: Mail },
  { href: "/flows",      label: "Flows",      icon: Zap },
  { href: "/financials", label: "Financials", icon: DollarSign },
  { href: "/calendar",   label: "Calendar",   icon: Calendar },
  { href: "/agent",      label: "Agent",      icon: Bot },
  { href: "/settings",   label: "Settings",   icon: Settings },
];

const AscendLogo = () => (
  <svg viewBox="0 0 32 28" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: 26, height: 22, flexShrink: 0 }}>
    <rect x="1" y="6" width="22" height="16" rx="2" stroke="#126EDE" strokeWidth="2"/>
    <path d="M1 10l11 7 11-7" stroke="#126EDE" strokeWidth="2" strokeLinecap="round"/>
    <path d="M20 1l6 6h-3v4" stroke="#126EDE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface SidebarProps {
  isMobile: boolean;
  mobileOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isMobile, mobileOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const transform = isMobile ? (mobileOpen ? "translateX(0)" : "translateX(-100%)") : "translateX(0)";

  return (
    <aside
      style={{
        position: "fixed", top: 0, left: 0, bottom: 0,
        width: "var(--sidebar-width)",
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column",
        zIndex: 40,
        transform,
        transition: "transform 300ms cubic-bezier(.16,1,.3,1)",
      }}
    >
      <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 10, justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <AscendLogo />
          <span style={{ fontWeight: 700, fontSize: 14, color: "var(--text-primary)", letterSpacing: "0.08em" }}>ASCEND</span>
        </div>
        {isMobile && (
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer", padding: 4 }}>
            <X size={18} />
          </button>
        )}
      </div>

      <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link key={href} href={href} onClick={isMobile ? onClose : undefined}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "9px 12px", borderRadius: 7, marginBottom: 2,
                color: active ? "#fff" : "var(--text-secondary)",
                background: active ? "var(--accent)" : "transparent",
                textDecoration: "none", fontSize: 13, fontWeight: active ? 600 : 400,
                transition: "all 0.15s",
              }}
            >
              <Icon size={15} strokeWidth={active ? 2.5 : 2} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)" }}>
        <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Ascend Marketing AS</span>
      </div>
    </aside>
  );
}
