"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  Globe,
  ImagePlus,
  Loader2,
  LogOut,
  Music,
  Palette,
  Save,
  Settings,
  Trash2,
  Type,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import { THEME_LIST, THEME_REGISTRY } from "@/lib/themes";
import { getDummyCapsuleByTheme } from "@/lib/dummy-data";
import type {
  AudioSourceTypeValue,
  CapsulePublicData,
  ThemeIdType,
} from "@/types/capsule";
import { ThemeRenderer } from "@/components/themes/ThemeRenderer";

export interface EditorMediaItem {
  id: string;
  imageUrl: string;
  objectKey: string | null;
  caption: string;
  dateLabel: string;
  storyBehind: string;
  sortOrder: number;
}

export interface EditorCapsuleState {
  id: string;
  nfcCode: string;
  subdomain: string;
  themeId: ThemeIdType;
  colorPalette: string;
  occasion: string;
  title: string;
  subtitle: string;
  eventDate: string;
  location: string;
  coverUrl: string;
  coverObjectKey: string | null;
  letterHeading: string;
  letterBody: string;
  letterSender: string;
  audioSourceType: AudioSourceTypeValue;
  audioUrl: string;
  audioObjectKey: string | null;
  audioTitle: string;
  audioArtist: string;
  showGuestbook: boolean;
  viewCount: number;
  mediaItems: EditorMediaItem[];
}

interface CapsuleEditorProps {
  initialCapsule: EditorCapsuleState;
  rootDomain: string;
  r2Enabled: boolean;
  mode?: "owner" | "admin";
  initialStatus?: "UNCLAIMED" | "ACTIVE" | "SUSPENDED";
  protocol?: string;
}

const MAX_GALLERY = 15;

type EditorTab = "identity" | "theme" | "letter" | "gallery" | "audio" | "settings";

export function CapsuleEditor({
  initialCapsule,
  rootDomain,
  r2Enabled,
  mode = "owner",
  initialStatus = "ACTIVE",
  protocol = "http",
}: CapsuleEditorProps) {
  const router = useRouter();
  const isAdminMode = mode === "admin";
  const [tab, setTab] = useState<EditorTab>(isAdminMode ? "theme" : "identity");
  const [form, setForm] = useState<EditorCapsuleState>(initialCapsule);
  const [capsuleStatus, setCapsuleStatus] = useState<
    "UNCLAIMED" | "ACTIVE" | "SUSPENDED"
  >(initialStatus);
  const [savedSubdomain, setSavedSubdomain] = useState(initialCapsule.subdomain);
  const [copiedNfc, setCopiedNfc] = useState(false);
  const [useSampleWhenEmpty, setUseSampleWhenEmpty] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Manual URL fallback untuk galeri saat R2 belum dikonfigurasi
  const [manualGalleryUrl, setManualGalleryUrl] = useState("");
  const [manualGalleryCaption, setManualGalleryCaption] = useState("");

  // Live check subdomain baru di tab Pengaturan
  const [slugCheck, setSlugCheck] = useState<{
    state: "idle" | "checking" | "available" | "unavailable";
    message?: string;
  }>({ state: "idle" });

  useEffect(() => {
    const cleaned = form.subdomain.trim().toLowerCase();
    if (!cleaned || cleaned === savedSubdomain) {
      setSlugCheck({ state: "idle" });
      return;
    }

    setSlugCheck({ state: "checking" });
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/capsules/check-slug?slug=${encodeURIComponent(
            cleaned
          )}&excludeId=${encodeURIComponent(form.id)}`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as {
          available: boolean;
          slug: string;
          reason?: string;
        };
        if (data.available) {
          setSlugCheck({
            state: "available",
            message: `Tersedia: ${data.slug}.${rootDomain}`,
          });
        } else {
          setSlugCheck({
            state: "unavailable",
            message: data.reason || "Subdomain tidak tersedia.",
          });
        }
      } catch {
        setSlugCheck({
          state: "unavailable",
          message: "Gagal mengecek subdomain.",
        });
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [form.subdomain, form.id, savedSubdomain, rootDomain]);

  async function uploadToR2(
    file: File,
    purpose: "cover" | "gallery" | "audio"
  ): Promise<{ publicUrl: string; objectKey: string }> {
    let payloadFile = file;

    // Kompresi otomatis sisi klien untuk foto (maks lebar 1600px, < 2.5 MB)
    if (purpose === "cover" || purpose === "gallery") {
      payloadFile = await imageCompression(file, {
        maxSizeMB: 2.4,
        maxWidthOrHeight: 1600,
        useWebWorker: true,
        fileType: file.type === "image/png" ? "image/png" : "image/webp",
      });
    }

    const presignRes = await fetch("/api/upload/presign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        capsuleId: form.id,
        purpose,
        contentType: payloadFile.type || file.type,
        fileSize: payloadFile.size,
      }),
    });

    const presignData = (await presignRes.json().catch(() => ({}))) as {
      provider?: string;
      uploadUrl?: string;
      apiKey?: string;
      timestamp?: number;
      signature?: string;
      folder?: string;
      publicId?: string;
      objectKey?: string;
      error?: string;
    };

    if (
      !presignRes.ok ||
      !presignData.uploadUrl ||
      !presignData.apiKey ||
      !presignData.signature ||
      !presignData.timestamp ||
      !presignData.folder ||
      !presignData.publicId ||
      !presignData.objectKey
    ) {
      throw new Error(presignData.error || "Gagal mendapatkan signature upload Cloudinary.");
    }

    const formData = new FormData();
    formData.append("file", payloadFile);
    formData.append("api_key", presignData.apiKey);
    formData.append("timestamp", String(presignData.timestamp));
    formData.append("signature", presignData.signature);
    formData.append("folder", presignData.folder);
    formData.append("public_id", presignData.publicId);

    const uploadRes = await fetch(presignData.uploadUrl, {
      method: "POST",
      body: formData,
    });

    const uploadJson = (await uploadRes.json().catch(() => ({}))) as {
      secure_url?: string;
      error?: { message?: string };
    };

    if (!uploadRes.ok || !uploadJson.secure_url) {
      throw new Error(
        uploadJson.error?.message || "Upload file ke Cloudinary gagal."
      );
    }

    return {
      publicUrl: uploadJson.secure_url,
      objectKey: presignData.objectKey,
    };
  }

  async function handleCoverUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setUploadingCover(true);

    try {
      const uploaded = await uploadToR2(file, "cover");
      setForm((prev) => ({
        ...prev,
        coverUrl: uploaded.publicUrl,
        coverObjectKey: uploaded.objectKey,
      }));
      setStatusMessage("Foto sampul berhasil diunggah. Klik Simpan Perubahan.");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Gagal upload sampul.");
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  }

  async function handleAudioUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setUploadingAudio(true);

    try {
      const uploaded = await uploadToR2(file, "audio");
      setForm((prev) => ({
        ...prev,
        audioSourceType: "UPLOAD",
        audioUrl: uploaded.publicUrl,
        audioObjectKey: uploaded.objectKey,
        audioTitle: prev.audioTitle || file.name.replace(/\.[^.]+$/, ""),
      }));
      setStatusMessage("Audio berhasil diunggah. Klik Simpan Perubahan.");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Gagal upload audio.");
    } finally {
      setUploadingAudio(false);
      e.target.value = "";
    }
  }

  async function handleGalleryUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (form.mediaItems.length >= MAX_GALLERY) {
      setErrorMessage(`Maksimal ${MAX_GALLERY} foto galeri per kapsul.`);
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);
    setUploadingGallery(true);

    try {
      const uploaded = await uploadToR2(file, "gallery");
      const res = await fetch(`/api/capsules/${form.id}/media`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: uploaded.publicUrl,
          objectKey: uploaded.objectKey,
          caption: "",
          dateLabel: "",
          storyBehind: "",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        item?: {
          id: string;
          imageUrl: string;
          objectKey: string | null;
          caption: string | null;
          dateLabel: string | null;
          storyBehind: string | null;
          sortOrder: number;
        };
        error?: string;
      };

      if (!res.ok || !data.item) {
        throw new Error(data.error || "Gagal menyimpan foto ke galeri.");
      }

      setForm((prev) => ({
        ...prev,
        mediaItems: [
          ...prev.mediaItems,
          {
            id: data.item!.id,
            imageUrl: data.item!.imageUrl,
            objectKey: data.item!.objectKey,
            caption: data.item!.caption || "",
            dateLabel: data.item!.dateLabel || "",
            storyBehind: data.item!.storyBehind || "",
            sortOrder: data.item!.sortOrder,
          },
        ],
      }));
      setStatusMessage("Foto baru ditambahkan ke galeri.");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Gagal upload foto.");
    } finally {
      setUploadingGallery(false);
      e.target.value = "";
    }
  }

  async function handleAddManualGalleryUrl(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!manualGalleryUrl.trim()) return;
    setErrorMessage(null);
    setStatusMessage(null);

    const res = await fetch(`/api/capsules/${form.id}/media`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageUrl: manualGalleryUrl.trim(),
        caption: manualGalleryCaption.trim() || null,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      item?: {
        id: string;
        imageUrl: string;
        objectKey: string | null;
        caption: string | null;
        dateLabel: string | null;
        storyBehind: string | null;
        sortOrder: number;
      };
      error?: string;
    };

    if (!res.ok || !data.item) {
      setErrorMessage(data.error || "Gagal menambahkan URL foto.");
      return;
    }

    setForm((prev) => ({
      ...prev,
      mediaItems: [
        ...prev.mediaItems,
        {
          id: data.item!.id,
          imageUrl: data.item!.imageUrl,
          objectKey: data.item!.objectKey,
          caption: data.item!.caption || "",
          dateLabel: data.item!.dateLabel || "",
          storyBehind: data.item!.storyBehind || "",
          sortOrder: data.item!.sortOrder,
        },
      ],
    }));
    setManualGalleryUrl("");
    setManualGalleryCaption("");
    setStatusMessage("Foto berhasil ditambahkan.");
  }

  async function handleMoveMedia(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= form.mediaItems.length) return;

    const nextItems = [...form.mediaItems];
    const [moved] = nextItems.splice(index, 1);
    nextItems.splice(target, 0, moved!);

    setForm((prev) => ({ ...prev, mediaItems: nextItems }));

    await fetch(`/api/capsules/${form.id}/media`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reorder",
        orderedIds: nextItems.map((m) => m.id),
      }),
    });
  }

  async function handleSaveMediaMeta(item: EditorMediaItem) {
    setErrorMessage(null);
    const res = await fetch(`/api/capsules/${form.id}/media`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update",
        mediaId: item.id,
        caption: item.caption || null,
        dateLabel: item.dateLabel || null,
        storyBehind: item.storyBehind || null,
      }),
    });
    if (!res.ok) {
      setErrorMessage("Gagal menyimpan detail foto.");
      return;
    }
    setStatusMessage("Detail foto tersimpan.");
  }

  async function handleDeleteMedia(mediaId: string) {
    const confirmed = window.confirm("Hapus foto ini dari galeri?");
    if (!confirmed) return;

    const res = await fetch(
      `/api/capsules/${form.id}/media?mediaId=${encodeURIComponent(mediaId)}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      setErrorMessage("Gagal menghapus foto.");
      return;
    }

    setForm((prev) => ({
      ...prev,
      mediaItems: prev.mediaItems.filter((m) => m.id !== mediaId),
    }));
    setStatusMessage("Foto dihapus dari galeri dan storage.");
  }

  async function handleSaveCapsule() {
    setSaving(true);
    setErrorMessage(null);
    setStatusMessage(null);

    const trimmedSubdomain = form.subdomain.trim().toLowerCase();
    if (trimmedSubdomain !== savedSubdomain && slugCheck.state === "unavailable") {
      setErrorMessage(slugCheck.message || "Subdomain baru tidak tersedia.");
      setSaving(false);
      return;
    }

    try {
      const payload: Record<string, unknown> = {
        themeId: form.themeId,
        colorPalette: form.colorPalette,
        occasion: form.occasion.trim(),
        title: form.title.trim(),
        subtitle: form.subtitle.trim() || null,
        eventDate: form.eventDate.trim() || null,
        location: form.location.trim() || null,
        coverUrl: form.coverUrl.trim() || null,
        coverObjectKey: form.coverObjectKey,
        letterHeading: form.letterHeading.trim() || null,
        letterBody: form.letterBody.trim() || null,
        letterSender: form.letterSender.trim() || null,
        audioSourceType: form.audioSourceType,
        audioUrl: form.audioUrl.trim() || null,
        audioObjectKey: form.audioObjectKey,
        audioTitle: form.audioTitle.trim() || null,
        audioArtist: form.audioArtist.trim() || null,
        showGuestbook: form.showGuestbook,
      };

      if (trimmedSubdomain) {
        payload.subdomain = trimmedSubdomain;
      } else if (isAdminMode) {
        payload.subdomain = null;
      }

      if (isAdminMode) {
        payload.status =
          capsuleStatus === "UNCLAIMED" && trimmedSubdomain
            ? "ACTIVE"
            : capsuleStatus;
      }

      const res = await fetch(`/api/capsules/${form.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        capsule?: {
          subdomain: string | null;
          status: "UNCLAIMED" | "ACTIVE" | "SUSPENDED";
        };
        newEditUrl?: string;
        newPublicUrl?: string;
        error?: string;
      };

      if (!res.ok) {
        setErrorMessage(data.error || "Gagal menyimpan perubahan.");
        return;
      }

      if (!isAdminMode && data.newEditUrl) {
        window.location.href = data.newEditUrl;
        return;
      }

      if (data.capsule) {
        setSavedSubdomain(data.capsule.subdomain || "");
        setCapsuleStatus(data.capsule.status);
      }

      setStatusMessage(
        data.newPublicUrl
          ? `Semua perubahan tersimpan! Halaman aktif di ${data.newPublicUrl}`
          : "Semua perubahan berhasil disimpan."
      );
      router.refresh();
    } catch {
      setErrorMessage("Koneksi gagal saat menyimpan perubahan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopyNfcLink() {
    const nfcUrl = `${protocol}://${rootDomain}/t/${form.nfcCode}`;
    await navigator.clipboard.writeText(nfcUrl);
    setCopiedNfc(true);
    setTimeout(() => setCopiedNfc(false), 2000);
  }

  async function handleLogout() {
    await fetch(`/api/capsules/${form.id}/logout`, { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const currentTheme = THEME_REGISTRY[form.themeId];

  const TABS: Array<{ id: EditorTab; label: string; icon: typeof Type }> = isAdminMode
    ? [
        { id: "theme", label: "Template & Warna", icon: Palette },
        { id: "identity", label: "Subdomain & Sampul", icon: Type },
        { id: "gallery", label: `Galeri (${form.mediaItems.length}/${MAX_GALLERY})`, icon: ImagePlus },
        { id: "letter", label: "Surat", icon: Type },
        { id: "audio", label: "Audio", icon: Music },
        { id: "settings", label: "Setelan", icon: Settings },
      ]
    : [
        { id: "identity", label: "Sampul", icon: Type },
        { id: "theme", label: "Tema", icon: Palette },
        { id: "letter", label: "Surat", icon: Type },
        { id: "gallery", label: `Galeri (${form.mediaItems.length}/${MAX_GALLERY})`, icon: ImagePlus },
        { id: "audio", label: "Audio", icon: Music },
        { id: "settings", label: "Setelan", icon: Settings },
      ];

  const publicSiteUrl = savedSubdomain
    ? `${protocol}://${savedSubdomain}.${rootDomain}`
    : null;

  const samplePreset = getDummyCapsuleByTheme(form.themeId, form.colorPalette);
  const livePreviewData: CapsulePublicData = {
    id: form.id,
    subdomain: form.subdomain || "preview",
    themeId: form.themeId,
    colorPalette: form.colorPalette,
    occasion: form.occasion || samplePreset.occasion,
    title: form.title || samplePreset.title,
    subtitle:
      form.subtitle || (useSampleWhenEmpty ? samplePreset.subtitle : null),
    eventDate:
      form.eventDate || (useSampleWhenEmpty ? samplePreset.eventDate : null),
    location:
      form.location || (useSampleWhenEmpty ? samplePreset.location : null),
    coverUrl:
      form.coverUrl || (useSampleWhenEmpty ? samplePreset.coverUrl : null),
    letterHeading:
      form.letterHeading ||
      (useSampleWhenEmpty ? samplePreset.letterHeading : null),
    letterBody:
      form.letterBody || (useSampleWhenEmpty ? samplePreset.letterBody : null),
    letterSender:
      form.letterSender ||
      (useSampleWhenEmpty ? samplePreset.letterSender : null),
    audioSourceType: form.audioSourceType,
    audioUrl: form.audioUrl || null,
    audioTitle: form.audioTitle || null,
    audioArtist: form.audioArtist || null,
    showGuestbook: form.showGuestbook,
    mediaItems:
      form.mediaItems.length > 0
        ? form.mediaItems.map((m) => ({
            id: m.id,
            imageUrl: m.imageUrl,
            caption: m.caption || null,
            dateLabel: m.dateLabel || null,
            storyBehind: m.storyBehind || null,
          }))
        : useSampleWhenEmpty
        ? samplePreset.mediaItems
        : [],
    wishes: useSampleWhenEmpty ? samplePreset.wishes : [],
  };

  return (
    <div
      className={
        isAdminMode
          ? "pb-24"
          : "min-h-dvh bg-[#EDE8E0] pb-24 lg:py-8"
      }
    >
      <div
        className={
          isAdminMode
            ? "mx-auto w-full max-w-[1320px] xl:grid xl:grid-cols-[1fr_410px] xl:items-start xl:gap-6"
            : ""
        }
      >
      <div
        className={
          isAdminMode
            ? "w-full border border-[var(--capsule-border)] bg-[var(--capsule-bg)]"
            : "mx-auto min-h-dvh w-full max-w-[680px] border-x border-[var(--capsule-border)] bg-[var(--capsule-bg)] lg:min-h-0 lg:border"
        }
      >
        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b border-[var(--capsule-border)] bg-[var(--capsule-bg)]/95 px-5 py-4 backdrop-blur-md">
          {isAdminMode && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--capsule-border)] pb-3">
              <Link
                href="/admin/capsules"
                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)] hover:text-[var(--capsule-ink)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Kembali ke Semua Kapsul
              </Link>
              <button
                type="button"
                onClick={handleCopyNfcLink}
                className="inline-flex items-center gap-1.5 border border-[var(--capsule-border)] bg-[var(--capsule-surface)] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--capsule-ink)] hover:border-[var(--capsule-ink)]"
              >
                {copiedNfc ? (
                  <>
                    <Check className="h-3 w-3 text-[#2E462B]" />
                    Link NFC Disalin!
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Salin Link NFC (/t/{form.nfcCode})
                  </>
                )}
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--capsule-accent)]">
                {isAdminMode ? "Admin Editor Kapsul" : "Editor Kapsul"} · {form.nfcCode}
                {isAdminMode && ` · ${capsuleStatus}`}
              </p>
              <h1 className="font-serif text-xl text-[var(--capsule-ink)]">
                {form.subdomain
                  ? `${form.subdomain}.${rootDomain}`
                  : "Subdomain belum diatur"}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-1.5 border border-[var(--capsule-ink)] bg-[var(--capsule-surface)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-ink)] hover:bg-[var(--capsule-ink)] hover:text-[var(--capsule-bg)]"
              >
                <Eye className="h-3 w-3" />
                Live Preview
              </button>
              {isAdminMode ? (
                publicSiteUrl ? (
                  <a
                    href={publicSiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[var(--capsule-border)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-ink)] hover:border-[var(--capsule-ink)]"
                  >
                    Buka Halaman
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="border border-dashed border-[var(--capsule-border)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--capsule-muted)]">
                    Isi Subdomain Dulu
                  </span>
                )
              ) : (
                <>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 border border-[var(--capsule-border)] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-ink)] hover:border-[var(--capsule-ink)]"
                  >
                    Lihat Halaman
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Keluar dari mode edit"
                    className="border border-[var(--capsule-border)] p-1.5 text-[var(--capsule-muted)] hover:border-[var(--capsule-ink)] hover:text-[var(--capsule-ink)]"
                  >
                    <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Tab Navigation */}
          <nav className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                    active
                      ? "border-[var(--capsule-ink)] bg-[var(--capsule-ink)] text-[var(--capsule-bg)]"
                      : "border-[var(--capsule-border)] bg-[var(--capsule-bg)] text-[var(--capsule-muted)] hover:border-[var(--capsule-ink)]"
                  }`}
                >
                  <Icon className="h-3 w-3" strokeWidth={1.6} />
                  {t.label}
                </button>
              );
            })}
          </nav>
        </header>

        {/* Feedback Banner */}
        <div className="px-5 pt-4">
          {errorMessage && (
            <div className="mb-3 border border-[#A63A2B]/35 bg-[#A63A2B]/8 px-3.5 py-2.5 text-xs text-[#8C2618]">
              {errorMessage}
            </div>
          )}
          {statusMessage && (
            <div className="mb-3 border border-[#4F6B4A]/35 bg-[#4F6B4A]/10 px-3.5 py-2.5 text-xs text-[#2E462B]">
              {statusMessage}
            </div>
          )}
        </div>

        {/* Tab Contents */}
        <div className="px-5 py-4">
          {/* TAB 1: IDENTITAS & SAMPUL */}
          {tab === "identity" && (
            <div className="space-y-5">
              {/* Panel Khusus Admin: Atur Subdomain & Status Langsung di Awal */}
              {isAdminMode && (
                <div className="grid gap-4 border border-[var(--capsule-accent)]/40 bg-[var(--capsule-surface)]/75 p-4 sm:grid-cols-[1fr_180px]">
                  <div>
                    <label className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--capsule-accent)]">
                      <Globe className="h-3 w-3" />
                      Alamat Subdomain Pembeli
                    </label>
                    <div className="mt-1.5 flex items-stretch border border-[var(--capsule-border)] bg-[var(--capsule-bg)]">
                      <input
                        type="text"
                        maxLength={30}
                        value={form.subdomain}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            subdomain: e.target.value
                              .toLowerCase()
                              .replace(/[^a-z0-9-]/g, ""),
                          })
                        }
                        placeholder="raka-dina"
                        className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-sm outline-none"
                      />
                      <span className="flex items-center border-l border-[var(--capsule-border)] px-2.5 font-mono text-[11px] text-[var(--capsule-muted)]">
                        .{rootDomain}
                      </span>
                    </div>
                    <div className="mt-1.5 min-h-[16px]">
                      {slugCheck.state === "checking" && (
                        <p className="font-mono text-[10px] text-[var(--capsule-muted)]">
                          Memeriksa ketersediaan...
                        </p>
                      )}
                      {slugCheck.state === "available" && (
                        <p className="inline-flex items-center gap-1 font-mono text-[10px] text-[#2E462B]">
                          <CheckCircle2 className="h-3 w-3" />
                          {slugCheck.message}
                        </p>
                      )}
                      {slugCheck.state === "unavailable" && (
                        <p className="inline-flex items-center gap-1 font-mono text-[10px] text-[#8C2618]">
                          <XCircle className="h-3 w-3" />
                          {slugCheck.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                      Status Kapsul
                    </label>
                    <select
                      value={capsuleStatus}
                      onChange={(e) =>
                        setCapsuleStatus(
                          e.target.value as "UNCLAIMED" | "ACTIVE" | "SUSPENDED"
                        )
                      }
                      className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-3 py-2 font-mono text-xs outline-none focus:border-[var(--capsule-ink)]"
                    >
                      <option value="ACTIVE">ACTIVE (Tayang)</option>
                      <option value="UNCLAIMED">UNCLAIMED (Belum Diklaim)</option>
                      <option value="SUSPENDED">SUSPENDED (Nonaktif)</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                    Jenis Acara / Momen
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={form.occasion}
                    onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                    placeholder="Anniversary / Wisuda / Pernikahan"
                    className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                    Tanggal / Periode
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={form.eventDate}
                    onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                    placeholder="12 Desember 2026"
                    className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                  Judul Utama
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Raka & Dina"
                  className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2.5 font-serif text-lg outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                  Subjudul Singkat
                </label>
                <textarea
                  rows={2}
                  maxLength={220}
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  placeholder="Kalimat pembuka yang tampil di bawah judul..."
                  className="mt-1.5 w-full resize-none border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                  Lokasi
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Bandung, Indonesia"
                  className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>

              {/* Foto Sampul */}
              <div className="border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                  Foto Sampul (Otomatis dikompres maks 1600px)
                </p>

                {form.coverUrl && (
                  <div className="mt-3 flex items-start gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.coverUrl}
                      alt="Pratinjau Sampul"
                      className="h-28 w-22 border border-[var(--capsule-border)] object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm({ ...form, coverUrl: "", coverObjectKey: null })
                      }
                      className="border border-[#A63A2B]/40 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8C2618]"
                    >
                      Hapus Sampul
                    </button>
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 border border-[var(--capsule-ink)] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-ink)] hover:bg-[var(--capsule-ink)] hover:text-[var(--capsule-bg)]">
                    {uploadingCover ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {uploadingCover ? "Mengompres & Upload..." : "Upload Foto Sampul"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleCoverUpload}
                      disabled={uploadingCover}
                      className="hidden"
                    />
                  </label>
                  {!r2Enabled && (
                    <span className="text-[11px] text-[var(--capsule-muted)]">
                      R2 belum diisi — kamu bisa tempel URL HTTPS di bawah.
                    </span>
                  )}
                </div>

                <input
                  type="url"
                  value={form.coverUrl}
                  onChange={(e) =>
                    setForm({ ...form, coverUrl: e.target.value, coverObjectKey: null })
                  }
                  placeholder="https://images.unsplash.com/..."
                  className="mt-3 w-full border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-3 py-2 font-mono text-xs outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>
            </div>
          )}

          {/* TAB 2: TEMA & PALET */}
          {tab === "theme" && (
            <div className="space-y-5">
              <p className="text-xs leading-relaxed text-[var(--capsule-muted)]">
                Ganti tema dan palet warna kapan saja tanpa kehilangan foto, surat, atau buku tamu.
              </p>
              <div className="grid gap-2.5">
                {THEME_LIST.map((t) => {
                  const active = t.id === form.themeId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          themeId: t.id,
                          colorPalette: t.defaultPalette,
                        })
                      }
                      className={`flex items-center justify-between border px-4 py-3.5 text-left transition-colors ${
                        active
                          ? "border-[var(--capsule-ink)] bg-[var(--capsule-surface)]"
                          : "border-[var(--capsule-border)] hover:border-[var(--capsule-accent)]"
                      }`}
                    >
                      <div className="pr-3">
                        <p className="font-serif text-lg text-[var(--capsule-ink)]">
                          {t.name}
                        </p>
                        <p className="text-xs text-[var(--capsule-muted)]">
                          {t.bestFor}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        {t.palettes.map((p) => (
                          <span
                            key={p.id}
                            className="h-4 w-4 rounded-full border border-black/20"
                            style={{ backgroundColor: p.accent }}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--capsule-muted)]">
                  Palet Terkurasi · {currentTheme.name}
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                  {currentTheme.palettes.map((p) => {
                    const active = p.id === form.colorPalette;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setForm({ ...form, colorPalette: p.id })}
                        className={`border p-3 text-left transition-colors ${
                          active
                            ? "border-[var(--capsule-ink)] bg-[var(--capsule-ink)] text-[var(--capsule-bg)]"
                            : "border-[var(--capsule-border)] bg-[var(--capsule-bg)] text-[var(--capsule-ink)]"
                        }`}
                      >
                        <div className="flex gap-1">
                          <span
                            className="h-4 w-4 border border-black/20"
                            style={{ backgroundColor: p.bg }}
                          />
                          <span
                            className="h-4 w-4 border border-black/20"
                            style={{ backgroundColor: p.accent }}
                          />
                        </div>
                        <span className="mt-2 block font-mono text-[10px] uppercase tracking-[0.12em]">
                          {p.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SURAT KENANGAN */}
          {tab === "letter" && (
            <div className="space-y-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                  Pembuka Surat
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={form.letterHeading}
                  onChange={(e) =>
                    setForm({ ...form, letterHeading: e.target.value })
                  }
                  placeholder="Untuk hari-hari setelah ini,"
                  className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 font-serif text-base outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                  Isi Surat / Cerita
                </label>
                <textarea
                  rows={9}
                  maxLength={5000}
                  value={form.letterBody}
                  onChange={(e) => setForm({ ...form, letterBody: e.target.value })}
                  placeholder="Tulis pesan panjang atau cerita kenangan di sini..."
                  className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2.5 text-sm leading-relaxed outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                  Pengirim / Tanda Tangan
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={form.letterSender}
                  onChange={(e) =>
                    setForm({ ...form, letterSender: e.target.value })
                  }
                  placeholder="Raka"
                  className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none focus:border-[var(--capsule-ink)]"
                />
              </div>
            </div>
          )}

          {/* TAB 4: GALERI FOTO */}
          {tab === "gallery" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 p-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                    Kuota Galeri: {form.mediaItems.length} / {MAX_GALLERY} Foto
                  </p>
                  <p className="mt-1 text-xs text-[var(--capsule-muted)]">
                    Foto otomatis dikompres sebelum diunggah ke Cloudinary agar cepat dibuka di HP.
                  </p>
                </div>

                <label
                  className={`inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-bg)] ${
                    form.mediaItems.length >= MAX_GALLERY || uploadingGallery
                      ? "pointer-events-none opacity-45"
                      : "cursor-pointer"
                  }`}
                >
                  {uploadingGallery ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="h-3.5 w-3.5" />
                  )}
                  {uploadingGallery ? "Mengunggah..." : "Upload Foto"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleGalleryUpload}
                    disabled={form.mediaItems.length >= MAX_GALLERY || uploadingGallery}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Tambah URL HTTPS (selalu tersedia di Admin Mode, atau fallback saat storage belum aktif) */}
              {(isAdminMode || !r2Enabled) && form.mediaItems.length < MAX_GALLERY && (
                <form
                  onSubmit={handleAddManualGalleryUrl}
                  className="grid gap-2 border border-dashed border-[var(--capsule-border)] p-3.5 sm:grid-cols-[1fr_160px_auto]"
                >
                  <input
                    type="url"
                    required
                    value={manualGalleryUrl}
                    onChange={(e) => setManualGalleryUrl(e.target.value)}
                    placeholder="https://... (URL foto HTTPS)"
                    className="border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-2.5 py-2 font-mono text-xs outline-none"
                  />
                  <input
                    type="text"
                    value={manualGalleryCaption}
                    onChange={(e) => setManualGalleryCaption(e.target.value)}
                    placeholder="Caption singkat"
                    className="border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-2.5 py-2 text-xs outline-none"
                  />
                  <button
                    type="submit"
                    className="border border-[var(--capsule-ink)] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em]"
                  >
                    Tambah
                  </button>
                </form>
              )}

              {/* List Media Items + Reorder + Edit Caption/Story + Delete */}
              <div className="space-y-4">
                {form.mediaItems.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[var(--capsule-muted)]">
                    Belum ada foto galeri. Unggah foto kenangan pertamamu.
                  </p>
                ) : (
                  form.mediaItems.map((item, idx) => (
                    <article
                      key={item.id}
                      className="border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/35 p-4"
                    >
                      <div className="flex items-start gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.imageUrl}
                          alt={item.caption || `Foto ${idx + 1}`}
                          className="h-24 w-20 shrink-0 border border-[var(--capsule-border)] object-cover"
                        />

                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-accent)]">
                              Foto #{String(idx + 1).padStart(2, "0")}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveMedia(idx, -1)}
                                title="Naikkan urutan"
                                className="border border-[var(--capsule-border)] p-1 disabled:opacity-35"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === form.mediaItems.length - 1}
                                onClick={() => handleMoveMedia(idx, 1)}
                                title="Turunkan urutan"
                                className="border border-[var(--capsule-border)] p-1 disabled:opacity-35"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMedia(item.id)}
                                title="Hapus foto"
                                className="border border-[#A63A2B]/35 p-1 text-[#8C2618]"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2">
                            <input
                              type="text"
                              maxLength={120}
                              value={item.caption}
                              onChange={(e) => {
                                const val = e.target.value;
                                setForm((prev) => ({
                                  ...prev,
                                  mediaItems: prev.mediaItems.map((m) =>
                                    m.id === item.id ? { ...m, caption: val } : m
                                  ),
                                }));
                              }}
                              placeholder="Caption foto"
                              className="border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-2.5 py-1.5 text-xs outline-none"
                            />
                            <input
                              type="text"
                              maxLength={40}
                              value={item.dateLabel}
                              onChange={(e) => {
                                const val = e.target.value;
                                setForm((prev) => ({
                                  ...prev,
                                  mediaItems: prev.mediaItems.map((m) =>
                                    m.id === item.id ? { ...m, dateLabel: val } : m
                                  ),
                                }));
                              }}
                              placeholder="Label tanggal (14 OKT 2023)"
                              className="border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-2.5 py-1.5 font-mono text-xs outline-none"
                            />
                          </div>

                          <textarea
                            rows={2}
                            maxLength={1000}
                            value={item.storyBehind}
                            onChange={(e) => {
                              const val = e.target.value;
                              setForm((prev) => ({
                                ...prev,
                                mediaItems: prev.mediaItems.map((m) =>
                                  m.id === item.id ? { ...m, storyBehind: val } : m
                                ),
                              }));
                            }}
                            placeholder="Cerita di balik foto (muncul saat kartu Polaroid dibalik)..."
                            className="w-full resize-none border border-[var(--capsule-border)] bg-[var(--capsule-bg)] px-2.5 py-1.5 text-xs outline-none"
                          />

                          <button
                            type="button"
                            onClick={() => handleSaveMediaMeta(item)}
                            className="border border-[var(--capsule-border)] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] hover:border-[var(--capsule-ink)]"
                          >
                            Simpan Detail Foto
                          </button>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 5: AUDIO */}
          {tab === "audio" && (
            <div className="space-y-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                  Sumber Musik Latar
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(["NONE", "UPLOAD", "SPOTIFY", "YOUTUBE"] as const).map((src) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setForm({ ...form, audioSourceType: src })}
                      className={`border py-2 font-mono text-[10px] uppercase tracking-[0.14em] ${
                        form.audioSourceType === src
                          ? "border-[var(--capsule-ink)] bg-[var(--capsule-ink)] text-[var(--capsule-bg)]"
                          : "border-[var(--capsule-border)] text-[var(--capsule-muted)]"
                      }`}
                    >
                      {src}
                    </button>
                  ))}
                </div>
              </div>

              {form.audioSourceType === "UPLOAD" && (
                <div className="border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 p-4">
                  <label className="inline-flex cursor-pointer items-center gap-2 border border-[var(--capsule-ink)] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                    {uploadingAudio ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {uploadingAudio
                      ? "Mengunggah Audio..."
                      : "Upload MP3 / M4A / WEBM (Maks 8 MB)"}
                    <input
                      type="file"
                      accept="audio/mpeg,audio/mp4,audio/webm"
                      onChange={handleAudioUpload}
                      disabled={uploadingAudio}
                      className="hidden"
                    />
                  </label>
                  {form.audioUrl && (
                    <p className="mt-2 truncate font-mono text-[10px] text-[var(--capsule-muted)]">
                      File aktif: {form.audioUrl}
                    </p>
                  )}
                </div>
              )}

              {(form.audioSourceType === "SPOTIFY" ||
                form.audioSourceType === "YOUTUBE") && (
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                    Tautan {form.audioSourceType} (wajib https://)
                  </label>
                  <input
                    type="url"
                    value={form.audioUrl}
                    onChange={(e) =>
                      setForm({ ...form, audioUrl: e.target.value, audioObjectKey: null })
                    }
                    placeholder={
                      form.audioSourceType === "SPOTIFY"
                        ? "https://open.spotify.com/track/..."
                        : "https://www.youtube.com/watch?v=..."
                    }
                    className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 font-mono text-xs outline-none focus:border-[var(--capsule-ink)]"
                  />
                </div>
              )}

              {form.audioSourceType !== "NONE" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                      Judul Lagu
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={form.audioTitle}
                      onChange={(e) =>
                        setForm({ ...form, audioTitle: e.target.value })
                      }
                      placeholder="Hujan di Bulan Desember"
                      className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                      Artis / Catatan
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={form.audioArtist}
                      onChange={(e) =>
                        setForm({ ...form, audioArtist: e.target.value })
                      }
                      placeholder="Playlist Kita"
                      className="mt-1.5 w-full border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: PENGATURAN & SUBDOMAIN */}
          {tab === "settings" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45 p-4">
                <div>
                  <p className="font-serif text-base text-[var(--capsule-ink)]">
                    Aktifkan Buku Tamu Publik
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--capsule-muted)]">
                    Izinkan penerima kado atau teman menulis ucapan di halaman kapsul.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={form.showGuestbook}
                  onChange={(e) =>
                    setForm({ ...form, showGuestbook: e.target.checked })
                  }
                  className="h-5 w-5 accent-[var(--capsule-ink)]"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--capsule-muted)]">
                  Ganti Subdomain
                </label>
                <div className="mt-1.5 flex items-stretch border border-[var(--capsule-border)] bg-[var(--capsule-surface)]/45">
                  <input
                    type="text"
                    maxLength={30}
                    value={form.subdomain}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        subdomain: e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9-]/g, ""),
                      })
                    }
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-sm outline-none"
                  />
                  <span className="flex items-center border-l border-[var(--capsule-border)] px-3 font-mono text-[11px] text-[var(--capsule-muted)]">
                    .{rootDomain}
                  </span>
                </div>
                <div className="mt-2 min-h-[18px]">
                  {slugCheck.state === "checking" && (
                    <p className="font-mono text-[10px] text-[var(--capsule-muted)]">
                      Memeriksa ketersediaan...
                    </p>
                  )}
                  {slugCheck.state === "available" && (
                    <p className="inline-flex items-center gap-1 font-mono text-[10px] text-[#2E462B]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {slugCheck.message}
                    </p>
                  )}
                  {slugCheck.state === "unavailable" && (
                    <p className="inline-flex items-center gap-1 font-mono text-[10px] text-[#8C2618]">
                      <XCircle className="h-3.5 w-3.5" />
                      {slugCheck.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="border-t border-[var(--capsule-border)] pt-4 font-mono text-[11px] text-[var(--capsule-muted)]">
                Total kunjungan halaman: <strong className="text-[var(--capsule-ink)]">{form.viewCount}</strong>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom Save Bar */}
        <div
          className={
            isAdminMode
              ? "sticky bottom-0 z-30 border-t border-[var(--capsule-border)] bg-[var(--capsule-bg)]/95 px-5 py-3.5 backdrop-blur-md"
              : "fixed inset-x-0 bottom-0 z-30 border-t border-[var(--capsule-border)] bg-[var(--capsule-bg)]/95 px-5 py-3.5 backdrop-blur-md"
          }
        >
          <div className="mx-auto flex max-w-[640px] items-center justify-between gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
              Tema: {currentTheme.name} · {form.colorPalette}
            </span>
            <button
              type="button"
              onClick={handleSaveCapsule}
              disabled={saving}
              className="inline-flex items-center gap-2 border border-[var(--capsule-ink)] bg-[var(--capsule-ink)] px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--capsule-bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" strokeWidth={1.6} />
              )}
              {saving ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </div>
      </div>

      {/* Real-Time Split-Screen Live Mobile Preview (khusus Admin Desktop xl:) */}
      {isAdminMode && (
        <aside className="hidden xl:sticky xl:top-6 xl:block">
          <div className="border border-[var(--capsule-border)] bg-[#E6E0D6] p-3.5 shadow-sm">
            <div className="mb-2.5 flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--capsule-muted)]">
              <span className="font-bold text-[var(--capsule-ink)]">
                Live Preview HP · {currentTheme.name}
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[9px] text-[var(--capsule-ink)]">
                <input
                  type="checkbox"
                  checked={useSampleWhenEmpty}
                  onChange={(e) => setUseSampleWhenEmpty(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[var(--capsule-ink)]"
                />
                Contoh jika kosong
              </label>
            </div>

            <div className="h-[calc(100dvh-135px)] overflow-y-auto border border-black/15 bg-white shadow-2xl">
              <ThemeRenderer
                key={`${form.themeId}-${form.colorPalette}`}
                data={livePreviewData}
                isDemo
                embedded
              />
            </div>
          </div>
        </aside>
      )}
      </div>

      {/* Live Preview Overlay Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/75 backdrop-blur-sm">
          <div className="flex items-center justify-between border-b border-white/15 bg-[#161514] px-5 py-3 text-white">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
              Live Preview · {currentTheme.name} ({form.colorPalette})
            </span>
            <div className="flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] text-white/80">
                <input
                  type="checkbox"
                  checked={useSampleWhenEmpty}
                  onChange={(e) => setUseSampleWhenEmpty(e.target.checked)}
                  className="h-3.5 w-3.5 accent-white"
                />
                Contoh jika kosong
              </label>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="inline-flex items-center gap-1.5 border border-white/25 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] hover:border-white"
              >
                <X className="h-3.5 w-3.5" />
                Tutup Preview
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="mx-auto max-w-[430px] overflow-hidden border border-white/15 shadow-2xl">
              <ThemeRenderer
                key={`${form.themeId}-${form.colorPalette}`}
                data={livePreviewData}
                isDemo
                embedded
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
