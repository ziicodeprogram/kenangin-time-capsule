interface NoiseOverlayProps {
  embedded?: boolean;
}

export function NoiseOverlay({ embedded = false }: NoiseOverlayProps) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none ${
        embedded ? "absolute" : "fixed"
      } inset-0 z-40 h-full w-full opacity-[0.035]`}
    >
      <filter id="capsule-noise-filter">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves="3"
          stitchTiles="stitch"
        />
      </filter>
      <rect width="100%" height="100%" filter="url(#capsule-noise-filter)" />
    </svg>
  );
}
