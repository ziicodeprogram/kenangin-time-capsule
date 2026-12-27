"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  type PanInfo,
} from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Disc3,
  Heart,
  LayoutGrid,
  ListMusic,
  Pause,
  Play,
  Radio,
  RotateCw,
  Sliders,
  Ticket,
  X,
} from "lucide-react";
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
  embedded?: boolean;
}

const EQ_PRESETS = {
  WARM: { label: "Warm Analog", bars: [68, 86, 62, 54, 48] },
  NIGHT: { label: "Late Night", bars: [45, 72, 92, 78, 60] },
  LOFI: { label: "Lo-Fi Tape", bars: [82, 56, 74, 42, 34] },
} as const;

type EqPresetKey = keyof typeof EQ_PRESETS;

export function VinylTheme({
  data,
  isDemo = false,
  embedded = false,
}: VinylThemeProps) {
  const [selectedPaletteId, setSelectedPaletteId] = useState(data.colorPalette);
  const [opened, setOpened] = useState(embedded);
  const [isSpinning, setIsSpinning] = useState(true);
  const [rpm, setRpm] = useState<"33" | "45">("33");
  const [selectedTrackIdx, setSelectedTrackIdx] = useState(0);
  const [crateFlipped, setCrateFlipped] = useState(false);
  const [eqPreset, setEqPreset] = useState<EqPresetKey>("WARM");

  const [wallView, setWallView] = useState<"PACKAGING" | "TRACKLIST">("PACKAGING");
  const [onlyLiked, setOnlyLiked] = useState(false);
  const [likedIds, setLikedIds] = useState<Set<string>>(() => new Set());
  const [linerOpen, setLinerOpen] = useState(false);

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [lightboxFlipped, setLightboxFlipped] = useState(false);

  const audioRef = useRef<AmbientAudioHandle | null>(null);

  useEffect(() => {
    setSelectedPaletteId(data.colorPalette);
  }, [data.colorPalette]);

  const palette = getThemePalette("VINYL", selectedPaletteId);
  const palettes = THEME_REGISTRY.VINYL.palettes;

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (isDemo) return;
    void fetch(`/api/capsules/${data.id}/view`, { method: "POST" }).catch(() => {});
  }, [data.id, isDemo]);

  function handleOpen() {
    if (!embedded) {
      window.scrollTo({ top: 0 });
    }
    setOpened(true);
    setIsSpinning(true);
    audioRef.current?.startPlayback();
  }

  function stepTrack(delta: -1 | 1) {
    if (data.mediaItems.length === 0) return;
    setCrateFlipped(false);
    setSelectedTrackIdx(
      (prev) => (prev + delta + data.mediaItems.length) % data.mediaItems.length
    );
  }

  function handleCrateDragEnd(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.x < -55) stepTrack(1);
    else if (info.offset.x > 55) stepTrack(-1);
  }

  function toggleLike(id: string) {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function openLightbox(idx: number) {
    setSelectedTrackIdx(idx);
    setLightboxIdx(idx);
    setLightboxFlipped(false);
  }

  function stepLightbox(delta: -1 | 1) {
    if (lightboxIdx === null || data.mediaItems.length === 0) return;
    setLightboxFlipped(false);
    const next =
      (lightboxIdx + delta + data.mediaItems.length) % data.mediaItems.length;
    setLightboxIdx(next);
    setSelectedTrackIdx(next);
  }

  const activeMedia = data.mediaItems[selectedTrackIdx] ?? null;
  const nextMedia =
    data.mediaItems.length > 1
      ? data.mediaItems[(selectedTrackIdx + 1) % data.mediaItems.length] ?? null
      : null;
  const thirdMedia =
    data.mediaItems.length > 2
      ? data.mediaItems[(selectedTrackIdx + 2) % data.mediaItems.length] ?? null
      : null;

  const filteredItems = data.mediaItems
    .map((item, originalIdx) => ({ item, originalIdx }))
    .filter(({ item }) => (!onlyLiked ? true : likedIds.has(item.id)));

  const paragraphs = (data.letterBody || "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const lightboxItem =
    lightboxIdx !== null ? data.mediaItems[lightboxIdx] ?? null : null;

  return (
    <DesktopAmbientFrame
      coverUrl={data.coverUrl}
      palette={palette}
      embedded={embedded}
    >
      <NoiseOverlay embedded={embedded} />

      {!embedded && (
        <EditorialPreloader
          occasion={data.occasion}
          title={data.title}
          eventDate={data.eventDate}
          onOpen={handleOpen}
        />
      )}

      {!embedded && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-40 mx-auto h-[2.5px] w-full max-w-[430px] bg-transparent">
          <motion.div
            style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
            className="h-full w-full bg-[var(--theme-accent)]"
          />
        </div>
      )}

      <div
        className="relative overflow-x-clip pb-24"
        style={{ fontFamily: "var(--font-grotesk)" }}
      >
        {/* Blurred album ambient glow */}
        {(activeMedia?.imageUrl || data.coverUrl) && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[470px] overflow-hidden opacity-30 transition-all duration-700"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeMedia?.imageUrl || data.coverUrl || ""}
              alt=""
              className="h-full w-full scale-125 object-cover blur-3xl"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to bottom, transparent 8%, var(--theme-bg) 100%)",
              }}
            />
          </div>
        )}

        {/* Demo Palette Switcher */}
        {isDemo && !embedded && (
          <div className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[var(--theme-border)] bg-[var(--theme-bg)]/88 px-4 py-2.5 backdrop-blur-md">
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

        {/* ============================================================
            BABAK 1: TURNTABLE DECK HERO + RPM SPEED SWITCH
        ============================================================ */}
        <header className="relative z-10 px-6 pt-7 pb-8">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--theme-muted)]"
          >
            <span className="inline-flex items-center gap-1.5 text-[var(--theme-accent)]">
              <Radio className="h-3 w-3" />
              {data.occasion}
            </span>
            <button
              type="button"
              onClick={() => setRpm((r) => (r === "33" ? "45" : "33"))}
              className="border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2 py-0.5 text-[9px] text-[var(--theme-text)] hover:border-[var(--theme-accent)]"
            >
              {rpm === "33" ? "33⅓ RPM" : "45 RPM"}
            </button>
          </motion.div>

          {/* Turntable Platter */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={
              opened
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.9, y: 20 }
            }
            transition={{ type: "spring", stiffness: 190, damping: 20, delay: 0.32 }}
            className="mt-7 flex flex-col items-center"
          >
            <div className="relative flex h-[258px] w-[284px] items-center justify-center rounded-2xl border border-white/10 bg-black/35 shadow-2xl backdrop-blur-md">
              {/* Strobe speed dots */}
              <div className="absolute left-3 top-3 flex items-center gap-1.5 font-mono text-[8px] uppercase text-[var(--theme-muted)]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isSpinning
                      ? "bg-[var(--theme-accent)] shadow-[0_0_8px_var(--theme-accent)]"
                      : "bg-white/20"
                  }`}
                />
                {isSpinning ? "SPINNING" : "PAUSED"}
              </div>

              {/* Spinning Vinyl Disc */}
              <div
                onClick={() => setIsSpinning((v) => !v)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setIsSpinning((v) => !v);
                }}
                className={`vinyl-spin relative flex h-[226px] w-[226px] cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#08080A] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.85)] ${
                  isSpinning ? "" : "vinyl-paused"
                }`}
                style={{
                  animationDuration: rpm === "45" ? "6s" : "13s",
                  backgroundImage:
                    "repeating-radial-gradient(circle at center, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 2px, transparent 5.5px)",
                }}
              >
                <div className="relative h-24 w-24 overflow-hidden rounded-full border-2 border-[var(--theme-accent)]/80 bg-[var(--theme-surface)] shadow-inner">
                  {activeMedia?.imageUrl || data.coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={activeMedia?.imageUrl || data.coverUrl || ""}
                      alt={data.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Disc3 className="h-8 w-8 text-[var(--theme-accent)]" />
                    </div>
                  )}
                  <span className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/35 bg-[#0D0D10]" />
                </div>
              </div>

              {/* Pivoting Tonearm */}
              <motion.div
                aria-hidden="true"
                animate={{ rotate: isSpinning ? 25 : -4 }}
                transition={{ type: "spring", stiffness: 120, damping: 16 }}
                style={{ transformOrigin: "top center" }}
                className="pointer-events-none absolute right-2.5 top-3 z-20 flex flex-col items-center"
              >
                <span className="h-7 w-7 rounded-full border border-white/25 bg-[#2A2A30] shadow-lg" />
                <span className="h-24 w-1 rounded-full bg-gradient-to-b from-white/75 to-white/35" />
                <span className="-mt-0.5 h-4 w-2.5 rounded-sm bg-[var(--theme-accent)] shadow-md" />
              </motion.div>
            </div>

            {/* Now Playing Bar */}
            <div className="mt-4 flex w-full items-center justify-between gap-3 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)]/85 px-3.5 py-2.5 backdrop-blur-md">
              <div className="flex min-w-0 items-center gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setIsSpinning((v) => !v)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--theme-accent)] text-[#0D0D10]"
                  aria-label={isSpinning ? "Jeda piringan" : "Putar piringan"}
                >
                  {isSpinning ? (
                    <Pause className="h-3.5 w-3.5" strokeWidth={2.2} />
                  ) : (
                    <Play className="h-3.5 w-3.5 translate-x-[0.5px]" strokeWidth={2.2} />
                  )}
                </motion.button>

                <div className="min-w-0">
                  <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-text)]">
                    {activeMedia?.caption || data.audioTitle || data.title}
                  </p>
                  <p className="truncate text-[10px] text-[var(--theme-muted)]">
                    Track {String(selectedTrackIdx + 1).padStart(2, "0")} ·{" "}
                    {data.audioArtist || data.location || "Side A"}
                  </p>
                </div>
              </div>

              <div className="flex h-4 shrink-0 items-end gap-[3px]" aria-hidden="true">
                {[0, 0.2, 0.4].map((delay, i) => (
                  <span
                    key={i}
                    className={`w-[3px] bg-[var(--theme-accent)] ${
                      isSpinning ? "wave-bar" : ""
                    }`}
                    style={{
                      height: "100%",
                      animationDelay: `${delay}s`,
                      transform: isSpinning ? undefined : "scaleY(0.28)",
                    }}
                  />
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.6, delay: 0.48 }}
            className="mt-6"
          >
            <h1
              className="text-[32px] font-semibold leading-tight tracking-tight text-[var(--theme-text)]"
              style={{ fontFamily: "var(--font-outfit)" }}
            >
              {data.title}
            </h1>
            {data.subtitle && (
              <p className="mt-2 text-xs leading-relaxed text-[var(--theme-muted)]">
                {data.subtitle}
              </p>
            )}
          </motion.div>
        </header>

        {/* ============================================================
            BABAK 2: 3D RECORD STORE LP CRATE (SLEEVE + PEEKING VINYL DISC!)
        ============================================================ */}
        {activeMedia && (
          <motion.section
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6 }}
            className="relative z-10 border-t border-[var(--theme-border)] bg-black/20 px-6 py-10"
          >
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                  Record Crate · Geser / Ketuk
                </p>
                <h2
                  className="mt-1 text-2xl font-semibold text-[var(--theme-text)]"
                  style={{ fontFamily: "var(--font-outfit)" }}
                >
                  LP Album Sleeves
                </h2>
              </div>
              <span className="font-mono text-[10px] text-[var(--theme-muted)]">
                {String(selectedTrackIdx + 1).padStart(2, "0")} /{" "}
                {String(data.mediaItems.length).padStart(2, "0")}
              </span>
            </div>

            {/* 3D Stacked Crate with Peeking Vinyl */}
            <div className="relative mt-6 flex h-[288px] items-center justify-start">
              {/* Back-most stacked sleeve */}
              {thirdMedia && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2 top-1 h-[228px] w-[228px] -rotate-3 overflow-hidden border border-white/10 bg-[var(--theme-surface)] opacity-35"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thirdMedia.imageUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              {/* Second stacked sleeve */}
              {nextMedia && (
                <button
                  type="button"
                  onClick={() => stepTrack(1)}
                  aria-label="Pilih LP berikutnya"
                  className="absolute left-4 top-3 h-[238px] w-[238px] rotate-2 overflow-hidden border border-white/15 bg-[var(--theme-surface)] opacity-60 transition-transform hover:translate-x-2"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={nextMedia.imageUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              )}

              {/* Peeking Vinyl Disc sliding out to the right of active sleeve */}
              <motion.div
                aria-hidden="true"
                animate={{ x: crateFlipped ? 18 : 66 }}
                transition={{ type: "spring", stiffness: 200, damping: 22 }}
                className="pointer-events-none absolute left-[138px] top-1/2 z-10 -translate-y-1/2"
              >
                <div
                  className={`vinyl-spin flex h-[214px] w-[214px] items-center justify-center rounded-full border border-white/15 bg-[#070709] shadow-2xl ${
                    isSpinning ? "" : "vinyl-paused"
                  }`}
                  style={{
                    animationDuration: rpm === "45" ? "6s" : "14s",
                    backgroundImage:
                      "repeating-radial-gradient(circle at center, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 2px, transparent 5px)",
                  }}
                >
                  <div className="h-16 w-16 rounded-full border border-[var(--theme-accent)]/60 bg-[var(--theme-accent)]/25" />
                </div>
              </motion.div>

              {/* Active Draggable & Flippable LP Jacket */}
              <motion.div
                key={activeMedia.id}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.45}
                onDragEnd={handleCrateDragEnd}
                initial={{ opacity: 0, x: 30, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                className="card-scene relative z-20 h-[248px] w-[248px] cursor-grab active:cursor-grabbing"
              >
                <motion.div
                  animate={{ rotateY: crateFlipped ? 180 : 0 }}
                  transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setCrateFlipped((v) => !v)}
                  className="card-3d relative h-full w-full"
                >
                  {/* Front Sleeve */}
                  <div className="card-face absolute inset-0 overflow-hidden border border-white/20 bg-[#141418] shadow-[0_24px_48px_-14px_rgba(0,0,0,0.85)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeMedia.imageUrl}
                      alt={activeMedia.caption || "LP Sleeve"}
                      draggable={false}
                      className="h-full w-full select-none object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
                    <span className="absolute left-2.5 top-2.5 rounded-sm bg-black/65 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-[var(--theme-accent)] backdrop-blur-sm">
                      {activeMedia.dateLabel || `SIDE B · 0${selectedTrackIdx + 1}`}
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 font-mono text-[8px] uppercase text-white backdrop-blur-sm">
                      <RotateCw className="h-2.5 w-2.5" />
                      Liner Note
                    </span>
                    <p
                      className="absolute bottom-2.5 left-2.5 right-24 truncate text-sm font-medium text-white"
                      style={{ fontFamily: "var(--font-outfit)" }}
                    >
                      {activeMedia.caption}
                    </p>
                  </div>

                  {/* Rear Sleeve Liner Note */}
                  <div
                    className="card-face absolute inset-0 flex flex-col justify-between border border-[var(--theme-accent)]/40 bg-[var(--theme-bg)] p-4 shadow-2xl"
                    style={{ transform: "rotateY(180deg)" }}
                  >
                    <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                      <span>{activeMedia.dateLabel || "LINER NOTE"}</span>
                      <span>33⅓ RPM</span>
                    </div>
                    <div className="my-auto">
                      <h3
                        className="text-base font-semibold text-[var(--theme-text)]"
                        style={{ fontFamily: "var(--font-outfit)" }}
                      >
                        {activeMedia.caption}
                      </h3>
                      <p className="mt-2 text-xs leading-[1.7] text-[var(--theme-muted)]">
                        {activeMedia.storyBehind ||
                          "Catatan di balik track kenangan ini."}
                      </p>
                    </div>
                    <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
                      Ketuk untuk balik ke cover LP
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            </div>

            {/* Crate Controls */}
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepTrack(-1)}
                  className="inline-flex items-center gap-1 border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 py-1.5 font-mono text-[9px] uppercase text-[var(--theme-text)] hover:border-[var(--theme-accent)]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev LP
                </button>
                <button
                  type="button"
                  onClick={() => stepTrack(1)}
                  className="inline-flex items-center gap-1 border border-[var(--theme-accent)] bg-[var(--theme-accent)] px-3 py-1.5 font-mono text-[9px] font-bold uppercase text-[#0D0D10]"
                >
                  Next LP
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => toggleLike(activeMedia.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--theme-border)] px-3 py-1.5 font-mono text-[9px] uppercase text-[var(--theme-accent)]"
              >
                <Heart
                  className={`h-3 w-3 ${
                    likedIds.has(activeMedia.id) ? "fill-current" : ""
                  }`}
                />
                {likedIds.has(activeMedia.id) ? "Favorit" : "Suka"}
              </button>
            </div>
          </motion.section>
        )}

        {/* ============================================================
            BABAK 3: RETRO CASSETTE MIXTAPE PHOTO CARDS (HORIZONTAL TAPE DECK)
        ============================================================ */}
        {data.mediaItems.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6 }}
            className="relative z-10 border-t border-[var(--theme-border)] py-9"
          >
            <div className="mb-4 flex items-end justify-between px-6">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                  Cassette Mixtape · {data.mediaItems.length} Tapes
                </p>
                <h2
                  className="mt-1 text-xl font-semibold text-[var(--theme-text)]"
                  style={{ fontFamily: "var(--font-outfit)" }}
                >
                  Kaset Kenangan
                </h2>
              </div>
              <span className="font-mono text-[9px] uppercase text-[var(--theme-muted)]">
                Geser →
              </span>
            </div>

            <div className="flex gap-3.5 overflow-x-auto px-6 pb-2">
              {data.mediaItems.map((item, idx) => {
                const isLoaded = idx === selectedTrackIdx;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => openLightbox(idx)}
                    className={`relative w-[224px] shrink-0 overflow-hidden rounded-xl border p-2.5 text-left transition-colors ${
                      isLoaded
                        ? "border-[var(--theme-accent)] bg-[var(--theme-surface)] shadow-[0_14px_30px_-14px_rgba(200,169,126,0.35)]"
                        : "border-white/15 bg-[#16161B]"
                    }`}
                  >
                    {/* Cassette Top Sticker Strip */}
                    <div className="flex items-center justify-between rounded-t-md bg-[#F4EFE6] px-2.5 py-1.5 text-[#141416]">
                      <span className="truncate font-mono text-[9px] font-bold uppercase">
                        {item.caption || `Tape ${idx + 1}`}
                      </span>
                      <span className="ml-2 shrink-0 rounded-sm bg-[#141416] px-1.5 py-0.5 font-mono text-[7px] text-[#F4EFE6]">
                        C-90
                      </span>
                    </div>

                    {/* Photo inside Transparent Cassette Window + Dual Reels */}
                    <div className="relative mt-1.5 aspect-[16/9.5] w-full overflow-hidden rounded-md border border-white/15 bg-black">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.caption || `Kaset ${idx + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover brightness-90"
                      />
                      {/* Dual spinning tape hubs */}
                      <div className="pointer-events-none absolute inset-x-4 top-1/2 flex -translate-y-1/2 items-center justify-between">
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white/80 bg-black/55 backdrop-blur-xs ${
                            isLoaded && isSpinning ? "vinyl-spin" : ""
                          }`}
                          style={{ animationDuration: "5s" }}
                        >
                          <span className="h-2.5 w-2.5 rounded-full border border-dashed border-white/90" />
                        </span>
                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white/80 bg-black/55 backdrop-blur-xs ${
                            isLoaded && isSpinning ? "vinyl-spin" : ""
                          }`}
                          style={{ animationDuration: "5s" }}
                        >
                          <span className="h-2.5 w-2.5 rounded-full border border-dashed border-white/90" />
                        </span>
                      </div>
                    </div>

                    {/* Trapezoid Cassette Bottom Head */}
                    <div className="mt-2 flex items-center justify-between px-1 font-mono text-[8px] uppercase text-[var(--theme-muted)]">
                      <span>SIDE {idx % 2 === 0 ? "A" : "B"} · {String(idx + 1).padStart(2, "0")}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
                        <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
                      </div>
                      <span className="text-[var(--theme-accent)]">
                        {item.dateLabel || "PLAY"}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* ============================================================
            BABAK 4: INTERACTIVE 5-BAND EQUALIZER + SIDE A LINER NOTES
        ============================================================ */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.6 }}
          className="relative z-10 border-t border-[var(--theme-border)] bg-[var(--theme-surface)]/45 px-6 py-10"
        >
          {/* Equalizer Mood Panel */}
          <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-bg)]/85 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                <Sliders className="h-3 w-3" />
                Analog EQ · {EQ_PRESETS[eqPreset].label}
              </span>
              <div className="flex gap-1">
                {(Object.keys(EQ_PRESETS) as EqPresetKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setEqPreset(key)}
                    className={`px-2 py-0.5 font-mono text-[8px] uppercase transition-colors ${
                      eqPreset === key
                        ? "bg-[var(--theme-accent)] font-bold text-[#0D0D10]"
                        : "border border-[var(--theme-border)] text-[var(--theme-muted)]"
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex h-12 items-end justify-between gap-2 px-1">
              {EQ_PRESETS[eqPreset].bars.map((val, idx) => (
                <div
                  key={idx}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                >
                  <motion.div
                    animate={{ height: `${val}%` }}
                    transition={{ type: "spring", stiffness: 220, damping: 18 }}
                    className="w-full rounded-t-sm bg-gradient-to-t from-[var(--theme-accent)]/40 to-[var(--theme-accent)]"
                  />
                  <span className="font-mono text-[7px] text-[var(--theme-muted)]">
                    {["60Hz", "250Hz", "1kHz", "4kHz", "12kHz"][idx]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Folded Liner Notes Insert */}
          {(data.letterHeading || paragraphs.length > 0) && (
            <div className="mt-5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)]/80 p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--theme-accent)]">
                  {data.letterHeading || "SIDE A — LINER NOTES"}
                </p>
                <button
                  type="button"
                  onClick={() => setLinerOpen((v) => !v)}
                  className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--theme-text)] underline underline-offset-4"
                >
                  {linerOpen ? "Tutup" : "Buka Insert"}
                </button>
              </div>
              <div className="mt-3.5 space-y-3 text-xs leading-[1.85] text-[var(--theme-muted)]">
                {(linerOpen ? paragraphs : paragraphs.slice(0, 1)).map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              {data.letterSender && (
                <p className="mt-4 border-t border-[var(--theme-border)] pt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                  PRODUCED BY — {data.letterSender}
                </p>
              )}
            </div>
          )}
        </motion.section>

        {/* ============================================================
            BABAK 5: PACKAGING WALL (CD JEWEL CASE, PICTURE DISC, GATEFOLD, TICKET STUB)
        ============================================================ */}
        {data.mediaItems.length > 0 && (
          <section className="relative z-10 border-t border-[var(--theme-border)] px-6 py-11">
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                  Discography · {filteredItems.length} / {data.mediaItems.length}
                </p>
                <h2
                  className="mt-1 text-2xl font-semibold text-[var(--theme-text)]"
                  style={{ fontFamily: "var(--font-outfit)" }}
                >
                  Koleksi Rilisan
                </h2>
              </div>

              {/* Packaging vs Tracklist toggle */}
              <div className="flex border border-[var(--theme-border)] bg-[var(--theme-surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => setWallView("PACKAGING")}
                  className={`inline-flex items-center gap-1 px-2 py-1 font-mono text-[8px] uppercase ${
                    wallView === "PACKAGING"
                      ? "bg-[var(--theme-accent)] font-bold text-[#0D0D10]"
                      : "text-[var(--theme-muted)]"
                  }`}
                >
                  <LayoutGrid className="h-3 w-3" />
                  Kaset/CD
                </button>
                <button
                  type="button"
                  onClick={() => setWallView("TRACKLIST")}
                  className={`inline-flex items-center gap-1 px-2 py-1 font-mono text-[8px] uppercase ${
                    wallView === "TRACKLIST"
                      ? "bg-[var(--theme-accent)] font-bold text-[#0D0D10]"
                      : "text-[var(--theme-muted)]"
                  }`}
                >
                  <ListMusic className="h-3 w-3" />
                  Tracklist
                </button>
              </div>
            </div>

            {/* Filter Favorite Bar */}
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyLiked(false)}
                className={`rounded-full border px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] ${
                  !onlyLiked
                    ? "border-[var(--theme-accent)] bg-[var(--theme-accent)] font-bold text-[#0D0D10]"
                    : "border-[var(--theme-border)] text-[var(--theme-muted)]"
                }`}
              >
                Semua ({data.mediaItems.length})
              </button>
              <button
                type="button"
                onClick={() => setOnlyLiked(true)}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] ${
                  onlyLiked
                    ? "border-[var(--theme-accent)] bg-[var(--theme-accent)] font-bold text-[#0D0D10]"
                    : "border-[var(--theme-border)] text-[var(--theme-muted)]"
                }`}
              >
                <Heart className="h-2.5 w-2.5 fill-current" />
                Disukai ({likedIds.size})
              </button>
            </div>

            {filteredItems.length === 0 ? (
              <p className="py-10 text-center font-mono text-xs text-[var(--theme-muted)]">
                Ketuk ikon hati di salah satu rilisan untuk menyimpannya ke favorit.
              </p>
            ) : wallView === "TRACKLIST" ? (
              <div className="mt-5 divide-y divide-[var(--theme-border)] border border-[var(--theme-border)] bg-[var(--theme-surface)]/45">
                {filteredItems.map(({ item, originalIdx }) => {
                  const active = originalIdx === selectedTrackIdx;
                  const liked = likedIds.has(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-3 px-3 py-2.5 transition-colors ${
                        active ? "bg-[var(--theme-accent)]/15" : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => openLightbox(originalIdx)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-sm border border-white/15 bg-black">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.caption || "Track"}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-[var(--theme-text)]">
                            {item.caption || `Track ${originalIdx + 1}`}
                          </p>
                          <p className="font-mono text-[8px] uppercase text-[var(--theme-accent)]">
                            {String(originalIdx + 1).padStart(2, "0")} ·{" "}
                            {item.dateLabel || "SIDE B"}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleLike(item.id)}
                        aria-label="Sukai track"
                        className="p-1 text-[var(--theme-accent)]"
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${liked ? "fill-current" : "opacity-40"}`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3.5">
                {filteredItems.map(({ item, originalIdx }, idx) => {
                  const styleType = idx % 4; // 4 bentuk packaging musik berbeda!
                  const liked = likedIds.has(item.id);
                  const trackNo = String(originalIdx + 1).padStart(2, "0");

                  // STYLE 0: Transparent CD Jewel Case (ridged plastic spine + glossy sheen)
                  if (styleType === 0) {
                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 22 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={{ duration: 0.5 }}
                        className="col-span-1 flex flex-col justify-between rounded-sm border border-white/20 bg-white/[0.04] p-1.5 shadow-lg"
                      >
                        <button
                          type="button"
                          onClick={() => openLightbox(originalIdx)}
                          className="group relative grid aspect-square w-full grid-cols-[14px_1fr] overflow-hidden rounded-[2px] border border-white/25 bg-black"
                        >
                          {/* Clear plastic ridged CD spine */}
                          <div
                            aria-hidden="true"
                            className="h-full border-r border-white/25 bg-white/10"
                            style={{
                              backgroundImage:
                                "repeating-linear-gradient(to bottom, rgba(255,255,255,0.28) 0px, rgba(255,255,255,0.28) 1px, transparent 1px, transparent 4px)",
                            }}
                          />
                          <div className="relative h-full w-full overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.imageUrl}
                              alt={item.caption || `CD ${trackNo}`}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            {/* Specular CD case reflection */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/25"
                            />
                            <span className="absolute right-1.5 top-1.5 rounded-xs bg-black/65 px-1.5 py-0.5 font-mono text-[7px] uppercase text-white">
                              CD.{trackNo}
                            </span>
                          </div>
                        </button>
                        <div className="mt-2 flex items-center justify-between gap-1 px-0.5">
                          <p className="truncate text-[11px] font-medium text-[var(--theme-text)]">
                            {item.caption}
                          </p>
                          <button
                            type="button"
                            onClick={() => toggleLike(item.id)}
                            aria-label="Sukai CD"
                            className="shrink-0 text-[var(--theme-accent)]"
                          >
                            <Heart
                              className={`h-3 w-3 ${liked ? "fill-current" : "opacity-40"}`}
                            />
                          </button>
                        </div>
                      </motion.article>
                    );
                  }

                  // STYLE 1: Circular Picture-Disc Vinyl Record Card
                  if (styleType === 1) {
                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 22 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={{ duration: 0.5, delay: 0.05 }}
                        className="col-span-1 flex flex-col items-center justify-between rounded-xl border border-white/15 bg-black/40 p-2.5 shadow-lg"
                      >
                        <button
                          type="button"
                          onClick={() => openLightbox(originalIdx)}
                          className="group relative aspect-square w-[92%] overflow-hidden rounded-full border-2 border-white/25 bg-black shadow-xl"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.caption || `Disc ${trackNo}`}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:rotate-12 group-hover:scale-105"
                          />
                          {/* Subtle vinyl grooves over picture disc */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-full"
                            style={{
                              backgroundImage:
                                "repeating-radial-gradient(circle at center, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 1px, transparent 2px, transparent 6px)",
                            }}
                          />
                          {/* Center spindle hole */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--theme-accent)] bg-[#0D0D10]"
                          />
                        </button>
                        <div className="mt-2 flex w-full items-center justify-between gap-1">
                          <div className="min-w-0">
                            <p className="font-mono text-[7px] uppercase text-[var(--theme-accent)]">
                              DISC #{trackNo}
                            </p>
                            <p className="truncate text-[11px] text-[var(--theme-text)]">
                              {item.caption}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleLike(item.id)}
                            aria-label="Sukai Picture Disc"
                            className="shrink-0 text-[var(--theme-accent)]"
                          >
                            <Heart
                              className={`h-3 w-3 ${liked ? "fill-current" : "opacity-40"}`}
                            />
                          </button>
                        </div>
                      </motion.article>
                    );
                  }

                  // STYLE 2: Wide Gatefold Double-LP Card (col-span-2 with center fold crease)
                  if (styleType === 2) {
                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 22 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={{ duration: 0.55 }}
                        className="col-span-2 overflow-hidden rounded-lg border border-white/20 bg-[var(--theme-surface)] shadow-xl"
                      >
                        <button
                          type="button"
                          onClick={() => openLightbox(originalIdx)}
                          className="group relative block aspect-[16/9] w-full overflow-hidden bg-black text-left"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.caption || `Gatefold ${trackNo}`}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                          {/* Center vertical gatefold spine crease */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-1/2 w-4 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/55 to-transparent"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                          <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2 text-white">
                            <div className="min-w-0">
                              <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-[var(--theme-accent)]">
                                GATEFOLD LP · {item.dateLabel || `TRK ${trackNo}`}
                              </span>
                              <p
                                className="truncate text-base font-medium"
                                style={{ fontFamily: "var(--font-outfit)" }}
                              >
                                {item.caption}
                              </p>
                            </div>
                          </div>
                        </button>
                        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                          <p className="line-clamp-1 text-[11px] text-[var(--theme-muted)]">
                            {item.storyBehind || "Ketuk gatefold untuk membaca cerita penuh."}
                          </p>
                          <button
                            type="button"
                            onClick={() => toggleLike(item.id)}
                            aria-label="Sukai Gatefold"
                            className="shrink-0 text-[var(--theme-accent)]"
                          >
                            <Heart
                              className={`h-3.5 w-3.5 ${liked ? "fill-current" : "opacity-45"}`}
                            />
                          </button>
                        </div>
                      </motion.article>
                    );
                  }

                  // STYLE 3: Concert Backstage Pass / Ticket Stub Card (col-span-2)
                  return (
                    <motion.article
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 22 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{ duration: 0.55 }}
                      className="col-span-2 relative flex overflow-hidden rounded-lg border border-[var(--theme-accent)]/40 bg-[var(--theme-surface)] shadow-lg"
                    >
                      {/* Ticket side notches */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border border-[var(--theme-accent)]/40 bg-[var(--theme-bg)]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border border-[var(--theme-accent)]/40 bg-[var(--theme-bg)]"
                      />

                      <button
                        type="button"
                        onClick={() => openLightbox(originalIdx)}
                        className="group relative h-[112px] w-[124px] shrink-0 overflow-hidden bg-black"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.imageUrl}
                          alt={item.caption || `Pass ${trackNo}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>

                      <div className="flex min-w-0 flex-1 flex-col justify-between border-l border-dashed border-[var(--theme-accent)]/45 px-3.5 py-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.16em] text-[var(--theme-accent)]">
                            <Ticket className="h-3 w-3" />
                            PASS #{trackNo}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleLike(item.id)}
                            aria-label="Sukai tiket"
                            className="text-[var(--theme-accent)]"
                          >
                            <Heart
                              className={`h-3.5 w-3.5 ${liked ? "fill-current" : "opacity-45"}`}
                            />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => openLightbox(originalIdx)}
                          className="text-left"
                        >
                          <p
                            className="truncate text-sm font-semibold text-[var(--theme-text)]"
                            style={{ fontFamily: "var(--font-outfit)" }}
                          >
                            {item.caption}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-[10px] text-[var(--theme-muted)]">
                            {item.storyBehind || item.dateLabel}
                          </p>
                        </button>
                        <div className="flex items-center justify-between font-mono text-[8px] uppercase text-[var(--theme-muted)]">
                          <span>{item.dateLabel || "LIVE SESSION"}</span>
                          <span className="tracking-[0.22em]">|||| ||| ||</span>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Buku Tamu & Footer */}
        {data.showGuestbook && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6 }}
          >
            <GuestbookPanel
              capsuleId={data.id}
              initialWishes={data.wishes}
              isDemo={isDemo}
            />
          </motion.div>
        )}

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
                Vinyl &amp; Mixtape Edition · Kenangin NFC
              </p>
            </div>
            <EditPinModal capsuleId={data.id} isDemo={isDemo} />
          </div>
        </footer>
      </div>

      {/* 3D Vinyl Sleeve Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-5 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[350px]"
            >
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase text-white">
                <span>
                  TRACK {String((lightboxIdx ?? 0) + 1).padStart(2, "0")} /{" "}
                  {String(data.mediaItems.length).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  className="p-1 text-white/75 hover:text-white"
                  aria-label="Tutup"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="card-scene h-[390px] w-full">
                <motion.div
                  animate={{ rotateY: lightboxFlipped ? 180 : 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setLightboxFlipped((v) => !v)}
                  className="card-3d relative h-full w-full cursor-pointer"
                >
                  <div className="card-face absolute inset-0 flex flex-col border border-white/20 bg-[#141418] p-3 text-white shadow-2xl">
                    <div className="aspect-square w-full overflow-hidden bg-black">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={lightboxItem.imageUrl}
                        alt={lightboxItem.caption || "Sleeve"}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="mt-3 flex flex-1 items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p
                          className="truncate text-base font-medium"
                          style={{ fontFamily: "var(--font-outfit)" }}
                        >
                          {lightboxItem.caption}
                        </p>
                        <p className="font-mono text-[8px] uppercase text-[var(--theme-accent)]">
                          {lightboxItem.dateLabel || "VINYL EDITION"}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 border border-white/25 px-2 py-1 font-mono text-[9px] uppercase">
                        <RotateCw className="h-2.5 w-2.5" />
                        Lirik
                      </span>
                    </div>
                  </div>

                  <div
                    className="card-face absolute inset-0 flex flex-col justify-between border border-[var(--theme-accent)]/40 bg-[#101014] p-6 text-white shadow-2xl"
                    style={{ transform: "rotateY(180deg)" }}
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--theme-accent)]">
                      {lightboxItem.dateLabel || "LINER NOTES"}
                    </span>
                    <div className="my-auto">
                      <h3
                        className="text-xl font-semibold"
                        style={{ fontFamily: "var(--font-outfit)" }}
                      >
                        {lightboxItem.caption}
                      </h3>
                      <p className="mt-3 text-xs leading-[1.85] text-white/75">
                        {lightboxItem.storyBehind ||
                          "Tidak ada catatan lirik untuk track ini."}
                      </p>
                    </div>
                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/50">
                      Ketuk untuk kembali ke cover
                    </span>
                  </div>
                </motion.div>
              </div>

              <div className="mt-4 flex items-center justify-between font-mono">
                <button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  className="inline-flex items-center gap-1 border border-white/25 bg-white/10 px-3.5 py-1.5 text-[10px] uppercase text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  className="inline-flex items-center gap-1 border border-white/25 bg-white/10 px-3.5 py-1.5 text-[10px] uppercase text-white"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AmbientAudioPlayer
        ref={audioRef}
        sourceType={data.audioSourceType}
        audioUrl={data.audioUrl}
        audioTitle={data.audioTitle}
        audioArtist={data.audioArtist}
        embedded={embedded}
      />
    </DesktopAmbientFrame>
  );
}
