"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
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

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface SwissY2kThemeProps {
  data: CapsulePublicData;
  isDemo?: boolean;
}

export function SwissY2kTheme({ data, isDemo = false }: SwissY2kThemeProps) {
  const [selectedPaletteId, setSelectedPaletteId] = useState(data.colorPalette);
  const [selectedFrameIdx, setSelectedFrameIdx] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const filmPinRef = useRef<HTMLElement | null>(null);
  const filmTrackRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<AmbientAudioHandle | null>(null);

  const palette = getThemePalette("SWISS_Y2K", selectedPaletteId);
  const palettes = THEME_REGISTRY.SWISS_Y2K.palettes;

  useEffect(() => {
    if (isDemo) return;
    void fetch(`/api/capsules/${data.id}/view`, { method: "POST" }).catch(() => {});
  }, [data.id, isDemo]);

  // Pinned horizontal scroll pita film (GSAP ScrollTrigger + useGSAP cleanup)
  useGSAP(
    () => {
      const pinEl = filmPinRef.current;
      const trackEl = filmTrackRef.current;
      if (!pinEl || !trackEl || data.mediaItems.length < 2) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      const scrollDistance = Math.max(0, trackEl.scrollWidth - pinEl.clientWidth);
      if (scrollDistance <= 10) return;

      gsap.to(trackEl, {
        x: -scrollDistance,
        ease: "none",
        scrollTrigger: {
          trigger: pinEl,
          start: "top top",
          end: () => `+=${scrollDistance + 160}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
    },
    { scope: rootRef, dependencies: [data.mediaItems.length] }
  );

  const activeFrame = data.mediaItems[selectedFrameIdx] ?? null;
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
        onOpen={() => audioRef.current?.startPlayback()}
      />

      <div ref={rootRef} className="relative pb-24" style={{ fontFamily: "var(--font-inter)" }}>
        {isDemo && (
          <div className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[var(--theme-border)] bg-[var(--theme-bg)] px-4 py-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
              DEMO // SWISS_Y2K
            </span>
            <div className="flex items-center gap-1">
              {palettes.map((p) => {
                const active = p.id === palette.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPaletteId(p.id)}
                    className={`border px-2 py-0.5 font-mono text-[9px] uppercase ${
                      active
                        ? "border-[var(--theme-text)] bg-[var(--theme-text)] text-[var(--theme-bg)]"
                        : "border-[var(--theme-border)] text-[var(--theme-muted)]"
                    }`}
                  >
                    {p.label.split(" ")[0]}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 1. Swiss Archival Header Grid (1px solid borders) */}
        <header className="border-b border-[var(--theme-border)]">
          <div className="grid grid-cols-2 border-b border-[var(--theme-border)] font-mono text-[10px] uppercase">
            <div className="border-r border-[var(--theme-border)] px-4 py-2.5 text-[var(--theme-accent)] font-bold">
              {data.occasion}
            </div>
            <div className="px-4 py-2.5 text-right text-[var(--theme-muted)]">
              ID://{data.subdomain.toUpperCase()}
            </div>
          </div>

          <div className="px-5 py-7">
            <h1 className="font-mono text-3xl font-bold uppercase leading-[1.06] tracking-tight text-[var(--theme-text)]">
              {data.title}
            </h1>
            {data.subtitle && (
              <p className="mt-3 text-xs leading-relaxed text-[var(--theme-muted)]">
                {data.subtitle}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 border-t border-[var(--theme-border)] font-mono text-[10px] uppercase text-[var(--theme-muted)]">
            <div className="border-r border-[var(--theme-border)] px-4 py-2.5">
              DATE: {data.eventDate || "N/A"}
            </div>
            <div className="truncate px-4 py-2.5">
              LOC: {data.location || "ARCHIVE"}
            </div>
          </div>

          {data.coverUrl && (
            <div className="border-t border-[var(--theme-border)] p-4">
              <div className="aspect-[4/3] w-full overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-surface)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.coverUrl}
                  alt={data.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}
        </header>

        {/* 2. Archival Manifesto / Surat */}
        {(data.letterHeading || paragraphs.length > 0) && (
          <section className="border-b border-[var(--theme-border)] px-5 py-8">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase text-[var(--theme-accent)]">
              <span>{data.letterHeading || "MEMO // 001"}</span>
              <span>[TEXT]</span>
            </div>
            <div className="mt-4 space-y-3.5 text-xs leading-[1.8] text-[var(--theme-text)]/85">
              {paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            {data.letterSender && (
              <p className="mt-5 border-t border-[var(--theme-border)] pt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
                SIGNED // {data.letterSender}
              </p>
            )}
          </section>
        )}

        {/* 3. Pinned Horizontal Filmstrip (GSAP ScrollTrigger) */}
        {data.mediaItems.length > 0 && (
          <section
            ref={filmPinRef}
            className="overflow-hidden border-b border-[var(--theme-border)] bg-[var(--theme-surface)]/55 py-7"
          >
            <div className="mb-4 flex items-center justify-between px-5 font-mono text-[10px] uppercase">
              <span className="font-bold text-[var(--theme-accent)]">
                FILMSTRIP // {String(data.mediaItems.length).padStart(2, "0")} FRAMES
              </span>
              <span className="text-[var(--theme-muted)]">SCROLL ↓</span>
            </div>

            {/* Film sprocket top */}
            <div className="border-y border-[var(--theme-border)] bg-[var(--theme-bg)] py-3">
              <div
                ref={filmTrackRef}
                className="flex w-max gap-3 px-5 will-change-transform"
              >
                {data.mediaItems.map((item, idx) => {
                  const active = idx === selectedFrameIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedFrameIdx(idx)}
                      className={`w-[248px] shrink-0 border p-2 text-left transition-colors ${
                        active
                          ? "border-[var(--theme-accent)] bg-[var(--theme-surface)]"
                          : "border-[var(--theme-border)] bg-[var(--theme-bg)]"
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] uppercase text-[var(--theme-muted)]">
                        <span>FR.{String(idx + 1).padStart(2, "0")}</span>
                        <span>{item.dateLabel || "35MM"}</span>
                      </div>
                      <div className="aspect-[4/3] w-full overflow-hidden border border-[var(--theme-border)] bg-black/10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.imageUrl}
                          alt={item.caption || `Frame ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <p className="mt-2 truncate font-mono text-[10px] font-bold uppercase text-[var(--theme-text)]">
                        {item.caption || `FRAME ${idx + 1}`}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Frame Story Readout */}
            {activeFrame && (
              <div className="mt-4 px-5">
                <div className="border border-[var(--theme-border)] bg-[var(--theme-bg)] p-3.5">
                  <div className="flex items-center justify-between font-mono text-[9px] uppercase text-[var(--theme-accent)]">
                    <span>SELECTED // FR.{String(selectedFrameIdx + 1).padStart(2, "0")}</span>
                    <span>{activeFrame.dateLabel || "ARCHIVE"}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--theme-muted)]">
                    {activeFrame.storyBehind ||
                      activeFrame.caption ||
                      "Ketuk frame di atas untuk membaca catatan arsip."}
                  </p>
                </div>
              </div>
            )}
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
        <footer className="border-t border-[var(--theme-border)] px-5 pt-7 pb-6">
          <div className="flex items-center justify-between gap-4">
            <div className="font-mono">
              <p className="text-xs font-bold uppercase text-[var(--theme-text)]">
                {data.title}
              </p>
              <p className="mt-0.5 text-[9px] uppercase text-[var(--theme-muted)]">
                SWISS_Y2K ARCHIVE // NFC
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
