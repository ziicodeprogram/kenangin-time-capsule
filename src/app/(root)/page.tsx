import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Disc3,
  Heart,
  Lamp,
  Music,
  Palette,
  Pause,
  Radio,
  ShoppingBag,
  SkipBack,
  SkipForward,
  Sliders,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { THEME_LIST } from "@/lib/themes";
import { NoiseOverlay } from "@/components/shared/NoiseOverlay";

const PRODUCT_INCLUDES = [
  "Papan Akrilik 5mm Custom Foto + Cover & Judul Lagu Spotify",
  "Dudukan Lampu LED Kayu Walnut (Cahaya Warm White lembut untuk kamar tidur)",
  "Stiker NFC NTAG213 Tertempel + QR Cadangan (kompatibel iOS & Android)",
  "Subdomain Pribadi Gratis (contoh: nama-kamu.kenangin.my.id)",
  "Akses Editor Mandiri PIN 6 Digit — atur sendiri tema, foto, surat & musik kapan saja",
  "Hardbox Kado + Kartu Panduan Aktivasi PIN siap langsung diberikan",
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Custom Lampu & Lagu Favorit",
    detail:
      "Kirim foto kenangan dan judul lagu Spotify pilihanmu untuk dicetak presisi di papan akrilik LED.",
  },
  {
    step: "02",
    title: "Tap Stiker NFC & Klaim PIN",
    detail:
      "Saat lampu tiba, tap HP ke stiker NFC (atau scan QR), masukkan PIN 6 digit, lalu pilih alamat subdomain unikmu.",
  },
  {
    step: "03",
    title: "Atur Sendiri Tampilan Websitenya",
    detail:
      "Pilih template (termasuk Birthday Storybook), unggah foto + cerita di baliknya, tulis surat, lalu nyalakan lampunya.",
  },
];

export default function RootLandingPage() {
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
  const protocol = process.env.NEXT_PUBLIC_PROTOCOL || "http";
  const adminUrl = `${protocol}://admin.${rootDomain}/login`;
  const demoTenantUrl = `${protocol}://demo-kapsul.${rootDomain}`;

  return (
    <div className="relative min-h-dvh bg-[var(--capsule-bg)] text-[var(--capsule-ink)]">
      <NoiseOverlay />

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[var(--capsule-border)] bg-[var(--capsule-bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 md:px-10">
          <div className="flex items-center gap-2.5">
            <Radio className="h-4 w-4 text-[var(--capsule-accent)]" strokeWidth={1.6} />
            <span className="font-serif text-lg tracking-tight text-[var(--capsule-ink)]">
              Kenangin
            </span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--capsule-muted)] sm:inline">
              · Lampu Akrilik Spotify NFC
            </span>
          </div>

          <nav className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--capsule-muted)] sm:gap-6">
            <a href="#produk" className="hidden hover:text-[var(--capsule-ink)] md:inline">
              Produk
            </a>
            <a href="#tema" className="hover:text-[var(--capsule-ink)]">
              Template
            </a>
            <Link
              href="/customize"
              className="hidden hover:text-[var(--capsule-ink)] sm:inline"
            >
              Atur Sendiri
            </Link>
            <a
              href="#order"
              className="border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-3.5 py-1.5 text-[var(--capsule-bg)] transition-opacity hover:opacity-90"
            >
              Rp 185rb
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 md:px-10">
        {/* ============================================================
            HERO: LAMPU TIDUR AKRILIK LED SPOTIFY CUSTOM + STIKER NFC
        ============================================================ */}
        <section className="grid gap-12 border-b border-[var(--capsule-border)] py-12 md:grid-cols-[1.2fr_0.9fr] md:items-center md:py-20">
          <div>
            <div className="inline-flex items-center gap-2 border border-[var(--capsule-border)] bg-[var(--capsule-surface)] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--capsule-accent)]">
              <Lamp className="h-3.5 w-3.5" strokeWidth={1.6} />
              Lampu Tidur Akrilik LED Spotify · Custom + NFC
            </div>

            <h1 className="mt-5 font-serif text-4xl leading-[1.08] tracking-tight text-[var(--capsule-ink)] sm:text-5xl lg:text-[54px]">
              Lampu tidur lagu favorit kalian, dengan ruang kenangan di balik satu tap NFC.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--capsule-muted)] sm:text-base">
              Custom foto dan judul lagu Spotify di papan akrilik bercahaya LED hangat. Dilengkapi{" "}
              <strong className="font-medium text-[var(--capsule-ink)]">stiker NFC tertempel</strong> — cukup sentuhkan HP untuk membuka website kenangan pribadi yang bisa kamu atur sendiri tampilannya.
            </p>

            {/* Price & Primary CTAs */}
            <div className="mt-7 flex flex-wrap items-baseline gap-4 border-y border-[var(--capsule-border)] py-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--capsule-muted)]">
                  Harga Satuan Paket Lengkap
                </span>
                <p className="font-serif text-3xl text-[var(--capsule-ink)]">
                  Rp 185.000
                </p>
              </div>
              <span className="font-mono text-[11px] text-[var(--capsule-accent)]">
                Sudah termasuk Custom Akrilik + Lampu LED + Stiker NFC + Website Pribadi
              </span>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/customize"
                className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-5 py-3 font-mono text-xs uppercase tracking-[0.15em] text-[var(--capsule-bg)] transition-opacity hover:opacity-90"
              >
                <Sliders className="h-3.5 w-3.5" />
                Atur Tampilan Websitemu
              </Link>
              <Link
                href="/demo/BIRTHDAY"
                className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] px-5 py-3 font-mono text-xs uppercase tracking-[0.15em] text-[var(--capsule-ink)] transition-colors hover:bg-[var(--capsule-surface)]"
              >
                Demo Ulang Tahun
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Visual Mockup: Lampu Tidur Akrilik LED Spotify + NFC Badge */}
          <div className="relative mx-auto w-full max-w-[380px]">
            <div className="relative overflow-hidden border border-[var(--capsule-border)] bg-[#141312] px-7 pt-8 pb-7 text-[#F5F1EA]">
              {/* Warm LED glow from wooden base */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 bottom-10 h-28 rounded-full opacity-55 blur-3xl"
                style={{ backgroundColor: "#F2B866" }}
              />

              {/* NFC Sticker Indicator */}
              <div className="relative z-10 mb-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
                <span className="inline-flex items-center gap-1.5 text-[#E8C088]">
                  <Radio className="h-3.5 w-3.5" />
                  Stiker NFC Tertempel
                </span>
                <span className="text-white/50">Custom Foto &amp; Lagu</span>
              </div>

              {/* Translucent Acrylic Spotify Plaque */}
              <div className="relative z-10 mx-auto w-full max-w-[268px] rounded-t-xl border border-white/25 bg-white/[0.07] p-4 backdrop-blur-md shadow-[0_0_40px_rgba(242,184,102,0.18)]">
                <div className="aspect-square w-full overflow-hidden rounded-md border border-white/15 bg-black/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=800&q=80"
                    alt="Preview Foto Custom Akrilik Spotify"
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Spotify Track Info */}
                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-serif text-base text-white">
                      Happy Birthday my love
                    </p>
                    <p className="truncate font-mono text-[10px] text-white/65">
                      Custom Song · Kenangin LED
                    </p>
                  </div>
                  <Heart className="h-4 w-4 shrink-0 fill-[#E8C088] text-[#E8C088]" />
                </div>

                {/* Spotify Progress Bar */}
                <div className="mt-3">
                  <div className="h-1 w-full rounded-full bg-white/20">
                    <div className="h-1 w-2/3 rounded-full bg-[#F2C98A]" />
                  </div>
                  <div className="mt-1 flex justify-between font-mono text-[9px] text-white/50">
                    <span>2:14</span>
                    <span>3:45</span>
                  </div>
                </div>

                {/* Spotify Controls */}
                <div className="mt-2.5 flex items-center justify-center gap-5 text-white/85">
                  <SkipBack className="h-4 w-4" />
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#141312]">
                    <Pause className="h-3.5 w-3.5" />
                  </span>
                  <SkipForward className="h-4 w-4" />
                </div>
              </div>

              {/* Walnut Wooden LED Base */}
              <div className="relative z-10 mx-auto -mt-0.5 h-8 w-[284px] rounded-b-md border-t-2 border-[#F6CA82] bg-gradient-to-b from-[#5E412B] to-[#3B2718] shadow-xl">
                <div className="flex h-full items-center justify-between px-4 font-mono text-[9px] uppercase tracking-[0.16em] text-[#F5DFC0]/80">
                  <span>Walnut LED Base</span>
                  <span className="inline-flex items-center gap-1">
                    <Disc3 className="h-3 w-3" />
                    Tap NFC
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            DETAIL PRODUK TUNGGAL (RP 185.000)
        ============================================================ */}
        <section id="produk" className="border-b border-[var(--capsule-border)] py-16">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-start">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--capsule-accent)]">
                Satu Produk Unggulan · Tanpa Ribet
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[var(--capsule-ink)]">
                Lampu Tidur Akrilik LED Spotify + Stiker NFC
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--capsule-muted)]">
                Bukan sekadar lampu hias kamar. Setiap lampu sudah ditempeli chip NFC yang mengarah ke website kenangan pribadi kalian — bisa diisi ulang fotonya, diganti suratnya, dan diubah temanya kapan saja oleh pemiliknya.
              </p>

              <div className="mt-6 flex flex-wrap gap-3 font-mono text-[11px] text-[var(--capsule-muted)]">
                <span className="inline-flex items-center gap-1.5 border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/70 px-3 py-1.5">
                  <Music className="h-3.5 w-3.5 text-[var(--capsule-accent)]" />
                  Custom Cover &amp; Lagu
                </span>
                <span className="inline-flex items-center gap-1.5 border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/70 px-3 py-1.5">
                  <Smartphone className="h-3.5 w-3.5 text-[var(--capsule-accent)]" />
                  Tap NFC Tanpa Aplikasi
                </span>
                <span className="inline-flex items-center gap-1.5 border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/70 px-3 py-1.5">
                  <Palette className="h-3.5 w-3.5 text-[var(--capsule-accent)]" />
                  Bebas Atur Tampilan
                </span>
              </div>
            </div>

            <div className="border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/55 p-6 sm:p-7">
              <div className="flex items-baseline justify-between border-b border-[var(--capsule-border)] pb-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--capsule-accent)]">
                  Yang Kamu Dapatkan
                </span>
                <span className="font-serif text-2xl text-[var(--capsule-ink)]">
                  Rp 185.000
                </span>
              </div>

              <ul className="mt-5 space-y-3">
                {PRODUCT_INCLUDES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--capsule-ink)]">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--capsule-accent)]"
                      strokeWidth={2}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--capsule-border)] pt-5">
                <Link
                  href="/customize"
                  className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.15em] text-[var(--capsule-bg)]"
                >
                  Coba Atur Tampilan Sendiri
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <a
                  href="#order"
                  className="inline-flex items-center gap-2 border border-[var(--capsule-border)] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.15em] text-[var(--capsule-ink)] hover:border-[var(--capsule-ink)]"
                >
                  Pesan Sekarang
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            LIVE DEMO 5 TEMPLATE (SOROTAN TEMPLATE ULANG TAHUN)
        ============================================================ */}
        <section id="tema" className="border-b border-[var(--capsule-border)] py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--capsule-accent)]">
                5 Template Website Kenangan
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[var(--capsule-ink)]">
                Pilih atau Atur Sendiri Tampilan Websitemu
              </h2>
            </div>
            <Link
              href="/customize"
              className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[var(--capsule-ink)] underline underline-offset-4 hover:text-[var(--capsule-accent)]"
            >
              Buka Studio Kustomisasi Live
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {THEME_LIST.map((theme) => {
              const isBirthday = theme.id === "PASTEL_GLASS";
              return (
                <article
                  key={theme.id}
                  className={`flex flex-col justify-between border p-6 transition-colors ${
                    isBirthday
                      ? "border-[var(--capsule-ink)] bg-[var(--capsule-surface)]/90"
                      : "border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 hover:border-[var(--capsule-ink)]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-accent)]">
                        {isBirthday ? "★ FAVORIT ULANG TAHUN" : theme.id}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {theme.palettes.map((p) => (
                          <span
                            key={p.id}
                            title={p.label}
                            className="h-3.5 w-3.5 rounded-full border border-black/20"
                            style={{ backgroundColor: p.accent }}
                          />
                        ))}
                      </div>
                    </div>

                    <h3 className="mt-3 font-serif text-2xl text-[var(--capsule-ink)]">
                      {theme.name}
                    </h3>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--capsule-muted)]">
                      Cocok untuk: {theme.bestFor}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-[var(--capsule-muted)]">
                      {theme.tagline}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[var(--capsule-border)] pt-4">
                    <Link
                      href={isBirthday ? "/demo/BIRTHDAY" : `/demo/${theme.id}`}
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--capsule-ink)] hover:text-[var(--capsule-accent)]"
                    >
                      Buka Live Demo
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/customize?theme=${theme.id}`}
                      className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--capsule-muted)] underline underline-offset-4 hover:text-[var(--capsule-ink)]"
                    >
                      Custom Ini
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Cara Kerja 3 Langkah */}
        <section className="border-b border-[var(--capsule-border)] py-16">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--capsule-accent)]">
            Alur Mudah
          </p>
          <h2 className="mt-2 font-serif text-3xl text-[var(--capsule-ink)]">
            Dari Lampu Akrilik ke Ruang Kenangan dalam 3 Menit
          </h2>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="border-t border-[var(--capsule-ink)] pt-4"
              >
                <span className="font-mono text-xs text-[var(--capsule-accent)]">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 font-serif text-xl text-[var(--capsule-ink)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--capsule-muted)]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Order CTA */}
        <section id="order" className="py-16">
          <div className="border border-[var(--capsule-ink)] bg-[var(--capsule-surface)] p-8 md:flex md:items-center md:justify-between md:gap-8">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-[var(--capsule-accent)]">
                <Sparkles className="h-4 w-4" strokeWidth={1.6} />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                  Lampu Akrilik LED Spotify NFC · Rp 185.000
                </span>
              </div>
              <h2 className="mt-3 font-serif text-3xl text-[var(--capsule-ink)]">
                Siap buat kado ulang tahun yang tak terlupakan?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--capsule-muted)]">
                Coba atur sendiri dulu tampilan websitenya secara gratis, atau langsung pesan Lampu Akrilik LED Spotify Custom + Stiker NFC sekarang.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
              <Link
                href="/customize"
                className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-5 py-3 font-mono text-xs uppercase tracking-[0.15em] text-[var(--capsule-bg)] transition-opacity hover:opacity-90"
              >
                <Sliders className="h-3.5 w-3.5" />
                Atur Tampilan Dulu
              </Link>
              <a
                href="https://shopee.co.id"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] px-5 py-3 font-mono text-xs uppercase tracking-[0.15em] text-[var(--capsule-ink)] transition-colors hover:bg-[var(--capsule-ink)] hover:text-[var(--capsule-bg)]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Pesan Rp 185rb
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--capsule-border)] py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 font-mono text-[11px] text-[var(--capsule-muted)] md:px-10">
          <span>© 2026 Kenangin · Lampu Tidur Akrilik LED Spotify NFC</span>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/customize"
              className="underline underline-offset-4 hover:text-[var(--capsule-ink)]"
            >
              Studio Kustomisasi
            </Link>
            <a
              href={demoTenantUrl}
              className="underline underline-offset-4 hover:text-[var(--capsule-ink)]"
            >
              Contoh Kapsul Aktif
            </a>
            <a
              href={adminUrl}
              className="underline underline-offset-4 hover:text-[var(--capsule-ink)]"
            >
              Admin Studio
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
