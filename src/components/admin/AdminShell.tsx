"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Database,
  Layers,
  LayoutGrid,
  LogOut,
  Palette,
  QrCode,
  Radio,
} from "lucide-react";
import { useState } from "react";
import type { AdminSessionPayload } from "@/lib/auth";

interface AdminShellProps {
  admin: AdminSessionPayload;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Ringkasan", icon: LayoutGrid, exact: true },
  { href: "/admin/studio", label: "Studio Template", icon: Palette, exact: false },
  { href: "/admin/capsules", label: "Semua Kapsul", icon: Layers, exact: false },
  { href: "/admin/batches", label: "Batch NFC & QR", icon: QrCode, exact: false },
];

export function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-dvh bg-[var(--capsule-bg)] text-[var(--capsule-ink)] lg:grid lg:grid-cols-[248px_1fr]">
      {/* Sidebar — disembunyikan saat cetak QR sheet */}
      <aside className="no-print border-b border-[var(--capsule-border)] bg-[var(--capsule-surface)]/75 lg:flex lg:min-h-dvh lg:flex-col lg:justify-between lg:border-b-0 lg:border-r">
        <div>
          <div className="flex items-center justify-between border-b border-[var(--capsule-border)] px-5 py-5">
            <div className="flex items-center gap-2.5">
              <Radio className="h-4 w-4 text-[var(--capsule-accent)]" strokeWidth={1.6} />
              <div>
                <p className="font-serif text-base leading-none text-[var(--capsule-ink)]">
                  Time Capsule
                </p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--capsule-muted)]">
                  Admin Studio
                </p>
              </div>
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto px-3 py-3 lg:flex-col lg:gap-1 lg:px-3 lg:py-4">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex shrink-0 items-center gap-2.5 border px-3.5 py-2.5 text-xs transition-colors ${
                    isActive
                      ? "border-[var(--capsule-ink)] bg-[var(--capsule-ink)] text-[var(--capsule-bg)]"
                      : "border-transparent text-[var(--capsule-muted)] hover:border-[var(--capsule-border)] hover:bg-[var(--capsule-bg)]/60 hover:text-[var(--capsule-ink)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span className="font-mono uppercase tracking-[0.12em]">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-[var(--capsule-border)] px-5 py-4">
          <div className="flex items-center gap-2 text-[var(--capsule-muted)]">
            <Database className="h-3.5 w-3.5 text-[var(--capsule-accent)]" strokeWidth={1.6} />
            <span className="truncate font-mono text-[11px]">{admin.email}</span>
          </div>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-accent)]">
            {admin.role}
          </p>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="mt-3 flex w-full items-center justify-center gap-2 border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-3 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--capsule-ink)] transition-colors hover:border-[var(--capsule-ink)] disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
            {loggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`min-w-0 ${
          pathname.includes("/studio") || pathname.includes("/edit")
            ? "px-4 py-5 md:px-6 md:py-6"
            : "px-5 py-7 md:px-10 md:py-10"
        }`}
      >
        {children}
      </main>
    </div>
  );
}
