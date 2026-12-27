"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  MailOpen,
  RotateCw,
  Sparkles,
  Stamp,
  Star,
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

interface PastelGlassThemeProps {
  data: CapsulePublicData;
  isDemo?: boolean;
  embedded?: boolean;
}

function ButterflySvg({
  className,
  color = "#4B9CE2",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M17.5 14C13 6 4 2 2 8.5C0.5 13 6.5 17 11.5 16.5C7 18.5 5 24 9.5 25.5C13.5 26.8 16.5 21 17.5 16.5Z"
        fill={color}
        fillOpacity="0.9"
      />
      <path
        d="M18.5 14C23 6 32 2 34 8.5C35.5 13 29.5 17 24.5 16.5C29 18.5 31 24 26.5 25.5C22.5 26.8 19.5 21 18.5 16.5Z"
        fill={color}
        fillOpacity="0.74"
      />
      <rect x="17.2" y="9" width="1.6" height="12" rx="0.8" fill="#1E1C1A" />
    </svg>
  );
}

const WILDFLOWERS = [
  { x: 14, h: 112, petal: "#E85D75", center: "#FFD166", delay: 0 },
  { x: 34, h: 148, petal: "#F48FB1", center: "#FFF3B0", delay: 0.08 },
  { x: 56, h: 126, petal: "#FFB703", center: "#FB8500", delay: 0.14 },
  { x: 76, h: 162, petal: "#C77DFF", center: "#FFE66D", delay: 0.05 },
  { x: 96, h: 132, petal: "#FF6B6B", center: "#FFD166", delay: 0.18 },
  { x: 118, h: 152, petal: "#F77F00", center: "#FFF3B0", delay: 0.1 },
  { x: 140, h: 120, petal: "#9D4EDD", center: "#FFD166", delay: 0.22 },
  { x: 162, h: 142, petal: "#FF8FA3", center: "#FFF3B0", delay: 0.12 },
];

const NIGHT_FLOWERS = [
  { color: "#F6F3EB", center: "#F5B841", size: 42 },
  { color: "#9C89E8", center: "#F7D060", size: 46 },
  { color: "#E85D3F", center: "#3A1F18", size: 54 },
  { color: "#F4C95D", center: "#C87D1B", size: 38 },
  { color: "#F2A6B3", center: "#F6D55C", size: 50 },
  { color: "#B084E8", center: "#FFE169", size: 52 },
  { color: "#CFE0C3", center: "#F4E285", size: 44 },
  { color: "#F29CA3", center: "#FFD166", size: 48 },
];

const BURST_PARTICLES = [
  { x: -48, y: -36, r: -22, c: "#F4A6B8" },
  { x: 46, y: -40, r: 20, c: "#FFD166" },
  { x: -26, y: -58, r: -10, c: "#6EC1FF" },
  { x: 28, y: -54, r: 16, c: "#C77DFF" },
  { x: 0, y: -64, r: 8, c: "#FF8FA3" },
  { x: -62, y: -16, r: -28, c: "#FFE169" },
  { x: 60, y: -14, r: 24, c: "#F29CA3" },
];

function BirthdayCakeWidget() {
  const [lit, setLit] = useState<[boolean, boolean, boolean]>([true, true, true]);
  const [burstKey, setBurstKey] = useState(0);

  const allOut = !lit[0] && !lit[1] && !lit[2];

  function toggleCandle(index: 0 | 1 | 2) {
    setLit((prev) => {
      if (!prev[index]) return prev;
      const next: [boolean, boolean, boolean] = [...prev];
      next[index] = false;
      if (!next[0] && !next[1] && !next[2]) {
        setBurstKey((k) => k + 1);
      }
      return next;
    });
  }

  function blowAll() {
    setLit([false, false, false]);
    setBurstKey((k) => k + 1);
  }

  function relight() {
    setLit([true, true, true]);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden border border-black/10 bg-[#FCF9F3] px-5 py-9 text-center text-[#252321]"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--theme-accent)]">
        Momen Tiup Lilin
      </p>
      <h3 className="mt-1.5 font-hand text-3xl text-[#22201E]">
        {allOut ? "Yeay! Semoga harapanmu terkabul ✨" : "Make a wish & tiup lilinnya!"}
      </h3>
      <p className="mt-1 text-[11px] text-[#6B645C]">
        {allOut
          ? "Simpan doa terbaikmu di buku tamu di bawah ya."
          : "Ketuk setiap api lilin untuk meniupnya"}
      </p>

      {/* Cake Visual */}
      <div className="relative mx-auto mt-8 flex h-[150px] w-[200px] flex-col items-center justify-end">
        {/* Confetti / Sparkle Burst when all candles blown out */}
        <div
          key={`cake-burst-${burstKey}`}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-8 z-20 -translate-x-1/2"
        >
          {allOut &&
            burstKey > 0 &&
            BURST_PARTICLES.map((p, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 1, scale: 0.4, x: 0, y: 0 }}
                animate={{ opacity: 0, scale: 1.25, x: p.x, y: p.y, rotate: p.r }}
                transition={{ duration: 1.05, ease: "easeOut" }}
                className="absolute"
                style={{ color: p.c }}
              >
                <Sparkles className="h-4 w-4" />
              </motion.span>
            ))}
        </div>

        {/* 3 Interactive Candles */}
        <div className="relative z-10 flex items-end justify-center gap-6 -mb-1">
          {([0, 1, 2] as const).map((idx) => {
            const isLit = lit[idx];
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleCandle(idx)}
                aria-label={isLit ? `Tiup lilin ${idx + 1}` : `Lilin ${idx + 1} sudah padam`}
                className="group relative flex flex-col items-center focus:outline-none"
              >
                {/* Flame or smoke puff */}
                <div className="flex h-7 w-5 items-end justify-center">
                  {isLit ? (
                    <motion.span
                      animate={{
                        scaleY: [1, 1.18, 0.92, 1.12, 1],
                        scaleX: [1, 0.92, 1.08, 0.95, 1],
                        y: [0, -2, 0],
                      }}
                      transition={{
                        duration: 1.1 + idx * 0.15,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="text-[#F59E0B] drop-shadow-[0_0_8px_rgba(245,158,11,0.85)]"
                    >
                      <Flame className="h-6 w-6 fill-[#FBBF24] text-[#EA580C]" />
                    </motion.span>
                  ) : (
                    <motion.span
                      initial={{ opacity: 0.85, y: 0, scale: 0.6 }}
                      animate={{ opacity: 0, y: -20, scale: 1.4 }}
                      transition={{ duration: 0.9, ease: "easeOut" }}
                      className="h-2.5 w-2.5 rounded-full bg-black/25 blur-[1px]"
                    />
                  )}
                </div>

                {/* Candle Stick */}
                <div
                  className="h-10 w-3 rounded-t-sm border border-black/10"
                  style={{
                    background:
                      idx === 1
                        ? "repeating-linear-gradient(45deg, #F4A6B8, #F4A6B8 4px, #FFFFFF 4px, #FFFFFF 8px)"
                        : "repeating-linear-gradient(45deg, #A9D6E5, #A9D6E5 4px, #FFFFFF 4px, #FFFFFF 8px)",
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Cake Top Tier */}
        <div className="relative h-9 w-[124px] rounded-t-lg border border-black/10 bg-[#F9DCE2]">
          <div className="absolute inset-x-0 top-0 h-3 rounded-t-lg bg-white/85" />
          <div className="absolute left-3 top-2.5 h-3 w-2.5 rounded-b-full bg-white/85" />
          <div className="absolute left-12 top-2.5 h-4 w-2.5 rounded-b-full bg-white/85" />
          <div className="absolute right-5 top-2.5 h-3.5 w-2.5 rounded-b-full bg-white/85" />
        </div>

        {/* Cake Bottom Tier */}
        <div className="relative -mt-0.5 h-11 w-[166px] rounded-t-md border border-black/10 bg-[#F4C4CE]">
          <div className="absolute inset-x-0 top-0 h-3 rounded-t-md bg-white/80" />
          <div className="flex h-full items-end justify-around pb-2">
            <span className="h-2 w-2 rounded-full bg-[#FFD166]" />
            <span className="h-2 w-2 rounded-full bg-[#C77DFF]" />
            <span className="h-2 w-2 rounded-full bg-[#6EC1FF]" />
            <span className="h-2 w-2 rounded-full bg-[#FFD166]" />
            <span className="h-2 w-2 rounded-full bg-[#C77DFF]" />
          </div>
        </div>

        {/* Plate */}
        <div className="h-2.5 w-[192px] rounded-full bg-[#E5DDD2] shadow-sm" />
      </div>

      {/* Action Chip */}
      <div className="mt-6">
        {!allOut ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={blowAll}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--theme-accent)] bg-[var(--theme-accent)]/12 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-accent)] hover:bg-[var(--theme-accent)] hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Tiup Semua Lilin
          </motion.button>
        ) : (
          <button
            type="button"
            onClick={relight}
            className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B645C] underline underline-offset-4 hover:text-[#22201E]"
          >
            Nyalakan Lagi
          </button>
        )}
      </div>
    </motion.div>
  );
}

export function PastelGlassTheme({
  data,
  isDemo = false,
  embedded = false,
}: PastelGlassThemeProps) {
  const [selectedPaletteId, setSelectedPaletteId] = useState(data.colorPalette);
  const [opened, setOpened] = useState(embedded);
  const [letterModalOpen, setLetterModalOpen] = useState(false);
  const [vinylSpinning, setVinylSpinning] = useState(true);
  const [loveCount, setLoveCount] = useState(0);
  const [loveBurstId, setLoveBurstId] = useState(0);

  const [bookPage, setBookPage] = useState(0);
  const [bookDirection, setBookDirection] = useState<1 | -1>(1);
  const [bookPhotoFlipped, setBookPhotoFlipped] = useState(false);

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [lightboxFlipped, setLightboxFlipped] = useState(false);
  const [favIds, setFavIds] = useState<Set<string>>(() => new Set());
  const [wallFilter, setWallFilter] = useState<"ALL" | "FAV">("ALL");

  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const audioRef = useRef<AmbientAudioHandle | null>(null);

  useEffect(() => {
    setSelectedPaletteId(data.colorPalette);
  }, [data.colorPalette]);

  const palette = getThemePalette("PASTEL_GLASS", selectedPaletteId);
  const palettes = THEME_REGISTRY.PASTEL_GLASS.palettes;

  const ginghamTint =
    palette.id === "blush-rose"
      ? "rgba(235, 174, 188, 0.22)"
      : palette.id === "lavender-mist"
      ? "rgba(181, 160, 224, 0.22)"
      : "rgba(154, 204, 195, 0.24)";

  // Scroll-linked progress & hero parallax (active in standalone mode)
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const polaroidY = useTransform(heroScroll, [0, 1], [0, embedded ? 0 : 38]);
  const polaroidRotate = useTransform(
    heroScroll,
    [0, 1],
    [1.8, embedded ? 1.8 : -2.2]
  );

  useEffect(() => {
    if (isDemo) return;
    void fetch(`/api/capsules/${data.id}/view`, { method: "POST" }).catch(() => {});
  }, [data.id, isDemo]);

  function handleOpen() {
    if (!embedded) {
      window.scrollTo({ top: 0 });
    }
    setOpened(true);
    setVinylSpinning(true);
    audioRef.current?.startPlayback();
  }

  function handleLoveTap() {
    setLoveCount((c) => c + 1);
    setLoveBurstId((k) => k + 1);
  }

  function toggleFav(itemId: string) {
    setFavIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  }

  function flipBook(delta: 1 | -1) {
    if (data.mediaItems.length <= 1) return;
    setBookPhotoFlipped(false);
    setBookDirection(delta);
    setBookPage(
      (prev) =>
        (prev + delta + data.mediaItems.length) % data.mediaItems.length
    );
  }

  function openLightbox(idx: number) {
    setLightboxIdx(idx);
    setLightboxFlipped(false);
  }

  function stepLightbox(delta: -1 | 1) {
    if (lightboxIdx === null || data.mediaItems.length === 0) return;
    setLightboxFlipped(false);
    setLightboxIdx(
      (lightboxIdx + delta + data.mediaItems.length) % data.mediaItems.length
    );
  }

  const paragraphs = (data.letterBody || "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const safeBookIdx =
    data.mediaItems.length > 0
      ? ((bookPage % data.mediaItems.length) + data.mediaItems.length) %
        data.mediaItems.length
      : 0;
  const activeBookItem = data.mediaItems[safeBookIdx] ?? null;
  const highlightPhotos =
    data.mediaItems.length >= 3
      ? data.mediaItems.slice(-3)
      : data.coverUrl
      ? [{ id: "cover", imageUrl: data.coverUrl, caption: data.title }]
      : [];

  const filteredWallItems = data.mediaItems
    .map((item, originalIdx) => ({ item, originalIdx }))
    .filter(({ item }) => (wallFilter === "ALL" ? true : favIds.has(item.id)));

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

      {/* Subtle Scroll Progress Ribbon (standalone) */}
      {!embedded && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-40 mx-auto h-[3px] w-full max-w-[430px] bg-transparent">
          <motion.div
            style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
            className="h-full w-full bg-[var(--theme-accent)]"
          />
        </div>
      )}

      <div
        ref={rootRef}
        className="relative overflow-x-clip pb-20"
        style={
          {
            "--gingham-tint": ginghamTint,
            fontFamily: "var(--font-dmsans)",
          } as CSSProperties
        }
      >
        {/* Demo Palette Switcher */}
        {isDemo && !embedded && (
          <div className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[var(--theme-border)] bg-[var(--theme-bg)]/90 px-4 py-2.5 backdrop-blur-md">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
              Demo · Birthday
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
                        : "border-[var(--theme-border)] bg-white/60 text-[var(--theme-muted)]"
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
            BABAK 1: GINGHAM HERO + BUTTERFLIES + SPINNING VINYL + POLAROID
        ============================================================ */}
        <header
          ref={heroRef}
          className="gingham-bg relative overflow-hidden px-5 pt-7 pb-10"
        >
          {/* Corner Spinning Vinyl Disc */}
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.6, rotate: -60 }}
            animate={
              opened
                ? { opacity: 1, scale: 1, rotate: 0 }
                : { opacity: 0, scale: 0.6, rotate: -60 }
            }
            transition={{ type: "spring", stiffness: 200, damping: 18, delay: 0.3 }}
            onClick={() => setVinylSpinning((v) => !v)}
            title="Putar / Jeda Piringan"
            className="absolute -right-5 top-5 z-20 flex h-24 w-24 items-center justify-center rounded-full bg-[#121212] shadow-lg"
          >
            <div
              className={`vinyl-spin flex h-full w-full items-center justify-center rounded-full ${
                vinylSpinning ? "" : "vinyl-paused"
              }`}
              style={{
                backgroundImage:
                  "repeating-radial-gradient(circle at center, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 2px, transparent 5px)",
              }}
            >
              <div className="h-9 w-9 overflow-hidden rounded-full border border-white/40 bg-[#FAF8F5]">
                {data.coverUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.coverUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
            </div>
          </motion.button>

          {/* Eyebrow */}
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--theme-accent)]"
          >
            {data.occasion}
          </motion.p>

          {/* Calligraphic Title + Floating Butterflies */}
          <div className="relative mt-8 pr-20">
            <ButterflySvg
              className="butterfly-float absolute -top-5 left-10 h-6 w-7"
              color="#4B9CE2"
            />
            <ButterflySvg
              className="butterfly-float absolute right-16 top-2 h-6 w-7"
              color="#D9758B"
            />
            <ButterflySvg
              className="butterfly-float absolute bottom-0 left-2 h-5 w-6"
              color="#8E6CC9"
            />

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              transition={{ type: "spring", stiffness: 190, damping: 20, delay: 0.34 }}
              className="break-words text-[44px] leading-[1.04] text-[#22201E]"
              style={{ fontFamily: "var(--font-script)" }}
            >
              {data.title}
            </motion.h1>
          </div>

          {/* Interactive Polaroid Envelope Card */}
          <div className="mt-8 flex justify-end">
            <motion.div
              initial={{ opacity: 0, y: 36, scale: 0.92 }}
              animate={
                opened
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 36, scale: 0.92 }
              }
              transition={{ type: "spring", stiffness: 185, damping: 18, delay: 0.5 }}
              style={{ y: polaroidY, rotate: polaroidRotate }}
              className="relative w-[262px] border border-black/10 bg-[#FCFBF8] p-2.5 pb-4 text-left shadow-[0_18px_36px_-18px_rgba(0,0,0,0.28)] will-change-transform"
            >
              {/* Small sparkle badge */}
              <span
                aria-hidden="true"
                className="absolute -right-2 -top-3 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] shadow-sm"
              >
                <Sparkles className="h-3 w-3 text-[#E88D67]" />
              </span>

              <button
                type="button"
                onClick={() => setLetterModalOpen(true)}
                className="block w-full text-left"
              >
                <div className="aspect-[4/3.6] w-full overflow-hidden bg-black/5">
                  {data.coverUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={data.coverUrl}
                      alt={data.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
              </button>

              <div className="mt-3 flex items-center justify-between gap-2 px-1">
                <button
                  type="button"
                  onClick={() => setLetterModalOpen(true)}
                  className="min-w-0 text-left"
                >
                  <p className="flex items-center gap-1 truncate text-xs font-semibold text-[#2A2624]">
                    <MailOpen className="h-3.5 w-3.5 shrink-0 text-[var(--theme-accent)]" />
                    <span className="truncate">
                      {data.letterHeading || "Happy Birthday Beautiful"}
                    </span>
                  </p>
                  <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--theme-muted)]">
                    Ketuk untuk buka surat
                  </p>
                </button>

                {/* Cute Heart Reaction Stamp */}
                <div className="relative shrink-0">
                  <div
                    key={`bday-love-${loveBurstId}`}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2"
                  >
                    {loveBurstId > 0 &&
                      BURST_PARTICLES.slice(0, 5).map((p, i) => (
                        <motion.span
                          key={i}
                          initial={{ opacity: 0.95, scale: 0.4, x: 0, y: 0 }}
                          animate={{
                            opacity: 0,
                            scale: 1,
                            x: p.x * 0.55,
                            y: p.y * 0.65,
                          }}
                          transition={{ duration: 0.75, ease: "easeOut" }}
                          className="absolute text-[#D9758B]"
                        >
                          <Heart className="h-3 w-3 fill-current" />
                        </motion.span>
                      ))}
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.84 }}
                    onClick={handleLoveTap}
                    className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-2.5 py-1 font-mono text-[10px] text-[#C26B5A]"
                  >
                    <Heart
                      className={`h-3 w-3 ${loveCount > 0 ? "fill-current" : ""}`}
                    />
                    {loveCount > 0 ? loveCount : ""}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Gentle Scroll Cue */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={opened ? { opacity: 1 } : { opacity: 0 }}
            transition={{ delay: 0.9 }}
            className="mt-10 flex flex-col items-center justify-center text-center"
          >
            <span className="font-hand text-2xl text-[#5F5B56]">
              gulir pelan buat lihat kejutannya...
            </span>
            <motion.svg
              viewBox="0 0 28 32"
              fill="none"
              aria-hidden="true"
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }}
              className="mt-0.5 h-6 w-5 text-[var(--theme-accent)]"
            >
              <path
                d="M14 2 C12 10, 16 18, 14 28 M8 22 C11 25, 13 28, 14 30 C15 28, 17 25, 20 22"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.svg>
          </motion.div>
        </header>

        {/* ============================================================
            BABAK 2: DREAMY PASTEL GLASS CHARM CAROUSEL (BENTUK KARTU LOCKET & PERANGKO)
        ============================================================ */}
        {data.mediaItems.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden border-y border-white/60 py-10"
            style={{
              background:
                "radial-gradient(circle at 18% 18%, rgba(255,222,232,0.92) 0%, rgba(235,225,252,0.88) 48%, rgba(214,238,247,0.92) 100%)",
            }}
          >
            <div className="relative z-10 px-5 text-[#2D2429]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/55 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--theme-accent)] backdrop-blur-md">
                  <Sparkles className="h-3 w-3" />
                  Dreamy Charms · {data.mediaItems.length} Momen
                </span>
                <ButterflySvg className="h-5 w-6" color="#D9758B" />
              </div>
              <p className="mt-2.5 font-hand text-3xl leading-snug text-[#2E242B]">
                Potongan momen manis yang selalu ingin aku simpan.
              </p>
            </div>

            {/* Horizontally Scrollable Dreamy Charm Cards (Alternating Arch / Round Locket / Soft Pill) */}
            <div className="relative z-10 mt-6 flex gap-3.5 overflow-x-auto px-5 pb-3">
              {data.mediaItems.map((item, idx) => {
                const charmVariant = idx % 3;
                const isFav = favIds.has(item.id);
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileHover={{ y: -5, scale: 1.02 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => openLightbox(idx)}
                    className={`group relative w-[148px] shrink-0 border border-white/80 bg-white/65 p-2 text-left shadow-[0_14px_30px_-16px_rgba(120,75,95,0.35)] backdrop-blur-md ${
                      charmVariant === 0
                        ? "rounded-t-[76px] rounded-b-[20px]"
                        : charmVariant === 1
                        ? "rounded-[28px]"
                        : "rounded-t-[20px] rounded-b-[76px]"
                    }`}
                  >
                    <div
                      className={`relative aspect-[3/3.5] w-full overflow-hidden bg-white/60 ${
                        charmVariant === 0
                          ? "rounded-t-[68px] rounded-b-[14px]"
                          : charmVariant === 1
                          ? "rounded-[22px]"
                          : "rounded-t-[14px] rounded-b-[68px]"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.caption || `Charm ${idx + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/80 text-[10px] shadow-sm backdrop-blur-sm">
                        {isFav ? "★" : "✦"}
                      </span>
                    </div>
                    <div className="mt-2 px-1 text-center">
                      <p className="truncate font-hand text-lg leading-tight text-[#2E242B]">
                        {item.caption || `Momen #${idx + 1}`}
                      </p>
                      <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-[var(--theme-accent)]">
                        {item.dateLabel || `0${idx + 1}`}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
            <p className="relative z-10 mt-1 px-5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#5B4D54]">
              Geser pesona kaca &amp; ketuk foto untuk membuka cerita →
            </p>
          </motion.section>
        )}

        {/* ============================================================
            BABAK 3: "HOW MY LIFE TURNED AFTER YOU" + BLOOMING WILDFLOWERS
        ============================================================ */}
        <section className="relative overflow-hidden bg-[#F7F3EC] px-6 pt-12 pb-8 text-[#2A2624]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 -left-3 rotate-[-6deg] select-none font-serif text-[11px] leading-tight text-black/25"
          >
            <p>love loved love true love</p>
            <p className="font-bold">love loves loved love</p>
            <p className="italic">loving love loved love</p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6 }}
            className="relative z-10"
          >
            <h2 className="font-serif text-[28px] leading-[1.15] text-[var(--theme-accent)]">
              How my life turned
              <span
                className="block text-[38px] leading-none"
                style={{ fontFamily: "var(--font-hand)" }}
              >
                after you.
              </span>
            </h2>

            {data.subtitle && (
              <p className="mt-3 max-w-[300px] text-xs leading-relaxed text-[#6B645C]">
                {data.subtitle}
              </p>
            )}

            <div className="mt-6 grid grid-cols-[148px_1fr] items-end gap-3">
              {/* Dual mini stacked polaroids */}
              <div className="relative">
                <div className="rotate-[-2.5deg] border border-black/10 bg-white p-1.5 shadow-md">
                  <div className="aspect-[3/4] overflow-hidden bg-black/5">
                    {data.coverUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={data.coverUrl}
                        alt={data.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Blooming Wildflowers SVG Garden (whileInView) */}
              <svg
                viewBox="0 0 180 185"
                className="h-[190px] w-full overflow-visible"
                aria-hidden="true"
              >
                {WILDFLOWERS.map((f, idx) => (
                  <motion.g
                    key={idx}
                    initial={{ scaleY: 0, opacity: 0 }}
                    whileInView={{ scaleY: 1, opacity: 1 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{
                      duration: 0.85,
                      delay: f.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ transformOrigin: `${f.x}px 182px` }}
                  >
                    <path
                      d={`M ${f.x} 182 Q ${f.x + (idx % 2 === 0 ? -8 : 8)} ${
                        182 - f.h * 0.55
                      } ${f.x} ${182 - f.h}`}
                      stroke="#5C8A58"
                      strokeWidth="1.8"
                      fill="none"
                    />
                    <ellipse
                      cx={f.x - 4}
                      cy={182 - f.h * 0.42}
                      rx="4"
                      ry="1.8"
                      transform={`rotate(-28 ${f.x - 4} ${182 - f.h * 0.42})`}
                      fill="#6D9B68"
                    />
                    <circle
                      cx={f.x}
                      cy={182 - f.h}
                      r="9"
                      fill={f.petal}
                      fillOpacity="0.9"
                    />
                    <circle
                      cx={f.x - 6}
                      cy={182 - f.h - 2}
                      r="5"
                      fill={f.petal}
                      fillOpacity="0.65"
                    />
                    <circle
                      cx={f.x + 6}
                      cy={182 - f.h - 2}
                      r="5"
                      fill={f.petal}
                      fillOpacity="0.65"
                    />
                    <circle cx={f.x} cy={182 - f.h} r="3.4" fill={f.center} />
                  </motion.g>
                ))}
              </svg>
            </div>
          </motion.div>
        </section>

        {/* ============================================================
            BABAK 4: INTERACTIVE OPEN SCRAPBOOK FLIPBOOK (12 Halaman + Flip 3D!)
        ============================================================ */}
        {activeBookItem && (
          <motion.section
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6 }}
            className="border-t border-black/10 bg-[#ECE7DD] px-5 py-11 text-[#2A2624]"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--theme-accent)]">
                Scrapbook Flipbook
              </span>
              <span className="font-mono text-[10px] text-[#6B645C]">
                Halaman {safeBookIdx + 1} / {data.mediaItems.length}
              </span>
            </div>

            <div className="relative overflow-hidden rounded-r-md border border-black/15 bg-[#F8F5EE] shadow-[0_18px_36px_-18px_rgba(0,0,0,0.28)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6"
                style={{
                  background:
                    "linear-gradient(to right, rgba(0,0,0,0.14), rgba(0,0,0,0.03) 45%, transparent)",
                }}
              />

              <AnimatePresence mode="wait" custom={bookDirection}>
                <motion.article
                  key={activeBookItem.id}
                  initial={{ opacity: 0, x: bookDirection > 0 ? 34 : -34 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: bookDirection > 0 ? -34 : 34 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className="p-6 pl-8"
                >
                  {/* 3D Flippable Book Photo */}
                  <div className="card-scene aspect-[4/3.1] w-full">
                    <motion.div
                      animate={{ rotateY: bookPhotoFlipped ? 180 : 0 }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      onClick={() => setBookPhotoFlipped((v) => !v)}
                      className="card-3d relative h-full w-full cursor-pointer"
                    >
                      <div className="card-face absolute inset-0 border-4 border-white bg-white shadow-sm">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeBookItem.imageUrl}
                          alt={activeBookItem.caption || "Halaman kenangan"}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-0.5 font-mono text-[8px] uppercase text-white backdrop-blur-sm">
                          <RotateCw className="h-2.5 w-2.5" />
                          Balik
                        </span>
                      </div>

                      <div
                        className="card-face lined-paper absolute inset-0 flex flex-col justify-center border-4 border-white bg-[#FAF6EE] p-5 text-center shadow-sm"
                        style={{ transform: "rotateY(180deg)" }}
                      >
                        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--theme-accent)]">
                          Catatan Rahasia
                        </p>
                        <p className="mt-2 font-hand text-xl leading-snug text-[#2E2A26]">
                          {activeBookItem.storyBehind ||
                            "Momen kecil yang selalu bikin aku senyum tiap mengingatnya."}
                        </p>
                      </div>
                    </motion.div>
                  </div>

                  <div className="mt-5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-hand text-3xl text-[#22201E]">
                          {activeBookItem.caption || `Chapter ${safeBookIdx + 1}`}
                        </h3>
                        <ButterflySvg className="h-4 w-5" color="#4B9CE2" />
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFav(activeBookItem.id)}
                        aria-label="Favoritkan"
                        className="p-1 text-[var(--theme-accent)]"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            favIds.has(activeBookItem.id) ? "fill-current" : "opacity-40"
                          }`}
                        />
                      </button>
                    </div>
                    <p className="mt-2 whitespace-pre-line font-hand text-xl leading-snug text-[#4E4A45]">
                      {activeBookItem.storyBehind ||
                        "Setiap kenangan bersamamu selalu layak mendapat satu halaman khusus."}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-black/10 pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--theme-accent)]">
                    <span>{activeBookItem.dateLabel || data.eventDate || "KENANGIN"}</span>
                    <span className="text-[#7A746B]">
                      {String(safeBookIdx + 1).padStart(2, "0")}
                    </span>
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>

            {data.mediaItems.length > 1 && (
              <>
                <div className="mt-4 flex items-center justify-between">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => flipBook(-1)}
                    className="inline-flex items-center gap-1 rounded-full border border-black/20 bg-white/85 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#22201E]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Lalu
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => flipBook(1)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#22201E] bg-[#22201E] px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white"
                  >
                    Balik
                    <ChevronRight className="h-3.5 w-3.5" />
                  </motion.button>
                </div>

                {/* Mini thumbnail jump strip */}
                <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                  {data.mediaItems.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setBookPhotoFlipped(false);
                        setBookDirection(idx >= safeBookIdx ? 1 : -1);
                        setBookPage(idx);
                      }}
                      className={`h-11 w-11 shrink-0 overflow-hidden rounded-sm border-2 transition-all ${
                        idx === safeBookIdx
                          ? "scale-105 border-[var(--theme-accent)]"
                          : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.caption || `Hal ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </>
            )}
          </motion.section>
        )}

        {/* ============================================================
            BABAK 4.5: KOTAK PERANGKO, GLASS ARCH, PHOTOBOOTH & LOCKET WALL!
        ============================================================ */}
        {data.mediaItems.length > 0 && (
          <section
            className="relative overflow-hidden border-t border-white/70 px-5 py-11 text-[#2A2624]"
            style={{
              background:
                "linear-gradient(180deg, var(--theme-bg) 0%, #FFF7F9 50%, var(--theme-bg) 100%)",
            }}
          >
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                  <Stamp className="h-3 w-3" />
                  Album Pesona · {filteredWallItems.length} / {data.mediaItems.length}
                </p>
                <h2 className="mt-1 font-hand text-3xl text-[#242022]">
                  Perangko &amp; Photobooth
                </h2>
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setWallFilter("ALL")}
                  className={`rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase ${
                    wallFilter === "ALL"
                      ? "border-[#242022] bg-[#242022] text-white"
                      : "border-black/15 bg-white/80 text-[#6B645C]"
                  }`}
                >
                  Semua
                </button>
                <button
                  type="button"
                  onClick={() => setWallFilter("FAV")}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase ${
                    wallFilter === "FAV"
                      ? "border-[var(--theme-accent)] bg-[var(--theme-accent)] text-white"
                      : "border-black/15 bg-white/80 text-[#6B645C]"
                  }`}
                >
                  <Star className="h-2.5 w-2.5 fill-current" />
                  {favIds.size}
                </button>
              </div>
            </div>

            {filteredWallItems.length === 0 ? (
              <p className="py-10 text-center font-hand text-2xl text-[#7A6F69]">
                Belum ada foto favorit — ketuk ikon bintang di pojok kartu ya!
              </p>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3.5">
                {filteredWallItems.map(({ item, originalIdx }, idx) => {
                  const cardShape = idx % 4; // 4 bentuk kartu manis berbeda!
                  const isFav = favIds.has(item.id);
                  const num = String(originalIdx + 1).padStart(2, "0");

                  // SHAPE 0: Vintage Scalloped Postage Stamp Card
                  if (cardShape === 0) {
                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 22 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={{ duration: 0.5 }}
                        className="col-span-1 relative rounded-md border-[3px] border-dashed border-[var(--theme-accent)]/55 bg-[#FFFDF9] p-2 shadow-[0_12px_24px_-16px_rgba(120,70,85,0.3)]"
                      >
                        <div className="mb-1.5 flex items-center justify-between font-mono text-[7px] uppercase tracking-[0.14em] text-[var(--theme-accent)]">
                          <span>POST · ♥100</span>
                          <button
                            type="button"
                            onClick={() => toggleFav(item.id)}
                            aria-label="Favoritkan perangko"
                          >
                            <Star
                              className={`h-3 w-3 ${isFav ? "fill-current" : "opacity-40"}`}
                            />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => openLightbox(originalIdx)}
                          className="group relative block aspect-[4/4.3] w-full overflow-hidden rounded-[2px] bg-black/5"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.caption || `Stamp ${num}`}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          {/* Circular postmark overlay */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-2 -right-2 flex h-11 w-11 items-center justify-center rounded-full border border-dashed border-white/80 bg-[var(--theme-accent)]/75 font-mono text-[6px] font-bold uppercase text-white backdrop-blur-[1px]"
                          >
                            BDAY&apos;26
                          </span>
                        </button>
                        <p className="mt-2 truncate text-center font-hand text-lg leading-tight text-[#2A2624]">
                          {item.caption}
                        </p>
                      </motion.article>
                    );
                  }

                  // SHAPE 1: Frosted Pastel Glass Perfume Arch Card
                  if (cardShape === 1) {
                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 22 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={{ duration: 0.5, delay: 0.05 }}
                        className="col-span-1 flex flex-col justify-between rounded-t-[95px] rounded-b-[24px] border border-white/90 bg-white/75 p-2.5 shadow-[0_14px_28px_-16px_rgba(145,100,130,0.35)] backdrop-blur-md"
                      >
                        <button
                          type="button"
                          onClick={() => openLightbox(originalIdx)}
                          className="group relative block aspect-[3/3.8] w-full overflow-hidden rounded-t-[86px] rounded-b-[16px] bg-black/5"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.caption || `Glass ${num}`}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/35"
                          />
                        </button>
                        <div className="mt-2 flex items-center justify-between gap-1 px-1">
                          <div className="min-w-0">
                            <p className="truncate font-hand text-lg leading-tight text-[#2A2624]">
                              {item.caption}
                            </p>
                            <p className="font-mono text-[7px] uppercase text-[var(--theme-accent)]">
                              {item.dateLabel || `CHARM ${num}`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleFav(item.id)}
                            aria-label="Favoritkan"
                            className="shrink-0 text-[var(--theme-accent)]"
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${
                                isFav ? "fill-current" : "opacity-40"
                              }`}
                            />
                          </button>
                        </div>
                      </motion.article>
                    );
                  }

                  // SHAPE 2: Cute 2-Cut Pastel Photobooth Strip Card (col-span-2)
                  if (cardShape === 2) {
                    const pairItem =
                      data.mediaItems[(originalIdx + 1) % data.mediaItems.length] ??
                      item;
                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 22 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={{ duration: 0.55 }}
                        className="col-span-2 rounded-[24px] border border-white bg-[#FFF5F7] p-3 shadow-[0_16px_32px_-18px_rgba(180,95,120,0.32)]"
                      >
                        <div className="mb-2 flex items-center justify-between px-1">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[8px] font-bold uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                            <Camera className="h-3 w-3" />
                            PHOTOBOOTH 2-CUT · #{num}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleFav(item.id)}
                            aria-label="Favoritkan photobooth"
                            className="text-[var(--theme-accent)]"
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${
                                isFav ? "fill-current" : "opacity-40"
                              }`}
                            />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => openLightbox(originalIdx)}
                            className="group aspect-[4/3.4] overflow-hidden rounded-2xl border-2 border-white bg-black/5 shadow-sm"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.imageUrl}
                              alt={item.caption || `Booth ${num}`}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openLightbox((originalIdx + 1) % data.mediaItems.length)
                            }
                            className="group relative aspect-[4/3.4] overflow-hidden rounded-2xl border-2 border-white bg-black/5 shadow-sm"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={pairItem.imageUrl}
                              alt={pairItem.caption || "Booth pair"}
                              loading="lazy"
                              className="h-full w-full object-cover brightness-95 transition-transform duration-500 group-hover:scale-105"
                            />
                            <span className="absolute bottom-1.5 right-1.5 rounded-full bg-white/85 px-2 py-0.5 font-mono text-[7px] font-bold uppercase text-[var(--theme-accent)]">
                              CUT 02
                            </span>
                          </button>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between px-1">
                          <p className="truncate font-hand text-xl text-[#2A2624]">
                            {item.caption} ♥
                          </p>
                          <span className="font-mono text-[8px] uppercase text-[#7E7075]">
                            {item.dateLabel || "HAPPY DAY"}
                          </span>
                        </div>
                      </motion.article>
                    );
                  }

                  // SHAPE 3: Ribbon-Tied Pastel Oval Locket Card (col-span-2)
                  return (
                    <motion.article
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 22 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{ duration: 0.55 }}
                      className="col-span-2 flex items-center gap-3.5 rounded-[28px] border border-white/90 bg-white/80 p-3 shadow-[0_14px_30px_-16px_rgba(130,90,115,0.3)] backdrop-blur-md"
                    >
                      <button
                        type="button"
                        onClick={() => openLightbox(originalIdx)}
                        className="group relative h-[106px] w-[106px] shrink-0 overflow-hidden rounded-full border-[3px] border-[var(--theme-accent)]/45 p-1 shadow-inner"
                      >
                        <div className="h-full w-full overflow-hidden rounded-full bg-black/5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.caption || `Locket ${num}`}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        </div>
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[var(--theme-accent)]/12 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-[var(--theme-accent)]">
                            🎀 LOCKET #{num}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleFav(item.id)}
                            aria-label="Favoritkan locket"
                            className="text-[var(--theme-accent)]"
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${
                                isFav ? "fill-current" : "opacity-40"
                              }`}
                            />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => openLightbox(originalIdx)}
                          className="mt-1.5 block w-full text-left"
                        >
                          <h3 className="truncate font-hand text-2xl leading-tight text-[#252224]">
                            {item.caption}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#6B6166]">
                            {item.storyBehind ||
                              "Ketuk liontin ini untuk membaca cerita lengkap di balik foto."}
                          </p>
                        </button>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ============================================================
            BABAK 5: INTERACTIVE BIRTHDAY CAKE (Tiup Lilin!)
        ============================================================ */}
        <BirthdayCakeWidget />

        {/* ============================================================
            BABAK 6: DARK EDITORIAL 3-PHOTO STRIP + MARQUEE
        ============================================================ */}
        <section className="relative overflow-hidden bg-[#0E0D0D] py-10 text-white">
          <div className="px-6">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              className="font-hand text-3xl leading-tight text-white/95"
            >
              in the lining of my life
            </motion.p>
          </div>

          {highlightPhotos.length > 0 && (
            <div className="relative mt-5">
              <div className="grid grid-cols-3 gap-1.5 px-1.5">
                {highlightPhotos.map((ph, idx) => (
                  <motion.div
                    key={ph.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ delay: idx * 0.08, duration: 0.6 }}
                    className="aspect-[3/4.4] overflow-hidden bg-black"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ph.imageUrl}
                      alt={ph.caption || data.title}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-90"
                    />
                  </motion.div>
                ))}
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to bottom, #0E0D0D 0%, transparent 18%, transparent 72%, #0B0A0B 100%)",
                }}
              />

              <div className="absolute inset-x-0 bottom-5 overflow-hidden border-y border-white/15 bg-black/55 py-2 backdrop-blur-sm">
                <div className="marquee-track flex w-max items-center gap-8 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[0.26em] text-[#F4A6B8]">
                  <span>THE LOVE OF MY LIFE</span>
                  <span>✦</span>
                  <span>{data.title.toUpperCase()}</span>
                  <span>✦</span>
                  <span>THE LOVE OF MY LIFE</span>
                  <span>✦</span>
                  <span>{data.title.toUpperCase()}</span>
                  <span>✦</span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ============================================================
            BABAK 7: BOTANICAL NIGHT GARDEN FINALE
        ============================================================ */}
        <section className="relative overflow-hidden bg-[#0B0A0B] px-6 pt-12 pb-6 text-white">
          <div className="relative z-10 text-center">
            <div className="flex justify-center gap-6">
              <Sparkles className="h-4 w-4 text-[#F4A6B8]" />
              <ButterflySvg className="butterfly-float h-6 w-7" color="#62B6FF" />
              <Sparkles className="h-4 w-4 text-[#FFE169]" />
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.7 }}
              className="mt-4 text-[44px] leading-[1.08] text-white drop-shadow-[0_0_24px_rgba(244,166,184,0.35)]"
              style={{ fontFamily: "var(--font-script)" }}
            >
              {data.title}
            </motion.h2>
            <p className="mx-auto mt-2 max-w-[280px] text-xs text-white/65">
              {data.letterSender ? `With all my love — ${data.letterSender}` : "Always & forever."}
            </p>
          </div>

          <div
            aria-hidden="true"
            className="mt-10 flex items-end justify-between gap-1 overflow-hidden pt-4"
          >
            {NIGHT_FLOWERS.map((fl, i) => (
              <motion.div
                key={i}
                initial={{ y: 34, opacity: 0, scale: 0.85 }}
                whileInView={{ y: 0, opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ delay: i * 0.06, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center"
              >
                <svg
                  width={fl.size}
                  height={fl.size + 18}
                  viewBox="0 0 60 78"
                  fill="none"
                >
                  <path
                    d="M30 78 C30 58, 28 45, 30 30"
                    stroke="#6B8F4E"
                    strokeWidth="2.5"
                  />
                  <ellipse cx="22" cy="58" rx="7" ry="3" transform="rotate(-30 22 58)" fill="#7CA15A" />
                  <ellipse cx="38" cy="52" rx="7" ry="3" transform="rotate(28 38 52)" fill="#7CA15A" />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <ellipse
                      key={deg}
                      cx="30"
                      cy="16"
                      rx="6.5"
                      ry="12"
                      transform={`rotate(${deg} 30 28)`}
                      fill={fl.color}
                      fillOpacity="0.92"
                    />
                  ))}
                  <circle cx="30" cy="28" r="6.5" fill={fl.center} />
                </svg>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Buku Tamu & Footer */}
        <div className="bg-[var(--theme-bg)] text-[var(--theme-text)]">
          {data.showGuestbook && (
            <GuestbookPanel
              capsuleId={data.id}
              initialWishes={data.wishes}
              isDemo={isDemo}
            />
          )}

          <footer className="border-t border-[var(--theme-border)] px-6 pt-7 pb-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p
                  className="text-2xl leading-none text-[var(--theme-text)]"
                  style={{ fontFamily: "var(--font-script)" }}
                >
                  {data.title}
                </p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--theme-muted)]">
                  Birthday Storybook · Kenangin NFC
                </p>
              </div>
              <EditPinModal capsuleId={data.id} isDemo={isDemo} />
            </div>
          </footer>
        </div>
      </div>

      {/* Modal Surat Cinta */}
      <AnimatePresence>
        {letterModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-5 py-8 backdrop-blur-sm"
            onClick={() => setLetterModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="lined-paper max-h-[80dvh] w-full max-w-[370px] overflow-y-auto border border-black/15 bg-[#FCF9F2] p-6 text-[#252321] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-black/10 pb-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                  Surat Ulang Tahun
                </span>
                <button
                  type="button"
                  onClick={() => setLetterModalOpen(false)}
                  className="p-1 text-black/50 hover:text-black"
                  aria-label="Tutup surat"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {data.letterHeading && (
                <h3 className="mt-4 font-hand text-3xl text-[#22201E]">
                  {data.letterHeading}
                </h3>
              )}
              <div className="mt-3 space-y-3.5 text-sm leading-[30px] text-[#3E3A36]">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              {data.letterSender && (
                <p
                  className="mt-6 text-right text-3xl text-[var(--theme-accent)]"
                  style={{ fontFamily: "var(--font-script)" }}
                >
                  — {data.letterSender}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox Polaroid 3D Flip + Prev/Next */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/68 px-5 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[350px]"
            >
              <div className="mb-2 flex items-center justify-between text-white">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em]">
                  {String((lightboxIdx ?? 0) + 1).padStart(2, "0")} /{" "}
                  {String(data.mediaItems.length).padStart(2, "0")} ·{" "}
                  {lightboxItem.dateLabel || "MEMORI"}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  className="p-1 text-white/75 hover:text-white"
                  aria-label="Tutup foto"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="card-scene h-[395px] w-full">
                <motion.div
                  animate={{ rotateY: lightboxFlipped ? 180 : 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setLightboxFlipped((v) => !v)}
                  className="card-3d relative h-full w-full cursor-pointer"
                >
                  <div className="card-face absolute inset-0 flex flex-col border border-black/15 bg-[#FCF9F2] p-3 text-[#252321] shadow-2xl">
                    <div className="aspect-[4/4.35] w-full overflow-hidden bg-black/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={lightboxItem.imageUrl}
                        alt={lightboxItem.caption || "Foto"}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="mt-3 flex flex-1 items-center justify-between gap-2">
                      <p className="font-hand text-2xl leading-tight">
                        {lightboxItem.caption || "Kenangan"}
                      </p>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-black/15 px-2.5 py-1 font-mono text-[9px] uppercase">
                        <RotateCw className="h-2.5 w-2.5" />
                        Balik
                      </span>
                    </div>
                  </div>

                  <div
                    className="card-face lined-paper absolute inset-0 flex flex-col justify-between border border-black/15 bg-[#FCF9F2] p-6 text-[#252321] shadow-2xl"
                    style={{ transform: "rotateY(180deg)" }}
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                      Di Balik Foto
                    </span>
                    <div className="my-auto">
                      <h3 className="font-hand text-3xl">
                        {lightboxItem.caption}
                      </h3>
                      <p className="mt-3 text-xs leading-[26px] text-[#554B41]">
                        {lightboxItem.storyBehind ||
                          "Tidak ada catatan tambahan untuk foto ini."}
                      </p>
                    </div>
                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#7A6F64]">
                      Ketuk lagi untuk melihat foto
                    </span>
                  </div>
                </motion.div>
              </div>

              {data.mediaItems.length > 1 && (
                <div className="mt-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => stepLightbox(-1)}
                    className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-mono text-[10px] uppercase text-white hover:bg-white/20"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLightbox(1)}
                    className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 font-mono text-[10px] uppercase text-white hover:bg-white/20"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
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
