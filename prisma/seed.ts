import { PrismaClient, AdminRole, CapsuleStatus, ThemeId, AudioSourceType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@domainmu.my.id";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "change-this-strong-password";

  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      name: "Super Admin",
      role: AdminRole.SUPER_ADMIN,
    },
    create: {
      email: adminEmail,
      name: "Super Admin",
      passwordHash: adminPasswordHash,
      role: AdminRole.SUPER_ADMIN,
    },
  });

  const batch = await prisma.activationBatch.upsert({
    where: { batchCode: "BATCH-SEED-01" },
    update: {},
    create: {
      batchCode: "BATCH-SEED-01",
      note: "Batch seed awal untuk verifikasi lokal Fase 1",
      quantity: 2,
    },
  });

  const unclaimedPinHash = await bcrypt.hash("123456", 10);
  const unclaimedCapsule = await prisma.capsule.upsert({
    where: { nfcCode: "d3m0UN" },
    update: {},
    create: {
      nfcCode: "d3m0UN",
      batchId: batch.id,
      pinHash: unclaimedPinHash,
      status: CapsuleStatus.UNCLAIMED,
      themeId: ThemeId.EDITORIAL,
      colorPalette: "warm-taupe",
      occasion: "Kenangan",
      title: "Time Capsule Baru",
    },
  });

  const activePinHash = await bcrypt.hash("654321", 10);
  const activeCapsule = await prisma.capsule.upsert({
    where: { nfcCode: "d3m0AC" },
    update: {},
    create: {
      nfcCode: "d3m0AC",
      subdomain: "demo-kapsul",
      batchId: batch.id,
      pinHash: activePinHash,
      status: CapsuleStatus.ACTIVE,
      themeId: ThemeId.EDITORIAL,
      colorPalette: "warm-taupe",
      occasion: "Anniversary",
      title: "Raka & Dina",
      subtitle: "Tiga tahun menyimpan hal-hal kecil yang tidak ingin dilupakan.",
      eventDate: "12 Desember 2026",
      location: "Bandung, Indonesia",
      coverUrl:
        "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
      letterHeading: "Untuk hari-hari setelah ini,",
      letterBody:
        "Kalau suatu saat kita sedang sibuk dengan urusan masing-masing dan lupa kenapa kita memulai, cukup sentuhkan gantungan kunci ini lagi.\n\nSemua tawa kecil, hujan sore di Braga, dan rencana yang pernah kita tulis tergesa-gesa di struk kopi masih ada di sini.",
      letterSender: "Raka",
      audioSourceType: AudioSourceType.NONE,
      showGuestbook: true,
      claimedAt: new Date(),
    },
  });

  const existingMediaCount = await prisma.mediaItem.count({
    where: { capsuleId: activeCapsule.id },
  });

  if (existingMediaCount === 0) {
    await prisma.mediaItem.createMany({
      data: [
        {
          capsuleId: activeCapsule.id,
          imageUrl:
            "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80",
          caption: "Sore pertama di jalan lama",
          dateLabel: "14 Okt 2023",
          storyBehind: "Kita berteduh hampir dua jam sambil menghabiskan dua gelas kopi tubruk.",
          sortOrder: 0,
        },
        {
          capsuleId: activeCapsule.id,
          imageUrl:
            "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80",
          caption: "Perjalanan kereta paling tenang",
          dateLabel: "03 Mei 2024",
          storyBehind: "Duduk di kursi dekat jendela, tanpa sinyal, cuma dengar playlist lama.",
          sortOrder: 1,
        },
        {
          capsuleId: activeCapsule.id,
          imageUrl:
            "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1000&q=80",
          caption: "Lampu kota menjelang pulang",
          dateLabel: "12 Des 2025",
          storyBehind: "Malam di mana kita sepakat untuk tidak terburu-buru.",
          sortOrder: 2,
        },
      ],
    });
  }

  const existingWishCount = await prisma.wish.count({
    where: { capsuleId: activeCapsule.id },
  });

  if (existingWishCount === 0) {
    await prisma.wish.createMany({
      data: [
        {
          capsuleId: activeCapsule.id,
          senderName: "Nadia",
          message: "Semoga selalu jadi rumah paling tenang satu sama lain.",
        },
        {
          capsuleId: activeCapsule.id,
          senderName: "Bima",
          message: "Langgeng terus kalian berdua, keren banget konsep kapsulnya!",
        },
      ],
    });
  }

  console.log("Seed selesai:");
  console.log(`- Admin: ${admin.email} (${admin.role})`);
  console.log(`- Batch: ${batch.batchCode}`);
  console.log(`- Kapsul UNCLAIMED: nfcCode=${unclaimedCapsule.nfcCode} (PIN default: 123456)`);
  console.log(
    `- Kapsul ACTIVE: nfcCode=${activeCapsule.nfcCode}, subdomain=${activeCapsule.subdomain} (PIN default: 654321)`
  );
}

main()
  .catch((err) => {
    console.error("Gagal menjalankan seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
