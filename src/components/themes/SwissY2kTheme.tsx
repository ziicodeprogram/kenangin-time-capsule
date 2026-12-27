"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  Aperture,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Film,
  Layers,
  Pin,
  RotateCw,
  Sparkles,
  Terminal,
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

interface SwissY2kThemeProps {
  data: CapsulePublicData;
  isDemo?: boolean;
  embedded?: boolean;
}

type LensMode = "STD" | "MONO" | "CHROME" | "NEG";

const LENS_FILTERS: Record<LensMode, { label: string; css: string }> = {
  STD: { label: "STD", css: "none" },
  MONO: { label: "B&W", css: "grayscale(1) contrast(1.18)" },
  CHROME: { label: "Y2K", css: "contrast(1.15) saturate(1.35) hue-rotate(-10deg)" },
  NEG: { label: "NEG", css: "invert(0.92) contrast(1.1)" },
};

export function SwissY2kTheme({
  data,
  isDemo = false,
  embedded = false,
}: SwissY2kThemeProps) {
  const [selectedPaletteId, setSelectedPaletteId] = useState(data.colorPalette);
  const [opened, setOpened] = useState(embedded);

  // Interactive Y2K / Darkroom / OS Window states
  const [lensMode, setLensMode] = useState<LensMode>("STD");
  const [developedIds, setDevelopedIds] = useState<Set<string>>(() =>
    data.mediaItems[0] ? new Set([data.mediaItems[0].id]) : new Set()
  );
  const [flashId, setFlashId] = useState<string | null>(null);
  const [activeWinIdx, setActiveWinIdx] = useState(0);
  const [memoMode, setMemoMode] = useState<"TEXT" | "SPEC">("TEXT");

  const [yearFilter, setYearFilter] = useState<
    "ALL" | "2024" | "2025" | "2026" | "PIN"
  >("ALL");
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(() => new Set());
  const [showBlueprintGrid, setShowBlueprintGrid] = useState(true);

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [lightboxFlipped, setLightboxFlipped] = useState(false);

  const audioRef = useRef<AmbientAudioHandle | null>(null);

  useEffect(() => {
    setSelectedPaletteId(data.colorPalette);
  }, [data.colorPalette]);

  const palette = getThemePalette("SWISS_Y2K", selectedPaletteId);
  const palettes = THEME_REGISTRY.SWISS_Y2K.palettes;

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 28,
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
    audioRef.current?.startPlayback();
  }

  function handleDevelopOrOpen(itemId: string, originalIdx: number) {
    if (!developedIds.has(itemId)) {
      setFlashId(itemId);
      setDevelopedIds((prev) => {
        const next = new Set(prev);
        next.add(itemId);
        return next;
      });
      setTimeout(() => setFlashId(null), 360);
      return;
    }
    openLightbox(originalIdx);
  }

  function developAll() {
    setDevelopedIds(new Set(data.mediaItems.map((m) => m.id)));
  }

  function togglePin(id: string) {
    setPinnedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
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

  const osWindowItems = data.mediaItems.slice(0, 5);
  const safeWinIdx =
    osWindowItems.length > 0 ? activeWinIdx % osWindowItems.length : 0;

  const filteredFrames = data.mediaItems
    .map((item, originalIdx) => ({ item, originalIdx }))
    .filter(({ item }) => {
      if (yearFilter === "ALL") return true;
      if (yearFilter === "PIN") return pinnedIds.has(item.id);
      return (item.dateLabel || "").includes(yearFilter);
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

      {!embedded && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-40 mx-auto h-[3px] w-full max-w-[430px] bg-transparent">
          <motion.div
            style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
            className="h-full w-full bg-[var(--theme-accent)]"
          />
        </div>
      )}

      <div
        className="relative overflow-x-clip pb-24"
        style={{ fontFamily: "var(--font-inter)" }}
      >
        {/* Demo Palette Switcher */}
        {isDemo && !embedded && (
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

        {/* ============================================================
            BABAK 1: SWISS GRID HEADER + Y2K DIGICAM VIEWFINDER HERO
        ============================================================ */}
        <header className="border-b border-[var(--theme-border)]">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.45, delay: 0.2 }}
            className="grid grid-cols-2 border-b border-[var(--theme-border)] font-mono text-[10px] uppercase"
          >
            <div className="flex items-center gap-2 border-r border-[var(--theme-border)] px-4 py-2.5 font-bold text-[var(--theme-accent)]">
              <motion.span
                animate={{ opacity: [1, 0.2, 1] }}
                transition={{ duration: 1.3, repeat: Infinity }}
                className="inline-block h-2 w-2 rounded-full bg-[var(--theme-accent)]"
              />
              {data.occasion}
            </div>
            <div className="px-4 py-2.5 text-right text-[var(--theme-muted)]">
              SYS://{data.subdomain.toUpperCase()}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.65, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="px-5 py-6"
          >
            <h1 className="font-mono text-[32px] font-bold uppercase leading-[1.02] tracking-tight text-[var(--theme-text)]">
              {data.title}
            </h1>
            {data.subtitle && (
              <p className="mt-3 text-xs leading-relaxed text-[var(--theme-muted)]">
                {data.subtitle}
              </p>
            )}
          </motion.div>

          <div className="grid grid-cols-2 border-t border-[var(--theme-border)] font-mono text-[9px] uppercase text-[var(--theme-muted)]">
            <div className="border-r border-[var(--theme-border)] px-4 py-2">
              DATE // {data.eventDate || "2026"}
            </div>
            <div className="truncate px-4 py-2">
              GPS // {data.location || "ARCHIVE"}
            </div>
          </div>

          {/* Interactive Y2K Camera Viewfinder Hero */}
          {data.coverUrl && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={opened ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.65, delay: 0.44 }}
              className="border-t border-[var(--theme-border)] bg-[var(--theme-surface)]/55 p-4"
            >
              <div className="mb-2 flex items-center justify-between font-mono text-[9px] uppercase">
                <span className="inline-flex items-center gap-1 font-bold text-[var(--theme-text)]">
                  <Aperture className="h-3 w-3 text-[var(--theme-accent)]" />
                  VIEWFINDER · ISO 400
                </span>
                <div className="flex gap-1">
                  {(Object.keys(LENS_FILTERS) as LensMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setLensMode(mode)}
                      className={`border px-1.5 py-0.5 text-[8px] font-bold uppercase transition-colors ${
                        lensMode === mode
                          ? "border-[var(--theme-accent)] bg-[var(--theme-accent)] text-[#111]"
                          : "border-[var(--theme-border)] bg-[var(--theme-bg)] text-[var(--theme-muted)]"
                      }`}
                    >
                      {LENS_FILTERS[mode].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative aspect-[4/3] w-full overflow-hidden border-2 border-[var(--theme-text)] bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.coverUrl}
                  alt={data.title}
                  style={{ filter: LENS_FILTERS[lensMode].css }}
                  className="h-full w-full object-cover transition-all duration-300"
                />

                {/* Viewfinder Focus Reticle Overlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between">
                    <span className="h-4 w-4 border-l-2 border-t-2 border-white/85" />
                    <span className="bg-black/65 px-1.5 py-0.5 font-mono text-[8px] font-bold text-white">
                      REC ● 00:12:26
                    </span>
                    <span className="h-4 w-4 border-r-2 border-t-2 border-white/85" />
                  </div>
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/45">
                    <Crosshair className="h-4 w-4 text-white/75" strokeWidth={1.5} />
                  </div>
                  <div className="flex items-end justify-between">
                    <span className="h-4 w-4 border-b-2 border-l-2 border-white/85" />
                    <span className="bg-black/65 px-1.5 py-0.5 font-mono text-[8px] uppercase text-white">
                      F/2.8 · 1/250s · [{LENS_FILTERS[lensMode].label}]
                    </span>
                    <span className="h-4 w-4 border-b-2 border-r-2 border-white/85" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </header>

        {/* ============================================================
            BABAK 2: DARKROOM NEGATIVE ROLL (KETUK UNTUK CUCI FOTO!)
        ============================================================ */}
        {data.mediaItems.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.55 }}
            className="border-b border-[var(--theme-border)] bg-[#0E0F11] py-7 text-[#F4F4F0]"
          >
            <div className="flex items-center justify-between gap-2 px-5">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[var(--theme-accent)]">
                  <Film className="h-3.5 w-3.5" />
                  DARKROOM ROLL · CUCI {developedIds.size}/{data.mediaItems.length}
                </p>
                <p className="mt-1 font-mono text-[10px] text-white/65">
                  Ketuk klise negatif untuk memunculkan warnanya
                </p>
              </div>
              {developedIds.size < data.mediaItems.length && (
                <button
                  type="button"
                  onClick={developAll}
                  className="shrink-0 border border-white/30 bg-white/10 px-2.5 py-1 font-mono text-[8px] font-bold uppercase text-white hover:bg-white/20"
                >
                  Cuci Semua
                </button>
              )}
            </div>

            <div className="mt-4 flex gap-3 overflow-x-auto px-5 pb-2">
              {data.mediaItems.map((item, idx) => {
                const isDeveloped = developedIds.has(item.id);
                const isFlashing = flashId === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleDevelopOrOpen(item.id, idx)}
                    className="group relative w-[164px] shrink-0 border border-white/20 bg-[#17181C] p-1.5 text-left"
                  >
                    {/* Negative Film Edge Code */}
                    <div className="mb-1 flex items-center justify-between font-mono text-[7px] uppercase text-[#FFB74D]">
                      <span>KODAK 400TX</span>
                      <span>{String(idx + 1).padStart(2, "0")}A</span>
                    </div>

                    <div className="relative aspect-[4/3] w-full overflow-hidden border border-white/15 bg-black">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageUrl}
                        alt={item.caption || `Negatif ${idx + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-all duration-500"
                        style={{
                          filter: isDeveloped
                            ? "none"
                            : "invert(0.9) sepia(0.45) hue-rotate(175deg) contrast(1.15)",
                        }}
                      />

                      {/* Darkroom Develop Flash */}
                      {isFlashing && (
                        <motion.span
                          initial={{ opacity: 0.95 }}
                          animate={{ opacity: 0 }}
                          transition={{ duration: 0.35 }}
                          className="pointer-events-none absolute inset-0 bg-white"
                        />
                      )}

                      {!isDeveloped && (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                          <span className="border border-white/60 bg-black/75 px-2 py-0.5 font-mono text-[8px] font-bold uppercase text-white">
                            TAP: CUCI FOTO
                          </span>
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 truncate font-mono text-[9px] uppercase text-white/85">
                      {isDeveloped ? item.caption : `[UNDEVELOPED_0${idx + 1}]`}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* ============================================================
            BABAK 3: STACKED Y2K OS DESKTOP IMAGE WINDOWS
        ============================================================ */}
        {osWindowItems.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6 }}
            className="border-b border-[var(--theme-border)] bg-[var(--theme-surface)]/70 px-5 py-9"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase text-[var(--theme-accent)]">
                  <Layers className="h-3.5 w-3.5" />
                  DESKTOP OS // VIEWER
                </p>
                <h2 className="mt-0.5 font-mono text-lg font-bold uppercase text-[var(--theme-text)]">
                  Jendela Arsip
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  setActiveWinIdx((prev) => (prev + 1) % osWindowItems.length)
                }
                className="border border-[var(--theme-text)] bg-[var(--theme-bg)] px-2.5 py-1 font-mono text-[9px] font-bold uppercase text-[var(--theme-text)] shadow-[2px_2px_0_var(--theme-text)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
              >
                Ganti Jendela →
              </button>
            </div>

            {/* Layered Retro OS Windows */}
            <div className="relative mt-6 h-[328px]">
              {osWindowItems.map((item, idx) => {
                const offset =
                  (idx - safeWinIdx + osWindowItems.length) % osWindowItems.length;
                const isFront = offset === 0;
                const visibleStack = offset <= 2;
                if (!visibleStack) return null;

                return (
                  <motion.div
                    key={item.id}
                    animate={{
                      x: offset * 10,
                      y: offset * 12,
                      scale: 1 - offset * 0.035,
                      opacity: 1 - offset * 0.2,
                      zIndex: 20 - offset,
                    }}
                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                    onClick={() => {
                      if (isFront) openLightbox(idx);
                      else setActiveWinIdx(idx);
                    }}
                    className="absolute inset-x-0 top-0 cursor-pointer border-2 border-[var(--theme-text)] bg-[var(--theme-bg)] shadow-[5px_5px_0_var(--theme-text)]"
                  >
                    {/* Classic OS Title Bar */}
                    <div
                      className={`flex items-center justify-between border-b-2 border-[var(--theme-text)] px-2.5 py-1.5 font-mono text-[9px] font-bold uppercase ${
                        isFront
                          ? "bg-[var(--theme-text)] text-[var(--theme-bg)]"
                          : "bg-[var(--theme-surface)] text-[var(--theme-muted)]"
                      }`}
                    >
                      <span className="truncate">
                        IMG_0{idx + 1}.RAW — {item.dateLabel || "ARC"}
                      </span>
                      <div className="ml-2 flex shrink-0 items-center gap-1">
                        <span className="inline-block h-2.5 w-2.5 border border-current" />
                        <span className="inline-block h-2.5 w-2.5 border border-current bg-[var(--theme-accent)]" />
                      </div>
                    </div>

                    {/* Window Image Body */}
                    <div className="p-2.5">
                      <div className="aspect-[16/10.5] w-full overflow-hidden border border-[var(--theme-border)] bg-black/10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.imageUrl}
                          alt={item.caption || `Window ${idx + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2 font-mono">
                        <p className="truncate text-[10px] font-bold uppercase text-[var(--theme-text)]">
                          {item.caption}
                        </p>
                        <span className="shrink-0 text-[8px] uppercase text-[var(--theme-accent)]">
                          [OPEN]
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-[11px] text-[var(--theme-muted)]">
                        {item.storyBehind || "Ketuk jendela aktif untuk membuka detail."}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* OS Taskbar Tabs */}
            <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
              {osWindowItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveWinIdx(idx)}
                  className={`shrink-0 border border-[var(--theme-text)] px-2.5 py-1 font-mono text-[8px] font-bold uppercase transition-colors ${
                    idx === safeWinIdx
                      ? "bg-[var(--theme-accent)] text-[#111]"
                      : "bg-[var(--theme-bg)] text-[var(--theme-muted)]"
                  }`}
                >
                  0{idx + 1}.RAW
                </button>
              ))}
            </div>
          </motion.section>
        )}

        {/* ============================================================
            BABAK 4: TERMINAL MANIFESTO / REDAKSI DECODER
        ============================================================ */}
        {(data.letterHeading || paragraphs.length > 0) && (
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6 }}
            className="border-b border-[var(--theme-border)] px-5 py-8"
          >
            <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase">
              <span className="inline-flex items-center gap-1.5 font-bold text-[var(--theme-accent)]">
                <Terminal className="h-3.5 w-3.5" />
                {data.letterHeading || "MEMO // 001"}
              </span>
              <button
                type="button"
                onClick={() => setMemoMode((m) => (m === "TEXT" ? "SPEC" : "TEXT"))}
                className="border border-[var(--theme-border)] px-2 py-0.5 text-[8px] text-[var(--theme-text)]"
              >
                {memoMode === "TEXT" ? "[RAW_SPEC]" : "[READ_TEXT]"}
              </button>
            </div>

            {memoMode === "TEXT" ? (
              <div className="mt-4 space-y-3.5 text-xs leading-[1.82] text-[var(--theme-text)]/88">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            ) : (
              <div className="mt-4 border border-[var(--theme-border)] bg-[var(--theme-surface)] p-3.5 font-mono text-[10px] leading-relaxed text-[var(--theme-text)]">
                <p>PROJECT_ID : {data.subdomain.toUpperCase()}</p>
                <p>FRAMES_LOG : {data.mediaItems.length} ASSETS VERIFIED</p>
                <p>DEVELOPED  : {developedIds.size} / {data.mediaItems.length}</p>
                <p>LOCATION   : {data.location || "UNKNOWN"}</p>
                <p>CHECKSUM   : OK [200]</p>
              </div>
            )}

            {data.letterSender && (
              <p className="mt-5 border-t border-[var(--theme-border)] pt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
                SIGNED // {data.letterSender}
              </p>
            )}
          </motion.section>
        )}

        {/* ============================================================
            BABAK 5: SWISS BLUEPRINT MATRIX (4 BENTUK KARTU TEKNIS BERBEDA!)
        ============================================================ */}
        {data.mediaItems.length > 0 && (
          <section className="relative border-b border-[var(--theme-border)] px-5 py-9">
            {showBlueprintGrid && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />
            )}

            <div className="relative z-10">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <span className="font-mono text-[9px] font-bold uppercase text-[var(--theme-accent)]">
                    BLUEPRINT MATRIX // {filteredFrames.length} ASSETS
                  </span>
                  <h2 className="mt-0.5 font-mono text-xl font-bold uppercase text-[var(--theme-text)]">
                    Indeks Visual
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setShowBlueprintGrid((v) => !v)}
                  className="border border-[var(--theme-border)] bg-[var(--theme-bg)] px-2 py-1 font-mono text-[8px] uppercase text-[var(--theme-muted)]"
                >
                  GRID: {showBlueprintGrid ? "ON" : "OFF"}
                </button>
              </div>

              {/* Filter Chips */}
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {(["ALL", "2024", "2025", "2026", "PIN"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setYearFilter(f)}
                    className={`border px-2.5 py-1 font-mono text-[9px] font-bold uppercase transition-colors ${
                      yearFilter === f
                        ? "border-[var(--theme-accent)] bg-[var(--theme-accent)] text-[#111]"
                        : "border-[var(--theme-border)] bg-[var(--theme-bg)] text-[var(--theme-muted)]"
                    }`}
                  >
                    {f === "PIN" ? `PINNED (${pinnedIds.size})` : f}
                  </button>
                ))}
              </div>

              {filteredFrames.length === 0 ? (
                <p className="py-10 text-center font-mono text-[11px] uppercase text-[var(--theme-muted)]">
                  [NO FRAMES MATCH FILTER]
                </p>
              ) : (
                <div className="mt-5 grid grid-cols-2 gap-3.5">
                  {filteredFrames.map(({ item, originalIdx }, idx) => {
                    const cardType = idx % 4; // 4 bentuk kartu Swiss/Y2K berbeda!
                    const pinned = pinnedIds.has(item.id);
                    const code = `FR.${String(originalIdx + 1).padStart(2, "0")}`;

                    // TYPE 0: Wide CRT Monitor Card (col-span-2) with scanlines + glowing timestamp
                    if (cardType === 0) {
                      return (
                        <motion.article
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: "some" }}
                          transition={{ duration: 0.45 }}
                          className="col-span-2 border-2 border-[var(--theme-text)] bg-[var(--theme-bg)] p-2 shadow-[4px_4px_0_var(--theme-text)]"
                        >
                          <div className="mb-1.5 flex items-center justify-between font-mono text-[8px] font-bold uppercase">
                            <span className="text-[var(--theme-accent)]">
                              MONITOR // {code}
                            </span>
                            <button
                              type="button"
                              onClick={() => togglePin(item.id)}
                              aria-label="Pin frame"
                              className={pinned ? "text-[var(--theme-accent)]" : "opacity-45"}
                            >
                              <Pin className="h-3 w-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => openLightbox(originalIdx)}
                            className="group relative block aspect-[16/9] w-full overflow-hidden border border-[var(--theme-text)] bg-black"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.imageUrl}
                              alt={item.caption || code}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            {/* Subtle CRT scanline overlay */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 opacity-20"
                              style={{
                                backgroundImage:
                                  "repeating-linear-gradient(to bottom, #000 0px, #000 1px, transparent 1px, transparent 3px)",
                              }}
                            />
                            <span className="absolute bottom-2 right-2 bg-black/75 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#FF5722]">
                              {item.dateLabel || "2026:08"}
                            </span>
                          </button>
                          <p className="mt-2 truncate font-mono text-[10px] font-bold uppercase text-[var(--theme-text)]">
                            {item.caption}
                          </p>
                        </motion.article>
                      );
                    }

                    // TYPE 1: Chamfered Cut-Corner Specimen Card (clip-path diagonal corner)
                    if (cardType === 1) {
                      return (
                        <motion.article
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: "some" }}
                          transition={{ duration: 0.45, delay: 0.05 }}
                          className="col-span-1 flex flex-col justify-between border border-[var(--theme-text)] bg-[var(--theme-surface)] p-2"
                          style={{
                            clipPath:
                              "polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 0 100%)",
                          }}
                        >
                          <div className="mb-1.5 flex items-center justify-between pr-3 font-mono text-[8px] font-bold uppercase text-[var(--theme-muted)]">
                            <span>{code}</span>
                            <button
                              type="button"
                              onClick={() => togglePin(item.id)}
                              aria-label="Pin specimen"
                              className={pinned ? "text-[var(--theme-accent)]" : "opacity-45"}
                            >
                              <Pin className="h-3 w-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => openLightbox(originalIdx)}
                            className="group block aspect-[4/4.3] w-full overflow-hidden border border-[var(--theme-border)] bg-black"
                            style={{
                              clipPath:
                                "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)",
                            }}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.imageUrl}
                              alt={item.caption || code}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </button>
                          <div className="mt-2 font-mono">
                            <p className="truncate text-[9px] font-bold uppercase text-[var(--theme-text)]">
                              {item.caption}
                            </p>
                            <p className="mt-0.5 text-[7px] tracking-[0.2em] text-[var(--theme-muted)]">
                              ||| || |||| · {item.dateLabel || "Y2K"}
                            </p>
                          </div>
                        </motion.article>
                      );
                    }

                    // TYPE 2: Optical Radar Scope Circular Card
                    if (cardType === 2) {
                      return (
                        <motion.article
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: "some" }}
                          transition={{ duration: 0.45, delay: 0.08 }}
                          className="col-span-1 flex flex-col items-center justify-between border border-[var(--theme-text)] bg-[var(--theme-bg)] p-2.5"
                        >
                          <div className="flex w-full items-center justify-between font-mono text-[8px] font-bold uppercase text-[var(--theme-accent)]">
                            <span>SCOPE // {code}</span>
                            <button
                              type="button"
                              onClick={() => togglePin(item.id)}
                              aria-label="Pin scope"
                              className={pinned ? "text-[var(--theme-accent)]" : "opacity-45"}
                            >
                              <Pin className="h-3 w-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => openLightbox(originalIdx)}
                            className="group relative my-2 aspect-square w-[90%] overflow-hidden rounded-full border-2 border-dashed border-[var(--theme-text)] p-1"
                          >
                            <div className="relative h-full w-full overflow-hidden rounded-full bg-black">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.imageUrl}
                                alt={item.caption || code}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                              />
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] bg-white/35"
                              />
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 left-1/2 w-[1px] bg-white/35"
                              />
                            </div>
                          </button>
                          <p className="w-full truncate text-center font-mono text-[9px] font-bold uppercase text-[var(--theme-text)]">
                            {item.caption}
                          </p>
                        </motion.article>
                      );
                    }

                    // TYPE 3: Horizontal Brutalist Split Spec-Sheet Card (col-span-2)
                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={{ duration: 0.45 }}
                        className="col-span-2 grid grid-cols-[142px_1fr] border-2 border-[var(--theme-text)] bg-[var(--theme-bg)] shadow-[4px_4px_0_var(--theme-accent)]"
                      >
                        <button
                          type="button"
                          onClick={() => openLightbox(originalIdx)}
                          className="group relative h-full min-h-[122px] overflow-hidden border-r-2 border-[var(--theme-text)] bg-black"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.caption || code}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </button>
                        <div className="flex min-w-0 flex-col justify-between p-3 font-mono">
                          <div className="flex items-center justify-between gap-2 text-[8px] font-bold uppercase">
                            <span className="bg-[var(--theme-text)] px-1.5 py-0.5 text-[var(--theme-bg)]">
                              {code}
                            </span>
                            <button
                              type="button"
                              onClick={() => togglePin(item.id)}
                              aria-label="Pin spec"
                              className={pinned ? "text-[var(--theme-accent)]" : "opacity-45"}
                            >
                              <Pin className="h-3 w-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => openLightbox(originalIdx)}
                            className="my-1.5 text-left"
                          >
                            <p className="truncate text-[11px] font-bold uppercase text-[var(--theme-text)]">
                              {item.caption}
                            </p>
                            <p className="mt-1 line-clamp-2 font-sans text-[11px] leading-snug text-[var(--theme-muted)]">
                              {item.storyBehind || "Dokumentasi arsip terverifikasi."}
                            </p>
                          </button>
                          <div className="flex items-center justify-between border-t border-[var(--theme-border)] pt-1.5 text-[8px] uppercase text-[var(--theme-muted)]">
                            <span>{item.dateLabel || "ARCHIVE"}</span>
                            <span className="inline-flex items-center gap-0.5 text-[var(--theme-accent)]">
                              <Sparkles className="h-2.5 w-2.5" />
                              SPEC
                            </span>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              )}
            </div>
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

        <footer className="border-t border-[var(--theme-border)] px-5 pt-7 pb-6">
          <div className="flex items-center justify-between gap-4">
            <div className="font-mono">
              <p className="text-xs font-bold uppercase text-[var(--theme-text)]">
                {data.title}
              </p>
              <p className="mt-0.5 text-[9px] uppercase text-[var(--theme-muted)]">
                SWISS_Y2K ARCHIVE // KENANGIN NFC
              </p>
            </div>
            <EditPinModal capsuleId={data.id} isDemo={isDemo} />
          </div>
        </footer>
      </div>

      {/* 3D Archival Spec Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-5 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[350px]"
            >
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase text-white">
                <span>
                  FR.{String((lightboxIdx ?? 0) + 1).padStart(2, "0")} //{" "}
                  {lightboxItem.dateLabel || "ARC"}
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

              <div className="card-scene h-[385px] w-full">
                <motion.div
                  animate={{ rotateY: lightboxFlipped ? 180 : 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setLightboxFlipped((v) => !v)}
                  className="card-3d relative h-full w-full cursor-pointer"
                >
                  <div className="card-face absolute inset-0 flex flex-col border-2 border-white bg-[#F5F5F3] p-3 text-[#111]">
                    <div className="aspect-[4/3.8] w-full overflow-hidden border border-black/20 bg-black/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={lightboxItem.imageUrl}
                        alt={lightboxItem.caption || "Frame"}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="mt-3 flex flex-1 items-center justify-between gap-2 font-mono">
                      <p className="truncate text-xs font-bold uppercase">
                        {lightboxItem.caption}
                      </p>
                      <span className="inline-flex shrink-0 items-center gap-1 border border-black/30 px-2 py-1 text-[9px] font-bold uppercase">
                        <RotateCw className="h-2.5 w-2.5" />
                        Log
                      </span>
                    </div>
                  </div>

                  <div
                    className="card-face absolute inset-0 flex flex-col justify-between border-2 border-white bg-[#111] p-6 font-mono text-[#F5F5F3]"
                    style={{ transform: "rotateY(180deg)" }}
                  >
                    <span className="text-[10px] font-bold uppercase text-[#B9FF3B]">
                      [ARCHIVE_SPEC_LOG]
                    </span>
                    <div className="my-auto">
                      <h3 className="text-sm font-bold uppercase">
                        {lightboxItem.caption}
                      </h3>
                      <p className="mt-3 font-sans text-xs leading-[1.85] text-white/80">
                        {lightboxItem.storyBehind ||
                          "Tidak ada catatan arsip tambahan."}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase text-white/55">
                      Ketuk untuk kembali ke foto
                    </span>
                  </div>
                </motion.div>
              </div>

              <div className="mt-4 flex items-center justify-between font-mono">
                <button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  className="inline-flex items-center gap-1 border border-white/30 bg-white/10 px-3.5 py-1.5 text-[10px] uppercase text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  className="inline-flex items-center gap-1 border border-white/30 bg-white/10 px-3.5 py-1.5 text-[10px] uppercase text-white"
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
