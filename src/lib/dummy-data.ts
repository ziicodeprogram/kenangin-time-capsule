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
          "Hari di mana semua kenangan ini akhirnya punya tempat tetap di balik satu lampu akrilik NFC.",
      },
      {
        id: "ed-m6",
        imageUrl:
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80",
        caption: "Angin pagi di pantai selatan",
        dateLabel: "14 FEB 2025",
        storyBehind:
          "Berjalan tanpa alas kaki sambil menyimpan janji sederhana untuk kembali setiap tahun.",
      },
      {
        id: "ed-m7",
        imageUrl:
          "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80",
        caption: "Makan malam lilin pertama",
        dateLabel: "22 AGU 2025",
        storyBehind:
          "Masakan rumahan sederhana yang terasa lebih istimewa dari restoran mana pun.",
      },
      {
        id: "ed-m8",
        imageUrl:
          "https://images.unsplash.com/photo-1506869640319-fe1a24fd76dc?auto=format&fit=crop&w=1000&q=80",
        caption: "Langit senja di bukit timur",
        dateLabel: "05 OKT 2025",
        storyBehind:
          "Tidak banyak bicara, hanya duduk tenang menunggu lampu-lampu kota menyala satu per satu.",
      },
      {
        id: "ed-m9",
        imageUrl:
          "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1000&q=80",
        caption: "Malam perayaan tahun ketiga",
        dateLabel: "11 DES 2026",
        storyBehind:
          "Tawa kecil dan doa yang sama seperti hari pertama kita bertemu.",
      },
      {
        id: "ed-m10",
        imageUrl:
          "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1000&q=80",
        caption: "Kopi sore di sudut jalan",
        dateLabel: "18 JAN 2026",
        storyBehind:
          "Obrolan ringan yang selalu selesai lebih lambat dari rencana awal.",
      },
      {
        id: "ed-m11",
        imageUrl:
          "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1000&q=80",
        caption: "Meja makan penuh cerita",
        dateLabel: "04 APR 2026",
        storyBehind:
          "Merayakan pencapaian kecil yang ternyata paling berarti untuk kita.",
      },
      {
        id: "ed-m12",
        imageUrl:
          "https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?auto=format&fit=crop&w=1000&q=80",
        caption: "Tawa paling jujur tahun ini",
        dateLabel: "29 AGU 2026",
        storyBehind:
          "Frame favorit yang selalu jadi pengingat kenapa perjalanan ini layak dijaga.",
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
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=85",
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
      {
        id: "sc-m5",
        imageUrl:
          "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1000&q=80",
        caption: "Nongkrong habis hujan di warkop",
        dateLabel: "09 MAR 2025",
        storyBehind:
          "Mie instan telur setengah matang dan diskusi panjang soal masa depan yang belum jelas.",
      },
      {
        id: "sc-m6",
        imageUrl:
          "https://images.unsplash.com/photo-1506869640319-fe1a24fd76dc?auto=format&fit=crop&w=1000&q=80",
        caption: "Golden hour di atap parkiran",
        dateLabel: "27 MEI 2025",
        storyBehind:
          "Spot rahasia kita tiap selesai ujian akhir semester sambil lihat lampu kota mulai menyala.",
      },
      {
        id: "sc-m7",
        imageUrl:
          "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80",
        caption: "Begadang revisi bab empat",
        dateLabel: "14 JUN 2026",
        storyBehind:
          "Laptop panas, kopi dingin, tapi entah kenapa jadi malam paling berkesan sepanjang kuliah.",
      },
      {
        id: "sc-m8",
        imageUrl:
          "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1000&q=80",
        caption: "Malam perpisahan sebelum berpencar",
        dateLabel: "23 AGU 2026",
        storyBehind:
          "Semua menandatangani kaus putih dan berjanji membawa pulang cerita sukses masing-masing.",
      },
      {
        id: "sc-m9",
        imageUrl:
          "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1000&q=80",
        caption: "Konser kampus malam minggu",
        dateLabel: "15 FEB 2025",
        storyBehind:
          "Suara habis karena ikut nyanyi paling keras di barisan tengah sampai lampu panggung padam.",
      },
      {
        id: "sc-m10",
        imageUrl:
          "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1000&q=80",
        caption: "Makan malam patungan akhir bulan",
        dateLabel: "29 APR 2025",
        storyBehind:
          "Satu meja kecil, delapan piring, dan candaan receh yang selalu bikin lupa capek.",
      },
      {
        id: "sc-m11",
        imageUrl:
          "https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?auto=format&fit=crop&w=1000&q=80",
        caption: "Tawa lepas habis kelas pagi",
        dateLabel: "19 SEP 2025",
        storyBehind:
          "Dosen mendadak membatalkan kuis — momen paling damai di sepanjang semester tujuh.",
      },
      {
        id: "sc-m12",
        imageUrl:
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80",
        caption: "Matahari pagi di bibir pantai",
        dateLabel: "19 JAN 2026",
        storyBehind:
          "Tidak ada yang jadi bangun kesiangan waktu dengar suara ombak jam setengah enam pagi.",
      },
      {
        id: "sc-m13",
        imageUrl:
          "https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1000&q=80",
        caption: "Foto booth berempat di mall",
        dateLabel: "03 MEI 2026",
        storyBehind:
          "Pose tidak ada yang kompak sama sekali, tapi justru itu yang paling sering kita pasang jadi wallpaper.",
      },
      {
        id: "sc-m14",
        imageUrl:
          "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80",
        caption: "Kopi & camilan wajib tiap rapat",
        dateLabel: "28 JUL 2026",
        storyBehind:
          "Rapat acara selesai dalam 20 menit, sisanya dua jam cuma buat cerita dan habiskan cemilan.",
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
      {
        id: "vn-m5",
        imageUrl:
          "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=80",
        caption: "Neon kota jam sebelas malam",
        dateLabel: "TRACK 05",
        storyBehind:
          "Mengelilingi jalanan kota sambil memutar satu album dari awal sampai akhir tanpa skip.",
      },
      {
        id: "vn-m6",
        imageUrl:
          "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1000&q=80",
        caption: "Encore lagu penutup",
        dateLabel: "TRACK 06",
        storyBehind:
          "Suara penonton yang ikut bernyanyi masih terasa jelas tiap kali lagu ini terputar.",
      },
      {
        id: "vn-m7",
        imageUrl:
          "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1000&q=80",
        caption: "Kembang api & zona waktu",
        dateLabel: "TRACK 07",
        storyBehind:
          "Merayakan pergantian tahun dua kali — satu di waktumu, satu lagi di waktuku.",
      },
      {
        id: "vn-m8",
        imageUrl:
          "https://images.unsplash.com/photo-1506869640319-fe1a24fd76dc?auto=format&fit=crop&w=1000&q=80",
        caption: "Siluet senja sebelum terbang",
        dateLabel: "TRACK 08",
        storyBehind:
          "Foto terakhir yang diambil sebelum jarak memisahkan kita beberapa bulan ke depan.",
      },
      {
        id: "vn-m9",
        imageUrl:
          "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1000&q=80",
        caption: "Hidden Track · Pulang",
        dateLabel: "BONUS",
        storyBehind:
          "Track rahasia untuk hari di mana kita akhirnya tidak perlu menghitung selisih jam lagi.",
      },
      {
        id: "vn-m10",
        imageUrl:
          "https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1000&q=80",
        caption: "Lampu panggung & kaset lama",
        dateLabel: "SIDE B · 01",
        storyBehind:
          "Potongan malam di mana suara bass dan tawa kita menyatu di ruangan kecil.",
      },
      {
        id: "vn-m11",
        imageUrl:
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80",
        caption: "Pagi tenang di tepi laut",
        dateLabel: "SIDE B · 02",
        storyBehind:
          "Rekaman suara ombak yang sering kamu putar ulang saat sulit tidur.",
      },
      {
        id: "vn-m12",
        imageUrl:
          "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80",
        caption: "Outro · Sampai Bertemu Lagi",
        dateLabel: "OUTRO",
        storyBehind:
          "Lagu penutup piringan ini — awal dari halaman baru saat kita di kota yang sama.",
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
      {
        id: "sw-m5",
        imageUrl:
          "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1000&q=80",
        caption: "FRAME 05 // STUDIO CETAK",
        dateLabel: "2024.10",
        storyBehind: "Malam eksperimen sablon & risograph untuk katalog tahunan angkatan.",
      },
      {
        id: "sw-m6",
        imageUrl:
          "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80",
        caption: "FRAME 06 // BRAINSTORMING",
        dateLabel: "2025.02",
        storyBehind: "Satu papan penuh sticky note dan lima versi poster yang direvisi ulang.",
      },
      {
        id: "sw-m7",
        imageUrl:
          "https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1000&q=80",
        caption: "FRAME 07 // PHOTOBOOTH",
        dateLabel: "2025.08",
        storyBehind: "Dokumentasi bebas di sela-sela gladi bersih malam apresiasi.",
      },
      {
        id: "sw-m8",
        imageUrl:
          "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1000&q=80",
        caption: "FRAME 08 // GRADUATION",
        dateLabel: "2026.08",
        storyBehind: "Arsip resmi penutup perjalanan empat tahun di satu gedung yang sama.",
      },
      {
        id: "sw-m9",
        imageUrl:
          "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1000&q=80",
        caption: "FRAME 09 // AFTERPARTY",
        dateLabel: "2026.08",
        storyBehind: "Musik, lampu sorot, dan perayaan terakhir sebelum berpencar ke kota masing-masing.",
      },
      {
        id: "sw-m10",
        imageUrl:
          "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1000&q=80",
        caption: "FRAME 10 // RECAP DINNER",
        dateLabel: "2025.05",
        storyBehind: "Evaluasi pameran berubah jadi makan malam panjang penuh ide liar untuk proyek berikutnya.",
      },
      {
        id: "sw-m11",
        imageUrl:
          "https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=1000&q=80",
        caption: "FRAME 11 // FIELD TRIP",
        dateLabel: "2024.12",
        storyBehind: "Riset lapangan di luar kota yang berakhir dengan dua rol film habis sebelum sore.",
      },
      {
        id: "sw-m12",
        imageUrl:
          "https://images.unsplash.com/photo-1506869640319-fe1a24fd76dc?auto=format&fit=crop&w=1000&q=80",
        caption: "FRAME 12 // ROOFTOP ARCHIVE",
        dateLabel: "2026.08",
        storyBehind: "Lampu kota Bandung dari atap gedung studio — penutup resmi arsip angkatan 2026.",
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
    subdomain: "happy-birthday-naya",
    themeId: "PASTEL_GLASS",
    colorPalette: "mint-gingham",
    occasion: "Happy Birthday · My Love",
    title: "Happy Birthday my love",
    subtitle: "How my life turned after you — setiap detik terasa lebih hangat sejak kamu hadir.",
    eventDate: "SEPTEMBER 2026",
    location: "Untuk Kamu yang Paling Istimewa",
    coverUrl:
      "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1200&q=85",
    letterHeading: "Happy Birthday Beautiful,",
    letterBody:
      "Selamat ulang tahun untuk orang yang paling sering membuat hari-hari biasa terasa seperti film favorit.\n\nDari kencan pertama kita yang masih canggung, perjalanan pertama yang penuh tawa, sampai nonton film sambil rebutan popcorn — semuanya aku simpan rapi di balik lampu akrilik ini.\n\nSemoga di usia baru ini, semua langkahmu selalu ringan, hatimu selalu tenang, dan kita terus menulis halaman-halaman baru bersama.",
    letterSender: "Yang selalu memilihmu",
    audioSourceType: "SPOTIFY",
    audioUrl: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT",
    audioTitle: "Perfect — Birthday Side A",
    audioArtist: "Our Favorite Song",
    showGuestbook: true,
    mediaItems: [
      {
        id: "pg-m1",
        imageUrl:
          "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80",
        caption: "Our first Date",
        dateLabel: "MARET 2025",
        storyBehind:
          "Beberapa pertemuan terasa spesial bukan karena tempatnya, melainkan karena kita lupa waktu saat bicara berdua.",
      },
      {
        id: "pg-m2",
        imageUrl:
          "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80",
        caption: "First trip",
        dateLabel: "AGUSTUS 2025",
        storyBehind:
          "Perjalanan pertama kita dipenuhi pemandangan indah, petualangan kecil, dan tawa yang ingin selalu kita ulang.",
      },
      {
        id: "pg-m3",
        imageUrl:
          "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80",
        caption: "Our first movie",
        dateLabel: "JANUARI 2026",
        storyBehind:
          "Momen sederhana duduk bersebelahan sambil berbagi satu kotak popcorn — kenangan kecil yang bikin hari biasa terasa ajaib.",
      },
      {
        id: "pg-m4",
        imageUrl:
          "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1000&q=80",
        caption: "Golden hour together",
        dateLabel: "SEPTEMBER 2026",
        storyBehind:
          "Sore menjelang ulang tahunmu, saat aku sadar betapa beruntungnya aku punya kamu di sampingku.",
      },
      {
        id: "pg-m5",
        imageUrl:
          "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80",
        caption: "Dinner pertama yang rapi",
        dateLabel: "APRIL 2025",
        storyBehind:
          "Kamu dandan cantik banget, aku malah lupa reservasi. Akhirnya makan di warung tenda dan justru itu yang paling berkesan.",
      },
      {
        id: "pg-m6",
        imageUrl:
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80",
        caption: "Pantai & sunrise",
        dateLabel: "JUNI 2025",
        storyBehind:
          "Bangun jam empat pagi cuma buat lihat matahari terbit bareng. Ngantuk, tapi worth it.",
      },
      {
        id: "pg-m7",
        imageUrl:
          "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1000&q=80",
        caption: "Konser pertama berdua",
        dateLabel: "OKTOBER 2025",
        storyBehind:
          "Suara kita habis karena nyanyi lagu favorit paling kencang di barisan tengah.",
      },
      {
        id: "pg-m8",
        imageUrl:
          "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80",
        caption: "Masak bareng (gagal)",
        dateLabel: "DESEMBER 2025",
        storyBehind:
          "Rencananya pasta, jadinya gosong. Kita ketawa sampai sakit perut lalu pesan martabak.",
      },
      {
        id: "pg-m9",
        imageUrl:
          "https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1000&q=80",
        caption: "Photobox berdua",
        dateLabel: "FEBRUARI 2026",
        storyBehind:
          "Empat pose, nggak ada satu pun yang kompak. Tapi foto ini yang selalu aku simpan di dompet.",
      },
      {
        id: "pg-m10",
        imageUrl:
          "https://images.unsplash.com/photo-1506869640319-fe1a24fd76dc?auto=format&fit=crop&w=1000&q=80",
        caption: "Lampu kota dari rooftop",
        dateLabel: "MEI 2026",
        storyBehind:
          "Malam itu kita ngobrolin mimpi-mimpi besar sambil lihat lampu kota menyala satu per satu.",
      },
      {
        id: "pg-m11",
        imageUrl:
          "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1000&q=80",
        caption: "Ngopi sore habis hujan",
        dateLabel: "JULI 2026",
        storyBehind:
          "Hujan deras bikin kita terjebak di kafe kecil, dan dua jam terasa seperti lima menit.",
      },
      {
        id: "pg-m12",
        imageUrl:
          "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1000&q=80",
        caption: "Malam sebelum ulang tahunmu",
        dateLabel: "SEPTEMBER 2026",
        storyBehind:
          "Aku diam-diam menyiapkan lampu akrilik ini sambil berharap kamu tersenyum lebar saat membukanya.",
      },
    ],
    wishes: [
      {
        id: "pg-w1",
        senderName: "Clarissa",
        message: "Happy birthday!! Gemes banget websitenya ada kupu-kupu dan bunga mekarnya!",
        createdAt: "2026-09-17T18:45:00.000Z",
      },
      {
        id: "pg-w2",
        senderName: "Dimas",
        message: "Langgeng terus kalian berdua, kado lampu Spotify NFC-nya kreatif parah!",
        createdAt: "2026-09-17T19:15:00.000Z",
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
