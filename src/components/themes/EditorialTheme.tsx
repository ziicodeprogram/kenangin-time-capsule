"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { Calendar, MapPin } from "lucide-react";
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

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface EditorialThemeProps {
  data: CapsulePublicData;
  isDemo?: boolean;
}

export function EditorialTheme({ data, isDemo = false }: EditorialThemeProps) {
  const [selectedPaletteId, setSelectedPaletteId] = useState(data.colorPalette);
  const [opened, setOpened] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<AmbientAudioHandle | null>(null);
  const deckSectionRef = useRef<HTMLElement | null>(null);

  const palette = getThemePalette("EDITORIAL", selectedPaletteId);
  const editorialPalettes = THEME_REGISTRY.EDITORIAL.palettes;

  // Catat view count (hanya untuk halaman kapsul live, di-debounce 10 menit oleh server)
  useEffect(() => {
    if (isDemo) return;
    void fetch(`/api/capsules/${data.id}/view`, { method: "POST" }).catch(() => {});
  }, [data.id, isDemo]);

  // Lenis smooth scroll (respek prefers-reduced-motion + cleanup ketat)
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // GSAP Hero mask reveal + subtle cover parallax + scroll reveals (useGSAP auto-cleanup)
  useGSAP(
    () => {
      if (!rootRef.current) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      // Parallax lembut pada foto sampul (hanya memanipulasi transform)
      const coverImg = rootRef.current.querySelector(".hero-parallax-img");
      const heroWrap = rootRef.current.querySelector(".hero-cover-wrap");
      if (coverImg && heroWrap) {
        gsap.fromTo(
          coverImg,
          { yPercent: -6, scale: 1.12 },
          {
            yPercent: 6,
            scale: 1.12,
            ease: "none",
            scrollTrigger: {
              trigger: heroWrap,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }

      // Reveal tiap blok editorial dengan transform + opacity
      const reveals = gsap.utils.toArray<HTMLElement>(".editorial-reveal");
      reveals.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: "power4.out",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          }
        );
      });
    },
    { scope: rootRef, dependencies: [opened] }
  );

  // Hero title mask animation tepat setelah preloader dibuka
  useGSAP(
    () => {
      if (!opened || !rootRef.current) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      gsap.fromTo(
        ".hero-mask-line",
        { y: 28, opacity: 0, clipPath: "inset(0 0 100% 0)" },
        {
          y: 0,
          opacity: 1,
          clipPath: "inset(0 0 0% 0)",
          duration: 0.9,
          stagger: 0.1,
          ease: "power4.out",
          delay: 0.15,
        }
      );
    },
    { scope: rootRef, dependencies: [opened] }
  );

  function handlePreloaderOpen() {
    setOpened(true);
    audioRef.current?.startPlayback();
  }

  function handleSelectFromGrid(index: number) {
    setActivePhotoIndex(index);
    deckSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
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
        onOpen={handlePreloaderOpen}
      />

      <div ref={rootRef} className="relative pb-24">
        {/* Bar Switcher Palet Kurasi (khusus mode demo) */}
        {isDemo && (
          <div className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[var(--theme-border)] bg-[var(--theme-bg)]/90 px-4 py-2.5 backdrop-blur-md">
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

        {/* 1. Hero Masthead & Editorial Cover */}
        <header className="px-6 pt-8 pb-10">
          <div className="flex items-center justify-between border-b border-[var(--theme-border)] pb-3.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
              {data.occasion}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--theme-muted)]">
              {data.subdomain}
            </span>
          </div>

          <div className="mt-7">
            <h1 className="hero-mask-line font-serif text-[42px] leading-[1.05] tracking-tight text-[var(--theme-text)]">
              {data.title}
            </h1>
            {data.subtitle && (
              <p className="hero-mask-line mt-4 max-w-[330px] text-sm leading-relaxed text-[var(--theme-muted)]">
                {data.subtitle}
              </p>
            )}
          </div>

          {(data.eventDate || data.location) && (
            <div className="hero-mask-line mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-[var(--theme-border)] py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
              {data.eventDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar
                    className="h-3.5 w-3.5 text-[var(--theme-accent)]"
                    strokeWidth={1.6}
                  />
                  {data.eventDate}
                </span>
              )}
              {data.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin
                    className="h-3.5 w-3.5 text-[var(--theme-accent)]"
                    strokeWidth={1.6}
                  />
                  {data.location}
                </span>
              )}
            </div>
          )}

          {data.coverUrl && (
            <div className="hero-cover-wrap relative mt-7 aspect-[3/4] w-full overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-surface)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.coverUrl}
                alt={data.title}
                className="hero-parallax-img h-full w-full object-cover will-change-transform"
              />
            </div>
          )}
        </header>

        {/* 2. Surat / Cerita Kenangan */}
        {(data.letterHeading || paragraphs.length > 0) && (
          <section className="editorial-reveal border-t border-[var(--theme-border)] px-6 py-12">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
              Catatan Utama
            </p>
            {data.letterHeading && (
              <h2 className="mt-3 font-serif text-3xl leading-[1.18] text-[var(--theme-text)]">
                {data.letterHeading}
              </h2>
            )}

            <div className="mt-6 border-l border-[var(--theme-accent)]/55 pl-5">
              <div className="space-y-4 text-sm leading-[1.85] text-[var(--theme-muted)]">
                {paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {data.letterSender && (
                <p className="mt-7 font-serif text-xl italic text-[var(--theme-text)]">
                  — {data.letterSender}
                </p>
              )}
            </div>
          </section>
        )}

        {/* 3. Draggable Polaroid Stack + 3D Flip */}
        {data.mediaItems.length > 0 && (
          <section
            ref={deckSectionRef}
            className="editorial-reveal border-t border-[var(--theme-border)] px-6 py-12"
          >
            <DraggablePolaroidDeck
              items={data.mediaItems}
              activeIndex={activePhotoIndex}
              onChangeIndex={setActivePhotoIndex}
            />
          </section>
        )}

        {/* 4. Editorial Contact Sheet Grid */}
        {data.mediaItems.length > 1 && (
          <section className="editorial-reveal border-t border-[var(--theme-border)] px-6 py-12">
            <div className="flex items-baseline justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
                Indeks Visual
              </p>
              <span className="font-mono text-[10px] text-[var(--theme-muted)]">
                Ketuk untuk membuka
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {data.mediaItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectFromGrid(idx)}
                  className={`group text-left transition-opacity ${
                    idx % 3 === 0 ? "col-span-2" : "col-span-1"
                  }`}
                >
                  <div
                    className={`relative w-full overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-surface)] ${
                      idx % 3 === 0 ? "aspect-[16/10]" : "aspect-[4/5]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.caption || `Foto ${idx + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <span className="truncate text-xs text-[var(--theme-text)]">
                      {item.caption || `Kenangan #${idx + 1}`}
                    </span>
                    <span className="shrink-0 font-mono text-[9px] text-[var(--theme-muted)]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* 5. Buku Tamu */}
        {data.showGuestbook && (
          <GuestbookPanel
            capsuleId={data.id}
            initialWishes={data.wishes}
            isDemo={isDemo}
          />
        )}

        {/* 6. Footer Colophon & Edit (PIN) */}
        <footer className="border-t border-[var(--theme-border)] px-6 pt-8 pb-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-serif text-sm text-[var(--theme-text)]">
                {data.title}
              </p>
              <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--theme-muted)]">
                Digital Time Capsule NFC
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
