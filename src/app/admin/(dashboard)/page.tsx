import Link from "next/link";
import { CapsuleStatus } from "@prisma/client";
import { ArrowUpRight, HardDrive, ImageIcon, MessageSquare, Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { StorageCleanupButton } from "@/components/admin/StorageCleanupButton";

export default async function AdminOverviewPage() {
  const [
    totalCapsules,
    unclaimedCount,
    activeCount,
    suspendedCount,
    totalBatches,
    totalMedia,
    totalWishes,
    recentBatches,
  ] = await Promise.all([
    prisma.capsule.count(),
    prisma.capsule.count({ where: { status: CapsuleStatus.UNCLAIMED } }),
    prisma.capsule.count({ where: { status: CapsuleStatus.ACTIVE } }),
    prisma.capsule.count({ where: { status: CapsuleStatus.SUSPENDED } }),
    prisma.activationBatch.count(),
    prisma.mediaItem.count(),
    prisma.wish.count(),
    prisma.activationBatch.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        batchCode: true,
        quantity: true,
        note: true,
        createdAt: true,
      },
    }),
  ]);

  const storageConfigured = isCloudinaryConfigured();

  const metrics = [
    { label: "Total Kapsul", value: totalCapsules, sub: `${totalBatches} batch produksi` },
    { label: "Aktif (Diklaim)", value: activeCount, sub: "Subdomain publik aktif" },
    { label: "Belum Diklaim", value: unclaimedCount, sub: "Stok siap kirim" },
    { label: "Disuspend", value: suspendedCount, sub: "Nonaktif sementara" },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--capsule-border)] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--capsule-accent)]">
            Ringkasan Operasional
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[var(--capsule-ink)]">
            Dashboard Produksi &amp; Kapsul
          </h1>
        </div>
        <Link
          href="/admin/batches"
          className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--capsule-bg)] transition-opacity hover:opacity-90"
        >
          Generate Batch Baru
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </header>

      {/* Statistik Utama */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/55 p-5"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
              {m.label}
            </p>
            <p className="mt-3 font-serif text-4xl leading-none text-[var(--capsule-ink)]">
              {m.value}
            </p>
            <p className="mt-2 text-xs text-[var(--capsule-muted)]">{m.sub}</p>
          </div>
        ))}
      </section>

      {/* Monitor Storage & Konten */}
      <section className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/55 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[var(--capsule-accent)]">
              <HardDrive className="h-4 w-4" strokeWidth={1.6} />
              <span className="font-mono text-[11px] uppercase tracking-[0.18em]">
                Cloudinary Media Storage
              </span>
            </div>
            <span
              className={`border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
                storageConfigured
                  ? "border-[#4F6B4A]/40 bg-[#4F6B4A]/10 text-[#2E462B]"
                  : "border-[#8C7A6B]/40 bg-[#8C7A6B]/10 text-[var(--capsule-muted)]"
              }`}
            >
              {storageConfigured ? "Terhubung" : "Belum Dikonfigurasi"}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 border-y border-[var(--capsule-border)] py-4">
            <div className="flex items-center gap-3">
              <ImageIcon className="h-4 w-4 text-[var(--capsule-accent)]" strokeWidth={1.6} />
              <div>
                <p className="font-serif text-2xl leading-none">{totalMedia}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Foto Galeri
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MessageSquare className="h-4 w-4 text-[var(--capsule-accent)]" strokeWidth={1.6} />
              <div>
                <p className="font-serif text-2xl leading-none">{totalWishes}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
                  Ucapan Buku Tamu
                </p>
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[var(--capsule-muted)]">
            {storageConfigured
              ? "Cloudinary aktif. Gunakan pembersihan berkala untuk menghapus file yatim (upload gagal/dibatalkan) yang berusia lebih dari 24 jam."
              : "Isi CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, dan CLOUDINARY_API_SECRET di .env untuk mengaktifkan signed upload & pembersihan storage."}
          </p>

          <StorageCleanupButton r2Configured={storageConfigured} />
        </div>

        {/* Batch Terbaru */}
        <div className="border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/55 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[var(--capsule-accent)]">
              <Package className="h-4 w-4" strokeWidth={1.6} />
              <span className="font-mono text-[11px] uppercase tracking-[0.18em]">
                Batch Terbaru
              </span>
            </div>
            <Link
              href="/admin/batches"
              className="font-mono text-[11px] text-[var(--capsule-muted)] underline underline-offset-4 hover:text-[var(--capsule-ink)]"
            >
              Lihat semua
            </Link>
          </div>

          <div className="mt-4 divide-y divide-[var(--capsule-border)]">
            {recentBatches.length === 0 ? (
              <p className="py-6 text-xs text-[var(--capsule-muted)]">
                Belum ada batch produksi.
              </p>
            ) : (
              recentBatches.map((batch) => (
                <div key={batch.id} className="flex items-center justify-between py-3">
                  <div className="min-w-0 pr-3">
                    <p className="font-mono text-xs font-bold text-[var(--capsule-ink)]">
                      {batch.batchCode}
                    </p>
                    <p className="truncate text-xs text-[var(--capsule-muted)]">
                      {batch.note || "Tanpa catatan"}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-[var(--capsule-accent)]">
                    {batch.quantity} pcs
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
