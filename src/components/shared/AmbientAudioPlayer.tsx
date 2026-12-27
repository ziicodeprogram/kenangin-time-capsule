"use client";

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Disc3, Pause, Play, X } from "lucide-react";
import type { AudioSourceTypeValue } from "@/types/capsule";

export interface AmbientAudioHandle {
  startPlayback: () => void;
}

interface AmbientAudioPlayerProps {
  sourceType: AudioSourceTypeValue;
  audioUrl: string | null;
  audioTitle: string | null;
  audioArtist: string | null;
  embedded?: boolean;
}

function getSafeEmbedUrl(
  sourceType: AudioSourceTypeValue,
  rawUrl: string | null
): string | null {
  if (!rawUrl || !rawUrl.startsWith("https://")) return null;
  try {
    const parsed = new URL(rawUrl);

    if (sourceType === "SPOTIFY") {
      if (parsed.hostname !== "open.spotify.com") return null;
      const match = parsed.pathname.match(/^\/(track|album|playlist)\/([a-zA-Z0-9]+)/);
      if (!match) return null;
      return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`;
    }

    if (sourceType === "YOUTUBE") {
      let videoId: string | null = null;
      if (parsed.hostname === "youtu.be") {
        videoId = parsed.pathname.slice(1).split("/")[0] || null;
      } else if (
        parsed.hostname === "www.youtube.com" ||
        parsed.hostname === "youtube.com" ||
        parsed.hostname === "music.youtube.com"
      ) {
        if (parsed.pathname === "/watch") {
          videoId = parsed.searchParams.get("v");
        } else if (parsed.pathname.startsWith("/embed/")) {
          videoId = parsed.pathname.replace("/embed/", "").split("/")[0] || null;
        }
      }
      if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;
      return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
    }

    return null;
  } catch {
    return null;
  }
}

export const AmbientAudioPlayer = forwardRef<
  AmbientAudioHandle,
  AmbientAudioPlayerProps
>(function AmbientAudioPlayer(
  { sourceType, audioUrl, audioTitle, audioArtist, embedded = false },
  ref
) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [embedOpen, setEmbedOpen] = useState(false);

  const isSafeUpload =
    sourceType === "UPLOAD" && Boolean(audioUrl && audioUrl.startsWith("https://"));
  const embedUrl =
    sourceType === "SPOTIFY" || sourceType === "YOUTUBE"
      ? getSafeEmbedUrl(sourceType, audioUrl)
      : null;

  useImperativeHandle(ref, () => ({
    startPlayback() {
      if (isSafeUpload && audioRef.current) {
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    },
  }));

  if (sourceType === "NONE" || (!isSafeUpload && !embedUrl)) {
    return null;
  }

  function handleToggle() {
    if (isSafeUpload && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
      return;
    }

    if (embedUrl) {
      setEmbedOpen((prev) => !prev);
    }
  }

  const label = audioTitle || "Musik Latar";

  return (
    <>
      {isSafeUpload && audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          loop
          preload="metadata"
          onEnded={() => setIsPlaying(false)}
          onPause={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
        />
      )}

      {/* Floating minimal audio pill inside mobile viewport */}
      <div
        className={
          embedded
            ? "pointer-events-none sticky bottom-3 z-30 w-full px-4 pb-2"
            : "pointer-events-none fixed bottom-4 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-4"
        }
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleToggle}
            aria-label={isPlaying || embedOpen ? "Jeda musik latar" : "Putar musik latar"}
            className="pointer-events-auto flex max-w-[240px] items-center gap-2.5 border border-[var(--theme-border)] bg-[var(--theme-bg)]/92 px-3.5 py-2 text-left backdrop-blur-md transition-transform active:scale-[0.98]"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-accent)]">
              {isSafeUpload ? (
                isPlaying ? (
                  <Pause className="h-3 w-3" strokeWidth={1.8} />
                ) : (
                  <Play className="h-3 w-3 translate-x-[0.5px]" strokeWidth={1.8} />
                )
              ) : (
                <Disc3
                  className={`h-3.5 w-3.5 ${embedOpen ? "animate-spin" : ""}`}
                  strokeWidth={1.6}
                />
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-text)]">
                {label}
              </span>
              {audioArtist && (
                <span className="block truncate text-[10px] text-[var(--theme-muted)]">
                  {audioArtist}
                </span>
              )}
            </span>
          </button>
        </div>
      </div>

      {/* Mini Embed Sheet untuk Spotify / YouTube — hanya dimuat saat user ketuk */}
      {embedOpen && embedUrl && (
        <div
          className={
            embedded
              ? "sticky bottom-14 z-30 w-full px-4 pb-2"
              : "fixed inset-x-0 bottom-16 z-40 mx-auto w-full max-w-[430px] px-4"
          }
        >
          <div className="border border-[var(--theme-border)] bg-[var(--theme-bg)] p-3 shadow-lg">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--theme-muted)]">
                {sourceType === "SPOTIFY" ? "Spotify Player" : "YouTube Audio"}
              </span>
              <button
                type="button"
                onClick={() => setEmbedOpen(false)}
                className="p-1 text-[var(--theme-muted)] hover:text-[var(--theme-text)]"
                aria-label="Tutup pemutar musik"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <iframe
              src={embedUrl}
              title={label}
              width="100%"
              height={sourceType === "SPOTIFY" ? 152 : 180}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className="w-full border-0"
            />
          </div>
        </div>
      )}
    </>
  );
});
