"use client";

import { useEffect, useRef, useState } from "react";
import { Disc3, Pause, Play } from "lucide-react";
import type { CapsulePublicData } from "@/types/capsule";
import { getThemePalette, THEME_REGISTRY } from "@/lib/themes";
import { NoiseOverlay } from "@/components/shared/NoiseOverlay";
import { DesktopAmbientFrame } from "@/components/shared/DesktopAmbientFrame";
import {
  AmbientAudioPlayer,
  type AmbientAudioHandle,
} from "@/components/shared/AmbientAudioPlayer";
import { EditorialPreloader } from "@/components/shared/EditorialPreloader";
import { GuestbookPanel } from "@/components/shared/GuestbookPanel";
import { EditPinModal } from "@/components/shared/EditPinModal";

interface VinylThemeProps {
  data: CapsulePublicData;
  isDemo?: boolean;
}

export function VinylTheme({ data, isDemo = false }: VinylThemeProps) {
  const [selectedPaletteId, setSelectedPaletteId] = useState(data.colorPalette);
  const [isSpinning, setIsSpinning] = useState(true);
  const [selectedTrackIdx, setSelectedTrackIdx] = useState(0);
  const audioRef = useRef<AmbientAudioHandle | null>(null);

  const palette = getThemePalette("VINYL", selectedPaletteId);
  const palettes = THEME_REGISTRY.VINYL.palettes;

  useEffect(() => {
    if (isDemo) return;
    void fetch(`/api/capsules/${data.id}/view`, { method: "POST" }).catch(() => {});
  }, [data.id, isDemo]);

  function handleOpen() {
    setIsSpinning(true);
    audioRef.current?.startPlayback();
  }

  const activeMedia = data.mediaItems[selectedTrackIdx] ?? null;
  const paragraphs = (data.letterBody || "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <DesktopAmbientFrame coverUrl={data.coverUrl} palette={palette}>
      <NoiseOverlay />

      <EditorialPreloader
        occasion={data.occasion}
        title={data.title}
        eventDate={data.eventDate}
        onOpen={handleOpen}
      />

      <div className="relative pb-24" style={{ fontFamily: "var(--font-grotesk)" }}>
        {/* Blurred album ambient glow inside mobile viewport */}
        {data.coverUrl && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[440px] overflow-hidden opacity-25"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.coverUrl}
              alt=""
              className="h-full w-full scale-125 object-cover blur-3xl"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to bottom, transparent 15%, var(--theme-bg) 100%)",
              }}
            />
          </div>
        )}

        {isDemo && (
          <div className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[var(--theme-border)] bg-[var(--theme-bg)]/85 px-4 py-2.5 backdrop-blur-md">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--theme-muted)]">
              Demo · Vinyl
            </span>
            <div className="flex items-center gap-1.5">
              {palettes.map((p) => {
                const active = p.id === palette.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPaletteId(p.id)}
                    className={`flex items-center gap-1 border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.1em] ${
                      active
                        ? "border-[var(--theme-accent)] bg-[var(--theme-accent)] text-[#0D0D10]"
                        : "border-[var(--theme-border)] text-[var(--theme-muted)]"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: p.accent }}
                    />
                    {p.label.split(" ")[0]}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 1. Turntable Hero + Spinning Vinyl Record */}
        <header className="relative z-10 px-6 pt-8 pb-10">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--theme-muted)]">
            <span className="text-[var(--theme-accent)]">{data.occasion}</span>
            <span>{data.eventDate || "33 RPM"}</span>
          </div>

          {/* Vinyl Disc Centerpiece */}
          <div className="mt-8 flex flex-col items-center">
            <div className="relative flex h-[250px] w-[250px] items-center justify-center">
              <div
                className={`vinyl-spin relative flex h-full w-full items-center justify-center rounded-full border border-white/15 bg-[#0A0A0C] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)] ${
                  isSpinning ? "" : "vinyl-paused"
                }`}
                style={{
                  backgroundImage:
                    "repeating-radial-gradient(circle at center, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 2px, transparent 6px)",
                }}
              >
                {/* Center Album Label */}
                <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-[var(--theme-accent)]/70 bg-[var(--theme-surface)]">
                  {data.coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={data.coverUrl}
                      alt={data.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Disc3 className="h-8 w-8 text-[var(--theme-accent)]" />
                    </div>
                  )}
                  <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30 bg-[#0D0D10]" />
                </div>
              </div>
            </div>

            {/* Control + 3-bar reactive waveform */}
            <div className="mt-6 flex items-center gap-4 border border-[var(--theme-border)] bg-[var(--theme-surface)]/80 px-4 py-2 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setIsSpinning((v) => !v)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--theme-accent)] text-[#0D0D10]"
                aria-label={isSpinning ? "Jeda piringan" : "Putar piringan"}
              >
                {isSpinning ? (
                  <Pause className="h-3.5 w-3.5" strokeWidth={2} />
                ) : (
                  <Play className="h-3.5 w-3.5 translate-x-[0.5px]" strokeWidth={2} />
                )}
              </button>

              <div className="min-w-0">
                <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-text)]">
                  {data.audioTitle || data.title}
                </p>
                <p className="truncate text-[10px] text-[var(--theme-muted)]">
                  {data.audioArtist || data.location || "Side A · 33⅓ RPM"}
                </p>
              </div>

              {/* Waveform 3 batang reaktif */}
              <div className="flex h-4 items-end gap-[3px]" aria-hidden="true">
                {[0, 0.2, 0.4].map((delay, i) => (
                  <span
                    key={i}
                    className={`w-[3px] bg-[var(--theme-accent)] ${
                      isSpinning ? "wave-bar" : ""
                    }`}
                    style={{
                      height: "100%",
                      animationDelay: `${delay}s`,
                      transform: isSpinning ? undefined : "scaleY(0.3)",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 text-left">
            <h1
              className="text-3xl font-semibold tracking-tight text-[var(--theme-text)]"
              style={{ fontFamily: "var(--font-outfit)" }}
            >
              {data.title}
            </h1>
            {data.subtitle && (
              <p className="mt-2.5 text-xs leading-relaxed text-[var(--theme-muted)]">
                {data.subtitle}
              </p>
            )}
          </div>
        </header>

        {/* 2. Liner Notes (Surat) */}
        {(data.letterHeading || paragraphs.length > 0) && (
          <section className="relative z-10 border-t border-[var(--theme-border)] px-6 py-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
              Liner Notes · Side A
            </p>
            {data.letterHeading && (
              <h2
                className="mt-2.5 text-xl font-medium text-[var(--theme-text)]"
                style={{ fontFamily: "var(--font-outfit)" }}
              >
                {data.letterHeading}
              </h2>
            )}
            <div className="mt-4 space-y-3.5 rounded-none border border-[var(--theme-border)] bg-[var(--theme-surface)]/70 p-5 text-xs leading-[1.85] text-[var(--theme-muted)] backdrop-blur-md">
              {paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
              {data.letterSender && (
                <p className="pt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                  — {data.letterSender}
                </p>
              )}
            </div>
          </section>
        )}

        {/* 3. Album Sleeve & Tracklist Gallery */}
        {data.mediaItems.length > 0 && activeMedia && (
          <section className="relative z-10 border-t border-[var(--theme-border)] px-6 py-10">
            <div className="flex items-baseline justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                Tracklist Visual
              </p>
              <span className="font-mono text-[10px] text-[var(--theme-muted)]">
                {String(selectedTrackIdx + 1).padStart(2, "0")} /{" "}
                {String(data.mediaItems.length).padStart(2, "0")}
              </span>
            </div>

            {/* Active Sleeve Preview */}
            <div className="mt-4 border border-[var(--theme-border)] bg-[var(--theme-surface)]/75 p-3.5 backdrop-blur-md">
              <div className="aspect-square w-full overflow-hidden bg-black/30">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeMedia.imageUrl}
                  alt={activeMedia.caption || "Track visual"}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3
                    className="text-base font-medium text-[var(--theme-text)]"
                    style={{ fontFamily: "var(--font-outfit)" }}
                  >
                    {activeMedia.caption || `Track 0${selectedTrackIdx + 1}`}
                  </h3>
                  {activeMedia.dateLabel && (
                    <span className="shrink-0 font-mono text-[10px] text-[var(--theme-accent)]">
                      {activeMedia.dateLabel}
                    </span>
                  )}
                </div>
                {activeMedia.storyBehind && (
                  <p className="mt-2 text-xs leading-relaxed text-[var(--theme-muted)]">
                    {activeMedia.storyBehind}
                  </p>
                )}
              </div>
            </div>

            {/* Track selector list */}
            <div className="mt-3 divide-y divide-[var(--theme-border)] border border-[var(--theme-border)]">
              {data.mediaItems.map((item, idx) => {
                const active = idx === selectedTrackIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedTrackIdx(idx)}
                    className={`flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors ${
                      active
                        ? "bg-[var(--theme-accent)]/15 text-[var(--theme-text)]"
                        : "bg-transparent text-[var(--theme-muted)] hover:bg-[var(--theme-surface)]/60"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="font-mono text-[10px] text-[var(--theme-accent)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="truncate text-xs">
                        {item.caption || `Memori #${idx + 1}`}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[10px]">
                      {item.dateLabel || "—"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. Buku Tamu */}
        {data.showGuestbook && (
          <GuestbookPanel
            capsuleId={data.id}
            initialWishes={data.wishes}
            isDemo={isDemo}
          />
        )}

        {/* 5. Footer */}
        <footer className="border-t border-[var(--theme-border)] px-6 pt-8 pb-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p
                className="text-sm font-medium text-[var(--theme-text)]"
                style={{ fontFamily: "var(--font-outfit)" }}
              >
                {data.title}
              </p>
              <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--theme-muted)]">
                Vinyl Edition · Time Capsule NFC
              </p>
            </div>
            <EditPinModal capsuleId={data.id} isDemo={isDemo} />
          </div>
        </footer>
      </div>

      <AmbientAudioPlayer
        ref={audioRef}
        sourceType={data.audioSourceType}
        audioUrl={data.audioUrl}
        audioTitle={data.audioTitle}
        audioArtist={data.audioArtist}
      />
    </DesktopAmbientFrame>
  );
}
