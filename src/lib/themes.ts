import type { ThemeIdType } from "@/types/capsule";

export interface ThemePaletteTokens {
  id: string;
  label: string;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  border: string;
  isDark: boolean;
}

export interface ThemeDefinition {
  id: ThemeIdType;
  name: string;
  tagline: string;
  bestFor: string;
  defaultPalette: string;
  palettes: ThemePaletteTokens[];
}

export const THEME_REGISTRY: Record<ThemeIdType, ThemeDefinition> = {
  EDITORIAL: {
    id: "EDITORIAL",
    name: "Editorial",
    tagline: "Majalah cetak tenang, tipografi serif tegas, dan parallax lembut.",
    bestFor: "Pernikahan, Lamaran, Anniversary",
    defaultPalette: "warm-taupe",
    palettes: [
      {
        id: "warm-taupe",
        label: "Warm Taupe",
        bg: "#FAF8F5",
        surface: "#F2EDE6",
        text: "#1A1A18",
        muted: "#6B655E",
        accent: "#8C7A6B",
        border: "rgba(26, 26, 24, 0.13)",
        isDark: false,
      },
      {
        id: "sage-olive",
        label: "Sage Olive",
        bg: "#F3F5F0",
        surface: "#E7ECE2",
        text: "#1F2920",
        muted: "#5A665B",
        accent: "#5B7059",
        border: "rgba(31, 41, 32, 0.13)",
        isDark: false,
      },
      {
        id: "charcoal-noir",
        label: "Charcoal Noir",
        bg: "#141413",
        surface: "#1E1D1B",
        text: "#F5F2EC",
        muted: "#A69F95",
        accent: "#B59F84",
        border: "rgba(245, 242, 236, 0.14)",
        isDark: true,
      },
    ],
  },
  SCRAPBOOK: {
    id: "SCRAPBOOK",
    name: "Scrapbook",
    tagline: "Tumpukan Polaroid interaktif, tulisan tangan, dan stempel tanggal.",
    bestFor: "Wisuda, Yearbook, Sahabat",
    defaultPalette: "vintage-paper",
    palettes: [
      {
        id: "vintage-paper",
        label: "Vintage Paper",
        bg: "#F4EFE6",
        surface: "#EAE2D3",
        text: "#2B241D",
        muted: "#6F6254",
        accent: "#B46A55",
        border: "rgba(43, 36, 29, 0.15)",
        isDark: false,
      },
      {
        id: "matcha-cream",
        label: "Matcha Cream",
        bg: "#F2F4EA",
        surface: "#E5E9D8",
        text: "#222B1E",
        muted: "#5E6B58",
        accent: "#6B8258",
        border: "rgba(34, 43, 30, 0.14)",
        isDark: false,
      },
      {
        id: "dusty-blue",
        label: "Dusty Blue",
        bg: "#EEF2F5",
        surface: "#E1E8EE",
        text: "#1F2933",
        muted: "#5C6B78",
        accent: "#5C7C99",
        border: "rgba(31, 41, 51, 0.14)",
        isDark: false,
      },
    ],
  },
  VINYL: {
    id: "VINYL",
    name: "Vinyl",
    tagline: "Piringan hitam berputar, nuansa album malam, dan glassmorphism lembut.",
    bestFor: "Pasangan (LDR), Ulang Tahun, Fandom",
    defaultPalette: "midnight-obsidian",
    palettes: [
      {
        id: "midnight-obsidian",
        label: "Midnight Obsidian",
        bg: "#0D0D10",
        surface: "#17171C",
        text: "#F4F4F6",
        muted: "#9B9BA6",
        accent: "#C8A97E",
        border: "rgba(244, 244, 246, 0.14)",
        isDark: true,
      },
      {
        id: "deep-burgundy",
        label: "Deep Burgundy",
        bg: "#180B0F",
        surface: "#241218",
        text: "#F7ECEF",
        muted: "#B59AA3",
        accent: "#D98A9C",
        border: "rgba(247, 236, 239, 0.14)",
        isDark: true,
      },
      {
        id: "forest-dark",
        label: "Forest Dark",
        bg: "#0B1410",
        surface: "#13201A",
        text: "#EBF3EF",
        muted: "#94A99E",
        accent: "#7FB896",
        border: "rgba(235, 243, 239, 0.14)",
        isDark: true,
      },
    ],
  },
  SWISS_Y2K: {
    id: "SWISS_Y2K",
    name: "Swiss Y2K",
    tagline: "Grid arsip 1px, pita film horizontal, dan metadata monospaced.",
    bestFor: "Yearbook Kampus, Angkatan, Organisasi",
    defaultPalette: "archival-white",
    palettes: [
      {
        id: "archival-white",
        label: "Archival White",
        bg: "#F5F5F3",
        surface: "#EAEAE6",
        text: "#111111",
        muted: "#5A5A56",
        accent: "#D9381E",
        border: "rgba(17, 17, 17, 0.22)",
        isDark: false,
      },
      {
        id: "silver-chrome",
        label: "Silver Chrome",
        bg: "#E6E8EC",
        surface: "#D8DCE2",
        text: "#14171A",
        muted: "#545C66",
        accent: "#1F4FD8",
        border: "rgba(20, 23, 26, 0.22)",
        isDark: false,
      },
      {
        id: "acid-dark",
        label: "Acid Dark",
        bg: "#111111",
        surface: "#1A1A1A",
        text: "#F4F4F0",
        muted: "#9A9A94",
        accent: "#B9FF3B",
        border: "rgba(244, 244, 240, 0.2)",
        isDark: true,
      },
    ],
  },
  PASTEL_GLASS: {
    id: "PASTEL_GLASS",
    name: "Birthday Storybook",
    tagline:
      "Latar gingham pastel, kupu-kupu, pita film 35mm, bunga mekar saat scroll, flipbook kenangan, & finale taman malam.",
    bestFor: "Ulang Tahun Pasangan, Sweet 17, Anniversary Romantis",
    defaultPalette: "mint-gingham",
    palettes: [
      {
        id: "mint-gingham",
        label: "Mint Gingham",
        bg: "#F3FAF8",
        surface: "#E5F2EE",
        text: "#252321",
        muted: "#64615C",
        accent: "#C26B5A",
        border: "rgba(37, 35, 33, 0.13)",
        isDark: false,
      },
      {
        id: "blush-rose",
        label: "Blush Gingham",
        bg: "#FDF4F5",
        surface: "#F8E7EA",
        text: "#3A2529",
        muted: "#7D5C62",
        accent: "#D9758B",
        border: "rgba(58, 37, 41, 0.12)",
        isDark: false,
      },
      {
        id: "lavender-mist",
        label: "Lavender Gingham",
        bg: "#F6F3FC",
        surface: "#EBE4F7",
        text: "#2A2438",
        muted: "#6B6180",
        accent: "#8E6CC9",
        border: "rgba(42, 36, 56, 0.12)",
        isDark: false,
      },
    ],
  },
};

export const THEME_LIST: ThemeDefinition[] = Object.values(THEME_REGISTRY);

export function isThemeId(value: string): value is ThemeIdType {
  return value in THEME_REGISTRY;
}

export function getThemePalette(
  themeId: ThemeIdType,
  paletteId?: string | null
): ThemePaletteTokens {
  const theme = THEME_REGISTRY[themeId] ?? THEME_REGISTRY.EDITORIAL;
  const found = theme.palettes.find((p) => p.id === paletteId);
  return found ?? theme.palettes[0]!;
}
