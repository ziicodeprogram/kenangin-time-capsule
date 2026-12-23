import type { CapsulePublicData, ThemeIdType } from "@/types/capsule";
import { THEME_REGISTRY } from "@/lib/themes";

const DEMO_PRESETS: Record<ThemeIdType, CapsulePublicData> = {
  EDITORIAL: {
    id: "demo-editorial",
    subdomain: "raka-dina",
    themeId: "EDITORIAL",
    colorPalette: "warm-taupe",
    occasion: "Anniversary · Tahun Ketiga",
    title: "Raka & Dina",
    subtitle:
      "Arsip kecil dari hari-hari biasa yang ternyata paling sering kita rindukan.",
    eventDate: "12 Desember 2026",
    location: "Bandung — Yogyakarta",
    coverUrl:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85",
    letterHeading: "Untuk hari-hari setelah halaman ini,",
    letterBody:
      "Kalau suatu sore kita sedang kelelahan dan lupa kenapa kita memilih berjalan sejauh ini, cukup sentuhkan gantungan kunci ini lagi.\n\nSemua tawa kecil di teras kedai kopi Braga, perjalanan kereta tanpa sinyal menuju Yogyakarta, dan janji-janji sederhana yang pernah kita tulis di pinggir struk belanja masih tersimpan utuh di sini.\n\nTerima kasih sudah menjadi rumah yang selalu tenang untuk pulang.",
    letterSender: "Raka",
    audioSourceType: "SPOTIFY",
    audioUrl: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT",
    audioTitle: "Hujan di Bulan Desember",
    audioArtist: "Playlist Kita · Side A",
    showGuestbook: true,
    mediaItems: [
      {
        id: "ed-m1",
        imageUrl:
          "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80",
        caption: "Sore pertama di jalan lama",
        dateLabel: "14 OKT 2023",
        storyBehind:
          "Hujan deras membuat kita berteduh hampir dua jam di depan toko buku tua sambil menghabiskan dua gelas kopi tubruk.",
      },
      {
        id: "ed-m2",
        imageUrl:
          "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80",
        caption: "Kereta pagi menuju selatan",
        dateLabel: "03 MEI 2024",
        storyBehind:
          "Duduk di kursi dekat jendela, tanpa sinyal ponsel, cuma berbagi satu pasang earphone dan catatan rencana liburan.",
      },
      {
        id: "ed-m3",
        imageUrl:
          "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1000&q=80",
        caption: "Lampu kota menjelang pulang",
        dateLabel: "19 NOV 2024",
        storyBehind:
          "Kita berjalan kaki tiga kilometer karena tidak mau malam itu selesai terlalu cepat.",
      },
      {
        id: "ed-m4",
        imageUrl:
          "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1000&q=80",
        caption: "Minggu tenang di beranda",
        dateLabel: "08 JUN 2025",
        storyBehind:
          "Foto yang diambil diam-diam dengan kamera analog gulungan pertama yang akhirnya berhasil dicuci.",
      },
      {
        id: "ed-m5",
        imageUrl:
          "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80",
        caption: "Babak baru di penghujung tahun",
        dateLabel: "12 DES 2026",
        storyBehind:
          "Hari di mana semua kenangan ini akhirnya punya tempat tetap di balik satu chip NFC.",
      },
    ],
    wishes: [
      {
        id: "ed-w1",
        senderName: "Nadia Putri",
        message:
          "Semoga kalian berdua selalu punya alasan untuk tertawa di hari-hari paling sibuk sekalipun.",
        createdAt: "2026-12-12T10:15:00.000Z",
      },
      {
        id: "ed-w2",
        senderName: "Bima Pratama",
        message:
          "Konsep kado fisiknya gila keren banget! Langgeng terus sampai tua ya Raka & Dina.",
        createdAt: "2026-12-12T14:40:00.000Z",
      },
    ],
  },

  SCRAPBOOK: {
    id: "demo-scrapbook",
    subdomain: "geng-senja26",
    themeId: "SCRAPBOOK",
    colorPalette: "vintage-paper",
    occasion: "Wisuda · Class of 2026",
    title: "Empat Tahun di Kantin Belakang",
    subtitle:
      "Kumpulan polaroid, begadang revisi, dan tawa yang tidak akan muat di ijazah.",
    eventDate: "22 Agustus 2026",
    location: "Kampus Ganesha, Bandung",
    coverUrl:
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=85",
    letterHeading: "Buat kalian yang selalu bilang 'gas bentar doang',",
    letterBody:
      "Rasanya baru kemarin kita bingung cari ruang kelas semester satu, sekarang semuanya sudah pakai toga masing-masing.\n\nKalau nanti kota dan jam kerja kita mulai berbeda, simpan gantungan kunci ini di tas kerja kalian. Kapan pun kangen nongkrong sampai warung tutup, tap saja — semua wajah konyol kita masih ada di sini.",
    letterSender: "Tim Revisi Tengah Malam",
    audioSourceType: "YOUTUBE",
    audioUrl: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
    audioTitle: "Lagu Pulang Kampus",
    audioArtist: "Lo-fi Sore Hari",
    showGuestbook: true,
    mediaItems: [
      {
        id: "sc-m1",
        imageUrl:
          "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80",
        caption: "Habis sidang langsung makan soto",
        dateLabel: "11 JUL 2026",
        storyBehind:
          "Tiga orang masih gemetar habis tanya jawab penguji, tapi porsi kerupuk tetap habis duluan.",
      },
      {
        id: "sc-m2",
        imageUrl:
          "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1000&q=80",
        caption: "Malam cetak poster pameran",
        dateLabel: "04 NOV 2025",
        storyBehind:
          "Printer macet jam dua pagi, akhirnya foto bareng sambil ketawa pasrah di lantai studio.",
      },
      {
        id: "sc-m3",
        imageUrl:
          "https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=1000&q=80",
        caption: "Liburan dadakan ke pantai selatan",
        dateLabel: "18 JAN 2026",
        storyBehind:
          "Berangkat modal patungan bensin dan gitar pinjaman, pulang bawa seribu foto blur.",
      },
      {
        id: "sc-m4",
        imageUrl:
          "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1000&q=80",
        caption: "Foto resmi terakhir di tangga rektorat",
        dateLabel: "22 AGU 2026",
        storyBehind:
          "Janji kumpul ulang 5 tahun lagi di tempat yang sama, tidak boleh ada yang absen!",
      },
    ],
    wishes: [
      {
        id: "sc-w1",
        senderName: "Fajar",
        message: "Sukses semua! Jangan lupa grup chat tetap rame walau udah kerja.",
        createdAt: "2026-08-22T15:10:00.000Z",
      },
      {
        id: "sc-w2",
        senderName: "Alya",
        message: "Nangis dikit baca suratnya. Terima kasih untuk 4 tahun terbaik!",
        createdAt: "2026-08-23T09:20:00.000Z",
      },
    ],
  },

  VINYL: {
    id: "demo-vinyl",
    subdomain: "side-a-kaila",
    themeId: "VINYL",
    colorPalette: "midnight-obsidian",
    occasion: "Long Distance · Side A",
    title: "Untuk Kaila, 24 Tahun",
    subtitle:
      "Sebuah piringan malam berisi potongan suara, foto kota, dan doa dari zona waktu berbeda.",
    eventDate: "09 November 2026",
    location: "Jakarta ↔ Melbourne",
    coverUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=85",
    letterHeading: "Track 01 — Sebelum Tengah Malam,",
    letterBody:
      "Empat jam selisih waktu sering bikin kita saling balas pesan saat yang satu baru bangun dan yang lain bersiap tidur.\n\nAku susun halaman ini seperti album vinyl favoritmu. Putar lagunya pelan-pelan, geser fotonya satu per satu, dan ingat bahwa jarak cuma angka di layar peta.",
    letterSender: "Arga",
    audioSourceType: "SPOTIFY",
    audioUrl: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT",
    audioTitle: "Midnight Signals (Side A)",
    audioArtist: "Arga's Late Night Tape",
    showGuestbook: true,
    mediaItems: [
      {
        id: "vn-m1",
        imageUrl:
          "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=80",
        caption: "Konser kecil di ruang bawah tanah",
        dateLabel: "TRACK 01",
        storyBehind:
          "Malam pertama kita sadar punya 12 lagu favorit yang persis sama di playlist.",
      },
      {
        id: "vn-m2",
        imageUrl:
          "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1000&q=80",
        caption: "Hujan di kaca jendela bandara",
        dateLabel: "TRACK 02",
        storyBehind:
          "Lima belas menit sebelum boarding, kita cuma saling menatap tanpa sempat banyak bicara.",
      },
      {
        id: "vn-m3",
        imageUrl:
          "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1000&q=80",
        caption: "Panggilan video jam dua pagi",
        dateLabel: "TRACK 03",
        storyBehind:
          "Dua kota berbeda, dua cangkir teh hangat, satu film yang kita tekan play bersamaan.",
      },
      {
        id: "vn-m4",
        imageUrl:
          "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1000&q=80",
        caption: "Sampai jumpa di akhir tahun",
        dateLabel: "TRACK 04",
        storyBehind:
          "Tiket pulang sudah disimpan di kalender. Hitung mundur tinggal 42 hari lagi.",
      },
    ],
    wishes: [
      {
        id: "vn-w1",
        senderName: "Reno",
        message: "Happy 24th Kaila! Keren banget vibes piringan hitamnya.",
        createdAt: "2026-11-09T11:00:00.000Z",
      },
    ],
  },

  SWISS_Y2K: {
    id: "demo-swiss-y2k",
    subdomain: "arsip-dkv26",
    themeId: "SWISS_Y2K",
    colorPalette: "archival-white",
    occasion: "YEARBOOK // ANGKATAN 2026",
    title: "ARSIP STUDIO 26",
    subtitle:
      "DOKUMENTASI VISUAL 48 MAHASISWA, 6 PAMERAN, DAN SATU RUANG KERJA YANG TIDAK PERNAH PADAM.",
    eventDate: "2022 — 2026",
    location: "6.8915° S, 107.6107° E",
    coverUrl:
      "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=1200&q=85",
    letterHeading: "CATATAN REDAKSI [001]",
    letterBody:
      "Buku tahunan cetak sering berakhir di rak paling atas. Karena itu angkatan 2026 merangkum seluruh arsip foto pameran, dokumentasi studio, dan pesan lintas divisi ke dalam satu chip NFC.\n\nGulir pita film di bawah untuk menelusuri kronologi empat tahun kita dari mata kuliah dasar hingga tugas akhir.",
    letterSender: "DIVISI DOKUMENTASI '26",
    audioSourceType: "NONE",
    audioUrl: null,
    audioTitle: null,
    audioArtist: null,
    showGuestbook: true,
    mediaItems: [
      {
        id: "sw-m1",
        imageUrl:
          "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1000&q=80",
        caption: "FRAME 01 // ORIENTASI STUDIO",
        dateLabel: "2022.09",
        storyBehind: "Hari pertama membongkar meja gambar dan kenalan satu angkatan.",
      },
      {
        id: "sw-m2",
        imageUrl:
          "https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=1000&q=80",
        caption: "FRAME 02 // PAMERAN TENGAH",
        dateLabel: "2024.04",
        storyBehind: "Tiga hari nonstop menyusun instalasi dan katalog cetak risograph.",
      },
      {
        id: "sw-m3",
        imageUrl:
          "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1000&q=80",
        caption: "FRAME 03 // RUANG KERJA MALAM",
        dateLabel: "2025.11",
        storyBehind: "Meja penuh sketsa, kabel charger, dan kopi saset menjelang deadline.",
      },
      {
        id: "sw-m4",
        imageUrl:
          "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80",
        caption: "FRAME 04 // SIDANG TERBUKA",
        dateLabel: "2026.07",
        storyBehind: "Seluruh angkatan berkumpul merayakan proyek akhir masing-masing.",
      },
    ],
    wishes: [
      {
        id: "sw-w1",
        senderName: "Kevin — Divisi Foto",
        message: "Bangga pernah jadi bagian dari angkatan paling solid ini. See you on top!",
        createdAt: "2026-07-30T13:25:00.000Z",
      },
    ],
  },

  PASTEL_GLASS: {
    id: "demo-pastel-glass",
    subdomain: "naya-seventeen",
    themeId: "PASTEL_GLASS",
    colorPalette: "blush-rose",
    occasion: "Sweet Seventeen",
    title: "Chapter 17 · Naya",
    subtitle:
      "Seventeen candles, soft mornings, and every little wish from the people who love you.",
    eventDate: "17 Oktober 2026",
    location: "Jakarta Selatan",
    coverUrl:
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=85",
    letterHeading: "Selamat datang di usia tujuh belas,",
    letterBody:
      "Semoga tahun ini membawa banyak pagi yang hangat, tawa yang ringan, dan keberanian untuk mengejar semua mimpi kecil yang sering kamu ceritakan.\n\nSemua bunga bisa layu, tapi ucapan dan foto dari orang-orang terdekatmu akan selalu tersimpan rapi di dalam gantungan kunci ini.",
    letterSender: "Mama, Papa & Sahabatmu",
    audioSourceType: "SPOTIFY",
    audioUrl: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT",
    audioTitle: "Golden Hour Wishes",
    audioArtist: "Naya's 17th Playlist",
    showGuestbook: true,
    mediaItems: [
      {
        id: "pg-m1",
        imageUrl:
          "https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1000&q=80",
        caption: "Buket pagi sebelum acara dimulai",
        dateLabel: "17 OKT 2026",
        storyBehind: "Kejutan pertama jam 7 pagi di depan kamar dengan kue stroberi favorit.",
      },
      {
        id: "pg-m2",
        imageUrl:
          "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80",
        caption: "Meja makan malam bersama sahabat",
        dateLabel: "17 OKT 2026",
        storyBehind: "Semua orang datang tepat waktu dan membawa surat kecil tulisan tangan.",
      },
      {
        id: "pg-m3",
        imageUrl:
          "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1000&q=80",
        caption: "Tujuh belas lilin dan satu harapan",
        dateLabel: "17 OKT 2026",
        storyBehind: "Momen paling tenang sebelum foto bareng keluarga besar.",
      },
    ],
    wishes: [
      {
        id: "pg-w1",
        senderName: "Clarissa",
        message: "Happy sweet 17 Naya! Stay kind, bright, and always happy ya!",
        createdAt: "2026-10-17T18:45:00.000Z",
      },
      {
        id: "pg-w2",
        senderName: "Tante Rina",
        message: "Barakallah fii umrik Naya sayang, semoga tercapai semua cita-citanya.",
        createdAt: "2026-10-17T19:15:00.000Z",
      },
    ],
  },
};

export function getDummyCapsuleByTheme(
  themeId: ThemeIdType,
  paletteOverride?: string
): CapsulePublicData {
  const base = DEMO_PRESETS[themeId] ?? DEMO_PRESETS.EDITORIAL;
  const def = THEME_REGISTRY[themeId];
  const validPalette = def.palettes.some((p) => p.id === paletteOverride)
    ? paletteOverride!
    : def.defaultPalette;

  return {
    ...base,
    themeId,
    colorPalette: validPalette,
  };
}
