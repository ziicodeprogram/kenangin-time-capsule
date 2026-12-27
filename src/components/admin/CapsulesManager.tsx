"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Ban,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  ImagePlus,
  KeyRound,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { THEME_LIST, THEME_REGISTRY } from "@/lib/themes";
import type { ThemeIdType } from "@/types/capsule";

interface CapsuleRow {
  id: string;
  nfcCode: string;
  subdomain: string | null;
  status: "UNCLAIMED" | "ACTIVE" | "SUSPENDED";
  themeId: string;
  colorPalette: string;
  title: string;
  occasion: string;
  viewCount: number;
  pinFailedAttempts: number;
  pinLockedUntil: string | null;
  claimedAt: string | null;
  createdAt: string;
  batch: { id: string; batchCode: string } | null;
  _count: { mediaItems: number; wishes: number };
}

interface BatchOption {
  id: string;
  batchCode: string;
}

interface CapsulesManagerProps {
  rootDomain?: string;
  protocol?: string;
}

export function CapsulesManager({
  rootDomain = "localhost:3000",
  protocol = "http",
}: CapsulesManagerProps) {
  const searchParams = useSearchParams();
  const initialBatchId = searchParams.get("batchId") || "";

  const [items, setItems] = useState<CapsuleRow[]>([]);
  const [batches, setBatches] = useState<BatchOption[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [batchFilter, setBatchFilter] = useState(initialBatchId);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  // Modal Buat Kapsul Baru
  const [createOpen, setCreateOpen] = useState(false);
  const [createTitle, setCreateTitle] = useState("");
  const [createOccasion, setCreateOccasion] = useState("Ulang Tahun");
  const [createSubdomain, setCreateSubdomain] = useState("");
  const [createThemeId, setCreateThemeId] = useState<ThemeIdType>("PASTEL_GLASS");
  const [createPalette, setCreatePalette] = useState<string>(
    THEME_REGISTRY.PASTEL_GLASS.defaultPalette
  );
  const [createPin, setCreatePin] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createSlugStatus, setCreateSlugStatus] = useState<{
    state: "idle" | "checking" | "available" | "unavailable";
    message?: string;
  }>({ state: "idle" });
  const [createdResult, setCreatedResult] = useState<{
    id: string;
    nfcCode: string;
    subdomain: string | null;
    pin: string;
    nfcUrl: string;
    publicUrl: string | null;
  } | null>(null);

  // Modal Reset PIN (sekali lihat)
  const [resetPinResult, setResetPinResult] = useState<{
    nfcCode: string;
    subdomain: string | null;
    pin: string;
  } | null>(null);
  const [copiedPin, setCopiedPin] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Modal Quick Edit Subdomain / Status
  const [editingCapsule, setEditingCapsule] = useState<CapsuleRow | null>(null);
  const [editSubdomain, setEditSubdomain] = useState("");
  const [editStatus, setEditStatus] = useState<"UNCLAIMED" | "ACTIVE" | "SUSPENDED">("ACTIVE");
  const [editTitle, setEditTitle] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const fetchCapsules = useCallback(async () => {
    setLoading(true);
    setActionError(null);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (statusFilter) params.set("status", statusFilter);
      if (batchFilter) params.set("batchId", batchFilter);
      params.set("page", String(page));

      const res = await fetch(`/api/admin/capsules?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        setActionError("Gagal memuat daftar kapsul.");
        return;
      }
      const data = (await res.json()) as {
        items: CapsuleRow[];
        total: number;
        page: number;
        totalPages: number;
        batches: BatchOption[];
      };
      setItems(data.items);
      setTotal(data.total);
      setTotalPages(data.totalPages);
      setBatches(data.batches);
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter, batchFilter, page]);

  useEffect(() => {
    void fetchCapsules();
  }, [fetchCapsules]);

  // Real-time subdomain availability check di Modal Buat Kapsul Baru
  useEffect(() => {
    if (!createOpen) return;
    const cleaned = createSubdomain.trim().toLowerCase();
    if (!cleaned) {
      setCreateSlugStatus({ state: "idle" });
      return;
    }

    setCreateSlugStatus({ state: "checking" });
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/capsules/check-slug?slug=${encodeURIComponent(cleaned)}`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as {
          available: boolean;
          slug: string;
          reason?: string;
        };
        if (data.available) {
          setCreateSlugStatus({
            state: "available",
            message: `Tersedia: ${data.slug}.${rootDomain}`,
          });
        } else {
          setCreateSlugStatus({
            state: "unavailable",
            message: data.reason || "Subdomain tidak tersedia.",
          });
        }
      } catch {
        setCreateSlugStatus({
          state: "unavailable",
          message: "Gagal memeriksa subdomain.",
        });
      }
    }, 320);

    return () => clearTimeout(timer);
  }, [createSubdomain, createOpen, rootDomain]);

  function openCreateModal() {
    setCreateTitle("");
    setCreateOccasion("Ulang Tahun");
    setCreateSubdomain("");
    setCreateThemeId("PASTEL_GLASS");
    setCreatePalette(THEME_REGISTRY.PASTEL_GLASS.defaultPalette);
    setCreatePin("");
    setCreateError(null);
    setCreateSlugStatus({ state: "idle" });
    setCreatedResult(null);
    setCreateOpen(true);
  }

  async function handleCreateCapsule(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (createSlugStatus.state === "unavailable") {
      setCreateError(createSlugStatus.message || "Subdomain tidak tersedia.");
      return;
    }
    setCreating(true);
    setCreateError(null);

    try {
      const res = await fetch("/api/admin/capsules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: createTitle.trim(),
          occasion: createOccasion.trim() || "Kenangan",
          subdomain: createSubdomain.trim() || null,
          themeId: createThemeId,
          colorPalette: createPalette,
          customPin: createPin.trim() || null,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        capsule?: { id: string; nfcCode: string; subdomain: string | null };
        pin?: string;
        nfcUrl?: string;
        publicUrl?: string | null;
        error?: string;
      };

      if (!res.ok || !data.capsule || !data.pin || !data.nfcUrl) {
        setCreateError(data.error || "Gagal membuat kapsul baru.");
        return;
      }

      setCreatedResult({
        id: data.capsule.id,
        nfcCode: data.capsule.nfcCode,
        subdomain: data.capsule.subdomain,
        pin: data.pin,
        nfcUrl: data.nfcUrl,
        publicUrl: data.publicUrl ?? null,
      });
      await fetchCapsules();
    } finally {
      setCreating(false);
    }
  }

  function openEditModal(row: CapsuleRow) {
    setEditingCapsule(row);
    setEditSubdomain(row.subdomain || "");
    setEditStatus(row.status);
    setEditTitle(row.title);
    setActionError(null);
  }

  async function handleSaveEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingCapsule) return;
    setSavingEdit(true);
    setActionError(null);

    try {
      const res = await fetch(`/api/admin/capsules/${editingCapsule.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subdomain: editSubdomain.trim() === "" ? null : editSubdomain.trim(),
          status: editStatus,
          title: editTitle.trim(),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setActionError(data.error || "Gagal memperbarui kapsul.");
        return;
      }

      setEditingCapsule(null);
      await fetchCapsules();
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleQuickToggleSuspend(row: CapsuleRow) {
    const nextStatus = row.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
    const res = await fetch(`/api/admin/capsules/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setActionError(data.error || "Gagal mengubah status kapsul.");
      return;
    }
    await fetchCapsules();
  }

  async function handleResetPin(row: CapsuleRow) {
    const confirmed = window.confirm(
      `Reset PIN untuk kapsul ${row.nfcCode}${row.subdomain ? ` (${row.subdomain})` : ""}? PIN lama akan langsung tidak berlaku.`
    );
    if (!confirmed) return;

    const res = await fetch(`/api/admin/capsules/${row.id}/reset-pin`, {
      method: "POST",
    });
    const data = (await res.json().catch(() => ({}))) as {
      nfcCode?: string;
      subdomain?: string | null;
      pin?: string;
      error?: string;
    };

    if (!res.ok || !data.pin) {
      setActionError(data.error || "Gagal mereset PIN.");
      return;
    }

    setCopiedPin(false);
    setResetPinResult({
      nfcCode: data.nfcCode || row.nfcCode,
      subdomain: data.subdomain ?? row.subdomain,
      pin: data.pin,
    });
  }

  async function handleDeleteCapsule(row: CapsuleRow) {
    const confirmed = window.confirm(
      `Hapus permanen kapsul ${row.nfcCode}${row.subdomain ? ` (${row.subdomain})` : ""}? Semua foto, ucapan, dan objek Cloudinary terkait akan ikut dihapus.`
    );
    if (!confirmed) return;

    const res = await fetch(`/api/admin/capsules/${row.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setActionError(data.error || "Gagal menghapus kapsul.");
      return;
    }
    await fetchCapsules();
  }

  async function handleCopyPin(pin: string) {
    await navigator.clipboard.writeText(pin);
    setCopiedPin(true);
    setTimeout(() => setCopiedPin(false), 2000);
  }

  async function handleCopyText(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 2000);
  }

  const selectedCreateTheme = THEME_REGISTRY[createThemeId];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--capsule-border)] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--capsule-accent)]">
            Manajemen Multi-Tenant
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[var(--capsule-ink)]">
            Semua Kapsul ({total})
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--capsule-bg)] transition-opacity hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          Buat Kapsul Baru
        </button>
      </header>

      {/* Filter Bar */}
      <section className="grid gap-3 md:grid-cols-[1fr_180px_200px]">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--capsule-muted)]"
            strokeWidth={1.6}
          />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder="Cari nfcCode, subdomain, atau judul..."
            className="w-full border border-[var(--capsule-border)] bg-[var(--capsule-bg)] py-2.5 pl-9 pr-3 text-sm text-[var(--capsule-ink)] outline-none focus:border-[var(--capsule-ink)]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-3 py-2.5 font-mono text-xs text-[var(--capsule-ink)] outline-none focus:border-[var(--capsule-ink)]"
        >
          <option value="">Semua Status</option>
          <option value="UNCLAIMED">UNCLAIMED</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="SUSPENDED">SUSPENDED</option>
        </select>

        <select
          value={batchFilter}
          onChange={(e) => {
            setPage(1);
            setBatchFilter(e.target.value);
          }}
          className="border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-3 py-2.5 font-mono text-xs text-[var(--capsule-ink)] outline-none focus:border-[var(--capsule-ink)]"
        >
          <option value="">Semua Batch</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.batchCode}
            </option>
          ))}
        </select>
      </section>

      {actionError && (
        <div
          role="alert"
          className="border border-[#A63A2B]/35 bg-[#A63A2B]/8 px-4 py-3 text-xs text-[#8C2618]"
        >
          {actionError}
        </div>
      )}

      {/* Tabel Kapsul */}
      <section className="overflow-x-auto border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45">
        {loading ? (
          <div className="flex items-center gap-2 p-8 text-xs text-[var(--capsule-muted)]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Memuat data kapsul...
          </div>
        ) : items.length === 0 ? (
          <p className="p-8 text-xs text-[var(--capsule-muted)]">
            Tidak ada kapsul yang cocok dengan filter saat ini.
          </p>
        ) : (
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--capsule-border)] bg-[var(--capsule-surface)] font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--capsule-muted)]">
                <th className="px-4 py-3">NFC / Batch</th>
                <th className="px-4 py-3">Subdomain &amp; Judul</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Konten</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--capsule-border)]">
              {items.map((row) => (
                <tr key={row.id} className="hover:bg-[var(--capsule-bg)]/60">
                  <td className="px-4 py-3.5 align-top">
                    <p className="font-mono font-bold text-[var(--capsule-ink)]">
                      {row.nfcCode}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[var(--capsule-muted)]">
                      {row.batch?.batchCode || "Manual"}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <p className="font-medium text-[var(--capsule-ink)]">{row.title}</p>
                    {row.subdomain ? (
                      <a
                        href={`${protocol}://${row.subdomain}.${rootDomain}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] text-[var(--capsule-accent)] hover:underline"
                      >
                        {row.subdomain}.{rootDomain}
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    ) : (
                      <p className="mt-0.5 font-mono text-[11px] text-[var(--capsule-muted)]">
                        Belum ada subdomain
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <span
                      className={`inline-block border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${
                        row.status === "ACTIVE"
                          ? "border-[#4F6B4A]/40 bg-[#4F6B4A]/10 text-[#2E462B]"
                          : row.status === "SUSPENDED"
                          ? "border-[#A63A2B]/40 bg-[#A63A2B]/10 text-[#8C2618]"
                          : "border-[var(--capsule-border)] bg-[var(--capsule-bg)] text-[var(--capsule-muted)]"
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-top font-mono text-[11px] text-[var(--capsule-muted)]">
                    {row.themeId} · {row._count.mediaItems} foto · {row._count.wishes} ucapan ·{" "}
                    {row.viewCount} views
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <Link
                        href={`/admin/capsules/${row.id}/edit`}
                        title="Edit Lengkap: Subdomain, Foto, Surat, Tema & Audio"
                        className="inline-flex items-center gap-1 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--capsule-bg)] hover:opacity-90"
                      >
                        <ImagePlus className="h-3 w-3" strokeWidth={1.7} />
                        Edit Konten
                      </Link>
                      <button
                        type="button"
                        title="Edit Cepat Subdomain / Status"
                        onClick={() => openEditModal(row)}
                        className="border border-[var(--capsule-border)] p-1.5 text-[var(--capsule-ink)] hover:border-[var(--capsule-ink)]"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </button>
                      <button
                        type="button"
                        title="Reset PIN (6 digit baru)"
                        onClick={() => handleResetPin(row)}
                        className="border border-[var(--capsule-border)] p-1.5 text-[var(--capsule-ink)] hover:border-[var(--capsule-ink)]"
                      >
                        <KeyRound className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </button>
                      <button
                        type="button"
                        title={
                          row.status === "SUSPENDED"
                            ? "Aktifkan Kembali"
                            : "Suspend Kapsul"
                        }
                        onClick={() => handleQuickToggleSuspend(row)}
                        className="border border-[var(--capsule-border)] p-1.5 text-[var(--capsule-ink)] hover:border-[var(--capsule-ink)]"
                      >
                        {row.status === "SUSPENDED" ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#2E462B]" strokeWidth={1.6} />
                        ) : (
                          <Ban className="h-3.5 w-3.5 text-[#8C2618]" strokeWidth={1.6} />
                        )}
                      </button>
                      <button
                        type="button"
                        title="Hapus Kapsul + Objek Cloudinary"
                        onClick={() => handleDeleteCapsule(row)}
                        className="border border-[#A63A2B]/30 p-1.5 text-[#8C2618] hover:border-[#8C2618]"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between font-mono text-xs text-[var(--capsule-muted)]">
          <span>
            Halaman {page} dari {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="border border-[var(--capsule-border)] px-3 py-1.5 text-[var(--capsule-ink)] disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="border border-[var(--capsule-border)] px-3 py-1.5 text-[var(--capsule-ink)] disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      )}

      {/* Modal Buat Kapsul Baru */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto border border-[var(--capsule-ink)] bg-[var(--capsule-bg)] p-6">
            <div className="flex items-center justify-between border-b border-[var(--capsule-border)] pb-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--capsule-accent)]">
                  Order Custom / Input Admin
                </p>
                <h2 className="mt-0.5 font-serif text-2xl text-[var(--capsule-ink)]">
                  {createdResult ? "Kapsul Berhasil Dibuat" : "Buat Kapsul Baru"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1 text-[var(--capsule-muted)] hover:text-[var(--capsule-ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {createdResult ? (
              <div className="mt-4 space-y-4">
                <p className="text-xs leading-relaxed text-[var(--capsule-muted)]">
                  Kapsul sudah terdaftar di database. Simpan PIN berikut (hanya tampil sekali) lalu lanjutkan mengisi foto, surat, dan lagu.
                </p>

                <div className="space-y-2.5 border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/70 p-4 font-mono text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--capsule-muted)]">PIN 6 Digit:</span>
                    <div className="flex items-center gap-2">
                      <strong className="text-base tracking-[0.25em] text-[var(--capsule-ink)]">
                        {createdResult.pin}
                      </strong>
                      <button
                        type="button"
                        onClick={() => handleCopyText("pin", createdResult.pin)}
                        className="border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-2 py-1 text-[10px] uppercase"
                      >
                        {copiedField === "pin" ? "Disalin" : "Salin"}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[var(--capsule-border)] pt-2.5">
                    <span className="shrink-0 text-[var(--capsule-muted)]">Link Chip NFC:</span>
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-[11px] text-[var(--capsule-ink)]">
                        {createdResult.nfcUrl}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyText("nfc", createdResult.nfcUrl)}
                        className="shrink-0 border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-2 py-1 text-[10px] uppercase"
                      >
                        {copiedField === "nfc" ? "Disalin" : "Salin"}
                      </button>
                    </div>
                  </div>

                  {createdResult.publicUrl && (
                    <div className="flex items-center justify-between gap-2 border-t border-[var(--capsule-border)] pt-2.5">
                      <span className="shrink-0 text-[var(--capsule-muted)]">Subdomain:</span>
                      <a
                        href={createdResult.publicUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-w-0 items-center gap-1 truncate text-[11px] text-[var(--capsule-accent)] hover:underline"
                      >
                        <span className="truncate">{createdResult.publicUrl}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCreateOpen(false)}
                    className="border border-[var(--capsule-border)] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em]"
                  >
                    Tutup
                  </button>
                  <Link
                    href={`/admin/capsules/${createdResult.id}/edit`}
                    className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--capsule-bg)]"
                  >
                    Lanjut Isi Foto, Surat &amp; Lagu
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateCapsule} className="mt-4 space-y-4">
                {createError && (
                  <div className="border border-[#A63A2B]/35 bg-[#A63A2B]/8 px-3 py-2 text-xs text-[#8C2618]">
                    {createError}
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                      Judul Kapsul *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={createTitle}
                      onChange={(e) => setCreateTitle(e.target.value)}
                      placeholder="Happy Birthday Naya"
                      className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/40 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                      Acara / Momen
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={createOccasion}
                      onChange={(e) => setCreateOccasion(e.target.value)}
                      placeholder="Ulang Tahun / Anniversary"
                      className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/40 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                    Subdomain Pembeli (kosongkan jika mau diklaim sendiri nanti)
                  </label>
                  <div className="mt-1 flex items-stretch border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/40">
                    <input
                      type="text"
                      maxLength={30}
                      value={createSubdomain}
                      onChange={(e) =>
                        setCreateSubdomain(
                          e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")
                        )
                      }
                      placeholder="hbd-naya"
                      className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-sm outline-none"
                    />
                    <span className="flex items-center border-l border-[var(--capsule-border)] px-2.5 font-mono text-[11px] text-[var(--capsule-muted)]">
                      .{rootDomain}
                    </span>
                  </div>
                  <div className="mt-1.5 min-h-[16px]">
                    {createSlugStatus.state === "checking" && (
                      <p className="font-mono text-[10px] text-[var(--capsule-muted)]">
                        Memeriksa subdomain...
                      </p>
                    )}
                    {createSlugStatus.state === "available" && (
                      <p className="inline-flex items-center gap-1 font-mono text-[10px] text-[#2E462B]">
                        <CheckCircle2 className="h-3 w-3" />
                        {createSlugStatus.message}
                      </p>
                    )}
                    {createSlugStatus.state === "unavailable" && (
                      <p className="inline-flex items-center gap-1 font-mono text-[10px] text-[#8C2618]">
                        <XCircle className="h-3 w-3" />
                        {createSlugStatus.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                      Pilih Tema
                    </label>
                    <select
                      value={createThemeId}
                      onChange={(e) => {
                        const nextTheme = e.target.value as ThemeIdType;
                        setCreateThemeId(nextTheme);
                        setCreatePalette(THEME_REGISTRY[nextTheme].defaultPalette);
                      }}
                      className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/40 px-3 py-2 font-mono text-xs outline-none focus:border-[var(--capsule-ink)]"
                    >
                      {THEME_LIST.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                      Palet Warna
                    </label>
                    <select
                      value={createPalette}
                      onChange={(e) => setCreatePalette(e.target.value)}
                      className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/40 px-3 py-2 font-mono text-xs outline-none focus:border-[var(--capsule-ink)]"
                    >
                      {selectedCreateTheme.palettes.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                    PIN 6 Digit Opsional (kosongkan = acak otomatis)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={createPin}
                    onChange={(e) =>
                      setCreatePin(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="Contoh: 123456 (atau biarkan kosong)"
                    className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/40 px-3 py-2 font-mono text-sm tracking-[0.2em] outline-none focus:border-[var(--capsule-ink)]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCreateOpen(false)}
                    className="border border-[var(--capsule-border)] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={creating || createSlugStatus.state === "unavailable"}
                    className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--capsule-bg)] disabled:opacity-50"
                  >
                    {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {creating ? "Membuat..." : "Buat & Lanjut Edit"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal Edit Cepat Subdomain / Status */}
      {editingCapsule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md border border-[var(--capsule-ink)] bg-[var(--capsule-bg)] p-6">
            <div className="flex items-center justify-between border-b border-[var(--capsule-border)] pb-3">
              <h2 className="font-serif text-xl text-[var(--capsule-ink)]">
                Edit Cepat · {editingCapsule.nfcCode}
              </h2>
              <button
                type="button"
                onClick={() => setEditingCapsule(null)}
                className="p-1 text-[var(--capsule-muted)] hover:text-[var(--capsule-ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                  Judul
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                  maxLength={120}
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/40 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                  Subdomain (kosongkan jika belum ada)
                </label>
                <input
                  type="text"
                  value={editSubdomain}
                  onChange={(e) =>
                    setEditSubdomain(
                      e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")
                    )
                  }
                  placeholder="raka-dina"
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/40 px-3 py-2 font-mono text-sm outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                  Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(
                      e.target.value as "UNCLAIMED" | "ACTIVE" | "SUSPENDED"
                    )
                  }
                  className="mt-1 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/40 px-3 py-2 font-mono text-xs outline-none focus:border-[var(--capsule-ink)]"
                >
                  <option value="UNCLAIMED">UNCLAIMED</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                </select>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                <Link
                  href={`/admin/capsules/${editingCapsule.id}/edit`}
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-accent)] underline underline-offset-4"
                >
                  Buka Editor Foto &amp; Konten →
                </Link>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingCapsule(null)}
                    className="border border-[var(--capsule-border)] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--capsule-bg)] disabled:opacity-50"
                  >
                    {savingEdit ? "Menyimpan..." : "Simpan"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal PIN Baru (Sekali Lihat) */}
      {resetPinResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-sm border border-[var(--capsule-ink)] bg-[var(--capsule-bg)] p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8C2618]">
              PIN Baru · Tampil Sekali Saja
            </p>
            <h2 className="mt-2 font-serif text-2xl text-[var(--capsule-ink)]">
              {resetPinResult.nfcCode}
            </h2>
            {resetPinResult.subdomain && (
              <p className="font-mono text-xs text-[var(--capsule-muted)]">
                Subdomain: {resetPinResult.subdomain}
              </p>
            )}

            <div className="mt-5 flex items-center justify-between border border-[var(--capsule-ink)] bg-[var(--capsule-surface)] px-4 py-3">
              <span className="font-mono text-2xl font-bold tracking-[0.3em] text-[var(--capsule-ink)]">
                {resetPinResult.pin}
              </span>
              <button
                type="button"
                onClick={() => handleCopyPin(resetPinResult.pin)}
                className="inline-flex items-center gap-1.5 border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em]"
              >
                {copiedPin ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#2E462B]" />
                    Disalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin
                  </>
                )}
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[var(--capsule-muted)]">
              Segera kirimkan PIN ini ke pembeli. Hitungan salah PIN dan lockout otomatis telah direset.
            </p>

            <button
              type="button"
              onClick={() => setResetPinResult(null)}
              className="mt-5 w-full border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--capsule-bg)]"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
