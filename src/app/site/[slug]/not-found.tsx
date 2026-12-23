import Link from "next/link";
import { Compass } from "lucide-react";

export default function TenantNotFound() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#EDE8E0] px-6 py-12">
      <div className="w-full max-w-[430px] border border-[var(--capsule-border)] bg-[var(--capsule-bg)] p-8">
        <div className="flex items-center gap-2 text-[var(--capsule-accent)]">
          <Compass className="h-4 w-4" strokeWidth={1.6} />
          <span className="font-mono text-[11px] uppercase tracking-[0.2em]">
            404 · Kapsul Tidak Ditemukan
          </span>
        </div>

        <h1 className="mt-4 font-serif text-3xl leading-tight text-[var(--capsule-ink)]">
          Halaman kenangan ini belum tersedia.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--capsule-muted)]">
          Subdomain yang kamu buka mungkin belum diklaim, salah ketik, atau sedang dinonaktifkan sementara.
        </p>

        <div className="mt-6 border-t border-[var(--capsule-border)] pt-5">
          <Link
            href="/"
            className="inline-block border border-[var(--capsule-ink)] px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] text-[var(--capsule-ink)] transition-colors hover:bg-[var(--capsule-ink)] hover:text-[var(--capsule-bg)]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
