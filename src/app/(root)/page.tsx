import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Frame,
  KeyRound,
  QrCode,
  Radio,
  ShoppingBag,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { THEME_LIST } from "@/lib/themes";
import { NoiseOverlay } from "@/components/shared/NoiseOverlay";

const PHYSICAL_PRODUCTS = [
  {
    code: "01",
    name: "Gantungan Kunci NFC",
    material: "Akrilik Matte / Kayu Walnut · Chip NTAG213",
    description:
      "Ringkas untuk tas atau kunci motor. Satu sentuhan ke HP langsung membuka halaman kenangan tanpa aplikasi tambahan.",
    price: "Mulai Rp 69.000",
    icon: KeyRound,
  },
  {
    code: "02",
    name: "Pigura Meja Kenangan",
    material: "Kayu Solid 4R + Kaca · Chip NFC Tersembunyi + QR",
    description:
      "Cetak satu foto terbaik di meja, sementara seluruh album, surat panjang, lagu, dan buku tamu tersimpan di balik bingkai.",
    price: "Mulai Rp 129.000",
    icon: Frame,
  },
  {
    code: "03",
    name: "Mini Album Phygital Box",
    material: "Hardbox Linen + 6 Cetak Polaroid + Kartu PIN 6 Digit",
    description:
      "Paket kado siap kirim untuk pernikahan, anniversary, atau wisuda. Lengkap dengan kartu panduan aktivasi QR.",
    price: "Mulai Rp 179.000",
    icon: BookOpen,
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Tap NFC atau Scan QR",
    detail:
      "Setiap produk fisik membawa tautan permanen unik yang langsung mengenali status kapsul.",
  },
  {
    step: "02",
    title: "Klaim PIN & Subdomain",
    detail:
      "Masukkan PIN 6 digit dari kartu di dalam box, pilih alamat seperti raka-dina.domainmu.my.id, lalu pilih tema.",
  },
  {
    step: "03",
    title: "Isi Kenangan & Bagikan",
    detail:
      "Unggah foto beserta cerita di baliknya, tulis surat, tambahkan musik latar, dan biarkan penerima membuka kapsul kapan saja.",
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
              Time Capsule
            </span>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--capsule-muted)] sm:inline">
              · NFC Phygital Gift
            </span>
          </div>

          <nav className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
            <a href="#produk" className="hidden hover:text-[var(--capsule-ink)] md:inline">
              Produk
            </a>
            <a href="#tema" className="hover:text-[var(--capsule-ink)]">
              5 Tema
            </a>
            <a
              href="#order"
              className="border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-3.5 py-1.5 text-[var(--capsule-bg)] transition-opacity hover:opacity-90"
            >
              Pesan
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 md:px-10">
        {/* Hero Asymmetrical Editorial */}
        <section className="grid gap-10 border-b border-[var(--capsule-border)] py-14 md:grid-cols-[1.35fr_0.85fr] md:items-end md:py-20">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--capsule-accent)]">
              Objek Fisik · Chip NTAG213 · Subdomain Pribadi
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-[1.08] tracking-tight text-[var(--capsule-ink)] sm:text-5xl lg:text-[56px]">
              Kado yang bisa digenggam, menyimpan kenangan yang selalu hidup.
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--capsule-muted)] sm:text-base">
              Gantungan kunci, pigura meja, hingga mini album dengan chip NFC dan QR cadangan. Satu ketukan ke ponsel membuka ruang kenangan pribadi lengkap dengan surat, galeri foto interaktif, musik, dan buku tamu.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/demo/EDITORIAL"
                className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-5 py-3 font-mono text-xs uppercase tracking-[0.16em] text-[var(--capsule-bg)] transition-opacity hover:opacity-90"
              >
                Coba Live Demo
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a
                href="#tema"
                className="inline-flex items-center gap-2 border border-[var(--capsule-border)] px-5 py-3 font-mono text-xs uppercase tracking-[0.16em] text-[var(--capsule-ink)] transition-colors hover:border-[var(--capsule-ink)]"
              >
                Jelajahi 5 Tema
              </a>
            </div>
          </div>

          {/* Archival Spec Card */}
          <aside className="border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/75 p-6">
            <div className="flex items-center justify-between border-b border-[var(--capsule-border)] pb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--capsule-muted)]">
              <span>Spesifikasi Phygital</span>
              <QrCode className="h-4 w-4 text-[var(--capsule-accent)]" strokeWidth={1.6} />
            </div>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-4 border-b border-[var(--capsule-border)] pb-2.5">
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Chip Fisik
                </dt>
                <dd className="font-medium text-[var(--capsule-ink)]">
                  NFC NTAG213 + QR Cadangan
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[var(--capsule-border)] pb-2.5">
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Alamat Unik
                </dt>
                <dd className="font-mono text-[11px] text-[var(--capsule-ink)]">
                  nama.{rootDomain}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[var(--capsule-border)] pb-2.5">
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Pilihan Desain
                </dt>
                <dd className="font-medium text-[var(--capsule-ink)]">
                  5 Tema × 3 Palet Kurasi
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Edit Mandiri
                </dt>
                <dd className="font-medium text-[var(--capsule-ink)]">
                  Kapan Saja dengan PIN 6 Digit
                </dd>
              </div>
            </dl>
          </aside>
        </section>

        {/* Showcase Produk Fisik */}
        <section id="produk" className="border-b border-[var(--capsule-border)] py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--capsule-accent)]">
                Katalog Objek Fisik
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[var(--capsule-ink)]">
                Pilih Bentuk Kado Fisiknya
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--capsule-muted)]">
              <Smartphone className="h-3.5 w-3.5 text-[var(--capsule-accent)]" />
              Kompatibel iOS &amp; Android (NFC + QR)
            </span>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {PHYSICAL_PRODUCTS.map((product) => {
              const Icon = product.icon;
              return (
                <article
                  key={product.code}
                  className="flex flex-col justify-between border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/55 p-6"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-[var(--capsule-border)] pb-3">
                      <span className="font-mono text-xs text-[var(--capsule-accent)]">
                        NO. {product.code}
                      </span>
                      <Icon className="h-4 w-4 text-[var(--capsule-ink)]" strokeWidth={1.6} />
                    </div>
                    <h3 className="mt-4 font-serif text-2xl text-[var(--capsule-ink)]">
                      {product.name}
                    </h3>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--capsule-muted)]">
                      {product.material}
                    </p>
                    <p className="mt-4 text-xs leading-relaxed text-[var(--capsule-muted)]">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[var(--capsule-border)] pt-4">
                    <span className="font-mono text-xs font-bold text-[var(--capsule-ink)]">
                      {product.price}
                    </span>
                    <a
                      href="#order"
                      className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-accent)] underline underline-offset-4 hover:text-[var(--capsule-ink)]"
                    >
                      Pesan
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Live Demo 5 Tema */}
        <section id="tema" className="border-b border-[var(--capsule-border)] py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--capsule-accent)]">
                Modular Theme Engine
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[var(--capsule-ink)]">
                Coba Live Demo 5 Tema
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-[var(--capsule-muted)]">
              Pembeli dapat mengganti tema dan palet warna kapan saja dari halaman edit tanpa kehilangan foto, surat, atau ucapan buku tamu.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {THEME_LIST.map((theme) => (
              <article
                key={theme.id}
                className="flex flex-col justify-between border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 p-6 transition-colors hover:border-[var(--capsule-ink)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--capsule-accent)]">
                      {theme.id}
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
                    href={`/demo/${theme.id}`}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--capsule-ink)] hover:text-[var(--capsule-accent)]"
                  >
                    Buka Live Demo
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <span className="font-mono text-[10px] text-[var(--capsule-muted)]">
                    3 palet
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Cara Kerja 3 Langkah */}
        <section className="border-b border-[var(--capsule-border)] py-16">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--capsule-accent)]">
            Alur Aktivasi Mandiri
          </p>
          <h2 className="mt-2 font-serif text-3xl text-[var(--capsule-ink)]">
            Aktif dalam 3 Menit Tanpa Instal Aplikasi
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

        {/* Order Marketplace CTA */}
        <section id="order" className="py-16">
          <div className="border border-[var(--capsule-ink)] bg-[var(--capsule-surface)] p-8 md:flex md:items-center md:justify-between md:gap-8">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-[var(--capsule-accent)]">
                <Sparkles className="h-4 w-4" strokeWidth={1.6} />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                  Siap Dipesan · Satuan &amp; Souvenir Acara
                </span>
              </div>
              <h2 className="mt-3 font-serif text-3xl text-[var(--capsule-ink)]">
                Buat kado yang akan dibuka berkali-kali.
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--capsule-muted)]">
                Pesan satuan untuk pasangan/sahabat atau cetak massal (batch 20–500 pcs) untuk souvenir pernikahan, wisuda, dan angkatan.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
              <a
                href="https://shopee.co.id"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-5 py-3 font-mono text-xs uppercase tracking-[0.15em] text-[var(--capsule-bg)] transition-opacity hover:opacity-90"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Shopee
              </a>
              <a
                href="https://www.tokopedia.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] px-5 py-3 font-mono text-xs uppercase tracking-[0.15em] text-[var(--capsule-ink)] transition-colors hover:bg-[var(--capsule-ink)] hover:text-[var(--capsule-bg)]"
              >
                Tokopedia
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--capsule-border)] py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 font-mono text-[11px] text-[var(--capsule-muted)] md:px-10">
          <span>© 2026 Digital Time Capsule NFC</span>
          <div className="flex flex-wrap items-center gap-5">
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
