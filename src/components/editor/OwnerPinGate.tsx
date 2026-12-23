"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { KeyRound, Loader2 } from "lucide-react";

interface OwnerPinGateProps {
  capsuleId: string;
  subdomain: string;
  title: string;
}

export function OwnerPinGate({ capsuleId, subdomain, title }: OwnerPinGateProps) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(pin)) {
      setError("Masukkan tepat 6 digit angka PIN.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/capsules/${capsuleId}/auth-pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "PIN salah atau akses sedang dikunci.");
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#EDE8E0] px-6 py-12">
      <div className="w-full max-w-[390px] border border-[var(--capsule-border)] bg-[var(--capsule-bg)] p-7">
        <div className="flex items-center gap-2 text-[var(--capsule-accent)]">
          <KeyRound className="h-4 w-4" strokeWidth={1.6} />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
            Mode Edit · {subdomain}
          </span>
        </div>

        <h1 className="mt-4 font-serif text-2xl text-[var(--capsule-ink)]">
          {title}
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[var(--capsule-muted)]">
          Masukkan PIN 6 digit pemilik untuk membuka editor kapsul.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 border border-[#A63A2B]/35 bg-[#A63A2B]/8 px-3.5 py-2.5 text-xs text-[#8C2618]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            required
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="••••••"
            className="w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/50 px-4 py-3 text-center font-mono text-xl tracking-[0.45em] text-[var(--capsule-ink)] outline-none focus:border-[var(--capsule-ink)]"
          />

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--capsule-bg)] disabled:opacity-50"
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {loading ? "Memverifikasi..." : "Buka Editor"}
          </button>
        </form>

        <div className="mt-5 border-t border-[var(--capsule-border)] pt-4">
          <Link
            href="/"
            className="font-mono text-[11px] text-[var(--capsule-muted)] underline underline-offset-4 hover:text-[var(--capsule-ink)]"
          >
            Kembali ke halaman publik
          </Link>
        </div>
      </div>
    </main>
  );
}
