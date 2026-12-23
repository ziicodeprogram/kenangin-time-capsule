"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Heart, MapPin, Sparkles } from "lucide-react";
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

interface PastelGlassThemeProps {
  data: CapsulePublicData;
  isDemo?: boolean;
}

const SPARKLE_OFFSETS = [
  { x: -72, y: -48, delay: 0.05 },
  { x: 64, y: -56, delay: 0.12 },
  { x: -48, y: 42, delay: 0.18 },
  { x: 78, y: 24, delay: 0.08 },
  { x: 10, y: -74, delay: 0.15 },
];

export function PastelGlassTheme({ data, isDemo = false }: PastelGlassThemeProps) {
  const [selectedPaletteId, setSelectedPaletteId] = useState(data.colorPalette);
  const [opened, setOpened] = useState(false);
  const [expandedPhotoId, setExpandedPhotoId] = useState<string | null>(null);
  const audioRef = useRef<AmbientAudioHandle | null>(null);

  const palette = getThemePalette("PASTEL_GLASS", selectedPaletteId);
  const palettes = THEME_REGISTRY.PASTEL_GLASS.palettes;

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

      <div
        className="relative overflow-hidden pb-24"
        style={{ fontFamily: "var(--font-dmsans)" }}
      >
        {/* Soft moving pastel mesh gradient blobs */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="mesh-drift absolute -left-20 top-12 h-64 w-64 rounded-full opacity-40 blur-3xl"
            style={{ backgroundColor: "var(--theme-accent)" }}
          />
          <div
            className="mesh-drift absolute -right-24 top-[420px] h-72 w-72 rounded-full opacity-35 blur-3xl"
            style={{
              backgroundColor: "var(--theme-accent)",
              animationDelay: "-5s",
            }}
          />
        </div>

        {/* Kilau partikel ringan saat preloader terbuka */}
        {opened && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed left-1/2 top-44 z-30 -translate-x-1/2"
          >
            {SPARKLE_OFFSETS.map((s, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
                animate={{ opacity: [0, 0.9, 0], scale: [0.4, 1.1, 0.5], x: s.x, y: s.y }}
                transition={{ duration: 1.2, delay: s.delay, ease: "easeOut" }}
                className="absolute text-[var(--theme-accent)]"
              >
                <Sparkles className="h-4 w-4" strokeWidth={1.6} />
              </motion.span>
            ))}
          </div>
        )}

        {isDemo && (
          <div className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[var(--theme-border)] bg-[var(--theme-bg)]/80 px-4 py-2.5 backdrop-blur-md">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
              Demo · Pastel Glass
            </span>
            <div className="flex items-center gap-1.5">
              {palettes.map((p) => {
                const active = p.id === palette.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPaletteId(p.id)}
                    className={`flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[9px] uppercase ${
                      active
                        ? "border-[var(--theme-text)] bg-[var(--theme-text)] text-[var(--theme-bg)]"
                        : "border-[var(--theme-border)] bg-white/40 text-[var(--theme-muted)]"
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

        {/* 1. Hero Frosted Glass Card (rounded-[24px]) */}
        <header className="relative z-10 px-5 pt-7 pb-6">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
            className="rounded-[24px] border border-white/60 bg-[var(--theme-bg)]/70 p-5 backdrop-blur-md"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--theme-surface)] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-accent)]">
                <Sparkles className="h-3 w-3" strokeWidth={1.8} />
                {data.occasion}
              </span>
              <span className="font-mono text-[10px] text-[var(--theme-muted)]">
                @{data.subdomain}
              </span>
            </div>

            <h1
              className="mt-4 text-3xl font-bold leading-tight text-[var(--theme-text)]"
              style={{ fontFamily: "var(--font-quicksand)" }}
            >
              {data.title}
            </h1>
            {data.subtitle && (
              <p className="mt-2 text-xs leading-relaxed text-[var(--theme-muted)]">
                {data.subtitle}
              </p>
            )}

            {data.coverUrl && (
              <div className="mt-5 aspect-[4/4.5] w-full overflow-hidden rounded-[20px] border border-white/60 bg-[var(--theme-surface)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.coverUrl}
                  alt={data.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            {(data.eventDate || data.location) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {data.eventDate && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--theme-surface)] px-3 py-1 text-[11px] text-[var(--theme-text)]">
                    <Calendar className="h-3 w-3 text-[var(--theme-accent)]" />
                    {data.eventDate}
                  </span>
                )}
                {data.location && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--theme-surface)] px-3 py-1 text-[11px] text-[var(--theme-text)]">
                    <MapPin className="h-3 w-3 text-[var(--theme-accent)]" />
                    {data.location}
                  </span>
                )}
              </div>
            )}
          </motion.div>
        </header>

        {/* 2. Surat dalam Frosted Card */}
        {(data.letterHeading || paragraphs.length > 0) && (
          <section className="relative z-10 px-5 py-4">
            <div className="rounded-[24px] border border-white/60 bg-[var(--theme-bg)]/72 p-6 backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-[var(--theme-accent)]">
                <Heart className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                  Pesan Hangat
                </span>
              </div>
              {data.letterHeading && (
                <h2
                  className="mt-2.5 text-xl font-bold text-[var(--theme-text)]"
                  style={{ fontFamily: "var(--font-quicksand)" }}
                >
                  {data.letterHeading}
                </h2>
              )}
              <div className="mt-3.5 space-y-3 text-xs leading-[1.85] text-[var(--theme-muted)]">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              {data.letterSender && (
                <p
                  className="mt-5 text-right text-sm font-semibold text-[var(--theme-accent)]"
                  style={{ fontFamily: "var(--font-quicksand)" }}
                >
                  — {data.letterSender}
                </p>
              )}
            </div>
          </section>
        )}

        {/* 3. Interactive Spring Photo Cards */}
        {data.mediaItems.length > 0 && (
          <section className="relative z-10 px-5 py-5">
            <div className="mb-3 flex items-baseline justify-between px-1">
              <h2
                className="text-xl font-bold text-[var(--theme-text)]"
                style={{ fontFamily: "var(--font-quicksand)" }}
              >
                Momen Pilihan
              </h2>
              <span className="font-mono text-[10px] text-[var(--theme-muted)]">
                Ketuk untuk cerita
              </span>
            </div>

            <div className="space-y-4">
              {data.mediaItems.map((item) => {
                const isExpanded = expandedPhotoId === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 360, damping: 24 }}
                    onClick={() =>
                      setExpandedPhotoId((prev) =>
                        prev === item.id ? null : item.id
                      )
                    }
                    className="block w-full overflow-hidden rounded-[24px] border border-white/60 bg-[var(--theme-bg)]/75 p-3 text-left backdrop-blur-md"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-[var(--theme-surface)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.caption || "Momen"}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="px-1.5 pt-3 pb-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p
                          className="text-sm font-bold text-[var(--theme-text)]"
                          style={{ fontFamily: "var(--font-quicksand)" }}
                        >
                          {item.caption || "Kenangan Manis"}
                        </p>
                        {item.dateLabel && (
                          <span className="shrink-0 rounded-full bg-[var(--theme-surface)] px-2.5 py-0.5 font-mono text-[9px] text-[var(--theme-accent)]">
                            {item.dateLabel}
                          </span>
                        )}
                      </div>
                      {item.storyBehind && isExpanded && (
                        <motion.p
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-2.5 rounded-[14px] bg-[var(--theme-surface)]/80 p-3 text-xs leading-relaxed text-[var(--theme-muted)]"
                        >
                          {item.storyBehind}
                        </motion.p>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. Buku Tamu */}
        {data.showGuestbook && (
          <div className="relative z-10">
            <GuestbookPanel
              capsuleId={data.id}
              initialWishes={data.wishes}
              isDemo={isDemo}
            />
          </div>
        )}

        {/* 5. Footer */}
        <footer className="relative z-10 border-t border-[var(--theme-border)] px-6 pt-7 pb-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p
                className="text-sm font-bold text-[var(--theme-text)]"
                style={{ fontFamily: "var(--font-quicksand)" }}
              >
                {data.title}
              </p>
              <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--theme-muted)]">
                Pastel Glass · Time Capsule NFC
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
