import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isThemeId, THEME_REGISTRY } from "@/lib/themes";
import { getDummyCapsuleByTheme } from "@/lib/dummy-data";
import { ThemeRenderer } from "@/components/themes/ThemeRenderer";

interface DemoPageProps {
  params: Promise<{ themeId: string }>;
  searchParams: Promise<{ palette?: string }>;
}

export async function generateMetadata({
  params,
}: DemoPageProps): Promise<Metadata> {
  const { themeId } = await params;
  const raw = themeId.toUpperCase();
  const normalized = raw === "BIRTHDAY" ? "PASTEL_GLASS" : raw;
  if (!isThemeId(normalized)) {
    return { title: "Demo Tidak Ditemukan · Time Capsule NFC" };
  }
  const theme = THEME_REGISTRY[normalized];
  return {
    title: `Demo Tema ${theme.name} · Kenangin NFC`,
    description: `${theme.tagline} Cocok untuk ${theme.bestFor}.`,
  };
}

export default async function ThemeDemoPage({
  params,
  searchParams,
}: DemoPageProps) {
  const { themeId } = await params;
  const { palette } = await searchParams;
  const raw = themeId.toUpperCase();
  const normalized = raw === "BIRTHDAY" ? "PASTEL_GLASS" : raw;

  if (!isThemeId(normalized)) {
    notFound();
  }

  const dummyData = getDummyCapsuleByTheme(normalized, palette);
  return <ThemeRenderer data={dummyData} isDemo />;
}
