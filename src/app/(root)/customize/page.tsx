import type { Metadata } from "next";
import { isThemeId } from "@/lib/themes";
import type { ThemeIdType } from "@/types/capsule";
import { CustomerCustomizer } from "@/components/editor/CustomerCustomizer";

export const metadata: Metadata = {
  title: "Atur Tampilan Websitemu · Kenangin Lampu Akrilik Spotify NFC",
  description:
    "Coba atur sendiri template, warna, surat, dan lagu website kenangan untuk Lampu Tidur Akrilik LED Spotify NFC (Rp 185.000).",
};

interface CustomizePageProps {
  searchParams: Promise<{ theme?: string }>;
}

export default async function CustomizePage({ searchParams }: CustomizePageProps) {
  const { theme } = await searchParams;
  const raw = (theme || "PASTEL_GLASS").toUpperCase();
  const normalized = raw === "BIRTHDAY" ? "PASTEL_GLASS" : raw;
  const initialThemeId: ThemeIdType = isThemeId(normalized)
    ? normalized
    : "PASTEL_GLASS";

  return <CustomerCustomizer initialThemeId={initialThemeId} />;
}
