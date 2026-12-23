"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, LockKeyhole } from "lucide-react";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setError(data.error || "Gagal masuk. Periksa kembali email dan password.");
        setIsSubmitting(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Koneksi terputus. Coba beberapa saat lagi.");
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/80 p-7">
        <div className="flex items-center gap-2 text-[var(--capsule-accent)]">
          <LockKeyhole className="h-4 w-4" strokeWidth={1.6} />
          <span className="font-mono text-[11px] uppercase tracking-[0.2em]">
            Admin Subdomain
          </span>
        </div>

        <h1 className="mt-4 font-serif text-2xl tracking-tight text-[var(--capsule-ink)]">
          Portal Produksi &amp; Kapsul
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[var(--capsule-muted)]">
          Masuk untuk mengelola batch NFC, kartu QR aktivasi, status kapsul, dan penyimpanan Cloudflare R2.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 border border-[#A63A2B]/35 bg-[#A63A2B]/8 px-3.5 py-2.5 text-xs text-[#8C2618]"
          >
            {error}
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="admin-email"
              className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]"
            >
              Email Admin
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@domainmu.my.id"
              className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-3 py-2.5 text-sm text-[var(--capsule-ink)] outline-none transition-colors focus:border-[var(--capsule-ink)]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-3 py-2.5 text-sm text-[var(--capsule-ink)] outline-none transition-colors focus:border-[var(--capsule-ink)]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-[var(--capsule-bg)] transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Memverifikasi...
              </>
            ) : (
              <>
                Masuk Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
