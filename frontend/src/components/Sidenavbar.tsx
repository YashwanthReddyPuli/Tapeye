"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BarChart2, ScanEye, Menu, X } from "lucide-react";

export default function Sidenavbar({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { label: "Scanner", href: "/", icon: LayoutDashboard },
    { label: "Performance", href: "/performance", icon: BarChart2 },
  ];

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Primary navigation" className="px-3 py-4 space-y-1">
      <p className="px-3 pb-2 text-xs text-[#8a847a]">Workspace</p>
      {navItems.map((item) => {
        const active = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-2.5 h-9 px-3 rounded-lg text-[14px] transition-colors duration-150 ${
              active
                ? "bg-[#262421] text-[#efe9de] font-medium border border-[#efe9de]/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                : "text-[#aaa398] hover:bg-[#1c1a18] hover:text-[#efe9de] border border-transparent"
            }`}
          >
            <span className="w-4 h-4 flex items-center justify-center shrink-0">
              <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#161513] text-[#efe9de] flex flex-col md:flex-row">
      {/* MOBILE HEADER */}
      <header className="md:hidden flex items-center justify-between h-14 px-4 bg-[#12110f] border-b border-[#efe9de]/[0.08]">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#b05730]/15 border border-[#b05730]/35 text-[#b05730]">
            <ScanEye size={16} strokeWidth={1.5} aria-hidden="true" />
          </span>
          <span className="text-[16px] font-medium tracking-tight text-[#efe9de]">TapEye</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="h-9 w-9 flex items-center justify-center rounded-lg text-[#aaa398] hover:bg-[#262421] hover:text-[#efe9de] transition-colors duration-150"
        >
          {mobileOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
        </button>
      </header>

      {/* MOBILE DRAWER */}
      {mobileOpen && (
        <div className="md:hidden bg-[#12110f] border-b border-[#efe9de]/[0.08]">
          {renderNavLinks(() => setMobileOpen(false))}
        </div>
      )}

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex md:w-60 md:flex-col bg-[#12110f] border-r border-[#efe9de]/[0.08] shrink-0">
        <div className="flex h-16 items-center border-b border-[#efe9de]/[0.08] px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#b05730]/15 border border-[#b05730]/35 text-[#b05730]">
              <ScanEye size={16} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <span className="text-[17px] font-medium tracking-tight text-[#efe9de]">TapEye</span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto">{renderNavLinks()}</div>

        <div className="p-4 border-t border-[#efe9de]/[0.08] text-xs font-mono text-[#8a847a] space-y-1">
          <div className="flex items-center gap-2 text-[#aaa398]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4cc38a]" aria-hidden="true" />
            <span>Late-fusion v2.0</span>
          </div>
          <div>Acoustic + Visual</div>
        </div>
      </aside>

      {/* MAIN VIEWPORT */}
      <main className="flex-1 min-w-0 p-6 md:p-8 overflow-y-auto">
        <div className="max-w-[1440px] mx-auto">{children}</div>
      </main>
    </div>
  );
}
