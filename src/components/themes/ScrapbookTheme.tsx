"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Eraser,
  Film,
  Heart,
  MapPin,
  Pin,
  RotateCw,
  Shuffle,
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
import { DraggablePolaroidDeck } from "@/components/shared/DraggablePolaroidDeck";
import { GuestbookPanel } from "@/components/shared/GuestbookPanel";
import { EditPinModal } from "@/components/shared/EditPinModal";

interface ScrapbookThemeProps {
  data: CapsulePublicData;
  isDemo?: boolean;
  embedded?: boolean;
}

const PINBOARD_TILTS = [-2.8, 2.3, -1.7, 2.7, -2.2, 1.8, -2.6, 2.1, -1.9, 2.4];
const TAPE_COLORS = ["#D8A48F", "#A9BFA8", "#9BB5CE", "#D9B98B"];

const STICKER_CHOICES = [
  { id: "sparkle", label: "Kilau", emoji: "✨" },
  { id: "heart", label: "Hati", emoji: "❤️" },
  { id: "camera", label: "Kamera", emoji: "📸" },
  { id: "flower", label: "Bunga", emoji: "🌼" },
  { id: "star", label: "Bintang", emoji: "⭐" },
];

const BURST_PARTICLES = [
  { x: -42, y: -32, r: -20, s: 1.05 },
  { x: 44, y: -28, r: 22, s: 0.95 },
  { x: -24, y: -48, r: -10, s: 0.85 },
  { x: 26, y: -46, r: 14, s: 1.0 },
  { x: 0, y: -56, r: 6, s: 1.15 },
];

interface PlacedSticker {
  id: number;
  emoji: string;
  xPct: number;
  yPct: number;
  rotate: number;
}

function ScratchSecretNote({
  message,
  sender,
}: {
  message: string;
  sender: string | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = "source-over";
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#D9C3A3");
    grad.addColorStop(0.5, "#C7AC87");
    grad.addColorStop(1, "#B89B74");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal foil stripes
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 6;
    for (let i = -h; i < w + h; i += 24) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
    }

    ctx.fillStyle = "#5A4732";
    ctx.font = "bold 13px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GOSOK DI SINI · PESAN RAHASIA", w / 2, h / 2);
  }, [revealed]);

  function scratchAt(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotate: -0.8 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ type: "spring", stiffness: 210, damping: 22 }}
      className="mx-auto max-w-[360px]"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--theme-accent)]">
          <Sparkles className="h-3.5 w-3.5" />
          Kupon Rahasia
        </span>
        {!revealed && (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--theme-muted)] underline underline-offset-4 hover:text-[var(--theme-text)]"
          >
            Buka Langsung
          </button>
        )}
      </div>

      <div className="relative overflow-hidden rounded-sm border border-dashed border-[var(--theme-accent)] bg-[var(--theme-bg)] px-5 py-6 text-center shadow-sm">
        <p className="font-hand text-2xl leading-snug text-[var(--theme-text)]">
          &ldquo;{message}&rdquo;
        </p>
        {sender && (
          <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-accent)]">
            — {sender}
          </p>
        )}

        {!revealed && (
          <canvas
            ref={canvasRef}
            width={340}
            height={112}
            onPointerDown={(e) => {
              drawingRef.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!drawingRef.current) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              drawingRef.current = false;
            }}
            onPointerLeave={() => {
              drawingRef.current = false;
            }}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
          />
        )}
      </div>
    </motion.div>
  );
}

export function ScrapbookTheme({
  data,
  isDemo = false,
  embedded = false,
}: ScrapbookThemeProps) {
  const [selectedPaletteId, setSelectedPaletteId] = useState(data.colorPalette);
  const [opened, setOpened] = useState(embedded);

  // Interactive playful states
  const [loveCount, setLoveCount] = useState(0);
  const [loveBurstId, setLoveBurstId] = useState(0);
  const [selectedSticker, setSelectedSticker] = useState(STICKER_CHOICES[0]!.emoji);
  const [placedStickers, setPlacedStickers] = useState<PlacedSticker[]>([]);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [seenIds, setSeenIds] = useState<Set<string>>(() =>
    data.mediaItems[0] ? new Set([data.mediaItems[0].id]) : new Set()
  );
  const [favIds, setFavIds] = useState<Set<string>>(() => new Set());
  const [filterMode, setFilterMode] = useState<"ALL" | "2025" | "2026" | "FAV">("ALL");
  const [neatGrid, setNeatGrid] = useState(false);

  // Interactive Lightbox on Pinboard & 35mm Reel
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [lightboxFlipped, setLightboxFlipped] = useState(false);

  // Interactive 3D Envelope
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [sealBurstId, setSealBurstId] = useState(0);

  const audioRef = useRef<AmbientAudioHandle | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);

  // Scroll-linked smooth progress bar & parallax (active in standalone mode)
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
  const heroCardY = useTransform(heroScroll, [0, 1], [0, embedded ? 0 : 42]);
  const heroCardRotate = useTransform(
    heroScroll,
    [0, 1],
    [-1.2, embedded ? -1.2 : 2.2]
  );
  const stickerRotate = useTransform(heroScroll, [0, 1], [0, embedded ? 0 : 75]);

  useEffect(() => {
    setSelectedPaletteId(data.colorPalette);
  }, [data.colorPalette]);

  const palette = getThemePalette("SCRAPBOOK", selectedPaletteId);
  const palettes = THEME_REGISTRY.SCRAPBOOK.palettes;

  useEffect(() => {
    if (isDemo) return;
    void fetch(`/api/capsules/${data.id}/view`, { method: "POST" }).catch(() => {});
  }, [data.id, isDemo]);

  function markSeen(itemId?: string) {
    if (!itemId) return;
    setSeenIds((prev) => {
      if (prev.has(itemId)) return prev;
      const next = new Set(prev);
      next.add(itemId);
      return next;
    });
  }

  function toggleFav(itemId: string) {
    setFavIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  }

  function handleOpen() {
    if (!embedded) {
      window.scrollTo({ top: 0 });
    }
    setOpened(true);
    audioRef.current?.startPlayback();
  }

  function handleLoveTap() {
    setLoveCount((c) => c + 1);
    setLoveBurstId((k) => k + 1);
  }

  function handleStampCover(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.min(92, Math.max(8, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(90, Math.max(8, ((e.clientY - rect.top) / rect.height) * 100));
    const rotate = Math.floor(Math.random() * 30) - 15;
    setPlacedStickers((prev) => [
      ...prev.slice(-11),
      { id: Date.now() + Math.random(), emoji: selectedSticker, xPct, yPct, rotate },
    ]);
  }

  function handleChangePhoto(nextIdx: number) {
    setActivePhotoIndex(nextIdx);
    markSeen(data.mediaItems[nextIdx]?.id);
  }

  function handleShufflePolaroid() {
    if (data.mediaItems.length <= 1) return;
    let next = activePhotoIndex;
    while (next === activePhotoIndex) {
      next = Math.floor(Math.random() * data.mediaItems.length);
    }
    handleChangePhoto(next);
  }

  function openLightbox(idx: number) {
    setLightboxIdx(idx);
    setLightboxFlipped(false);
    markSeen(data.mediaItems[idx]?.id);
  }

  function handleToggleEnvelope() {
    setEnvelopeOpen((prev) => {
      const next = !prev;
      if (next) setSealBurstId((k) => k + 1);
      return next;
    });
  }

  function stepLightbox(delta: -1 | 1) {
    if (lightboxIdx === null || data.mediaItems.length === 0) return;
    const nextIdx =
      (lightboxIdx + delta + data.mediaItems.length) % data.mediaItems.length;
    setLightboxFlipped(false);
    setLightboxIdx(nextIdx);
    markSeen(data.mediaItems[nextIdx]?.id);
  }

  const filteredMedia = data.mediaItems
    .map((item, originalIdx) => ({ item, originalIdx }))
    .filter(({ item }) => {
      if (filterMode === "ALL") return true;
      if (filterMode === "FAV") return favIds.has(item.id);
      return (item.dateLabel || "").includes(filterMode);
    });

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

      {/* Subtle Scroll Progress Ribbon (standalone) */}
      {!embedded && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-40 mx-auto h-[3px] w-full max-w-[430px] bg-transparent">
          <motion.div
            style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
            className="h-full w-full bg-[var(--theme-accent)]"
          />
        </div>
      )}

      <div ref={rootRef} className="relative min-h-dvh pb-24">
        {/* Demo Palette Switcher (standalone demo only) */}
        {isDemo && !embedded && (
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
                    className={`flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] transition-colors ${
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

        {/* ============================================================
            BABAK 1: SAMPUL MEJA SCRAPBOOK + TEMPEL STIKER INTERAKTIF
        ============================================================ */}
        <header ref={heroRef} className="relative overflow-hidden px-5 pt-7 pb-10">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.5, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-between border-b border-dashed border-[var(--theme-border)] pb-3"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--theme-accent)]">
              {data.occasion}
            </span>
            <span className="font-mono text-[10px] text-[var(--theme-muted)]">
              #{data.subdomain}
            </span>
          </motion.div>

          <div className="relative mt-5 pr-16">
            {/* Rotating cute sticker badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.4, rotate: -40 }}
              animate={
                opened
                  ? { opacity: 1, scale: 1, rotate: 0 }
                  : { opacity: 0, scale: 0.4, rotate: -40 }
              }
              transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.55 }}
              style={{ rotate: stickerRotate }}
              className="pointer-events-none absolute -right-1 -top-1 flex h-14 w-14 flex-col items-center justify-center rounded-full border border-dashed border-[var(--theme-accent)] bg-[var(--theme-surface)]/90 text-center text-[var(--theme-accent)] shadow-sm"
            >
              <Sparkles className="h-3 w-3" strokeWidth={1.8} />
              <span className="mt-0.5 font-mono text-[7px] font-bold uppercase leading-tight tracking-[0.1em]">
                {data.mediaItems.length}
                <br />
                Foto
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 26, rotate: -1.5 }}
              animate={
                opened
                  ? { opacity: 1, y: 0, rotate: 0 }
                  : { opacity: 0, y: 26, rotate: -1.5 }
              }
              transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.32 }}
              className="font-hand text-[44px] leading-[1.02] text-[var(--theme-text)]"
            >
              {data.title}
            </motion.h1>
            {data.subtitle && (
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                transition={{
                  duration: 0.6,
                  delay: 0.44,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="mt-2.5 max-w-[300px] text-xs leading-relaxed text-[var(--theme-muted)]"
              >
                {data.subtitle}
              </motion.p>
            )}
          </div>

          {/* Taped Polaroid Hero Cover (Ketuk foto untuk tempel stiker lucu!) */}
          {data.coverUrl && (
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.92, rotate: -4 }}
              animate={
                opened
                  ? { opacity: 1, y: 0, scale: 1, rotate: -1.2 }
                  : { opacity: 0, y: 40, scale: 0.92, rotate: -4 }
              }
              transition={{ type: "spring", stiffness: 180, damping: 18, delay: 0.48 }}
              style={{ y: heroCardY, rotate: heroCardRotate }}
              className="relative mt-8 px-2 will-change-transform"
            >
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={
                  opened ? { scaleX: 1, opacity: 0.82 } : { scaleX: 0, opacity: 0 }
                }
                transition={{ duration: 0.45, delay: 0.72, ease: "easeOut" }}
                className="pointer-events-none absolute -top-2.5 left-6 z-20 h-5 w-16 origin-left -rotate-12"
                style={{ backgroundColor: "var(--theme-accent)" }}
              />
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={
                  opened ? { scaleX: 1, opacity: 0.86 } : { scaleX: 0, opacity: 0 }
                }
                transition={{ duration: 0.45, delay: 0.82, ease: "easeOut" }}
                className="pointer-events-none absolute -top-2 right-6 z-20 h-5 w-14 origin-right rotate-12 bg-[#D9B98B]"
              />

              <div className="relative border border-[var(--theme-border)] bg-[var(--theme-surface)] p-3 pb-5 shadow-[0_18px_36px_-22px_rgba(0,0,0,0.42)]">
                {/* Clickable Sticker Canvas over Cover Photo */}
                <div
                  onClick={handleStampCover}
                  role="button"
                  tabIndex={0}
                  title="Ketuk untuk menempel stiker!"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      setPlacedStickers((prev) => [
                        ...prev.slice(-11),
                        {
                          id: Date.now(),
                          emoji: selectedSticker,
                          xPct: 50,
                          yPct: 50,
                          rotate: 0,
                        },
                      ]);
                    }
                  }}
                  className="relative aspect-[4/4.2] w-full cursor-pointer overflow-hidden bg-black/5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.coverUrl}
                    alt={data.title}
                    className="h-full w-full select-none object-cover"
                    draggable={false}
                  />

                  {/* Placed Stickers */}
                  {placedStickers.map((st) => (
                    <motion.span
                      key={st.id}
                      initial={{ scale: 0, rotate: st.rotate - 25 }}
                      animate={{ scale: 1.15, rotate: st.rotate }}
                      transition={{ type: "spring", stiffness: 360, damping: 14 }}
                      className="pointer-events-none absolute select-none text-3xl drop-shadow-md"
                      style={{
                        left: `${st.xPct}%`,
                        top: `${st.yPct}%`,
                        transform: "translate(-50%, -50%)",
                      }}
                    >
                      {st.emoji}
                    </motion.span>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  {data.location ? (
                    <p className="flex min-w-0 items-center gap-1 truncate font-hand text-xl text-[var(--theme-text)]">
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0 text-[var(--theme-accent)]"
                        strokeWidth={1.7}
                      />
                      <span className="truncate">{data.location}</span>
                    </p>
                  ) : (
                    <span />
                  )}

                  {/* Cute interactive heart reaction stamp */}
                  <div className="relative shrink-0">
                    <div
                      key={`love-${loveBurstId}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2"
                    >
                      {loveBurstId > 0 &&
                        BURST_PARTICLES.map((p, i) => (
                          <motion.span
                            key={i}
                            initial={{ opacity: 0.95, scale: 0.4, x: 0, y: 0 }}
                            animate={{
                              opacity: 0,
                              scale: p.s,
                              x: p.x * 0.65,
                              y: p.y * 0.75,
                              rotate: p.r,
                            }}
                            transition={{ duration: 0.75, ease: "easeOut" }}
                            className="absolute text-[var(--theme-accent)]"
                          >
                            <Heart className="h-3 w-3 fill-current" />
                          </motion.span>
                        ))}
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.86, rotate: -8 }}
                      onClick={handleLoveTap}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--theme-border)] bg-[var(--theme-bg)] px-2.5 py-1 font-mono text-[10px] text-[var(--theme-accent)] transition-colors hover:border-[var(--theme-accent)]"
                    >
                      <Heart
                        className={`h-3 w-3 ${
                          loveCount > 0 ? "fill-current" : ""
                        }`}
                        strokeWidth={1.8}
                      />
                      <span>{loveCount > 0 ? loveCount : "Tap"}</span>
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* Stempel tanggal mendarat */}
              {data.eventDate && (
                <motion.div
                  initial={{ scale: 1.45, opacity: 0, rotate: -14 }}
                  animate={
                    opened
                      ? { scale: 1, opacity: 1, rotate: -7 }
                      : { scale: 1.45, opacity: 0, rotate: -14 }
                  }
                  transition={{
                    type: "spring",
                    stiffness: 250,
                    damping: 17,
                    delay: 0.25,
                  }}
                  className="pointer-events-none absolute -bottom-3 left-4 z-20 flex items-center gap-1.5 border-2 border-[var(--theme-accent)] bg-[var(--theme-bg)]/95 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--theme-accent)]"
                >
                  <Stamp className="h-3 w-3" strokeWidth={1.8} />
                  {data.eventDate}
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Mini Sticker Stamper Tray */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.5, delay: 0.85 }}
            className="mt-8 flex items-center justify-between gap-2 rounded-full border border-dashed border-[var(--theme-border)] bg-[var(--theme-surface)]/65 px-3 py-1.5"
          >
            <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--theme-muted)]">
              Tempel:
            </span>
            <div className="flex items-center gap-1">
              {STICKER_CHOICES.map((st) => {
                const active = selectedSticker === st.emoji;
                return (
                  <motion.button
                    key={st.id}
                    type="button"
                    whileTap={{ scale: 0.8 }}
                    onClick={() => setSelectedSticker(st.emoji)}
                    title={`Pilih stiker ${st.label}`}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-base transition-colors ${
                      active
                        ? "bg-[var(--theme-accent)]/25 ring-1 ring-[var(--theme-accent)]"
                        : "hover:bg-black/5"
                    }`}
                  >
                    {st.emoji}
                  </motion.button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setPlacedStickers([])}
              disabled={placedStickers.length === 0}
              title="Bersihkan stiker"
              className="p-1 text-[var(--theme-muted)] transition-opacity hover:text-[var(--theme-text)] disabled:opacity-30"
            >
              <Eraser className="h-3.5 w-3.5" />
            </button>
          </motion.div>

          {/* Organic scroll cue */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.55, delay: 0.98 }}
            className="mt-8 flex flex-col items-center justify-center text-center"
          >
            <span className="font-hand text-2xl text-[var(--theme-muted)]">
              gulir pelan ke bawah ya...
            </span>
            <motion.svg
              viewBox="0 0 28 36"
              fill="none"
              aria-hidden="true"
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }}
              className="mt-1 h-7 w-6 text-[var(--theme-accent)]"
            >
              <path
                d="M14 2 C12 12, 16 20, 14 31 M7 25 C10 28, 12 31, 14 33 C16 31, 18 28, 21 25"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.svg>
          </motion.div>
        </header>

        {/* ============================================================
            BABAK 2: PITA FILM 35MM ANALOG (Semua 14 Foto!)
        ============================================================ */}
        {data.mediaItems.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-dashed border-[var(--theme-border)] bg-[#1A1817] py-6 text-[#F4EFE6]"
          >
            <div className="mb-3 flex items-center justify-between px-5 font-mono text-[10px] uppercase tracking-[0.16em]">
              <span className="inline-flex items-center gap-1.5 text-[#E5C185]">
                <Film className="h-3.5 w-3.5" />
                Rol Film 35mm · {data.mediaItems.length} Frame
              </span>
              <span className="text-white/55">Geser →</span>
            </div>

            <div className="flex gap-3 overflow-x-auto px-5 pb-2">
              {data.mediaItems.map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => openLightbox(idx)}
                  className="w-[116px] shrink-0 text-left"
                >
                  {/* Top sprocket holes */}
                  <div className="mb-1 flex justify-between px-1">
                    <span className="h-1.5 w-2.5 rounded-[1px] bg-white/30" />
                    <span className="h-1.5 w-2.5 rounded-[1px] bg-white/30" />
                    <span className="h-1.5 w-2.5 rounded-[1px] bg-white/30" />
                  </div>
                  <div className="aspect-[4/3] w-full overflow-hidden border border-white/15 bg-black">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.caption || `Frame ${idx + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="mt-1 flex items-center justify-between px-0.5 font-mono text-[8px] text-[#E5C185]/80">
                    <span>#{String(idx + 1).padStart(2, "0")}</span>
                    <span className="truncate">{item.dateLabel || "FILM"}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.section>
        )}

        {/* ============================================================
            BABAK 3: TUMPUKAN POLAROID INTERAKTIF + PENGHITUNG KOLEKSI
        ============================================================ */}
        {data.mediaItems.length > 0 && (
          <section className="relative border-t border-dashed border-[var(--theme-border)] bg-[var(--theme-surface)]/35 px-5 py-11">
            <motion.div
              initial={{ opacity: 0, x: -18, rotate: -4 }}
              whileInView={{ opacity: 1, x: 0, rotate: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ type: "spring", stiffness: 220, damping: 20 }}
              className="mb-4 flex items-center justify-between gap-2"
            >
              <motion.span
                animate={{ rotate: [-2.5, 2.5, -2.5] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--theme-bg)] px-3 py-1 font-hand text-lg text-[var(--theme-accent)] shadow-sm"
              >
                <Sparkles className="h-3 w-3" />
                {seenIds.size >= data.mediaItems.length
                  ? "Yeay! Semua kenangan terbuka!"
                  : `Diintip ${seenIds.size}/${data.mediaItems.length} foto`}
              </motion.span>

              <motion.button
                type="button"
                whileTap={{ scale: 0.85, rotate: -18 }}
                onClick={handleShufflePolaroid}
                title="Acak kartu foto"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--theme-border)] bg-[var(--theme-bg)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--theme-text)] hover:border-[var(--theme-accent)]"
              >
                <Shuffle className="h-3 w-3 text-[var(--theme-accent)]" />
                Acak
              </motion.button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 34, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ type: "spring", stiffness: 190, damping: 22, delay: 0.08 }}
            >
              <DraggablePolaroidDeck
                items={data.mediaItems}
                activeIndex={activePhotoIndex}
                onChangeIndex={handleChangePhoto}
              />
            </motion.div>

            {/* Tilted mini filmstrip selector */}
            {data.mediaItems.length > 1 && (
              <div className="mt-6 flex gap-2.5 overflow-x-auto px-1 pt-2 pb-3">
                {data.mediaItems.map((item, idx) => {
                  const selected = idx === activePhotoIndex;
                  const tilt = idx % 2 === 0 ? -3 : 3;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      initial={{ opacity: 0, y: 20, scale: 0.8 }}
                      whileInView={{ opacity: selected ? 1 : 0.72, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: "some" }}
                      animate={{
                        scale: selected ? 1.12 : 0.96,
                        rotate: selected ? 0 : tilt,
                        y: selected ? -4 : 0,
                      }}
                      whileTap={{ scale: 0.9 }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 20,
                        delay: (idx % 6) * 0.035,
                      }}
                      onClick={() => handleChangePhoto(idx)}
                      className={`relative h-14 w-14 shrink-0 border p-0.5 shadow-sm ${
                        selected
                          ? "border-[var(--theme-accent)] bg-[var(--theme-bg)]"
                          : "border-[var(--theme-border)] bg-[var(--theme-surface)] hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.caption || `Foto ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </motion.button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ============================================================
            BABAK 4: DINDING KLIPING (Filter Tahun/Favorit + Staggered Pinboard)
        ============================================================ */}
        {data.mediaItems.length > 0 && (
          <section className="relative overflow-hidden border-t border-dashed border-[var(--theme-border)] px-5 py-11">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-end justify-between gap-3"
            >
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                  Papan Kliping · {filteredMedia.length} / {data.mediaItems.length}
                </p>
                <h2 className="mt-1 font-hand text-3xl text-[var(--theme-text)]">
                  Dinding Kenangan
                </h2>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => setNeatGrid((v) => !v)}
                className="rounded-full border border-dashed border-[var(--theme-accent)] bg-[var(--theme-surface)] px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--theme-accent)]"
              >
                {neatGrid ? "Gaya Acak" : "Rapikan"}
              </motion.button>
            </motion.div>

            {/* Filter chips */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {(
                [
                  { id: "ALL", label: "Semua" },
                  { id: "2025", label: "2025" },
                  { id: "2026", label: "2026" },
                  { id: "FAV", label: `Favorit (${favIds.size})` },
                ] as const
              ).map((chip) => {
                const active = filterMode === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setFilterMode(chip.id)}
                    className={`rounded-full border px-3 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors ${
                      active
                        ? "border-[var(--theme-text)] bg-[var(--theme-text)] text-[var(--theme-bg)]"
                        : "border-[var(--theme-border)] bg-[var(--theme-surface)]/70 text-[var(--theme-muted)] hover:border-[var(--theme-accent)]"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {filteredMedia.length === 0 ? (
              <p className="py-10 text-center font-hand text-2xl text-[var(--theme-muted)]">
                Belum ada foto favorit — ketuk ikon bintang di pojok foto ya!
              </p>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-4">
                {filteredMedia.map(({ item, originalIdx }, idx) => {
                  const tilt = neatGrid
                    ? 0
                    : PINBOARD_TILTS[idx % PINBOARD_TILTS.length]!;
                  const tapeColor = TAPE_COLORS[idx % TAPE_COLORS.length]!;
                  const isFav = favIds.has(item.id);
                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 28, scale: 0.9, rotate: tilt * 1.8 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1, rotate: tilt }}
                      viewport={{ once: true, amount: "some" }}
                      animate={{ rotate: tilt }}
                      whileHover={{ scale: 1.04, rotate: 0, y: -4, zIndex: 10 }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 20,
                        delay: (idx % 2) * 0.06,
                      }}
                      className="relative border border-[var(--theme-border)] bg-[var(--theme-surface)] p-2 pb-4 text-left shadow-[0_12px_24px_-16px_rgba(0,0,0,0.42)]"
                    >
                      {idx % 2 === 0 ? (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-2 left-1/2 h-4 w-12 -translate-x-1/2 opacity-85"
                          style={{ backgroundColor: tapeColor }}
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-2.5 left-1/2 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border border-black/15 bg-[var(--theme-accent)] text-white shadow-sm"
                        >
                          <Pin className="h-2.5 w-2.5" />
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => openLightbox(originalIdx)}
                        className="block w-full text-left"
                      >
                        <div className="aspect-[4/4.2] w-full overflow-hidden bg-black/5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.caption || `Foto ${idx + 1}`}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <p className="mt-2 line-clamp-1 font-hand text-lg leading-tight text-[var(--theme-text)]">
                          {item.caption || `Memori #${idx + 1}`}
                        </p>
                      </button>

                      <div className="mt-0.5 flex items-center justify-between gap-1">
                        <span className="truncate font-mono text-[8px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
                          {item.dateLabel || "MEMORI"}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleFav(item.id)}
                          aria-label="Tandai favorit"
                          className="p-0.5 text-[var(--theme-accent)]"
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              isFav ? "fill-current" : "opacity-45"
                            }`}
                          />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ============================================================
            BABAK 5: SCRATCH-TO-REVEAL KUPON RAHASIA + AMPLOP 3D
        ============================================================ */}
        <motion.section
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-10 border-t border-dashed border-[var(--theme-border)] bg-[var(--theme-surface)]/30 px-5 py-12"
        >
          {/* Scratch Card */}
          <ScratchSecretNote
            message="Terima kasih sudah selalu bikin hari biasa terasa paling seru & hangat."
            sender={data.letterSender}
          />

          {/* 3D Wax Seal Envelope */}
          <div>
            <div className="mb-5 text-center">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--theme-accent)]">
                Catatan Terakhir
              </span>
              <h2 className="mt-1 font-hand text-3xl text-[var(--theme-text)]">
                {envelopeOpen ? "Untukmu, yang sedang membaca" : "Ada amplop rahasia buatmu"}
              </h2>
            </div>

            <div className="relative mx-auto max-w-[360px]">
              <div
                key={`seal-${sealBurstId}`}
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-16 z-30 -translate-x-1/2"
              >
                {sealBurstId > 0 &&
                  BURST_PARTICLES.map((p, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 1, scale: 0.4, x: 0, y: 0 }}
                      animate={{
                        opacity: 0,
                        scale: p.s,
                        x: p.x,
                        y: p.y,
                        rotate: p.r,
                      }}
                      transition={{ duration: 0.85, ease: "easeOut" }}
                      className="absolute text-[var(--theme-accent)]"
                    >
                      <Sparkles className="h-4 w-4" />
                    </motion.span>
                  ))}
              </div>

              {!envelopeOpen ? (
                <motion.button
                  type="button"
                  whileHover={{ y: -4, rotate: -0.6 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleToggleEnvelope}
                  className="relative flex w-full flex-col items-center justify-center overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-surface)] px-6 py-12 text-center shadow-[0_18px_36px_-22px_rgba(0,0,0,0.38)]"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 360 120"
                    className="pointer-events-none absolute inset-x-0 top-0 w-full opacity-25"
                  >
                    <path
                      d="M0 0 L180 96 L360 0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M0 120 L125 60 M360 120 L235 60"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                      strokeOpacity="0.6"
                    />
                  </svg>

                  <motion.span
                    animate={{ scale: [1, 1.08, 1], rotate: [-5, 5, -5] }}
                    transition={{
                      duration: 2.3,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/50 bg-[var(--theme-accent)] font-hand text-2xl text-white shadow-md"
                  >
                    Buka
                  </motion.span>

                  <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--theme-muted)]">
                    Ketuk segel lilin untuk membuka
                  </p>
                </motion.button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 26, rotate: -1.5, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 220, damping: 22 }}
                  className="lined-paper relative border border-[var(--theme-border)] bg-[var(--theme-bg)] p-6 shadow-[0_18px_36px_-22px_rgba(0,0,0,0.3)]"
                >
                  <div className="flex items-center justify-between border-b border-dashed border-[var(--theme-border)] pb-2.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--theme-accent)]">
                      Catatan Kertas
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleEnvelope}
                      className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--theme-muted)] underline underline-offset-4 hover:text-[var(--theme-text)]"
                    >
                      Lipat Lagi
                    </button>
                  </div>

                  {data.letterHeading && (
                    <h3 className="mt-3 font-hand text-3xl leading-snug text-[var(--theme-text)]">
                      {data.letterHeading}
                    </h3>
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
                </motion.div>
              )}
            </div>
          </div>
        </motion.section>

        {/* Buku Tamu */}
        {data.showGuestbook && (
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <GuestbookPanel
              capsuleId={data.id}
              initialWishes={data.wishes}
              isDemo={isDemo}
            />
          </motion.div>
        )}

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="border-t border-dashed border-[var(--theme-border)] px-5 pt-7 pb-6"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-hand text-2xl leading-none text-[var(--theme-text)]">
                {data.title}
              </p>
              <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--theme-muted)]">
                Interactive Scrapbook · Kenangin NFC
              </p>
            </div>
            <EditPinModal capsuleId={data.id} isDemo={isDemo} />
          </div>
        </motion.footer>
      </div>

      {/* Lightbox Polaroid 3D Flip + Favorite + Prev/Next */}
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
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFav(lightboxItem.id)}
                    aria-label="Favoritkan foto"
                    className="p-1 text-[#F5C563]"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        favIds.has(lightboxItem.id) ? "fill-current" : ""
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(null)}
                    className="p-1 text-white/75 hover:text-white"
                    aria-label="Tutup foto"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="card-scene h-[395px] w-full">
                <motion.div
                  animate={{ rotateY: lightboxFlipped ? 180 : 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setLightboxFlipped((v) => !v)}
                  className="card-3d relative h-full w-full cursor-pointer"
                >
                  <div className="card-face absolute inset-0 flex flex-col border border-black/15 bg-[#FAF6EE] p-3 text-[#2B241D] shadow-2xl">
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
                    className="card-face lined-paper absolute inset-0 flex flex-col justify-between border border-black/15 bg-[#FAF6EE] p-6 text-[#2B241D] shadow-2xl"
                    style={{ transform: "rotateY(180deg)" }}
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#B46A55]">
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
