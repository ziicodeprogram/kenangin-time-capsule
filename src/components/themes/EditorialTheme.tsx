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
  Bookmark,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  MapPin,
  RotateCw,
  Sparkles,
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

interface EditorialThemeProps {
  data: CapsulePublicData;
  isDemo?: boolean;
  embedded?: boolean;
}

const ROMAN_NUMERALS = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
];

type CoverFrameStyle = "ARCH" | "MAT" | "BLEED";

export function EditorialTheme({
  data,
  isDemo = false,
  embedded = false,
}: EditorialThemeProps) {
  const [selectedPaletteId, setSelectedPaletteId] = useState(data.colorPalette);
  const [opened, setOpened] = useState(embedded);

  // Interactive Editorial States
  const [coverFrame, setCoverFrame] = useState<CoverFrameStyle>("ARCH");
  const [lovedCover, setLovedCover] = useState(false);
  const [spreadIdx, setSpreadIdx] = useState(0);
  const [spreadDir, setSpreadDir] = useState<1 | -1>(1);
  const [accordionIdx, setAccordionIdx] = useState(0);
  const [letterExpanded, setLetterExpanded] = useState(false);

  const [galleryFilter, setGalleryFilter] = useState<
    "ALL" | "2024" | "2025" | "2026" | "SAVED"
  >("ALL");
  const [showPlaques, setShowPlaques] = useState(true);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() => new Set());

  // 3D Museum Lightbox
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [lightboxFlipped, setLightboxFlipped] = useState(false);

  const audioRef = useRef<AmbientAudioHandle | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setSelectedPaletteId(data.colorPalette);
  }, [data.colorPalette]);

  const palette = getThemePalette("EDITORIAL", selectedPaletteId);
  const editorialPalettes = THEME_REGISTRY.EDITORIAL.palettes;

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
  const coverImgY = useTransform(heroScroll, [0, 1], [0, embedded ? 0 : 42]);
  const coverImgScale = useTransform(
    heroScroll,
    [0, 1],
    [1.03, embedded ? 1.03 : 1.11]
  );

  useEffect(() => {
    if (isDemo) return;
    void fetch(`/api/capsules/${data.id}/view`, { method: "POST" }).catch(() => {});
  }, [data.id, isDemo]);

  function handlePreloaderOpen() {
    if (!embedded) {
      window.scrollTo({ top: 0 });
    }
    setOpened(true);
    audioRef.current?.startPlayback();
  }

  function toggleBookmark(id: string) {
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function stepSpread(delta: 1 | -1) {
    if (data.mediaItems.length <= 1) return;
    setSpreadDir(delta);
    setSpreadIdx(
      (prev) => (prev + delta + data.mediaItems.length) % data.mediaItems.length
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

  const safeSpreadIdx =
    data.mediaItems.length > 0 ? spreadIdx % data.mediaItems.length : 0;
  const spreadMain = data.mediaItems[safeSpreadIdx] ?? null;
  const spreadInsetIdx =
    data.mediaItems.length > 1
      ? (safeSpreadIdx + 1) % data.mediaItems.length
      : safeSpreadIdx;
  const spreadInset =
    data.mediaItems.length > 1 ? data.mediaItems[spreadInsetIdx] ?? null : null;

  const accordionItems = data.mediaItems.slice(0, 5);

  const filteredGallery = data.mediaItems
    .map((item, originalIdx) => ({ item, originalIdx }))
    .filter(({ item }) => {
      if (galleryFilter === "ALL") return true;
      if (galleryFilter === "SAVED") return bookmarkedIds.has(item.id);
      return (item.dateLabel || "").includes(galleryFilter);
    });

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
          onOpen={handlePreloaderOpen}
        />
      )}

      {/* Subtle Scroll Reading Progress Bar */}
      {!embedded && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-40 mx-auto h-[2.5px] w-full max-w-[430px] bg-transparent">
          <motion.div
            style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
            className="h-full w-full bg-[var(--theme-accent)]"
          />
        </div>
      )}

      <div className="relative overflow-x-clip pb-24">
        {/* Demo Palette Switcher */}
        {isDemo && !embedded && (
          <div className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[var(--theme-border)] bg-[var(--theme-bg)]/92 px-4 py-2.5 backdrop-blur-md">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--theme-muted)]">
              Demo · Editorial
            </span>
            <div className="flex items-center gap-1.5">
              {editorialPalettes.map((p) => {
                const active = p.id === palette.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPaletteId(p.id)}
                    title={p.label}
                    className={`flex items-center gap-1.5 border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors ${
                      active
                        ? "border-[var(--theme-text)] bg-[var(--theme-text)] text-[var(--theme-bg)]"
                        : "border-[var(--theme-border)] text-[var(--theme-muted)] hover:border-[var(--theme-text)]"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full border border-black/20"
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
            BABAK 1: MAGAZINE MASTHEAD & MORPHING ARCHITECTURAL COVER
        ============================================================ */}
        <header ref={heroRef} className="px-6 pt-7 pb-10">
          {/* Double-ruled Magazine Masthead */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="border-y border-[var(--theme-border)] py-2.5"
          >
            <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.22em]">
              <span className="text-[var(--theme-accent)]">{data.occasion}</span>
              <span className="text-[var(--theme-muted)]">
                VOL. 01 · {data.mediaItems.length} PLATES
              </span>
            </div>
          </motion.div>

          {/* Asymmetric Headline + Side Folio */}
          <div className="mt-6 grid grid-cols-[1fr_auto] items-end gap-3">
            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
              transition={{ duration: 0.75, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-[42px] leading-[1.02] tracking-tight text-[var(--theme-text)]"
            >
              {data.title}
            </motion.h1>

            <motion.div
              initial={{ opacity: 0 }}
              animate={opened ? { opacity: 1 } : { opacity: 0 }}
              transition={{ delay: 0.5 }}
              className="border-l border-[var(--theme-border)] pl-3 text-right font-mono text-[8px] uppercase leading-relaxed tracking-[0.18em] text-[var(--theme-muted)]"
            >
              <p>EDISI</p>
              <p className="font-bold text-[var(--theme-accent)]">MONOGRAF</p>
            </motion.div>
          </div>

          {data.subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.6, delay: 0.44, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3.5 max-w-[325px] text-xs leading-[1.75] text-[var(--theme-muted)]"
            >
              {data.subtitle}
            </motion.p>
          )}

          {/* Morphing Cover Frame Controls */}
          {data.coverUrl && (
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
              transition={{ duration: 0.8, delay: 0.54, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6"
            >
              <div className="mb-2.5 flex items-center justify-between">
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--theme-muted)]">
                  Bingkai Sampul
                </span>
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: "ARCH", label: "Lengkung" },
                      { id: "MAT", label: "Museum" },
                      { id: "BLEED", label: "Penuh" },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setCoverFrame(mode.id)}
                      className={`border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] transition-colors ${
                        coverFrame === mode.id
                          ? "border-[var(--theme-text)] bg-[var(--theme-text)] text-[var(--theme-bg)]"
                          : "border-[var(--theme-border)] text-[var(--theme-muted)] hover:border-[var(--theme-accent)]"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Architectural Frame Container */}
              <motion.div
                layout
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className={`relative transition-all duration-500 ${
                  coverFrame === "ARCH"
                    ? "rounded-t-[195px] border border-[var(--theme-border)] bg-[var(--theme-surface)] p-3 pb-4 shadow-[0_22px_40px_-28px_rgba(0,0,0,0.45)]"
                    : coverFrame === "MAT"
                    ? "border border-[var(--theme-text)]/25 bg-[var(--theme-surface)] p-5 shadow-[0_20px_38px_-24px_rgba(0,0,0,0.4)]"
                    : "border border-[var(--theme-border)] bg-[var(--theme-surface)] p-0"
                }`}
              >
                <div
                  className={`relative aspect-[3/3.9] w-full overflow-hidden bg-black/5 transition-all duration-500 ${
                    coverFrame === "ARCH"
                      ? "rounded-t-[185px]"
                      : coverFrame === "MAT"
                      ? "border border-[var(--theme-border)]"
                      : ""
                  }`}
                >
                  <motion.img
                    src={data.coverUrl}
                    alt={data.title}
                    style={{ y: coverImgY, scale: coverImgScale }}
                    className="h-full w-full object-cover will-change-transform"
                  />

                  {/* Subtle corner brass framing lines on BLEED */}
                  {coverFrame === "BLEED" && (
                    <>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l border-t border-white/70"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r border-t border-white/70"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b border-l border-white/70"
                      />
                    </>
                  )}

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    onClick={() => setLovedCover((v) => !v)}
                    aria-label="Sukai sampul"
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 border border-white/30 bg-black/50 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white backdrop-blur-md"
                  >
                    <Heart
                      className={`h-3 w-3 ${lovedCover ? "fill-white" : ""}`}
                      strokeWidth={1.8}
                    />
                    {lovedCover ? "Disukai" : "Plate 00"}
                  </motion.button>
                </div>

                {/* Museum Caption Line inside Mat/Arch */}
                {coverFrame !== "BLEED" && (
                  <div className="mt-3 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
                    <span className="inline-flex items-center gap-1 truncate">
                      <Calendar className="h-3 w-3 text-[var(--theme-accent)]" />
                      {data.eventDate || "EDISI KHUSUS"}
                    </span>
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="h-3 w-3 text-[var(--theme-accent)]" />
                      {data.location || data.subdomain}
                    </span>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </header>

        {/* ============================================================
            BABAK 2: INTERACTIVE 2-PAGE MAGAZINE SPREAD (ASYMMETRIC DUO)
        ============================================================ */}
        {spreadMain && (
          <motion.section
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-[var(--theme-border)] bg-[var(--theme-surface)]/45 px-6 py-11"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                  <BookOpen className="h-3 w-3" />
                  Editorial Spread
                </p>
                <h2 className="mt-1 font-serif text-2xl text-[var(--theme-text)]">
                  Bab {ROMAN_NUMERALS[safeSpreadIdx] || safeSpreadIdx + 1} · Sorotan
                </h2>
              </div>

              <div className="flex items-center gap-1.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => stepSpread(-1)}
                  aria-label="Bab sebelumnya"
                  className="border border-[var(--theme-border)] bg-[var(--theme-bg)] p-2 text-[var(--theme-text)] hover:border-[var(--theme-accent)]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => stepSpread(1)}
                  aria-label="Bab berikutnya"
                  className="border border-[var(--theme-text)] bg-[var(--theme-text)] p-2 text-[var(--theme-bg)]"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </motion.button>
              </div>
            </div>

            {/* Asymmetric Spread Card: Main Portrait + Floating Inset Plate */}
            <div className="mt-6 overflow-hidden">
              <AnimatePresence mode="wait" custom={spreadDir}>
                <motion.div
                  key={spreadMain.id}
                  initial={{ opacity: 0, x: spreadDir > 0 ? 32 : -32 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: spreadDir > 0 ? -32 : 32 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="relative"
                >
                  <div className="grid grid-cols-[1fr_118px] items-start gap-3">
                    {/* Primary Tall Magazine Plate */}
                    <button
                      type="button"
                      onClick={() => openLightbox(safeSpreadIdx)}
                      className="group relative block w-full overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-bg)] p-1.5 text-left shadow-sm"
                    >
                      <div className="aspect-[3/4] w-full overflow-hidden bg-black/5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={spreadMain.imageUrl}
                          alt={spreadMain.caption || "Editorial Plate"}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between px-1 font-mono text-[8px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
                        <span>PLATE {String(safeSpreadIdx + 1).padStart(2, "0")}</span>
                        <span>{spreadMain.dateLabel || "ARCHIVE"}</span>
                      </div>
                    </button>

                    {/* Right Column: Roman Folio + Floating Next Inset Photo */}
                    <div className="flex flex-col justify-between gap-3 pt-2">
                      <div className="border-b border-[var(--theme-border)] pb-3">
                        <span className="font-serif text-4xl leading-none text-[var(--theme-accent)]/75">
                          {String(safeSpreadIdx + 1).padStart(2, "0")}
                        </span>
                        <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.16em] text-[var(--theme-muted)]">
                          DARI {String(data.mediaItems.length).padStart(2, "0")}
                        </p>
                      </div>

                      {spreadInset && (
                        <button
                          type="button"
                          onClick={() => stepSpread(1)}
                          className="group relative block w-full overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-bg)] p-1 text-left shadow-md"
                        >
                          <div className="aspect-square w-full overflow-hidden bg-black/5">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={spreadInset.imageUrl}
                              alt={spreadInset.caption || "Next plate"}
                              loading="lazy"
                              className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-100"
                            />
                          </div>
                          <span className="mt-1 block truncate font-mono text-[7px] uppercase tracking-[0.12em] text-[var(--theme-accent)]">
                            NEXT →
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Editorial Story Caption Box below Spread */}
                  <div className="mt-4 border-l-2 border-[var(--theme-accent)] bg-[var(--theme-bg)] px-4 py-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-xl leading-snug text-[var(--theme-text)]">
                        {spreadMain.caption || `Bab ${safeSpreadIdx + 1}`}
                      </h3>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(spreadMain.id)}
                        aria-label="Simpan sorotan"
                        className="shrink-0 p-1 text-[var(--theme-accent)]"
                      >
                        <Bookmark
                          className={`h-4 w-4 ${
                            bookmarkedIds.has(spreadMain.id)
                              ? "fill-current"
                              : "opacity-45"
                          }`}
                          strokeWidth={1.6}
                        />
                      </button>
                    </div>
                    <p className="mt-1.5 text-xs leading-[1.75] text-[var(--theme-muted)]">
                      {spreadMain.storyBehind ||
                        "Ketuk foto utama untuk membuka tampilan kurasi dan membalik catatan arsip."}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Chapter Jump Dots / Roman Numerals */}
            {data.mediaItems.length > 1 && (
              <div className="mt-5 flex gap-1.5 overflow-x-auto pb-1">
                {data.mediaItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSpreadDir(idx >= safeSpreadIdx ? 1 : -1);
                      setSpreadIdx(idx);
                    }}
                    className={`shrink-0 border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors ${
                      idx === safeSpreadIdx
                        ? "border-[var(--theme-text)] bg-[var(--theme-text)] text-[var(--theme-bg)]"
                        : "border-[var(--theme-border)] bg-[var(--theme-bg)] text-[var(--theme-muted)] hover:border-[var(--theme-accent)]"
                    }`}
                  >
                    {ROMAN_NUMERALS[idx] || idx + 1}
                  </button>
                ))}
              </div>
            )}
          </motion.section>
        )}

        {/* ============================================================
            BABAK 3: EXPANDING ACCORDION GALLERY SHUTTER BLADES
        ============================================================ */}
        {accordionItems.length >= 3 && (
          <motion.section
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-[var(--theme-border)] px-6 py-11"
          >
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                  Shutter Galeri · Interaktif
                </p>
                <h2 className="mt-1 font-serif text-2xl text-[var(--theme-text)]">
                  Tirai Momen
                </h2>
              </div>
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
                Ketuk bilah
              </span>
            </div>

            <div className="mt-5 flex h-[296px] w-full gap-1.5">
              {accordionItems.map((item, idx) => {
                const active = idx === accordionIdx;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    layout
                    transition={{ type: "spring", stiffness: 260, damping: 26 }}
                    onClick={() => {
                      if (active) openLightbox(idx);
                      else setAccordionIdx(idx);
                    }}
                    className={`relative h-full overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-surface)] text-left ${
                      active ? "flex-[4.6]" : "flex-[0.82]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.caption || `Tirai ${idx + 1}`}
                      loading="lazy"
                      className={`h-full w-full object-cover transition-all duration-500 ${
                        active ? "scale-100 brightness-100" : "scale-110 brightness-[0.55]"
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                    />

                    {active ? (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-x-0 bottom-0 p-3.5 text-white"
                      >
                        <span className="inline-block border border-white/35 bg-black/45 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em] backdrop-blur-sm">
                          {item.dateLabel || `FIG. 0${idx + 1}`}
                        </span>
                        <p className="mt-2 font-serif text-lg leading-tight">
                          {item.caption || `Momen #${idx + 1}`}
                        </p>
                        <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.14em] text-white/75">
                          Ketuk lagi untuk perbesar →
                        </p>
                      </motion.div>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-between py-3 text-white">
                        <span className="font-mono text-[9px] font-bold">
                          0{idx + 1}
                        </span>
                        <span
                          className="font-mono text-[8px] uppercase tracking-[0.2em] text-white/80"
                          style={{ writingMode: "vertical-rl" }}
                        >
                          {(item.caption || "PLATE").slice(0, 14)}
                        </span>
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* ============================================================
            BABAK 4: EDITORIAL DROP-CAP LETTER (LIPATAN SURAT)
        ============================================================ */}
        {(data.letterHeading || paragraphs.length > 0) && (
          <motion.section
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-[var(--theme-border)] bg-[var(--theme-surface)]/30 px-6 py-12"
          >
            <div className="flex items-center justify-between">
              <p className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                <Sparkles className="h-3 w-3" />
                Esai Kurator · Catatan
              </p>
              <span className="font-mono text-[9px] uppercase text-[var(--theme-muted)]">
                {letterExpanded ? "LENGKAP" : "PRATINJAU"}
              </span>
            </div>

            {data.letterHeading && (
              <h2 className="mt-3 font-serif text-[29px] leading-[1.15] text-[var(--theme-text)]">
                {data.letterHeading}
              </h2>
            )}

            <div className="mt-6 border border-[var(--theme-border)] bg-[var(--theme-bg)] p-5 shadow-[0_14px_30px_-24px_rgba(0,0,0,0.35)]">
              <div className="space-y-4 text-xs leading-[1.9] text-[var(--theme-muted)]">
                {(letterExpanded ? paragraphs : paragraphs.slice(0, 1)).map(
                  (paragraph, idx) => (
                    <motion.p
                      key={idx}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06 }}
                      className={
                        idx === 0
                          ? "first-letter:float-left first-letter:mr-2.5 first-letter:font-serif first-letter:text-4xl first-letter:leading-[0.85] first-letter:text-[var(--theme-accent)]"
                          : ""
                      }
                    >
                      {paragraph}
                    </motion.p>
                  )
                )}
              </div>

              {paragraphs.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLetterExpanded((v) => !v)}
                  className="mt-5 inline-flex items-center gap-1.5 border-b border-[var(--theme-accent)] pb-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--theme-accent)] hover:text-[var(--theme-text)]"
                >
                  {letterExpanded
                    ? "Lipat kembali catatan"
                    : `Buka seluruh surat (${paragraphs.length} paragraf) →`}
                </button>
              )}

              {data.letterSender && (
                <div className="mt-6 flex items-center justify-between border-t border-[var(--theme-border)] pt-3.5">
                  <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-[var(--theme-muted)]">
                    DITULIS OLEH
                  </span>
                  <p className="font-serif text-xl italic text-[var(--theme-text)]">
                    — {data.letterSender}
                  </p>
                </div>
              )}
            </div>
          </motion.section>
        )}

        {/* ============================================================
            BABAK 5: MUSEUM GALLERY WALL (5 BENTUK KARTU FOTO BERBEDA!)
        ============================================================ */}
        {data.mediaItems.length > 0 && (
          <section className="border-t border-[var(--theme-border)] px-6 py-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              className="flex items-end justify-between gap-2"
            >
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                  Galeri Kurasi · {filteredGallery.length} / {data.mediaItems.length}
                </p>
                <h2 className="mt-1 font-serif text-2xl text-[var(--theme-text)]">
                  Dinding Pameran
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowPlaques((v) => !v)}
                className="inline-flex items-center gap-1 border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.14em] text-[var(--theme-muted)] hover:border-[var(--theme-accent)]"
              >
                <Eye className="h-3 w-3 text-[var(--theme-accent)]" />
                {showPlaques ? "Sembunyi Plakat" : "Tampil Plakat"}
              </button>
            </motion.div>

            {/* Filter Chips */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {(
                [
                  { id: "ALL", label: "Semua" },
                  { id: "2024", label: "2024" },
                  { id: "2025", label: "2025" },
                  { id: "2026", label: "2026" },
                  { id: "SAVED", label: `Disimpan (${bookmarkedIds.size})` },
                ] as const
              ).map((chip) => {
                const active = galleryFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setGalleryFilter(chip.id)}
                    className={`border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors ${
                      active
                        ? "border-[var(--theme-text)] bg-[var(--theme-text)] text-[var(--theme-bg)]"
                        : "border-[var(--theme-border)] bg-[var(--theme-bg)] text-[var(--theme-muted)] hover:border-[var(--theme-accent)]"
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {filteredGallery.length === 0 ? (
              <p className="py-10 text-center font-serif text-base italic text-[var(--theme-muted)]">
                Belum ada plate yang cocok dengan filter ini.
              </p>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3.5">
                {filteredGallery.map(({ item, originalIdx }, idx) => {
                  const shape = idx % 5; // 5 bentuk kartu museum yang berbeda!
                  const saved = bookmarkedIds.has(item.id);
                  const figNum = `FIG. ${String(originalIdx + 1).padStart(2, "0")}`;

                  // SHAPE 0: Wide Cinema Letterbox (col-span-2) with double hairline brass frame
                  if (shape === 0) {
                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={{ duration: 0.55 }}
                        className="col-span-2 border border-[var(--theme-border)] bg-[var(--theme-surface)] p-2.5 shadow-sm"
                      >
                        <button
                          type="button"
                          onClick={() => openLightbox(originalIdx)}
                          className="group relative block aspect-[16/9] w-full overflow-hidden border border-[var(--theme-border)] bg-black/5"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.caption || figNum}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                          <span className="absolute left-2.5 top-2.5 border border-white/40 bg-black/50 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                            {figNum} · PANORAMA
                          </span>
                        </button>
                        {showPlaques && (
                          <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
                            <div className="min-w-0">
                              <p className="truncate font-serif text-sm text-[var(--theme-text)]">
                                {item.caption || `Plate ${originalIdx + 1}`}
                              </p>
                              <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
                                {item.dateLabel || "KOLEKSI UTAMA"}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleBookmark(item.id)}
                              aria-label="Simpan plate"
                              className="p-1 text-[var(--theme-accent)]"
                            >
                              <Bookmark
                                className={`h-3.5 w-3.5 ${
                                  saved ? "fill-current" : "opacity-45"
                                }`}
                              />
                            </button>
                          </div>
                        )}
                      </motion.article>
                    );
                  }

                  // SHAPE 1: Roman Arch Niche Frame
                  if (shape === 1) {
                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={{ duration: 0.55, delay: 0.05 }}
                        className="col-span-1 flex flex-col justify-between rounded-t-[105px] border border-[var(--theme-border)] bg-[var(--theme-surface)] p-2 pb-2.5 shadow-sm"
                      >
                        <button
                          type="button"
                          onClick={() => openLightbox(originalIdx)}
                          className="group relative block aspect-[3/4] w-full overflow-hidden rounded-t-[96px] bg-black/5"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.caption || figNum}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                          />
                        </button>
                        {showPlaques && (
                          <div className="mt-2 flex items-center justify-between gap-1 px-1">
                            <div className="min-w-0">
                              <p className="font-mono text-[7px] uppercase tracking-[0.16em] text-[var(--theme-accent)]">
                                {figNum}
                              </p>
                              <p className="truncate font-serif text-xs text-[var(--theme-text)]">
                                {item.caption}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleBookmark(item.id)}
                              aria-label="Simpan plate"
                              className="shrink-0 p-0.5 text-[var(--theme-accent)]"
                            >
                              <Bookmark
                                className={`h-3 w-3 ${saved ? "fill-current" : "opacity-40"}`}
                              />
                            </button>
                          </div>
                        )}
                      </motion.article>
                    );
                  }

                  // SHAPE 2: Museum Passe-partout Thick Mat Card
                  if (shape === 2) {
                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={{ duration: 0.55, delay: 0.08 }}
                        className="col-span-1 flex flex-col justify-between border border-[var(--theme-text)]/25 bg-[var(--theme-bg)] p-3 shadow-sm"
                      >
                        <button
                          type="button"
                          onClick={() => openLightbox(originalIdx)}
                          className="group relative block aspect-[4/4.6] w-full overflow-hidden border border-[var(--theme-border)] bg-black/5 shadow-inner"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.caption || figNum}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                          />
                        </button>
                        {showPlaques && (
                          <div className="mt-2.5 border-t border-[var(--theme-border)] pt-2 text-center">
                            <p className="truncate font-serif text-xs italic text-[var(--theme-text)]">
                              {item.caption}
                            </p>
                            <div className="mt-1 flex items-center justify-center gap-2">
                              <span className="font-mono text-[7px] uppercase tracking-[0.16em] text-[var(--theme-muted)]">
                                {item.dateLabel || figNum}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleBookmark(item.id)}
                                aria-label="Simpan plate"
                                className="text-[var(--theme-accent)]"
                              >
                                <Bookmark
                                  className={`h-3 w-3 ${
                                    saved ? "fill-current" : "opacity-40"
                                  }`}
                                />
                              </button>
                            </div>
                          </div>
                        )}
                      </motion.article>
                    );
                  }

                  // SHAPE 3: Oval Portrait Cameo inside Double-Ruled Plaque
                  if (shape === 3) {
                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={{ duration: 0.55, delay: 0.05 }}
                        className="col-span-1 flex flex-col items-center justify-between border border-[var(--theme-border)] bg-[var(--theme-surface)]/80 p-3 shadow-sm"
                      >
                        <div className="flex w-full items-center justify-between font-mono text-[7px] uppercase tracking-[0.16em] text-[var(--theme-accent)]">
                          <span>✦ {figNum}</span>
                          <button
                            type="button"
                            onClick={() => toggleBookmark(item.id)}
                            aria-label="Simpan plate"
                          >
                            <Bookmark
                              className={`h-3 w-3 ${saved ? "fill-current" : "opacity-40"}`}
                            />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => openLightbox(originalIdx)}
                          className="group my-2 block aspect-[3/4] w-[86%] overflow-hidden rounded-full border border-[var(--theme-accent)]/50 p-1"
                        >
                          <div className="h-full w-full overflow-hidden rounded-full bg-black/5">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.imageUrl}
                              alt={item.caption || figNum}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                            />
                          </div>
                        </button>
                        {showPlaques && (
                          <p className="w-full truncate text-center font-serif text-xs text-[var(--theme-text)]">
                            {item.caption}
                          </p>
                        )}
                      </motion.article>
                    );
                  }

                  // SHAPE 4: Editorial Split-Folio Side Index Card
                  return (
                    <motion.article
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{ duration: 0.55, delay: 0.08 }}
                      className="col-span-1 flex flex-col justify-between border border-[var(--theme-border)] bg-[var(--theme-bg)] shadow-sm"
                    >
                      <div className="grid grid-cols-[1fr_22px]">
                        <button
                          type="button"
                          onClick={() => openLightbox(originalIdx)}
                          className="group relative block aspect-[4/4.8] w-full overflow-hidden bg-black/5"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.caption || figNum}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                          />
                        </button>
                        <div className="flex flex-col items-center justify-between border-l border-[var(--theme-border)] bg-[var(--theme-surface)] py-2 font-mono text-[7px] uppercase tracking-[0.16em] text-[var(--theme-muted)]">
                          <span>{String(originalIdx + 1).padStart(2, "0")}</span>
                          <span style={{ writingMode: "vertical-rl" }}>
                            {item.dateLabel || "ARC"}
                          </span>
                        </div>
                      </div>
                      {showPlaques && (
                        <div className="flex items-center justify-between gap-1 border-t border-[var(--theme-border)] px-2.5 py-2">
                          <p className="truncate font-serif text-xs text-[var(--theme-text)]">
                            {item.caption}
                          </p>
                          <button
                            type="button"
                            onClick={() => toggleBookmark(item.id)}
                            aria-label="Simpan plate"
                            className="shrink-0 text-[var(--theme-accent)]"
                          >
                            <Bookmark
                              className={`h-3 w-3 ${saved ? "fill-current" : "opacity-40"}`}
                            />
                          </button>
                        </div>
                      )}
                    </motion.article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ============================================================
            BABAK 6: BUKU TAMU & COLOPHON FOOTER
        ============================================================ */}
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
              <p className="font-serif text-sm text-[var(--theme-text)]">
                {data.title}
              </p>
              <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--theme-muted)]">
                Editorial Monograph · Kenangin NFC
              </p>
            </div>
            <EditPinModal capsuleId={data.id} isDemo={isDemo} />
          </div>
        </footer>
      </div>

      {/* 3D Flip Museum Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-5 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[350px]"
            >
              <div className="mb-2 flex items-center justify-between text-white">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                  PLATE {String((lightboxIdx ?? 0) + 1).padStart(2, "0")} /{" "}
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

              <div className="card-scene h-[405px] w-full">
                <motion.div
                  animate={{ rotateY: lightboxFlipped ? 180 : 0 }}
                  transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setLightboxFlipped((v) => !v)}
                  className="card-3d relative h-full w-full cursor-pointer"
                >
                  <div className="card-face absolute inset-0 flex flex-col border border-white/20 bg-[#FAF8F5] p-3.5 text-[#1A1A18] shadow-2xl">
                    <div className="aspect-[4/4.2] w-full overflow-hidden border border-black/10 bg-black/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={lightboxItem.imageUrl}
                        alt={lightboxItem.caption || "Plate"}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="mt-3 flex flex-1 items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-serif text-base leading-snug">
                          {lightboxItem.caption}
                        </p>
                        <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-[#8C7A6B]">
                          {lightboxItem.dateLabel || "MONOGRAF"}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 border border-black/15 px-2 py-1 font-mono text-[9px] uppercase">
                        <RotateCw className="h-2.5 w-2.5" />
                        Kurasi
                      </span>
                    </div>
                  </div>

                  <div
                    className="card-face absolute inset-0 flex flex-col justify-between border border-white/20 bg-[#FAF8F5] p-6 text-[#1A1A18] shadow-2xl"
                    style={{ transform: "rotateY(180deg)" }}
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8C7A6B]">
                      {lightboxItem.dateLabel || "CATATAN KURATOR"}
                    </span>
                    <div className="my-auto">
                      <h3 className="font-serif text-2xl">{lightboxItem.caption}</h3>
                      <p className="mt-3 text-xs leading-[1.85] text-[#5C564F]">
                        {lightboxItem.storyBehind ||
                          "Tidak ada catatan tambahan untuk foto ini."}
                      </p>
                    </div>
                    <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#7A746C]">
                      Ketuk lagi untuk kembali ke foto
                    </span>
                  </div>
                </motion.div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  className="inline-flex items-center gap-1 border border-white/25 bg-white/10 px-3.5 py-1.5 font-mono text-[10px] uppercase text-white hover:bg-white/20"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  className="inline-flex items-center gap-1 border border-white/25 bg-white/10 px-3.5 py-1.5 font-mono text-[10px] uppercase text-white hover:bg-white/20"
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
