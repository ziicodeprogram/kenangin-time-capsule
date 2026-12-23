"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Radio,
  XCircle,
} from "lucide-react";
import { THEME_LIST, THEME_REGISTRY } from "@/lib/themes";
import type { ThemeIdType } from "@/types/capsule";

interface ClaimCapsuleFormProps {
  nfcCode: string;
  rootDomain: string;
}

export function ClaimCapsuleForm({
  nfcCode,
  rootDomain,
}: ClaimCapsuleFormProps) {
  const [pin, setPin] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [themeId, setThemeId] = useState<ThemeIdType>("EDITORIAL");
  const [colorPalette, setColorPalette] = useState(
    THEME_REGISTRY.EDITORIAL.defaultPalette
  );

  const [slugStatus, setSlugStatus] = useState<{
    state: "idle" | "checking" | "available" | "unavailable";
    message?: string;
  }>({ state: "idle" });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Real-time debounced check ketersediaan subdomain
  useEffect(() => {
    const cleaned = subdomain.trim().toLowerCase();
    if (!cleaned) {
      setSlugStatus({ state: "idle" });
      return;
    }

    setSlugStatus({ state: "checking" });
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/capsules/check-slug?slug=${encodeURIComponent(cleaned)}`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as {
          available: boolean;
          slug: string;
          reason?: string;
        };
        if (data.available) {
          setSlugStatus({
            state: "available",
            message: `Tersedia: ${data.slug}.${rootDomain}`,
          });
        } else {
          setSlugStatus({
            state: "unavailable",
            message: data.reason || "Subdomain tidak tersedia.",
          });
        }
      } catch {
        setSlugStatus({
          state: "unavailable",
          message: "Gagal memeriksa ketersediaan subdomain.",
        });
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [subdomain, rootDomain]);

  function handleSelectTheme(nextTheme: ThemeIdType) {
    setThemeId(nextTheme);
    setColorPalette(THEME_REGISTRY[nextTheme].defaultPalette);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!/^\d{6}$/.test(pin)) {
      setError("Masukkan tepat 6 digit angka PIN dari kartu panduan.");
      return;
    }

    if (slugStatus.state !== "available") {
      setError("Pastikan nama subdomain valid dan tersedia sebelum melanjutkan.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/capsules/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nfcCode,
          pin,
          subdomain: subdomain.trim().toLowerCase(),
          themeId,
          colorPalette,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        redirectUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.redirectUrl) {
        setError(data.error || "Gagal mengklaim kapsul.");
        setSubmitting(false);
        return;
      }

      window.location.href = data.redirectUrl;
    } catch {
      setError("Koneksi gagal. Coba beberapa saat lagi.");
      setSubmitting(false);
    }
  }

  const currentTheme = THEME_REGISTRY[themeId];

  return (
    <main className="min-h-dvh bg-[#EDE8E0] lg:py-8">
      <div className="mx-auto min-h-dvh w-full max-w-[430px] border-x border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-6 py-8 lg:min-h-0 lg:border">
        <header className="flex items-center justify-between border-b border-[var(--capsule-border)] pb-4">
          <div className="flex items-center gap-2 text-[var(--capsule-accent)]">
            <Radio className="h-4 w-4" strokeWidth={1.6} />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
              Aktivasi Kapsul NFC
            </span>
          </div>
          <span className="font-mono text-[11px] font-bold text-[var(--capsule-ink)]">
            {nfcCode}
          </span>
        </header>

        <section className="mt-6">
          <h1 className="font-serif text-3xl leading-tight text-[var(--capsule-ink)]">
            Klaim Ruang Kenanganmu
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[var(--capsule-muted)]">
            Masukkan PIN 6 digit dari kartu di dalam box, pilih alamat subdomain unik, lalu tentukan tema awal.
          </p>
        </section>

        {error && (
          <div
            role="alert"
            className="mt-5 border border-[#A63A2B]/35 bg-[#A63A2B]/8 px-3.5 py-2.5 text-xs text-[#8C2618]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* 1. PIN 6 Digit */}
          <div>
            <label
              htmlFor="claim-pin"
              className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--capsule-muted)]"
            >
              1. PIN Aktivasi (6 Digit)
            </label>
            <input
              id="claim-pin"
              type="password"
              inputMode="numeric"
              required
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="••••••"
              className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/50 px-4 py-3 text-center font-mono text-xl tracking-[0.45em] text-[var(--capsule-ink)] outline-none focus:border-[var(--capsule-ink)]"
            />
          </div>

          {/* 2. Subdomain Unik */}
          <div>
            <label
              htmlFor="claim-subdomain"
              className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--capsule-muted)]"
            >
              2. Pilih Nama Subdomain
            </label>
            <div className="mt-1.5 flex items-stretch border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/50 focus-within:border-[var(--capsule-ink)]">
              <input
                id="claim-subdomain"
                type="text"
                required
                maxLength={30}
                value={subdomain}
                onChange={(e) =>
                  setSubdomain(
                    e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")
                  )
                }
                placeholder="raka-dina"
                className="min-w-0 flex-1 bg-transparent px-3 py-2.5 font-mono text-sm text-[var(--capsule-ink)] outline-none"
              />
              <span className="flex items-center border-l border-[var(--capsule-border)] bg-[var(--capsule-surface)] px-2.5 font-mono text-[10px] text-[var(--capsule-muted)]">
                .{rootDomain}
              </span>
            </div>

            <div className="mt-2 min-h-[18px]">
              {slugStatus.state === "checking" && (
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[var(--capsule-muted)]">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Memeriksa ketersediaan...
                </p>
              )}
              {slugStatus.state === "available" && (
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#2E462B]">
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                  {slugStatus.message}
                </p>
              )}
              {slugStatus.state === "unavailable" && (
                <p className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#8C2618]">
                  <XCircle className="h-3.5 w-3.5" strokeWidth={1.8} />
                  {slugStatus.message}
                </p>
              )}
            </div>
          </div>

          {/* 3. Pilih Tema */}
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--capsule-muted)]">
              3. Pilih Tema &amp; Palet Warna
            </span>
            <div className="mt-2 grid grid-cols-1 gap-2">
              {THEME_LIST.map((t) => {
                const active = t.id === themeId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectTheme(t.id)}
                    className={`flex items-center justify-between border px-3.5 py-3 text-left transition-colors ${
                      active
                        ? "border-[var(--capsule-ink)] bg-[var(--capsule-surface)]"
                        : "border-[var(--capsule-border)] bg-[var(--capsule-bg)] hover:border-[var(--capsule-accent)]"
                    }`}
                  >
                    <div className="min-w-0 pr-3">
                      <p className="font-serif text-base text-[var(--capsule-ink)]">
                        {t.name}
                      </p>
                      <p className="truncate text-[11px] text-[var(--capsule-muted)]">
                        {t.bestFor}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {t.palettes.map((p) => (
                        <span
                          key={p.id}
                          className="h-3.5 w-3.5 rounded-full border border-black/20"
                          style={{ backgroundColor: p.accent }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 3 Palet Kurasi untuk tema terpilih */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {currentTheme.palettes.map((p) => {
                const active = p.id === colorPalette;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setColorPalette(p.id)}
                    className={`border px-2 py-2 text-center transition-colors ${
                      active
                        ? "border-[var(--capsule-ink)] bg-[var(--capsule-ink)] text-[var(--capsule-bg)]"
                        : "border-[var(--capsule-border)] bg-[var(--capsule-bg)] text-[var(--capsule-ink)]"
                    }`}
                  >
                    <span
                      className="mx-auto block h-3 w-8 border border-black/15"
                      style={{ backgroundColor: p.accent }}
                    />
                    <span className="mt-1.5 block truncate font-mono text-[9px] uppercase tracking-[0.1em]">
                      {p.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || slugStatus.state !== "available"}
            className="flex w-full items-center justify-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-5 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-[var(--capsule-bg)] transition-opacity hover:opacity-90 disabled:opacity-45"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Mengaktifkan Kapsul...
              </>
            ) : (
              <>
                Aktifkan &amp; Isi Konten
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
