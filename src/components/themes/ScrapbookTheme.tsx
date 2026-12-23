"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Stamp } from "lucide-react";
import type { CapsulePublicData } from "@/types/capsule";
import { getThemePalette, THEME_REGISTRY } from "@/lib/themes";
import { NoiseOverlay } from "@/components/shared/NoiseOverlay";
import { DesktopAmbientFrame } from "@/components/shared/DesktopAmbientFrame";
import {
  AmbientAudioPlayer,
  type AmbientAudioHandle,
} from "@/components/shared/AmbientAudioPlayer";
import { EditorialPreloader } from "@/components/shared/EditorialPreloader";
import { DraggablePolaroidDeck } from "@/components/shared/DraggablePolaroidDeck";
import { GuestbookPanel } from "@/components/shared/GuestbookPanel";
import { EditPinModal } from "@/components/shared/EditPinModal";

interface ScrapbookThemeProps {
  data: CapsulePublicData;
  isDemo?: boolean;
}

export function ScrapbookTheme({ data, isDemo = false }: ScrapbookThemeProps) {
  const [selectedPaletteId, setSelectedPaletteId] = useState(data.colorPalette);
  const [opened, setOpened] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const audioRef = useRef<AmbientAudioHandle | null>(null);

  const palette = getThemePalette("SCRAPBOOK", selectedPaletteId);
  const palettes = THEME_REGISTRY.SCRAPBOOK.palettes;

  useEffect(() => {
    if (isDemo) return;
    void fetch(`/api/capsules/${data.id}/view`, { method: "POST" }).catch(() => {});
  }, [data.id, isDemo]);

  function handleOpen() {
    setOpened(true);
    audioRef.current?.startPlayback();
  }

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

      <div className="relative pb-24">
        {isDemo && (
          <div className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[var(--theme-border)] bg-[var(--theme-bg)]/92 px-4 py-2.5 backdrop-blur-md">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--theme-muted)]">
              Demo · Scrapbook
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
                        ? "border-[var(--theme-text)] bg-[var(--theme-text)] text-[var(--theme-bg)]"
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

        {/* 1. Hero Scrapbook Cover + Stempel Tanggal Mendarat */}
        <header className="px-6 pt-8 pb-10">
          <div className="flex items-center justify-between border-b border-dashed border-[var(--theme-border)] pb-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--theme-accent)]">
              {data.occasion}
            </span>
            <span className="font-mono text-[10px] text-[var(--theme-muted)]">
              #{data.subdomain}
            </span>
          </div>

          <div className="relative mt-6">
            <h1 className="font-hand text-5xl leading-[1.02] text-[var(--theme-text)]">
              {data.title}
            </h1>
            {data.subtitle && (
              <p className="mt-3 max-w-[330px] text-xs leading-relaxed text-[var(--theme-muted)]">
                {data.subtitle}
              </p>
            )}
          </div>

          {/* Taped Polaroid Cover */}
          {data.coverUrl && (
            <div className="relative mt-8 px-2">
              {/* Washi tape top */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-3 left-1/2 z-20 h-6 w-24 -translate-x-1/2 -rotate-2 opacity-80"
                style={{ backgroundColor: "var(--theme-accent)" }}
              />
              <div
                className="relative border border-[var(--theme-border)] bg-[var(--theme-surface)] p-3 pb-7 shadow-[0_14px_30px_-20px_rgba(0,0,0,0.35)]"
                style={{ transform: "rotate(-1.2deg)" }}
              >
                <div className="aspect-[4/4.6] w-full overflow-hidden bg-black/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.coverUrl}
                    alt={data.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                {data.location && (
                  <p className="mt-3 flex items-center gap-1.5 font-hand text-xl text-[var(--theme-text)]">
                    <MapPin className="h-3.5 w-3.5 text-[var(--theme-accent)]" strokeWidth={1.6} />
                    {data.location}
                  </p>
                )}
              </div>

              {/* Stempel tanggal mendarat (spring) */}
              {data.eventDate && (
                <motion.div
                  initial={{ scale: 1.8, opacity: 0, rotate: -14 }}
                  animate={
                    opened
                      ? { scale: 1, opacity: 1, rotate: -8 }
                      : { scale: 1.8, opacity: 0, rotate: -14 }
                  }
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 18,
                    delay: 0.35,
                  }}
                  className="absolute -bottom-3 right-3 z-20 flex items-center gap-1.5 border-2 border-[var(--theme-accent)] bg-[var(--theme-bg)]/95 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--theme-accent)]"
                >
                  <Stamp className="h-3 w-3" strokeWidth={1.8} />
                  {data.eventDate}
                </motion.div>
              )}
            </div>
          )}
        </header>

        {/* 2. Surat di Kertas Bergaris */}
        {(data.letterHeading || paragraphs.length > 0) && (
          <section className="px-6 py-8">
            <div className="lined-paper border border-[var(--theme-border)] bg-[var(--theme-surface)]/70 p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                Catatan Kertas
              </p>
              {data.letterHeading && (
                <h2 className="mt-2 font-hand text-3xl leading-snug text-[var(--theme-text)]">
                  {data.letterHeading}
                </h2>
              )}
              <div className="mt-4 space-y-4 text-sm leading-[30px] text-[var(--theme-text)]/85">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              {data.letterSender && (
                <p className="mt-6 text-right font-hand text-2xl text-[var(--theme-accent)]">
                  — {data.letterSender}
                </p>
              )}
            </div>
          </section>
        )}

        {/* 3. Draggable Polaroid Stack + 3D Flip */}
        {data.mediaItems.length > 0 && (
          <section className="border-t border-dashed border-[var(--theme-border)] px-6 py-10">
            <DraggablePolaroidDeck
              items={data.mediaItems}
              activeIndex={activePhotoIndex}
              onChangeIndex={setActivePhotoIndex}
            />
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
        <footer className="border-t border-dashed border-[var(--theme-border)] px-6 pt-8 pb-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-hand text-2xl leading-none text-[var(--theme-text)]">
                {data.title}
              </p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--theme-muted)]">
                Scrapbook Edition · Time Capsule NFC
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
