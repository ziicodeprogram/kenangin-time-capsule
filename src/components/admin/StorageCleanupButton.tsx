"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";

interface CleanupResult {
  scannedCount: number;
  referencedCount: number;
  orphanCount: number;
  deletedCount: number;
}

export function StorageCleanupButton({ r2Configured }: { r2Configured: boolean }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CleanupResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleCleanup() {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/admin/storage/cleanup", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as CleanupResult & {
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Gagal membersihkan storage R2.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={handleCleanup}
        disabled={loading || !r2Configured}
        className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--capsule-ink)] transition-colors hover:bg-[var(--capsule-ink)] hover:text-[var(--capsule-bg)] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
        )}
        {loading ? "Memindai R2..." : "Bersihkan File Yatim (>24 Jam)"}
      </button>

      {error && (
        <p className="mt-3 text-xs text-[#8C2618]">{error}</p>
      )}

      {result && (
        <p className="mt-3 font-mono text-xs text-[var(--capsule-ink)]">
          Dipindai: {result.scannedCount} objek · Terdaftar di DB: {result.referencedCount} · Yatim (&gt;24j): {result.orphanCount} · Dihapus: {result.deletedCount}
        </p>
      )}
    </div>
  );
}
