"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, X } from "lucide-react";

interface EditPinModalProps {
  capsuleId: string;
  isDemo?: boolean;
}

export function EditPinModal({ capsuleId, isDemo = false }: EditPinModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (isDemo) {
      setError("Ini adalah halaman demo. Pembeli dapat mengedit kapsul asli dengan PIN 6 digit mereka.");
      return;
    }

    if (!/^\d{6}$/.test(pin)) {
      setError("Masukkan tepat 6 digit angka PIN.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/capsules/${capsuleId}/auth-pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "PIN salah atau akses sedang dikunci.");
        return;
      }
      setOpen(false);
      router.push("/edit");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setError(null);
          setPin("");
        }}
        className="inline-flex items-center gap-1.5 border border-[var(--theme-border)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--theme-muted)] transition-colors hover:border-[var(--theme-text)] hover:text-[var(--theme-text)]"
      >
        <KeyRound className="h-3 w-3" strokeWidth={1.6} />
        Edit (PIN)
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4">
          <div className="w-full max-w-[360px] border border-[var(--theme-border)] bg-[var(--theme-bg)] p-6 text-[var(--theme-text)]">
            <div className="flex items-center justify-between border-b border-[var(--theme-border)] pb-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--theme-accent)]">
                Akses Pemilik Kapsul
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 text-[var(--theme-muted)] hover:text-[var(--theme-text)]"
                aria-label="Tutup modal PIN"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3 className="mt-4 font-serif text-xl text-[var(--theme-text)]">
              Masukkan PIN 6 Digit
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--theme-muted)]">
              Gunakan PIN dari kartu panduan aktivasi untuk memperbarui foto, surat, tema, atau lagu.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="••••••"
                className="w-full border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-3 text-center font-mono text-xl tracking-[0.45em] text-[var(--theme-text)] outline-none focus:border-[var(--theme-text)]"
              />

              {error && <p className="text-xs text-[#B84A39]">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 border border-[var(--theme-text)] bg-[var(--theme-text)] py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--theme-bg)] disabled:opacity-50"
              >
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {loading ? "Memverifikasi..." : "Buka Mode Edit"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
