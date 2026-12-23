# Master Blueprint — Digital Time Capsule NFC (`ARCHITECTURE.md`)

---

## 1. Ringkasan Proyek & Aturan Wajib untuk AI Agent

**Nama Produk:** Digital Time Capsule NFC (Platform *Phygital Gift* Multi-Tenant)

**Konsep Inti:** Produk fisik (gantungan kunci / pigura / mini album) membawa chip NFC NTAG213 dan QR Code cadangan berisi tautan permanen `https://{ROOT_DOMAIN}/t/{nfcCode}`. Tautan ini otomatis mengarahkan pengguna ke subdomain unik pembeli (`https://{slug}.{ROOT_DOMAIN}`) untuk melihat halaman kenangan dinamis atau mengklaim serta mengedit isinya memakai PIN 6 digit.

### Aturan Eksekusi Ketat (Constraints)

1. **Kerjakan bertahap per fase** (ikuti Bagian 9). Jangan membuat seluruh kode lintas fase sebelum fase sebelumnya lolos *build* dan verifikasi TypeScript (`tsc --noEmit`).
2. **Dilarang memakai gaya *AI Slop*:** tidak boleh ada gradien neon ungu-biru, *card* putih polos dengan *drop-shadow* abu-abu tebal, layout serba rata tengah, atau animasi *fade-in* kaku seragam.
3. **Mobile-first ketat:** viewport utama adalah layar vertikal HP (`max-w-[430px]`). Pada layar desktop, tampilkan bingkai mobile tersebut di tengah layar dengan latar *ambient blur* dari foto sampul.
4. **Disiplin animasi & React lifecycle:**
   - Semua animasi hanya memanipulasi `transform`, `opacity`, dan `clip-path` agar tetap mulus (target 60fps di HP kelas menengah).
   - Gunakan `useGSAP()` (dari `@gsap/react`) atau `gsap.context()` dengan *cleanup* agar tidak terjadi duplikasi `ScrollTrigger` saat React Strict Mode berjalan.
   - Wajib bungkus aplikasi dengan dukungan `prefers-reduced-motion`.
5. **Keamanan default:**
   - Jangan pernah menyimpan PIN atau password dalam bentuk *plaintext* di database.
   - Jangan pernah memakai `dangerouslySetInnerHTML` untuk teks input pembeli atau ucapan buku tamu.
   - Validasi seluruh input form dan API dengan `zod`.
   - Validasi `audioUrl` / tautan eksternal agar hanya menerima protokol `https://`.

---

## 2. Tech Stack & Variabel Environment

| Lapisan | Teknologi | Catatan |
| --- | --- | --- |
| Framework | Next.js (App Router) + TypeScript | Full-stack UI, Route Handlers, & Middleware |
| Styling | Tailwind CSS + CSS Variables | Token warna dinamis per tema/palet |
| Font | `next/font/google` | Optimasi loading tanpa *layout shift* |
| Animasi | GSAP + ScrollTrigger (`@gsap/react`), Framer Motion, Lenis | Koreografi scroll, *drag/flip* kartu, *smooth scroll* |
| Ikon | `lucide-react` | Ikon garis tipis minimalis |
| Database | PostgreSQL (Supabase / Neon) + Prisma ORM | Multi-tenant terpusat |
| Storage Media | Cloudflare R2 (`@aws-sdk/client-s3` + `s3-request-presigner`) | *Presigned PUT URL* langsung dari browser |
| Validasi & Auth | `zod`, `bcryptjs`, `jose` (JWT HttpOnly cookie) | Sesi terpisah untuk Admin & Pemilik Kapsul |
| Util Produksi | `qrcode` (generate QR SVG/PNG), `browser-image-compression` | QR cadangan untuk cetak & kompresi foto sisi klien |

### Template `.env.example`

```env
# App & Domain
NEXT_PUBLIC_ROOT_DOMAIN="domainmu.my.id"     # Local dev: "localhost:3000"
NEXT_PUBLIC_PROTOCOL="https"                 # Local dev: "http"

# Database (PostgreSQL)
DATABASE_URL="postgresql://user:pass@host:5432/dbname?sslmode=require"

# Auth Secrets (gunakan string acak minimal 32 karakter)
ADMIN_JWT_SECRET="replace-with-random-64-char-secret"
CAPSULE_JWT_SECRET="replace-with-random-64-char-secret"

# Seed Admin Pertama (digunakan di prisma/seed.ts)
SEED_ADMIN_EMAIL="admin@domainmu.my.id"
SEED_ADMIN_PASSWORD="change-this-strong-password"

# Cloudflare R2 (S3-Compatible)
R2_ACCOUNT_ID=""
R2_ACCESS_KEY_ID=""
R2_SECRET_ACCESS_KEY=""
R2_BUCKET_NAME="timecapsule-media"
R2_PUBLIC_BASE_URL="https://cdn.domainmu.my.id"
```

---

## 3. Struktur Folder Proyek

```text
src/
├── middleware.ts                         # Router wildcard subdomain (root / admin / tenant)
├── app/
│   ├── layout.tsx                        # Root HTML, global noise overlay, provider
│   ├── globals.css                       # Tailwind, CSS variables, utility grain & scrollbar
│   ├── (root)/                           # Akses dari domain utama (domainmu.my.id)
│   │   ├── page.tsx                      # Landing page utama + katalog + live demo tema
│   │   └── demo/[themeId]/page.tsx       # Preview 5 tema memakai data dummy
│   ├── t/[nfcCode]/route.ts              # Endpoint redirect permanen dari chip NFC / QR fisik
│   ├── claim/[nfcCode]/page.tsx          # Halaman aktivasi pertama kali (PIN + pilih subdomain)
│   ├── admin/                            # Di-rewrite dari admin.domainmu.my.id
│   │   ├── login/page.tsx
│   │   ├── layout.tsx                    # Proteksi sesi admin & sidebar
│   │   ├── page.tsx                      # Ringkasan statistik & monitor storage
│   │   ├── batches/page.tsx              # Batch Generator kode NFC + export CSV / Print QR Sheet
│   │   └── capsules/page.tsx             # Tabel semua kapsul, search, Reset PIN, Suspend, Edit slug
│   ├── site/[slug]/                      # Di-rewrite dari [slug].domainmu.my.id
│   │   ├── page.tsx                      # Render halaman publik Time Capsule
│   │   ├── edit/page.tsx                 # Dashboard edit mandiri pembeli (dilindungi cookie PIN)
│   │   └── not-found.tsx                 # Tampilan estetik jika slug belum terdaftar/disuspend
│   └── api/
│       ├── admin/
│       │   ├── login/route.ts
│       │   ├── logout/route.ts
│       │   ├── batches/route.ts          # GET list batch, POST generate N kapsul baru
│       │   ├── capsules/route.ts         # GET filter/search kapsul
│       │   ├── capsules/[id]/route.ts    # PATCH status/subdomain/suspend, DELETE + hapus R2
│       │   ├── capsules/[id]/reset-pin/route.ts
│       │   └── storage/cleanup/route.ts  # Deteksi & hapus file yatim (orphan) di R2
│       ├── capsules/
│       │   ├── claim/route.ts            # POST klaim NFC code + verifikasi PIN + set subdomain
│       │   ├── check-slug/route.ts       # GET cek ketersediaan & validitas subdomain
│       │   ├── [id]/auth-pin/route.ts    # POST login edit kapsul via PIN (dengan rate limit)
│       │   ├── [id]/logout/route.ts
│       │   ├── [id]/route.ts             # GET/PATCH data kapsul milik sendiri (owner cookie)
│       │   ├── [id]/media/route.ts       # POST/DELETE/REORDER foto galeri
│       │   ├── [id]/view/route.ts        # POST increment viewCount
│       │   └── [id]/wishes/route.ts      # POST tambah ucapan buku tamu publik
│       └── upload/
│           └── presign/route.ts          # POST minta Presigned PUT URL Cloudflare R2
├── components/
│   ├── shared/                           # Preloader, AmbientAudioPlayer, NoiseOverlay, EditPinModal
│   ├── themes/
│   │   ├── ThemeRenderer.tsx             # Switcher 1 data -> 5 komponen tema
│   │   ├── EditorialTheme.tsx            # Pernikahan, Lamaran, Anniversary
│   │   ├── ScrapbookTheme.tsx            # Wisuda, Yearbook, Sahabat
│   │   ├── VinylTheme.tsx                # Pasangan, Ulang Tahun, Fandom
│   │   ├── SwissY2kTheme.tsx             # Yearbook Kampus, Angkatan, Organisasi
│   │   └── PastelGlassTheme.tsx          # Sweet 17, Bridal/Baby Shower, Buket
│   ├── editor/                           # Form setup, crop/compress uploader, theme/palette picker
│   └── admin/                            # Batch table, Printable QR sheet, Capsule actions
├── lib/
│   ├── prisma.ts                         # Singleton PrismaClient
│   ├── auth.ts                           # JWT sign/verify admin & owner cookie + bcrypt helper
│   ├── r2.ts                             # Helper S3/R2 presigned URL & delete object
│   ├── validators.ts                     # Skema Zod + daftar reserved subdomains
│   ├── themes.ts                         # Registrasi 5 tema x 3 palet warna (token CSS)
│   └── dummy-data.ts                     # Data contoh realistis untuk mode demo
└── types/
    └── capsule.ts                        # Kontrak TypeScript universal antar komponen tema
```

---

## 4. Logika Multi-Tenant Subdomain (`middleware.ts`)

### Aturan Penentuan Host

Ambil `host` dari `req.headers.get("host")` (hapus port jika perlu saat dibanding `ROOT_DOMAIN`).

1. **Pengecualian wajib (`config.matcher` & guard):** Lewati rute `/_next/*`, `/api/*`, `/t/*`, `/claim/*`, `favicon.ico`, serta file statis berekstensi (`.png`, `.jpg`, `.svg`, `.webp`, `.mp3`, `.woff2`, `.css`, `.js`). Rute tersebut harus tetap berjalan normal di domain mana pun.
2. **Admin Subdomain:** Jika `host === "admin." + ROOT_DOMAIN` (contoh: `admin.domainmu.my.id` atau `admin.localhost:3000`):
   - Jika path sudah diawali `/admin`, teruskan.
   - Jika belum, *rewrite* ke `/admin${pathname}`.
3. **Root Domain:** Jika `host === ROOT_DOMAIN` atau `host === "www." + ROOT_DOMAIN`:
   - Teruskan ke folder `(root)` (landing page utama).
4. **Tenant Subdomain:** Jika `host` berakhiran `.${ROOT_DOMAIN}` dan subdomain valid:
   - Ekstrak `slug` dari bagian sebelum `.${ROOT_DOMAIN}`.
   - Jika `slug` termasuk daftar terlarang (lihat bawah), kembalikan 404.
   - *Rewrite* internal ke `/site/${slug}${pathname}`.

### Daftar `RESERVED_SUBDOMAINS` (Wajib Diblokir Saat Klaim)

```ts
export const RESERVED_SUBDOMAINS = new Set([
  "www", "admin", "api", "app", "t", "claim", "demo", "edit",
  "assets", "cdn", "static", "media", "mail", "smtp", "support",
  "help", "docs", "blog", "login", "auth", "dashboard", "staging", "status",
]);
```

- **Regex validasi subdomain:** `^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$` (minimal 3 karakter, maksimal 30 karakter, huruf kecil/angka/strip, tidak boleh diawali atau diakhiri tanda strip `-`).

### Catatan Pengujian Lokal & SSL Wildcard

- **Mode Development:** Gunakan `admin.localhost:3000` dan `raka-dina.localhost:3000` (browser modern otomatis mengarahkan `*.localhost` ke `127.0.0.1`).
- **Mode Production:** Tambahkan DNS Wildcard `CNAME *` di Cloudflare menuju *hosting* yang mendukung *wildcard custom domain + SSL* otomatis (misalnya Vercel atau VPS dengan Coolify/Caddy/Nginx). Jika menggunakan Cloudflare Pages, pastikan konfigurasi *wildcard domain* atau OpenNext Worker sudah disiapkan agar sertifikat SSL `*.domainmu.my.id` aktif tanpa error.

---

## 5. Skema Database Lengkap (`prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum AdminRole {
  SUPER_ADMIN
  STAFF
}

enum CapsuleStatus {
  UNCLAIMED
  ACTIVE
  SUSPENDED
}

enum ThemeId {
  EDITORIAL
  SCRAPBOOK
  VINYL
  SWISS_Y2K
  PASTEL_GLASS
}

enum AudioSourceType {
  NONE
  UPLOAD
  SPOTIFY
  YOUTUBE
}

model AdminUser {
  id           String    @id @default(cuid())
  email        String    @unique
  name         String
  passwordHash String
  role         AdminRole @default(SUPER_ADMIN)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
}

model ActivationBatch {
  id        String    @id @default(cuid())
  batchCode String    @unique // Contoh: "BATCH-202612-01"
  note      String?
  quantity  Int
  createdAt DateTime  @default(now())
  capsules  Capsule[]
}

model Capsule {
  id                String           @id @default(cuid())
  nfcCode           String           @unique // Kode pendek permanen di chip NFC, mis: "x92kL"
  subdomain         String?          @unique // Diisi pembeli saat klaim, mis: "raka-dina"
  batchId           String?
  batch             ActivationBatch? @relation(fields: [batchId], references: [id], onDelete: SetNull)

  // Keamanan akses edit pemilik
  pinHash           String
  pinFailedAttempts Int              @default(0)
  pinLockedUntil    DateTime?

  // Status & Tema
  status            CapsuleStatus    @default(UNCLAIMED)
  themeId           ThemeId          @default(EDITORIAL)
  colorPalette      String           @default("warm-taupe")

  // Konten Hero & Identitas Acara
  occasion          String           @default("Kenangan")
  title             String           @default("Time Capsule")
  subtitle          String?
  eventDate         String?          // String fleksibel agar user bisa isi "12 Des 2026" / "Class of 2026"
  location          String?
  coverUrl          String?
  coverObjectKey    String?

  // Surat / Cerita
  letterHeading     String?
  letterBody        String?          @db.Text
  letterSender      String?

  // Audio
  audioSourceType   AudioSourceType  @default(NONE)
  audioUrl          String?
  audioObjectKey    String?
  audioTitle        String?
  audioArtist       String?

  // Pengaturan & Statistik
  showGuestbook     Boolean          @default(true)
  viewCount         Int              @default(0)
  claimedAt         DateTime?
  createdAt         DateTime         @default(now())
  updatedAt         DateTime         @updatedAt

  mediaItems        MediaItem[]
  wishes            Wish[]

  @@index([status])
  @@index([batchId])
}

model MediaItem {
  id          String   @id @default(cuid())
  capsuleId   String
  capsule     Capsule  @relation(fields: [capsuleId], references: [id], onDelete: Cascade)
  imageUrl    String
  objectKey   String?  // Dipakai saat hapus file di Cloudflare R2
  caption     String?
  dateLabel   String?
  storyBehind String?  @db.Text
  sortOrder   Int      @default(0)
  createdAt   DateTime @default(now())

  @@index([capsuleId, sortOrder])
}

model Wish {
  id         String   @id @default(cuid())
  capsuleId  String
  capsule    Capsule  @relation(fields: [capsuleId], references: [id], onDelete: Cascade)
  senderName String
  message    String   @db.Text
  isHidden   Boolean  @default(false)
  createdAt  DateTime @default(now())

  @@index([capsuleId, createdAt])
}
```

### Aturan Penting Terkait Batch PIN

Saat Admin men-generate `N` kapsul di `/api/admin/batches`:

- Buat `nfcCode` acak sepanjang 6 karakter (`base62` non-ambigu, hindari huruf `0/O/1/l/I`).
- Buat PIN 6 digit angka acak.
- Simpan **hanya `bcrypt.hash(pin)`** ke database (`pinHash`).
- Kembalikan daftar plaintext `{ nfcCode, nfcUrl, pin }` **satu kali saja** di response HTTP agar Admin bisa langsung mengunduhnya sebagai CSV / halaman siap cetak kartu panduan aktivasi.
- Saat Admin menekan **Reset PIN**, generate PIN acak baru, timpa `pinHash`, reset `pinFailedAttempts = 0`, lalu tampilkan PIN baru satu kali di modal untuk dikirim ke pembeli.

---

## 6. Spesifikasi API & Alur Keamanan

### A. Publik & Permanent Redirect

- **`GET /t/[nfcCode]`**
  - Cari `Capsule` berdasarkan `nfcCode`. Tidak ada -> redirect ke domain utama `/`.
  - Status `UNCLAIMED` -> redirect `307` ke `https://{ROOT_DOMAIN}/claim/${nfcCode}`.
  - Status `ACTIVE` dan `subdomain` terisi -> redirect `307` ke `https://${subdomain}.${ROOT_DOMAIN}`.
  - Status `SUSPENDED` -> tampilkan halaman pemberitahuan kapsul dinonaktifkan.
- **`GET /api/capsules/check-slug?slug=...`** -> Validasi format, cek `RESERVED_SUBDOMAINS`, cek keunikan di DB.
- **`POST /api/capsules/[id]/view`** -> Tambah `viewCount + 1` (gunakan *cookie/debounce* sederhana agar refresh beruntun dalam 10 menit tidak memompa angka).
- **`POST /api/capsules/[id]/wishes`** -> Validasi Zod (`senderName` max 40 char, `message` max 280 char), cek `showGuestbook === true`, tambahkan *rate limit* per IP atau panjang jeda sederhana.

### B. Klaim & Edit Pemilik (Owner Flow)

- **`POST /api/capsules/claim`**
  - Body: `{ nfcCode, pin, subdomain, themeId, colorPalette }`.
  - Cek status wajib `UNCLAIMED`. Verifikasi `pin` terhadap `pinHash` (dengan *rate limit*: jika gagal 5 kali, kunci 15 menit via `pinLockedUntil`).
  - Jika cocok dan `subdomain` tersedia -> update `status: ACTIVE`, `subdomain`, `claimedAt: now()`.
  - Set HttpOnly cookie (`capsule_session`) berisi JWT `{ capsuleId, role: "OWNER" }` dengan atribut `Domain=.${ROOT_DOMAIN}` (saat production) agar sesi terbawa ke subdomain baru `[slug].domainmu.my.id/edit`, lalu arahkan pembeli ke sana.
- **`POST /api/capsules/[id]/auth-pin`**
  - Verifikasi PIN untuk membuka mode edit di `[slug].domainmu.my.id/edit` (dengan proteksi *lockout* 5 kali gagal).
- **`PATCH /api/capsules/[id]`**, **`POST /api/capsules/[id]/media`**, **`DELETE /api/capsules/[id]/media`**
  - Wajib cek JWT `capsule_session` dan pastikan `payload.capsuleId === params.id`.
  - Saat mengganti `coverObjectKey`, `audioObjectKey`, atau menghapus `MediaItem`, otomatis hapus file lama di Cloudflare R2 agar tidak menumpuk kuota.

### C. Upload Media ke Cloudflare R2

- **`POST /api/upload/presign`**
  - Wajib terautentikasi (`OWNER` cookie).
  - Body: `{ capsuleId, purpose: "cover" | "gallery" | "audio", contentType, fileSize }`.
  - Validasi ketat:
    - Foto (`cover` / `gallery`): hanya `image/jpeg`, `image/png`, `image/webp`, maksimal **3 MB** (sisi klien wajib mengompres otomatis sebelum upload ke lebar maksimal 1600px).
    - Audio (`audio`): hanya `audio/mpeg`, `audio/mp4`, `audio/webm`, maksimal **8 MB** (batasi 1 file audio upload per kapsul).
    - Batasi maksimal **10 foto galeri** per kapsul agar ukuran & performa tetap ringan.
  - Bangun `objectKey`: `capsules/${capsuleId}/${purpose}-${uuid}.${ext}`.
  - Kembalikan `{ uploadUrl, publicUrl, objectKey }`. Browser langsung `PUT` ke `uploadUrl`, lalu simpan `publicUrl` + `objectKey` ke database.

### D. Admin (`admin.domainmu.my.id`)

Semua `/api/admin/*` (kecuali `/login`) wajib memverifikasi HttpOnly cookie `admin_session`.

- **`POST /api/admin/batches`** -> Buat `ActivationBatch` + `N` kapsul `UNCLAIMED` (maksimal 100 per generate). Kembalikan daftar sekali lihat `{ batchCode, items: [{ nfcCode, nfcUrl, pin }] }`.
- **`GET /api/admin/capsules?status=&q=&batchId=&page=`** -> Pencarian berdasarkan `nfcCode`, `subdomain`, atau `title`.
- **`PATCH /api/admin/capsules/[id]`** -> Edit subdomain secara paksa, ganti status (`ACTIVE` / `SUSPENDED`), atau hapus komentar tidak pantas.
- **`POST /api/admin/capsules/[id]/reset-pin`** -> Generate PIN 6 digit baru, simpan hash, kembalikan PIN baru satu kali.
- **`DELETE /api/admin/capsules/[id]`** -> Hapus kapsul + seluruh objek R2 terkait.
- **`POST /api/admin/storage/cleanup`** -> Bandingkan daftar key di bucket R2 dengan key yang terdaftar di DB (`Capsule` & `MediaItem`), lalu hapus objek yatim yang usianya lebih dari 24 jam.

---

## 7. Alur Pengguna End-to-End

1. **Produksi (Admin):** Login ke `admin.domainmu.my.id` -> Buat Batch (misal 20 pcs) -> Unduh file **CSV** (untuk menulis URL `/t/{nfcCode}` ke chip NTAG213) & cetak **Kartu Panduan QR + PIN** untuk dimasukkan ke box produk.
2. **Aktivasi Pertama (Pembeli):** *Tap* NFC atau *scan* QR -> otomatis masuk `/claim/{nfcCode}` -> input PIN 6 digit -> cek & pilih nama subdomain (`raka-dina`) -> pilih 1 dari 5 tema + palet warna -> masuk otomatis ke `raka-dina.domainmu.my.id/edit`.
3. **Pengisian Konten (Pembeli):** Isi judul/tanggal/lokasi, unggah foto sampul, tulis surat, unggah maksimal 10 foto + cerita di balik foto, pilih lagu (upload MP3 atau tempel tautan Spotify/YouTube), aktif/nonaktifkan Buku Tamu -> simpan -> tekan tombol **Lihat Halaman**.
4. **Pengalaman Penerima Kado:** *Tap* NFC fisik -> diarahkan cepat ke `raka-dina.domainmu.my.id` -> melihat *Preloader* -> ketuk **"Buka Kenangan"** (audio aktif otomatis) -> animasi GSAP membuka halaman -> eksplorasi galeri interaktif & isi buku tamu.
5. **Update di Masa Depan:** Pemilik menekan tombol kecil **"Edit (PIN)"** di footer -> memasukkan PIN 6 digit -> memperbarui foto/surat/subdomain kapan saja.

---

## 8. Kontrak Modular Theme Engine (Anti AI-Slop)

### Kontrak Data (`src/types/capsule.ts`)

Semua 5 tema wajib menerima prop yang persis sama agar tema bisa diganti instan tanpa mengubah database:

```ts
export interface CapsulePublicData {
  id: string;
  subdomain: string;
  themeId: "EDITORIAL" | "SCRAPBOOK" | "VINYL" | "SWISS_Y2K" | "PASTEL_GLASS";
  colorPalette: string;
  occasion: string;
  title: string;
  subtitle: string | null;
  eventDate: string | null;
  location: string | null;
  coverUrl: string | null;
  letterHeading: string | null;
  letterBody: string | null;
  letterSender: string | null;
  audioSourceType: "NONE" | "UPLOAD" | "SPOTIFY" | "YOUTUBE";
  audioUrl: string | null;
  audioTitle: string | null;
  audioArtist: string | null;
  showGuestbook: boolean;
  mediaItems: Array<{
    id: string;
    imageUrl: string;
    caption: string | null;
    dateLabel: string | null;
    storyBehind: string | null;
  }>;
  wishes: Array<{
    id: string;
    senderName: string;
    message: string;
    createdAt: string;
  }>;
}
```

### Matriks 5 Tema x 3 Palet Kurasi (`src/lib/themes.ts`)

Jangan beri pembeli *color picker* bebas. Sediakan 3 palet terkurasi per tema:

| `themeId` | Cocok Untuk | Tipografi (`next/font`) | 3 Palet Warna Kurasi (`bg / text / accent`) | Koreografi Motion Khas |
| --- | --- | --- | --- | --- |
| **`EDITORIAL`** | Pernikahan, Lamaran, Anniversary | `Playfair Display` + `Plus Jakarta Sans` + `Space Mono` | 1) `warm-taupe` (`#FAF8F5 / #1A1A18 / #8C7A6B`) <br>2) `sage-olive` (`#F3F5F0 / #1F2920 / #5B7059`) <br>3) `charcoal-noir` (`#141413 / #F5F2EC / #B59F84`) | Preloader `clip-path: inset(0 0 100% 0)`, *mask reveal* judul, *parallax scrub* lembut (`power4.out`), *grain overlay* 3.5% |
| **`SCRAPBOOK`** | Wisuda, Yearbook, Sahabat | `Caveat` + `Plus Jakarta Sans` + `Space Mono` | 1) `vintage-paper` (`#F4EFE6 / #2B241D / #B46A55`) <br>2) `matcha-cream` (`#F2F4EA / #222B1E / #6B8258`) <br>3) `dusty-blue` (`#EEF2F5 / #1F2933 / #5C7C99`) | *Draggable Polaroid stack* (`drag="x"` Framer Motion), ketuk foto untuk flip 3D `rotateY: 180deg` baca `storyBehind`, stempel tanggal mendarat |
| **`VINYL`** | Pasangan (LDR), Ulang Tahun, Fandom | `Outfit` + `Space Grotesk` + `Space Mono` | 1) `midnight-obsidian` (`#0D0D10 / #F4F4F6 / #C8A97E`) <br>2) `deep-burgundy` (`#180B0F / #F7ECEF / #D98A9C`) <br>3) `forest-dark` (`#0B1410 / #EBF3EF / #7FB896`) | Piringan hitam berputar mulus + inersia saat pause, *waveform* 3 batang reaktif, latar sampul album *blurred glassmorphism* |
| **`SWISS_Y2K`** | Yearbook Kampus, Angkatan, Organisasi | `Space Mono` + `Inter` | 1) `archival-white` (`#F5F5F3 / #111111 / #D9381E`) <br>2) `silver-chrome` (`#E6E8EC / #14171A / #1F4FD8`) <br>3) `acid-dark` (`#111111 / #F4F4F0 / #B9FF3B`) | *Pinned horizontal scroll* pita film (GSAP ScrollTrigger), border solid `1px`, metadata koordinat/nomor urut, transisi cepat |
| **`PASTEL_GLASS`** | Sweet 17, Bridal/Baby Shower, Buket | `Quicksand` + `DM Sans` | 1) `blush-rose` (`#FDF4F5 / #3A2529 / #D98294`) <br>2) `lavender-mist` (`#F6F3FC / #2A2438 / #9575CD`) <br>3) `sky-pastel` (`#F0F7FD / #1C2E3F / #6BA3D6`) | *Mesh gradient* halus bergerak lambat, sudut `24px`, kilau partikel ringan saat preloader terbuka, interaksi *spring* kenyal |

### Komponen Bersama Wajib

- **`AmbientAudioPlayer`:** Untuk `UPLOAD`, gunakan `<audio>` yang dipicu langsung dari tombol **"Buka Kenangan"** di preloader (agar tidak diblokir *autoplay* browser HP). Untuk `SPOTIFY`/`YOUTUBE`, render mini embed ringan saat user mengetuk tombol putar.
- **`NoiseOverlay`:** SVG `<feTurbulence>` `pointer-events-none fixed inset-0 opacity-[0.035] z-50` agar latar warna datar terasa bertekstur.
- **`DesktopAmbientFrame`:** Pada layar `lg:` ke atas, bungkus konten `max-w-[430px] mx-auto` dengan bayangan halus dan latar belakang foto sampul yang di-blur (`filter: blur(48px) scale(1.2) opacity(0.35)`).

---

## 9. Rencana Pengerjaan Bertahap (Task Breakdown untuk AI Agent)

### Fase 1: Pondasi, Database & Wildcard Routing

- **Tugas:** Setup proyek Next.js + Tailwind + Prisma + `schema.prisma` + `prisma/seed.ts` (buat 1 akun admin + 2 kapsul dummy: 1 `UNCLAIMED`, 1 `ACTIVE` slug `demo-kapsul`). Setup `middleware.ts` untuk `root`, `admin`, dan `[slug]`.
- **Kriteria Selesai:**
  - `npx prisma db push` & `npm run build` sukses tanpa error.
  - `localhost:3000`, `admin.localhost:3000/login`, dan `demo-kapsul.localhost:3000` ter-route ke halaman yang berbeda.

### Fase 2: Auth, Cloudflare R2 & Dashboard Admin

- **Tugas:** Bangun JWT auth (`jose` + `bcryptjs`) untuk Admin, halaman `/admin/batches` (generate massal + download CSV + halaman Print QR Sheet ukuran kartu), `/admin/capsules` (search, filter, Reset PIN sekali lihat, Suspend, Edit slug, Delete), serta helper `lib/r2.ts` + endpoint `/api/upload/presign`.
- **Kriteria Selesai:**
  - Login admin terlindungi cookie HttpOnly.
  - Generate 5 kapsul menghasilkan 5 `nfcCode` & 5 `PIN` di CSV, sementara kolom `pinHash` di DB terenkripsi.
  - Upload file melalui presign menolak tipe file & ukuran di luar batas.

### Fase 3: Tema 1 (`EDITORIAL`) + Komponen Shared + Mode Demo

- **Tugas:** Bangun `CapsulePublicData`, `NoiseOverlay`, `DesktopAmbientFrame`, `AmbientAudioPlayer`, Preloader GSAP, dan `EditorialTheme.tsx` (beserta `/demo/EDITORIAL` memakai data dummy).
- **Kriteria Selesai:**
  - Animasi preloader, *scroll parallax*, dan *draggable polaroid* berjalan halus tanpa *horizontal overflow* pada lebar 360px–430px.
  - Tidak ada *console error* dan tidak ada duplikasi animasi saat *refresh*.

### Fase 4: Alur NFC Redirect, Klaim PIN & Editor Mandiri Pembeli

- **Tugas:** Bangun `GET /t/[nfcCode]`, halaman `/claim/[nfcCode]` (verifikasi PIN + cek ketersediaan subdomain real-time + pilih tema), halaman `/site/[slug]/edit` (kompresi foto otomatis di browser, upload R2, *drag/button reorder* galeri, pilih lagu, toggle buku tamu, ganti subdomain), dan fitur Buku Tamu publik (`Wish`).
- **Kriteria Selesai:**
  - Mengakses `/t/{nfcCode}` untuk kapsul `UNCLAIMED` mengarah ke `/claim/{nfcCode}`.
  - Setelah diklaim dengan slug `andi-siti`, mengakses ulang `/t/{nfcCode}` langsung redirect ke `andi-siti.localhost:3000`.
  - Percobaan PIN salah 5 kali memicu *lockout* sementara.
  - Hapus foto di editor ikut menghapus file objek di R2.

### Fase 5: Landing Page Utama & 4 Tema Tambahan

- **Tugas:** Bangun landing page `(root)/page.tsx` yang menampilkan showcase produk fisik + tombol coba demo 5 tema + link order marketplace. Tambahkan bertahap `SCRAPBOOK`, `VINYL`, `SWISS_Y2K`, dan `PASTEL_GLASS` mengikuti kontrak `CapsulePublicData`.
- **Kriteria Selesai:**
  - Mengganti `themeId` dan `colorPalette` dari `/edit` langsung mengubah tampilan dan animasi halaman publik tanpa kehilangan data foto, surat, atau ucapan.
  - `npm run build` dan `tsc --noEmit` bersih tanpa error.
