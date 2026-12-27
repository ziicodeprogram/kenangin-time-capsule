"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  RotateCcw,
  ShoppingBag,
  Sliders,
} from "lucide-react";
import { THEME_LIST, THEME_REGISTRY } from "@/lib/themes";
import { getDummyCapsuleByTheme } from "@/lib/dummy-data";
import type { CapsulePublicData, ThemeIdType } from "@/types/capsule";
import { ThemeRenderer } from "@/components/themes/ThemeRenderer";

interface CustomerCustomizerProps {
  initialThemeId: ThemeIdType;
}

export function CustomerCustomizer({ initialThemeId }: CustomerCustomizerProps) {
  const [data, setData] = useState<CapsulePublicData>(() =>
    getDummyCapsuleByTheme(initialThemeId)
  );
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [copiedSummary, setCopiedSummary] = useState(false);

  const currentTheme = THEME_REGISTRY[data.themeId];

  function handleSwitchTheme(nextTheme: ThemeIdType) {
    const preset = getDummyCapsuleByTheme(nextTheme);
    setData((prev) => ({
      ...prev,
      themeId: nextTheme,
      colorPalette: preset.colorPalette,
    }));
  }

  function handleResetPreset() {
    setData(getDummyCapsuleByTheme(data.themeId, data.colorPalette));
  }

  async function handleCopyOrderSpec() {
    const summary = [
      "Halo Kenangin! Saya mau pesan Lampu Tidur Akrilik LED Spotify NFC (Rp 185.000):",
      `- Template Website: ${currentTheme.name} (${data.colorPalette})`,
      `- Acara: ${data.occasion}`,
      `- Judul: ${data.title}`,
      `- Tanggal: ${data.eventDate || "-"}`,
      `- Lagu Spotify: ${data.audioTitle || "-"} — ${data.audioArtist || "-"}`,
      `- Buku Tamu: ${data.showGuestbook ? "Aktif" : "Nonaktif"}`,
    ].join("\n");

    await navigator.clipboard.writeText(summary);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  }

  return (
    <div className="min-h-dvh bg-[var(--capsule-bg)] text-[var(--capsule-ink)]">
      {/* Top Studio Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--capsule-border)] bg-[var(--capsule-bg)]/95 px-5 py-3.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 border border-[var(--capsule-border)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)] hover:border-[var(--capsule-ink)] hover:text-[var(--capsule-ink)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Beranda
            </Link>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--capsule-accent)]">
                Studio Kustomisasi Mandiri
              </p>
              <h1 className="font-serif text-lg leading-tight text-[var(--capsule-ink)]">
                Atur Tampilan Website Kenanganmu
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile Toggle Edit / Preview */}
            <div className="flex border border-[var(--capsule-border)] lg:hidden">
              <button
                type="button"
                onClick={() => setMobileView("edit")}
                className={`inline-flex items-center gap-1 px-3 py-1.5 font-mono text-[10px] uppercase ${
                  mobileView === "edit"
                    ? "bg-[var(--capsule-ink)] text-[var(--capsule-bg)]"
                    : "text-[var(--capsule-muted)]"
                }`}
              >
                <Sliders className="h-3 w-3" />
                Atur
              </button>
              <button
                type="button"
                onClick={() => setMobileView("preview")}
                className={`inline-flex items-center gap-1 px-3 py-1.5 font-mono text-[10px] uppercase ${
                  mobileView === "preview"
                    ? "bg-[var(--capsule-ink)] text-[var(--capsule-bg)]"
                    : "text-[var(--capsule-muted)]"
                }`}
              >
                <Eye className="h-3 w-3" />
                Preview
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyOrderSpec}
              className="inline-flex items-center gap-1.5 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-bg)]"
            >
              {copiedSummary ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Format Order Disalin
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Salin Settingan Order
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Split Workspace: Controls (Left) + Live Mobile Preview (Right) */}
      <div className="mx-auto grid max-w-7xl lg:grid-cols-[1fr_460px]">
        {/* Controls Panel */}
        <section
          className={`space-y-6 border-r border-[var(--capsule-border)] px-5 py-7 md:px-8 ${
            mobileView === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* 1. Pilih Template & Palet */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--capsule-accent)]">
                1. Pilih Template &amp; Palet Warna
              </h2>
              <button
                type="button"
                onClick={handleResetPreset}
                className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--capsule-muted)] hover:text-[var(--capsule-ink)]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Contoh
              </button>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {THEME_LIST.map((t) => {
                const active = t.id === data.themeId;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSwitchTheme(t.id)}
                    className={`flex items-center justify-between border px-3.5 py-3 text-left transition-colors ${
                      active
                        ? "border-[var(--capsule-ink)] bg-[var(--capsule-surface)]"
                        : "border-[var(--capsule-border)] hover:border-[var(--capsule-accent)]"
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-serif text-base text-[var(--capsule-ink)]">
                        {t.name}
                      </p>
                      <p className="truncate text-[10px] text-[var(--capsule-muted)]">
                        {t.bestFor}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      {t.palettes.map((p) => (
                        <span
                          key={p.id}
                          className="h-3 w-3 rounded-full border border-black/20"
                          style={{ backgroundColor: p.accent }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {currentTheme.palettes.map((p) => {
                const active = p.id === data.colorPalette;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      setData((prev) => ({ ...prev, colorPalette: p.id }))
                    }
                    className={`border px-2.5 py-2 text-left transition-colors ${
                      active
                        ? "border-[var(--capsule-ink)] bg-[var(--capsule-ink)] text-[var(--capsule-bg)]"
                        : "border-[var(--capsule-border)] text-[var(--capsule-ink)]"
                    }`}
                  >
                    <span
                      className="inline-block h-3 w-6 border border-black/20"
                      style={{ backgroundColor: p.accent }}
                    />
                    <span className="mt-1 block truncate font-mono text-[9px] uppercase tracking-[0.12em]">
                      {p.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Identitas & Teks Utama */}
          <div className="space-y-4 border-t border-[var(--capsule-border)] pt-6">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--capsule-accent)]">
              2. Atur Teks, Foto Sampul &amp; Lagu Spotify
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Judul Utama
                </label>
                <input
                  type="text"
                  value={data.title}
                  onChange={(e) => setData({ ...data, title: e.target.value })}
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Jenis Acara
                </label>
                <input
                  type="text"
                  value={data.occasion}
                  onChange={(e) => setData({ ...data, occasion: e.target.value })}
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                Subjudul / Kutipan Singkat
              </label>
              <input
                type="text"
                value={data.subtitle || ""}
                onChange={(e) => setData({ ...data, subtitle: e.target.value })}
                className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Tanggal Spesial
                </label>
                <input
                  type="text"
                  value={data.eventDate || ""}
                  onChange={(e) => setData({ ...data, eventDate: e.target.value })}
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Lokasi / Keterangan
                </label>
                <input
                  type="text"
                  value={data.location || ""}
                  onChange={(e) => setData({ ...data, location: e.target.value })}
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Judul Lagu Spotify (di Lampu)
                </label>
                <input
                  type="text"
                  value={data.audioTitle || ""}
                  onChange={(e) => setData({ ...data, audioTitle: e.target.value })}
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Nama Artis
                </label>
                <input
                  type="text"
                  value={data.audioArtist || ""}
                  onChange={(e) => setData({ ...data, audioArtist: e.target.value })}
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>
            </div>
          </div>

          {/* 3. Surat & Pengaturan */}
          <div className="space-y-4 border-t border-[var(--capsule-border)] pt-6">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--capsule-accent)]">
              3. Surat Kenangan &amp; Buku Tamu
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Pembuka Surat
                </label>
                <input
                  type="text"
                  value={data.letterHeading || ""}
                  onChange={(e) =>
                    setData({ ...data, letterHeading: e.target.value })
                  }
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Nama Pengirim
                </label>
                <input
                  type="text"
                  value={data.letterSender || ""}
                  onChange={(e) =>
                    setData({ ...data, letterSender: e.target.value })
                  }
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                Isi Surat
              </label>
              <textarea
                rows={4}
                value={data.letterBody || ""}
                onChange={(e) => setData({ ...data, letterBody: e.target.value })}
                className="mt-1 w-full resize-none border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-xs leading-relaxed outline-none focus:border-[var(--capsule-ink)]"
              />
            </div>

            <label className="flex items-center justify-between border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-4 py-3 text-xs">
              <span>Tampilkan Buku Tamu (Ucapan)</span>
              <input
                type="checkbox"
                checked={data.showGuestbook}
                onChange={(e) =>
                  setData({ ...data, showGuestbook: e.target.checked })
                }
                className="h-4 w-4 accent-[var(--capsule-ink)]"
              />
            </label>
          </div>

          {/* CTA Order Box */}
          <div className="border border-[var(--capsule-ink)] bg-[var(--capsule-surface)] p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--capsule-accent)]">
              Lampu Tidur Akrilik LED Spotify NFC · Rp 185.000
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--capsule-muted)]">
              Setelah membeli lampu, kamu akan mendapat PIN 6 digit untuk mengunggah foto asli dan menyimpan tampilan ini secara permanen di subdomain pribadimu.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href="https://shopee.co.id"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-bg)]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Pesan Lampu Rp 185rb
              </a>
              <button
                type="button"
                onClick={handleCopyOrderSpec}
                className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em]"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedSummary ? "Tersalin!" : "Salin Ringkasan"}
              </button>
            </div>
          </div>
        </section>

        {/* Live Mobile Frame Preview (Right) */}
        <aside
          className={`bg-[#E6E0D6] px-4 py-6 lg:sticky lg:top-[61px] lg:h-[calc(100dvh-61px)] lg:overflow-y-auto ${
            mobileView === "edit" ? "hidden lg:block" : "block"
          }`}
        >
          <div className="mx-auto mb-3 flex max-w-[430px] items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
            <span>Live Preview HP</span>
            <span>{currentTheme.name} · {data.colorPalette}</span>
          </div>

          <div className="mx-auto max-w-[430px] overflow-hidden border border-black/15 shadow-2xl">
            <ThemeRenderer key={data.themeId} data={data} isDemo embedded />
          </div>
        </aside>
      </div>
    </div>
  );
}
