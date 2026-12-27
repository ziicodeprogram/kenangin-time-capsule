import type { CSSProperties } from "react";
import type { ThemePaletteTokens } from "@/lib/themes";

interface DesktopAmbientFrameProps {
  coverUrl: string | null;
  palette: ThemePaletteTokens;
  embedded?: boolean;
  children: React.ReactNode;
}

export function DesktopAmbientFrame({
  coverUrl,
  palette,
  embedded = false,
  children,
}: DesktopAmbientFrameProps) {
  const themeVars = {
    "--theme-bg": palette.bg,
    "--theme-surface": palette.surface,
    "--theme-text": palette.text,
    "--theme-muted": palette.muted,
    "--theme-accent": palette.accent,
    "--theme-border": palette.border,
  } as CSSProperties;

  if (embedded) {
    return (
      <div
        style={themeVars}
        className="relative w-full overflow-x-clip bg-[var(--theme-bg)] text-[var(--theme-text)]"
      >
        {children}
      </div>
    );
  }

  return (
    <div
      style={themeVars}
      className="relative min-h-dvh w-full overflow-x-clip bg-[var(--theme-bg)] text-[var(--theme-text)] lg:py-8"
    >
      {/* Ambient blurred cover backdrop hanya tampil di layar desktop (lg:) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 hidden overflow-hidden lg:block"
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: palette.isDark ? "#0A0A09" : "#DDD6CC",
          }}
        />
        {coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverUrl}
            alt=""
            className="h-full w-full object-cover"
            style={{
              filter: "blur(48px)",
              transform: "scale(1.2)",
              opacity: 0.35,
            }}
          />
        )}
      </div>

      {/* Strict mobile-first viewport (max-w-[430px]) */}
      <div className="relative z-10 mx-auto min-h-dvh w-full max-w-[430px] overflow-x-clip bg-[var(--theme-bg)] lg:min-h-[calc(100dvh-4rem)] lg:border lg:border-[var(--theme-border)] lg:shadow-[0_24px_80px_-24px_rgba(0,0,0,0.32)]">
        {children}
      </div>
    </div>
  );
}
