"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  Loader2,
  Plus,
  RotateCcw,
  Sliders,
  XCircle,
} from "lucide-react";
import { THEME_LIST, THEME_REGISTRY } from "@/lib/themes";
import { getDummyCapsuleByTheme } from "@/lib/dummy-data";
import type { CapsulePublicData, ThemeIdType } from "@/types/capsule";
import { ThemeRenderer } from "@/components/themes/ThemeRenderer";

interface AdminTemplateStudioProps {
  rootDomain: string;
  protocol: string;
}

export function AdminTemplateStudio({
  rootDomain,
  protocol,
}: AdminTemplateStudioProps) {
  const [data, setData] = useState<CapsulePublicData>(() =>
    getDummyCapsuleByTheme("PASTEL_GLASS")
  );
  const [subdomain, setSubdomain] = useState("");
  const [customPin, setCustomPin] = useState("");
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");

  const [slugStatus, setSlugStatus] = useState<{
    state: "idle" | "checking" | "available" | "unavailable";
    message?: string;
  }>({ state: "idle" });

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [createdResult, setCreatedResult] = useState<{
    id: string;
    nfcCode: string;
    pin: string;
    nfcUrl: string;
    publicUrl: string | null;
  } | null>(null);

  const currentTheme = THEME_REGISTRY[data.themeId];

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
        const json = (await res.json()) as {
          available: boolean;
          slug: string;
          reason?: string;
        };
        if (json.available) {
          setSlugStatus({
            state: "available",
            message: `Tersedia: ${json.slug}.${rootDomain}`,
          });
        } else {
          setSlugStatus({
            state: "unavailable",
            message: json.reason || "Subdomain tidak tersedia.",
          });
        }
      } catch {
        setSlugStatus({
          state: "unavailable",
          message: "Gagal memeriksa subdomain.",
        });
      }
    }, 320);

    return () => clearTimeout(timer);
  }, [subdomain, rootDomain]);

  function handleSwitchTheme(nextTheme: ThemeIdType) {
    const preset = getDummyCapsuleByTheme(nextTheme);
    setData((prev) => ({
      ...prev,
      themeId: nextTheme,
      colorPalette: preset.colorPalette,
      mediaItems: preset.mediaItems,
    }));
  }

  function handleResetPreset() {
    setData(getDummyCapsuleByTheme(data.themeId, data.colorPalette));
  }

  async function handleCopy(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 2000);
  }

  async function handleSaveAsNewCapsule() {
    if (!data.title.trim()) {
      setSaveError("Judul kapsul wajib diisi.");
      return;
    }
    if (slugStatus.state === "unavailable") {
      setSaveError(slugStatus.message || "Subdomain tidak tersedia.");
      return;
    }

    setSaving(true);
    setSaveError(null);

    try {
      const res = await fetch("/api/admin/capsules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.title.trim(),
          occasion: data.occasion.trim() || "Kenangan",
          subdomain: subdomain.trim() || null,
          themeId: data.themeId,
          colorPalette: data.colorPalette,
          customPin: customPin.trim() || null,
          subtitle: data.subtitle?.trim() || null,
          eventDate: data.eventDate?.trim() || null,
          location: data.location?.trim() || null,
          coverUrl: data.coverUrl?.trim() || null,
          letterHeading: data.letterHeading?.trim() || null,
          letterBody: data.letterBody?.trim() || null,
          letterSender: data.letterSender?.trim() || null,
          audioSourceType: data.audioSourceType,
          audioUrl: data.audioUrl?.trim() || null,
          audioTitle: data.audioTitle?.trim() || null,
          audioArtist: data.audioArtist?.trim() || null,
          showGuestbook: data.showGuestbook,
        }),
      });

      const json = (await res.json().catch(() => ({}))) as {
        capsule?: { id: string; nfcCode: string };
        pin?: string;
        nfcUrl?: string;
        publicUrl?: string | null;
        error?: string;
      };

      if (!res.ok || !json.capsule || !json.pin || !json.nfcUrl) {
        setSaveError(json.error || "Gagal menyimpan kapsul baru.");
        return;
      }

      setCreatedResult({
        id: json.capsule.id,
        nfcCode: json.capsule.nfcCode,
        pin: json.pin,
        nfcUrl: json.nfcUrl,
        publicUrl: json.publicUrl ?? null,
      });
    } catch {
      setSaveError("Koneksi gagal saat menyimpan kapsul.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1360px]">
      {/* Studio Top Bar */}
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--capsule-border)] pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--capsule-accent)]">
            Admin Studio Template · Live Preview
          </p>
          <h1 className="mt-1 font-serif text-2xl text-[var(--capsule-ink)]">
            Pilih Template, Atur Konten &amp; Simpan Jadi Kapsul Baru
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Mobile Switch Edit / Preview */}
          <div className="flex border border-[var(--capsule-border)] xl:hidden">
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
            onClick={handleSaveAsNewCapsule}
            disabled={saving || slugStatus.state === "unavailable"}
            className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-bg)] hover:opacity-90 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {saving ? "Menyimpan..." : "Simpan Jadi Kapsul Baru"}
          </button>
        </div>
      </header>

      {saveError && (
        <div className="mb-4 border border-[#A63A2B]/35 bg-[#A63A2B]/8 px-4 py-3 text-xs text-[#8C2618]">
          {saveError}
        </div>
      )}

      {/* Banner Hasil Sukses Pembuatan Kapsul */}
      {createdResult && (
        <div className="mb-5 border border-[#4F6B4A]/45 bg-[#4F6B4A]/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#2E462B]">
                Kapsul Berhasil Disimpan ke Database!
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-4 font-mono text-xs text-[var(--capsule-ink)]">
                <span>
                  PIN: <strong className="tracking-[0.2em]">{createdResult.pin}</strong>{" "}
                  <button
                    type="button"
                    onClick={() => handleCopy("pin", createdResult.pin)}
                    className="ml-1 inline-flex items-center gap-1 border border-black/20 bg-white px-1.5 py-0.5 text-[9px] uppercase"
                  >
                    <Copy className="h-2.5 w-2.5" />
                    {copiedField === "pin" ? "Disalin" : "Salin"}
                  </button>
                </span>
                <span>
                  Link NFC: <strong>{createdResult.nfcUrl}</strong>{" "}
                  <button
                    type="button"
                    onClick={() => handleCopy("nfc", createdResult.nfcUrl)}
                    className="ml-1 inline-flex items-center gap-1 border border-black/20 bg-white px-1.5 py-0.5 text-[9px] uppercase"
                  >
                    <Copy className="h-2.5 w-2.5" />
                    {copiedField === "nfc" ? "Disalin" : "Salin"}
                  </button>
                </span>
                {createdResult.publicUrl && (
                  <a
                    href={createdResult.publicUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--capsule-accent)] underline"
                  >
                    {createdResult.publicUrl}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            <Link
              href={`/admin/capsules/${createdResult.id}/edit`}
              className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-bg)]"
            >
              Lanjut Upload Foto Pembeli
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Split Workspace: Controls (Left) + Real-Time Live Preview HP (Right) */}
      <div className="grid gap-6 xl:grid-cols-[1fr_410px] xl:items-start">
        <section
          className={`space-y-6 border border-[var(--capsule-border)] bg-[var(--capsule-bg)] p-5 md:p-6 ${
            mobileView === "preview" ? "hidden xl:block" : "block"
          }`}
        >
          {/* 1. Subdomain & PIN */}
          <div className="grid gap-4 border border-[var(--capsule-accent)]/40 bg-[var(--capsule-surface)]/70 p-4 sm:grid-cols-[1fr_180px]">
            <div>
              <label className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--capsule-accent)]">
                <Globe className="h-3 w-3" />
                Subdomain Pembeli (Opsional)
              </label>
              <div className="mt-1.5 flex items-stretch border border-[var(--capsule-border)] bg-[var(--capsule-bg)]">
                <input
                  type="text"
                  maxLength={30}
                  value={subdomain}
                  onChange={(e) =>
                    setSubdomain(
                      e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")
                    )
                  }
                  placeholder="hbd-naya"
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-sm outline-none"
                />
                <span className="flex items-center border-l border-[var(--capsule-border)] px-2.5 font-mono text-[11px] text-[var(--capsule-muted)]">
                  .{rootDomain}
                </span>
              </div>
              <div className="mt-1.5 min-h-[16px]">
                {slugStatus.state === "checking" && (
                  <p className="font-mono text-[10px] text-[var(--capsule-muted)]">
                    Memeriksa ketersediaan...
                  </p>
                )}
                {slugStatus.state === "available" && (
                  <p className="inline-flex items-center gap-1 font-mono text-[10px] text-[#2E462B]">
                    <CheckCircle2 className="h-3 w-3" />
                    {slugStatus.message} ({protocol}://...)
                  </p>
                )}
                {slugStatus.state === "unavailable" && (
                  <p className="inline-flex items-center gap-1 font-mono text-[10px] text-[#8C2618]">
                    <XCircle className="h-3 w-3" />
                    {slugStatus.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                PIN 6 Digit (Opsional)
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={customPin}
                onChange={(e) =>
                  setCustomPin(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="Acak otomatis"
                className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-3 py-2 font-mono text-sm tracking-[0.18em] outline-none focus:border-[var(--capsule-ink)]"
              />
            </div>
          </div>

          {/* 2. Pilih Template & Palet Warna */}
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

          {/* 3. Identitas, Surat & Lagu */}
          <div className="space-y-4 border-t border-[var(--capsule-border)] pt-5">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--capsule-accent)]">
              2. Atur Judul, Surat &amp; Musik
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
                className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-xs outline-none focus:border-[var(--capsule-ink)]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Tanggal Momen
                </label>
                <input
                  type="text"
                  value={data.eventDate || ""}
                  onChange={(e) => setData({ ...data, eventDate: e.target.value })}
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-xs outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Lokasi
                </label>
                <input
                  type="text"
                  value={data.location || ""}
                  onChange={(e) => setData({ ...data, location: e.target.value })}
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-xs outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Judul Lagu
                </label>
                <input
                  type="text"
                  value={data.audioTitle || ""}
                  onChange={(e) => setData({ ...data, audioTitle: e.target.value })}
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-xs outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Artis / Playlist
                </label>
                <input
                  type="text"
                  value={data.audioArtist || ""}
                  onChange={(e) => setData({ ...data, audioArtist: e.target.value })}
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-xs outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                Pembuka Surat
              </label>
              <input
                type="text"
                value={data.letterHeading || ""}
                onChange={(e) => setData({ ...data, letterHeading: e.target.value })}
                className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-xs outline-none focus:border-[var(--capsule-ink)]"
              />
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
        </section>

        {/* Live Mobile Frame Preview (Right — Real-Time!) */}
        <aside
          className={`xl:sticky xl:top-6 ${
            mobileView === "edit" ? "hidden xl:block" : "block"
          }`}
        >
          <div className="border border-[var(--capsule-border)] bg-[#E6E0D6] p-3.5 shadow-sm">
            <div className="mb-2.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
              <span className="font-bold text-[var(--capsule-ink)]">Live Preview HP</span>
              <span>
                {currentTheme.name} · {data.colorPalette}
              </span>
            </div>
            <div className="h-[calc(100dvh-145px)] overflow-y-auto border border-black/15 bg-white shadow-2xl">
              <ThemeRenderer
                key={`${data.themeId}-${data.colorPalette}`}
                data={data}
                isDemo
                embedded
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
