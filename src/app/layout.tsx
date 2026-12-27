import type { Metadata, Viewport } from "next";
import {
  Caveat,
  DM_Sans,
  Inter,
  Outfit,
  Pinyon_Script,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Quicksand,
  Space_Grotesk,
  Space_Mono,
} from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const quicksand = Quicksand({
  subsets: ["latin"],
  variable: "--font-quicksand",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const pinyonScript = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pinyon",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Digital Time Capsule NFC — Kado Fisik dengan Ruang Kenangan Digital",
  description:
    "Platform Phygital Gift Multi-Tenant: gantungan kunci, pigura, dan mini album bertenaga NFC NTAG213 & QR menuju halaman kenangan pribadi.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF8F5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={[
        playfair.variable,
        jakarta.variable,
        spaceMono.variable,
        caveat.variable,
        outfit.variable,
        spaceGrotesk.variable,
        inter.variable,
        quicksand.variable,
        dmSans.variable,
        pinyonScript.variable,
      ].join(" ")}
    >
      <body className="grain-surface antialiased selection:bg-[#8C7A6B]/25 selection:text-[#1A1A18]">
        {children}
      </body>
    </html>
  );
}
