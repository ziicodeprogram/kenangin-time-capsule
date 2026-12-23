"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Send } from "lucide-react";

export interface WishEntry {
  id: string;
  senderName: string;
  message: string;
  createdAt: string;
}

interface GuestbookPanelProps {
  capsuleId: string;
  initialWishes: WishEntry[];
  isDemo?: boolean;
}

export function GuestbookPanel({
  capsuleId,
  initialWishes,
  isDemo = false,
}: GuestbookPanelProps) {
  const [wishes, setWishes] = useState<WishEntry[]>(initialWishes);
  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    const trimmedName = senderName.trim();
    const trimmedMessage = message.trim();
    if (!trimmedName || !trimmedMessage) {
      setError("Nama dan ucapan wajib diisi.");
      return;
    }

    if (isDemo) {
      setWishes((prev) => [
        {
          id: `demo-local-${Date.now()}`,
          senderName: trimmedName,
          message: trimmedMessage,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setSenderName("");
      setMessage("");
      setFeedback("Ucapan ditambahkan (mode pratinjau demo).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/capsules/${capsuleId}/wishes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: trimmedName,
          message: trimmedMessage,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        wish?: WishEntry;
        error?: string;
      };
      if (!res.ok || !data.wish) {
        setError(data.error || "Gagal mengirim ucapan.");
        return;
      }
      setWishes((prev) => [data.wish!, ...prev]);
      setSenderName("");
      setMessage("");
      setFeedback("Terima kasih, ucapanmu sudah tersimpan.");
    } catch {
      setError("Koneksi gagal. Coba kirim ulang.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="editorial-reveal border-t border-[var(--theme-border)] px-6 py-12">
      <div className="flex items-baseline justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--theme-accent)]">
            Buku Tamu
          </p>
          <h2 className="mt-1.5 font-serif text-2xl text-[var(--theme-text)]">
            Titip Doa &amp; Catatan
          </h2>
        </div>
        <span className="font-mono text-[11px] text-[var(--theme-muted)]">
          {wishes.length} catatan
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-3 border border-[var(--theme-border)] bg-[var(--theme-surface)]/65 p-4"
      >
        <div>
          <label
            htmlFor="wish-name"
            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--theme-muted)]"
          >
            Namamu
          </label>
          <input
            id="wish-name"
            type="text"
            maxLength={40}
            required
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Misal: Nadia"
            className="mt-1 w-full border border-[var(--theme-border)] bg-[var(--theme-bg)] px-3 py-2 text-xs text-[var(--theme-text)] outline-none focus:border-[var(--theme-text)]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="wish-message"
              className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--theme-muted)]"
            >
              Ucapan Singkat
            </label>
            <span className="font-mono text-[10px] text-[var(--theme-muted)]">
              {message.length}/280
            </span>
          </div>
          <textarea
            id="wish-message"
            rows={3}
            maxLength={280}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tulis pesan hangat untuk pemilik kapsul..."
            className="mt-1 w-full resize-none border border-[var(--theme-border)] bg-[var(--theme-bg)] px-3 py-2 text-xs leading-relaxed text-[var(--theme-text)] outline-none focus:border-[var(--theme-text)]"
          />
        </div>

        {error && <p className="text-[11px] text-[#B84A39]">{error}</p>}
        {feedback && (
          <p className="font-mono text-[10px] text-[var(--theme-accent)]">
            {feedback}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 border border-[var(--theme-text)] bg-[var(--theme-text)] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--theme-bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Send className="h-3.5 w-3.5" strokeWidth={1.6} />
          )}
          {submitting ? "Mengirim..." : "Kirim Ucapan"}
        </button>
      </form>

      <div className="mt-6 divide-y divide-[var(--theme-border)]">
        {wishes.length === 0 ? (
          <p className="py-6 text-xs text-[var(--theme-muted)]">
            Belum ada ucapan. Jadilah yang pertama menulis catatan di sini.
          </p>
        ) : (
          wishes.map((w) => (
            <article key={w.id} className="py-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-serif text-base text-[var(--theme-text)]">
                  {w.senderName}
                </p>
                <time className="font-mono text-[10px] text-[var(--theme-muted)]">
                  {new Date(w.createdAt).toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </time>
              </div>
              <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[var(--theme-muted)]">
                {w.message}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
