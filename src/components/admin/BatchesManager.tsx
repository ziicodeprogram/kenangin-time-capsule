"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  AlertTriangle,
  Download,
  ExternalLink,
  Loader2,
  Plus,
  Printer,
  QrCode,
} from "lucide-react";

interface BatchSummary {
  id: string;
  batchCode: string;
  note: string | null;
  quantity: number;
  createdAt: string;
  counts: {
    total: number;
    unclaimed: number;
    active: number;
    suspended: number;
  };
}

interface GeneratedItem {
  nfcCode: string;
  nfcUrl: string;
  pin: string;
  qrDataUrl?: string;
}

interface GeneratedBatchResult {
  batch: {
    id: string;
    batchCode: string;
    note: string | null;
    quantity: number;
    createdAt: string;
  };
  items: GeneratedItem[];
}

export function BatchesManager() {
  const [batches, setBatches] = useState<BatchSummary[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [quantity, setQuantity] = useState(5);
  const [note, setNote] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generated, setGenerated] = useState<GeneratedBatchResult | null>(null);
  const [showPrintSheet, setShowPrintSheet] = useState(false);

  async function fetchBatches() {
    setLoadingList(true);
    try {
      const res = await fetch("/api/admin/batches", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { batches: BatchSummary[] };
        setBatches(data.batches);
      }
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    void fetchBatches();
  }, []);

  async function handleCreateBatch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    setShowPrintSheet(false);

    try {
      const res = await fetch("/api/admin/batches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quantity: Number(quantity),
          note: note.trim() || undefined,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as GeneratedBatchResult & {
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Gagal membuat batch baru.");
        return;
      }

      // Generate QR code data URL di sisi klien untuk cetak kartu panduan
      const itemsWithQr = await Promise.all(
        data.items.map(async (item) => {
          const qrDataUrl = await QRCode.toDataURL(item.nfcUrl, {
            width: 240,
            margin: 1,
            color: { dark: "#1A1A18", light: "#FAF8F5" },
          });
          return { ...item, qrDataUrl };
        })
      );

      setGenerated({
        batch: data.batch,
        items: itemsWithQr,
      });
      setNote("");
      await fetchBatches();
    } catch {
      setError("Koneksi gagal saat membuat batch.");
    } finally {
      setCreating(false);
    }
  }

  function handleDownloadCsv() {
    if (!generated) return;
    const header = ["batchCode", "nfcCode", "nfcUrl", "pin"];
    const rows = generated.items.map((item) => [
      generated.batch.batchCode,
      item.nfcCode,
      item.nfcUrl,
      item.pin,
    ]);
    const csvContent = [header, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${generated.batch.batchCode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handlePrintQrSheet() {
    setShowPrintSheet(true);
    setTimeout(() => {
      window.print();
    }, 150);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="no-print border-b border-[var(--capsule-border)] pb-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--capsule-accent)]">
          Produksi Fisik NFC &amp; QR
        </p>
        <h1 className="mt-2 font-serif text-3xl text-[var(--capsule-ink)]">
          Batch Generator &amp; Kartu Aktivasi
        </h1>
        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[var(--capsule-muted)]">
          Setiap kapsul mendapat kode NFC unik 6 karakter dan PIN 6 digit acak. PIN hanya ditampilkan sekali saat generate (yang disimpan di database hanya bcrypt hash).
        </p>
      </header>

      {/* Form Generate Batch */}
      <section className="no-print border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/55 p-6">
        <form
          onSubmit={handleCreateBatch}
          className="grid gap-4 md:grid-cols-[140px_1fr_auto] md:items-end"
        >
          <div>
            <label
              htmlFor="batch-qty"
              className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]"
            >
              Jumlah (1–100)
            </label>
            <input
              id="batch-qty"
              type="number"
              min={1}
              max={100}
              required
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-3 py-2.5 font-mono text-sm text-[var(--capsule-ink)] outline-none focus:border-[var(--capsule-ink)]"
            />
          </div>

          <div>
            <label
              htmlFor="batch-note"
              className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]"
            >
              Catatan Batch (Opsional)
            </label>
            <input
              id="batch-note"
              type="text"
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Misal: Gantungan Kunci Akrilik Batch Desember"
              className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-3 py-2.5 text-sm text-[var(--capsule-ink)] outline-none focus:border-[var(--capsule-ink)]"
            />
          </div>

          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--capsule-bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {creating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
            {creating ? "Membuat..." : "Generate Batch"}
          </button>
        </form>

        {error && (
          <p className="mt-3 text-xs text-[#8C2618]" role="alert">
            {error}
          </p>
        )}
      </section>

      {/* Hasil Generate Sekali Lihat + Export CSV + Print QR Sheet */}
      {generated && (
        <section className="space-y-5 border border-[var(--capsule-ink)] bg-[var(--capsule-bg)] p-6">
          <div className="no-print flex flex-wrap items-start justify-between gap-4 border-b border-[var(--capsule-border)] pb-4">
            <div>
              <div className="flex items-center gap-2 text-[#8C2618]">
                <AlertTriangle className="h-4 w-4" strokeWidth={1.6} />
                <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
                  Tampil Sekali Saja — Unduh CSV atau Cetak Sekarang
                </span>
              </div>
              <h2 className="mt-2 font-serif text-2xl text-[var(--capsule-ink)]">
                {generated.batch.batchCode} ({generated.items.length} pcs)
              </h2>
              <p className="mt-1 text-xs text-[var(--capsule-muted)]">
                Setelah halaman ini ditutup atau direfresh, PIN plaintext tidak dapat dilihat lagi (hanya bisa di-reset per kapsul).
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--capsule-bg)]"
              >
                <Download className="h-3.5 w-3.5" />
                Download CSV
              </button>
              <button
                type="button"
                onClick={() => setShowPrintSheet((v) => !v)}
                className="inline-flex items-center gap-2 border border-[var(--capsule-border)] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--capsule-ink)] hover:border-[var(--capsule-ink)]"
              >
                <QrCode className="h-3.5 w-3.5" />
                {showPrintSheet ? "Lihat Tabel" : "Preview Kartu QR"}
              </button>
              <button
                type="button"
                onClick={handlePrintQrSheet}
                className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--capsule-ink)] hover:bg-[var(--capsule-surface)]"
              >
                <Printer className="h-3.5 w-3.5" />
                Cetak QR Sheet
              </button>
            </div>
          </div>

          {/* Tabel Ringkas (layar) */}
          {!showPrintSheet && (
            <div className="no-print overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--capsule-border)] font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                    <th className="py-2.5 pr-4">#</th>
                    <th className="py-2.5 pr-4">NFC Code</th>
                    <th className="py-2.5 pr-4">URL Permanen Chip NFC</th>
                    <th className="py-2.5 pr-4">PIN 6 Digit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--capsule-border)] font-mono">
                  {generated.items.map((item, idx) => (
                    <tr key={item.nfcCode}>
                      <td className="py-2.5 pr-4 text-[var(--capsule-muted)]">
                        {String(idx + 1).padStart(2, "0")}
                      </td>
                      <td className="py-2.5 pr-4 font-bold text-[var(--capsule-ink)]">
                        {item.nfcCode}
                      </td>
                      <td className="py-2.5 pr-4 text-[var(--capsule-muted)]">
                        {item.nfcUrl}
                      </td>
                      <td className="py-2.5 pr-4 font-bold tracking-[0.2em] text-[var(--capsule-ink)]">
                        {item.pin}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Printable QR Card Sheet (tampil saat preview atau saat window.print()) */}
          <div
            className={`${
              showPrintSheet ? "grid" : "hidden print:grid"
            } grid-cols-1 gap-4 sm:grid-cols-2 print:grid-cols-2 print:gap-3`}
          >
            {generated.items.map((item) => (
              <article
                key={item.nfcCode}
                className="qr-card flex items-center gap-4 border border-[var(--capsule-ink)] bg-[#FAF8F5] p-4"
              >
                {item.qrDataUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.qrDataUrl}
                    alt={`QR Aktivasi ${item.nfcCode}`}
                    className="h-24 w-24 shrink-0 border border-[var(--capsule-border)] bg-white p-1"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--capsule-accent)]">
                    Digital Time Capsule NFC
                  </p>
                  <p className="mt-1 font-serif text-base leading-tight text-[var(--capsule-ink)]">
                    Kartu Aktivasi Kenangan
                  </p>
                  <p className="mt-1.5 text-[10px] leading-snug text-[var(--capsule-muted)]">
                    Tap gantungan kunci NFC ke HP atau scan QR di samping untuk mulai mengisi kapsul.
                  </p>
                  <div className="mt-2.5 flex items-center gap-4 border-t border-[var(--capsule-border)] pt-2 font-mono">
                    <div>
                      <span className="block text-[8px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                        Kode NFC
                      </span>
                      <span className="text-xs font-bold text-[var(--capsule-ink)]">
                        {item.nfcCode}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[8px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                        PIN Rahasia
                      </span>
                      <span className="text-xs font-bold tracking-[0.18em] text-[var(--capsule-ink)]">
                        {item.pin}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Riwayat Batch */}
      <section className="no-print border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 p-6">
        <div className="flex items-center justify-between border-b border-[var(--capsule-border)] pb-3">
          <h2 className="font-serif text-xl text-[var(--capsule-ink)]">
            Riwayat Batch Produksi
          </h2>
          <span className="font-mono text-[11px] text-[var(--capsule-muted)]">
            {batches.length} batch
          </span>
        </div>

        {loadingList ? (
          <div className="flex items-center gap-2 py-8 text-xs text-[var(--capsule-muted)]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Memuat daftar batch...
          </div>
        ) : batches.length === 0 ? (
          <p className="py-8 text-xs text-[var(--capsule-muted)]">
            Belum ada batch yang dibuat.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--capsule-border)] font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                  <th className="py-2.5 pr-4">Batch Code</th>
                  <th className="py-2.5 pr-4">Catatan</th>
                  <th className="py-2.5 pr-4">Total</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Tanggal</th>
                  <th className="py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--capsule-border)]">
                {batches.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-4 font-mono font-bold text-[var(--capsule-ink)]">
                      {b.batchCode}
                    </td>
                    <td className="py-3 pr-4 text-[var(--capsule-muted)]">
                      {b.note || "—"}
                    </td>
                    <td className="py-3 pr-4 font-mono">{b.counts.total} pcs</td>
                    <td className="py-3 pr-4 font-mono text-[11px] text-[var(--capsule-muted)]">
                      {b.counts.active} aktif · {b.counts.unclaimed} stok ·{" "}
                      {b.counts.suspended} suspend
                    </td>
                    <td className="py-3 pr-4 font-mono text-[11px] text-[var(--capsule-muted)]">
                      {new Date(b.createdAt).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/admin/capsules?batchId=${b.id}`}
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--capsule-ink)] underline underline-offset-4"
                      >
                        Lihat Kapsul
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
