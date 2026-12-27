"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowDown } from "lucide-react";

gsap.registerPlugin(useGSAP);

interface EditorialPreloaderProps {
  occasion: string;
  title: string;
  eventDate: string | null;
  onOpen: () => void;
}

export function EditorialPreloader({
  occasion,
  title,
  eventDate,
  onOpen,
}: EditorialPreloaderProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [isOpening, setIsOpening] = useState(false);

  // Kunci scroll halaman selama preloader belum dibuka
  useEffect(() => {
    if (dismissed) return;
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;

    htmlEl.style.overflow = "hidden";
    bodyEl.style.overflow = "hidden";

    return () => {
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
    };
  }, [dismissed]);

  const { contextSafe } = useGSAP(
    () => {
      if (!overlayRef.current) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      gsap.fromTo(
        ".preloader-stagger",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.09,
          ease: "power4.out",
        }
      );
    },
    { scope: overlayRef }
  );

  const handleOpen = contextSafe(() => {
    if (isOpening || dismissed) return;
    setIsOpening(true);
    onOpen();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !overlayRef.current) {
      setDismissed(true);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => setDismissed(true),
    });

    tl.to(".preloader-stagger", {
      y: -14,
      opacity: 0,
      duration: 0.35,
      stagger: 0.04,
      ease: "power3.in",
    }).to(
      overlayRef.current,
      {
        clipPath: "inset(0 0 100% 0)",
        duration: 0.85,
        ease: "power4.inOut",
      },
      "-=0.15"
    );
  });

  if (dismissed) return null;

  return (
    <div
      ref={overlayRef}
      style={{ clipPath: "inset(0 0 0% 0)" }}
      className="fixed inset-0 z-50 mx-auto flex w-full max-w-[430px] touch-none flex-col justify-between overscroll-none bg-[var(--theme-bg)] px-7 py-10 text-[var(--theme-text)] lg:border-x lg:border-[var(--theme-border)]"
    >
      <div className="preloader-stagger flex items-center justify-between border-b border-[var(--theme-border)] pb-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
          Digital Time Capsule
        </span>
        {eventDate && (
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--theme-muted)]">
            {eventDate}
          </span>
        )}
      </div>

      <div className="my-auto py-8">
        <p className="preloader-stagger font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--theme-muted)]">
          {occasion}
        </p>
        <h1 className="preloader-stagger mt-3 font-serif text-5xl leading-[1.04] tracking-tight text-[var(--theme-text)]">
          {title}
        </h1>
        <p className="preloader-stagger mt-5 max-w-[290px] text-xs leading-relaxed text-[var(--theme-muted)]">
          Sebuah arsip kenangan kecil yang disimpan khusus untuk dibuka perlahan.
        </p>
      </div>

      <div className="preloader-stagger border-t border-[var(--theme-border)] pt-6">
        <button
          type="button"
          onClick={handleOpen}
          disabled={isOpening}
          className="group flex w-full items-center justify-between border border-[var(--theme-text)] bg-[var(--theme-text)] px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--theme-bg)] transition-transform active:scale-[0.99]"
        >
          <span>Buka Kenangan</span>
          <ArrowDown
            className="h-4 w-4 transition-transform group-hover:translate-y-0.5"
            strokeWidth={1.6}
          />
        </button>
      </div>
    </div>
  );
}
