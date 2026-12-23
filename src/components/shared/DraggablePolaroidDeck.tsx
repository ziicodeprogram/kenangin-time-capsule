"use client";

import { useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCw } from "lucide-react";

export interface PolaroidMediaItem {
  id: string;
  imageUrl: string;
  caption: string | null;
  dateLabel: string | null;
  storyBehind: string | null;
}

interface DraggablePolaroidDeckProps {
  items: PolaroidMediaItem[];
  activeIndex: number;
  onChangeIndex: (next: number) => void;
}

export function DraggablePolaroidDeck({
  items,
  activeIndex,
  onChangeIndex,
}: DraggablePolaroidDeckProps) {
  const [flipped, setFlipped] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);

  if (items.length === 0) return null;

  const safeIndex = ((activeIndex % items.length) + items.length) % items.length;
  const current = items[safeIndex]!;
  const nextIndex = (safeIndex + 1) % items.length;
  const nextItem = items.length > 1 ? items[nextIndex] : null;

  function goNext() {
    setFlipped(false);
    setDirection(1);
    onChangeIndex((safeIndex + 1) % items.length);
  }

  function goPrev() {
    setFlipped(false);
    setDirection(-1);
    onChangeIndex((safeIndex - 1 + items.length) % items.length);
  }

  function handleDragEnd(
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) {
    if (info.offset.x < -55 || info.velocity.x < -300) {
      goNext();
    } else if (info.offset.x > 55 || info.velocity.x > 300) {
      goPrev();
    }
  }

  return (
    <div className="w-full overflow-hidden">
      {/* Header & index */}
      <div className="flex items-end justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
            Arsip Foto · Geser atau Ketuk
          </p>
          <h2 className="mt-1.5 font-serif text-2xl text-[var(--theme-text)]">
            Lembaran Kenangan
          </h2>
        </div>
        <span className="font-mono text-xs text-[var(--theme-muted)]">
          {String(safeIndex + 1).padStart(2, "0")} /{" "}
          {String(items.length).padStart(2, "0")}
        </span>
      </div>

      {/* Stack container — strict overflow-hidden agar tidak ada horizontal overflow di 360px */}
      <div className="relative mt-6 h-[410px] w-full overflow-hidden px-2 py-2">
        {/* Background stacked card preview */}
        {nextItem && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-5 top-4 h-[375px] border border-[var(--theme-border)] bg-[var(--theme-surface)] opacity-75"
            style={{ transform: "rotate(2.2deg) scale(0.96)" }}
          />
        )}

        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={current.id}
            custom={direction}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.45}
            onDragEnd={handleDragEnd}
            initial={{
              opacity: 0,
              x: direction > 0 ? 48 : -48,
              rotate: direction > 0 ? 3 : -3,
              scale: 0.96,
            }}
            animate={{
              opacity: 1,
              x: 0,
              rotate: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              x: direction > 0 ? -90 : 90,
              rotate: direction > 0 ? -5 : 5,
              scale: 0.94,
            }}
            transition={{
              type: "spring",
              stiffness: 320,
              damping: 28,
            }}
            className="card-scene relative z-10 mx-auto h-[382px] w-full max-w-[336px] cursor-grab active:cursor-grabbing"
          >
            <motion.div
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => {
                if (current.storyBehind) setFlipped((v) => !v);
              }}
              className="card-3d relative h-full w-full"
            >
              {/* Front: Polaroid Print */}
              <div className="card-face absolute inset-0 flex flex-col border border-[var(--theme-border)] bg-[var(--theme-surface)] p-3 shadow-[0_14px_34px_-20px_rgba(0,0,0,0.35)]">
                <div className="relative aspect-[4/4.35] w-full overflow-hidden bg-black/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.imageUrl}
                    alt={current.caption || "Foto kenangan"}
                    draggable={false}
                    className="h-full w-full select-none object-cover"
                  />
                  {current.dateLabel && (
                    <span className="absolute right-2.5 top-2.5 bg-black/55 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                      {current.dateLabel}
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-1 items-center justify-between gap-2 px-0.5">
                  <p className="line-clamp-2 font-serif text-base leading-snug text-[var(--theme-text)]">
                    {current.caption || "Tanpa judul"}
                  </p>
                  {current.storyBehind && (
                    <span className="inline-flex shrink-0 items-center gap-1 border border-[var(--theme-border)] px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--theme-accent)]">
                      <RotateCw className="h-2.5 w-2.5" strokeWidth={1.8} />
                      Cerita
                    </span>
                  )}
                </div>
              </div>

              {/* Back: Story Behind */}
              <div
                className="card-face absolute inset-0 flex flex-col justify-between border border-[var(--theme-border)] bg-[var(--theme-surface)] p-6 shadow-[0_14px_34px_-20px_rgba(0,0,0,0.35)]"
                style={{ transform: "rotateY(180deg)" }}
              >
                <div className="flex items-center justify-between border-b border-[var(--theme-border)] pb-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--theme-accent)]">
                    Di Balik Foto
                  </span>
                  {current.dateLabel && (
                    <span className="font-mono text-[10px] text-[var(--theme-muted)]">
                      {current.dateLabel}
                    </span>
                  )}
                </div>

                <div className="my-auto py-4">
                  {current.caption && (
                    <h3 className="font-serif text-xl text-[var(--theme-text)]">
                      {current.caption}
                    </h3>
                  )}
                  <p className="mt-3 whitespace-pre-line text-xs leading-[1.8] text-[var(--theme-muted)]">
                    {current.storyBehind || "Tidak ada catatan tambahan untuk foto ini."}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--theme-border)] pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--theme-muted)]">
                  <span>Ketuk untuk kembali</span>
                  <RotateCw className="h-3 w-3" strokeWidth={1.6} />
                </div>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Prev / Next Controls */}
      {items.length > 1 && (
        <div className="mt-2 flex items-center justify-between">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Foto sebelumnya"
            className="inline-flex items-center gap-1.5 border border-[var(--theme-border)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-text)] transition-colors hover:border-[var(--theme-text)]"
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.6} />
            Prev
          </button>

          <div className="flex items-center gap-1.5">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Pilih foto ${idx + 1}`}
                onClick={() => {
                  setFlipped(false);
                  setDirection(idx >= safeIndex ? 1 : -1);
                  onChangeIndex(idx);
                }}
                className="h-1.5 transition-all"
                style={{
                  width: idx === safeIndex ? 18 : 6,
                  backgroundColor:
                    idx === safeIndex
                      ? "var(--theme-text)"
                      : "var(--theme-border)",
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Foto berikutnya"
            className="inline-flex items-center gap-1.5 border border-[var(--theme-border)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-text)] transition-colors hover:border-[var(--theme-text)]"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>
      )}
    </div>
  );
}
