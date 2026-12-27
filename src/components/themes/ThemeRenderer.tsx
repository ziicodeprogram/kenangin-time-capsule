"use client";

import type { CapsulePublicData } from "@/types/capsule";
import { EditorialTheme } from "@/components/themes/EditorialTheme";
import { ScrapbookTheme } from "@/components/themes/ScrapbookTheme";
import { VinylTheme } from "@/components/themes/VinylTheme";
import { SwissY2kTheme } from "@/components/themes/SwissY2kTheme";
import { PastelGlassTheme } from "@/components/themes/PastelGlassTheme";

interface ThemeRendererProps {
  data: CapsulePublicData;
  isDemo?: boolean;
  embedded?: boolean;
}

export function ThemeRenderer({
  data,
  isDemo = false,
  embedded = false,
}: ThemeRendererProps) {
  switch (data.themeId) {
    case "EDITORIAL":
      return <EditorialTheme data={data} isDemo={isDemo} embedded={embedded} />;
    case "SCRAPBOOK":
      return <ScrapbookTheme data={data} isDemo={isDemo} embedded={embedded} />;
    case "VINYL":
      return <VinylTheme data={data} isDemo={isDemo} embedded={embedded} />;
    case "SWISS_Y2K":
      return <SwissY2kTheme data={data} isDemo={isDemo} embedded={embedded} />;
    case "PASTEL_GLASS":
      return <PastelGlassTheme data={data} isDemo={isDemo} embedded={embedded} />;
    default:
      return <EditorialTheme data={data} isDemo={isDemo} embedded={embedded} />;
  }
}
