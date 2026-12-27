import { z } from "zod";

export const RESERVED_SUBDOMAINS = new Set([
  "www",
  "admin",
  "api",
  "app",
  "t",
  "claim",
  "demo",
  "edit",
  "assets",
  "cdn",
  "static",
  "media",
  "mail",
  "smtp",
  "support",
  "help",
  "docs",
  "blog",
  "login",
  "auth",
  "dashboard",
  "staging",
  "status",
]);

/**
 * Minimal 3 karakter, maksimal 30 karakter.
 * Hanya huruf kecil, angka, dan tanda hubung (-).
 * Tidak boleh diawali atau diakhiri tanda hubung.
 */
export const SUBDOMAIN_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;

export function normalizeSubdomain(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidSubdomain(raw: string): {
  valid: boolean;
  reason?: string;
} {
  const slug = normalizeSubdomain(raw);
  if (slug.length < 3 || slug.length > 30) {
    return { valid: false, reason: "Subdomain harus antara 3 hingga 30 karakter." };
  }
  if (!SUBDOMAIN_REGEX.test(slug)) {
    return {
      valid: false,
      reason:
        "Hanya boleh berisi huruf kecil, angka, dan tanda hubung (-), serta tidak boleh diawali atau diakhiri tanda hubung.",
    };
  }
  if (RESERVED_SUBDOMAINS.has(slug)) {
    return { valid: false, reason: "Subdomain tersebut tidak tersedia untuk digunakan." };
  }
  return { valid: true };
}

export const subdomainSchema = z
  .string()
  .transform(normalizeSubdomain)
  .refine((val) => SUBDOMAIN_REGEX.test(val), {
    message:
      "Subdomain harus 3–30 karakter (huruf kecil, angka, atau tanda hubung) dan tidak diawali/diakhiri tanda hubung.",
  })
  .refine((val) => !RESERVED_SUBDOMAINS.has(val), {
    message: "Subdomain tersebut dicadangkan oleh sistem.",
  });

export const httpsUrlSchema = z
  .string()
  .url("Format URL tidak valid.")
  .refine((val) => val.startsWith("https://"), {
    message: "URL eksternal harus menggunakan protokol https://.",
  });

export const pinSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "PIN harus terdiri dari tepat 6 digit angka.");

// --- Fase 2: Admin & Upload Schemas ---

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid.").toLowerCase(),
  password: z.string().min(6, "Password minimal 6 karakter."),
});

export const createBatchSchema = z.object({
  quantity: z
    .number()
    .int("Jumlah harus bilangan bulat.")
    .min(1, "Minimal generate 1 kapsul.")
    .max(100, "Maksimal 100 kapsul per sekali generate."),
  note: z.string().trim().max(200, "Catatan maksimal 200 karakter.").optional(),
});

export const adminUpdateCapsuleSchema = z.object({
  status: z.enum(["UNCLAIMED", "ACTIVE", "SUSPENDED"]).optional(),
  subdomain: z.union([subdomainSchema, z.null(), z.literal("")]).optional(),
  title: z.string().trim().min(1).max(120).optional(),
});

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB
export const MAX_AUDIO_BYTES = 8 * 1024 * 1024; // 8 MB
export const MAX_GALLERY_ITEMS = 15;

export const ALLOWED_IMAGE_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const ALLOWED_AUDIO_MIME_TO_EXT: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp4": "m4a",
  "audio/webm": "webm",
};

export const presignUploadSchema = z
  .object({
    capsuleId: z.string().trim().min(1, "capsuleId wajib diisi."),
    purpose: z.enum(["cover", "gallery", "audio"]),
    contentType: z.string().trim().toLowerCase(),
    fileSize: z.number().int().positive("Ukuran file harus lebih dari 0 byte."),
  })
  .superRefine((data, ctx) => {
    if (data.purpose === "cover" || data.purpose === "gallery") {
      if (!ALLOWED_IMAGE_MIME_TO_EXT[data.contentType]) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["contentType"],
          message: "Tipe foto hanya mendukung image/jpeg, image/png, atau image/webp.",
        });
      }
      if (data.fileSize > MAX_IMAGE_BYTES) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["fileSize"],
          message: "Ukuran foto maksimal 3 MB.",
        });
      }
    } else if (data.purpose === "audio") {
      if (!ALLOWED_AUDIO_MIME_TO_EXT[data.contentType]) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["contentType"],
          message: "Tipe audio hanya mendukung audio/mpeg, audio/mp4, atau audio/webm.",
        });
      }
      if (data.fileSize > MAX_AUDIO_BYTES) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["fileSize"],
          message: "Ukuran file audio maksimal 8 MB.",
        });
      }
    }
  });

// --- Fase 4: Claim, Owner Auth, Editor & Guestbook Schemas ---

export const themeIdEnum = z.enum([
  "EDITORIAL",
  "SCRAPBOOK",
  "VINYL",
  "SWISS_Y2K",
  "PASTEL_GLASS",
]);

export const audioSourceEnum = z.enum(["NONE", "UPLOAD", "SPOTIFY", "YOUTUBE"]);

export const claimCapsuleSchema = z.object({
  nfcCode: z.string().trim().min(4).max(20),
  pin: pinSchema,
  subdomain: subdomainSchema,
  themeId: themeIdEnum.default("EDITORIAL"),
  colorPalette: z.string().trim().min(2).max(40).default("warm-taupe"),
});

export const authPinSchema = z.object({
  pin: pinSchema,
});

export const createWishSchema = z.object({
  senderName: z
    .string()
    .trim()
    .min(1, "Nama wajib diisi.")
    .max(40, "Nama maksimal 40 karakter."),
  message: z
    .string()
    .trim()
    .min(2, "Ucapan terlalu singkat.")
    .max(280, "Ucapan maksimal 280 karakter."),
});

const optionalNullableHttpsUrl = z
  .union([httpsUrlSchema, z.literal(""), z.null()])
  .optional()
  .transform((val) => (val === "" ? null : val));

export const ownerUpdateCapsuleSchema = z.object({
  subdomain: z
    .union([subdomainSchema, z.literal(""), z.null()])
    .optional()
    .transform((val) => (val === "" ? null : val)),
  status: z.enum(["UNCLAIMED", "ACTIVE", "SUSPENDED"]).optional(),
  themeId: themeIdEnum.optional(),
  colorPalette: z.string().trim().min(2).max(40).optional(),
  occasion: z.string().trim().min(1).max(60).optional(),
  title: z.string().trim().min(1, "Judul tidak boleh kosong.").max(100).optional(),
  subtitle: z.string().trim().max(220).nullable().optional(),
  eventDate: z.string().trim().max(60).nullable().optional(),
  location: z.string().trim().max(80).nullable().optional(),
  coverUrl: optionalNullableHttpsUrl,
  coverObjectKey: z.string().trim().max(300).nullable().optional(),
  letterHeading: z.string().trim().max(120).nullable().optional(),
  letterBody: z.string().trim().max(5000).nullable().optional(),
  letterSender: z.string().trim().max(60).nullable().optional(),
  audioSourceType: audioSourceEnum.optional(),
  audioUrl: optionalNullableHttpsUrl,
  audioObjectKey: z.string().trim().max(300).nullable().optional(),
  audioTitle: z.string().trim().max(80).nullable().optional(),
  audioArtist: z.string().trim().max(80).nullable().optional(),
  showGuestbook: z.boolean().optional(),
});

export const adminCreateCapsuleSchema = z.object({
  title: z.string().trim().min(1, "Judul kapsul wajib diisi.").max(100),
  occasion: z.string().trim().min(1).max(60).default("Kenangan"),
  subdomain: z
    .union([subdomainSchema, z.literal(""), z.null()])
    .optional()
    .transform((val) => (val === "" ? null : val)),
  themeId: themeIdEnum.default("EDITORIAL"),
  colorPalette: z.string().trim().min(2).max(40).optional(),
  customPin: z
    .union([pinSchema, z.literal(""), z.null()])
    .optional()
    .transform((val) => (val === "" ? null : val)),
  subtitle: z.string().trim().max(220).nullable().optional(),
  eventDate: z.string().trim().max(60).nullable().optional(),
  location: z.string().trim().max(80).nullable().optional(),
  coverUrl: optionalNullableHttpsUrl,
  letterHeading: z.string().trim().max(120).nullable().optional(),
  letterBody: z.string().trim().max(5000).nullable().optional(),
  letterSender: z.string().trim().max(60).nullable().optional(),
  audioSourceType: audioSourceEnum.optional(),
  audioUrl: optionalNullableHttpsUrl,
  audioTitle: z.string().trim().max(80).nullable().optional(),
  audioArtist: z.string().trim().max(80).nullable().optional(),
  showGuestbook: z.boolean().optional(),
});

export const addMediaItemSchema = z.object({
  imageUrl: httpsUrlSchema,
  objectKey: z.string().trim().max(300).nullable().optional(),
  caption: z.string().trim().max(120).nullable().optional(),
  dateLabel: z.string().trim().max(40).nullable().optional(),
  storyBehind: z.string().trim().max(1000).nullable().optional(),
});

export const updateMediaActionSchema = z.union([
  z.object({
    action: z.literal("reorder"),
    orderedIds: z.array(z.string().min(1)).min(1).max(MAX_GALLERY_ITEMS),
  }),
  z.object({
    action: z.literal("update"),
    mediaId: z.string().min(1),
    caption: z.string().trim().max(120).nullable().optional(),
    dateLabel: z.string().trim().max(40).nullable().optional(),
    storyBehind: z.string().trim().max(1000).nullable().optional(),
  }),
]);
