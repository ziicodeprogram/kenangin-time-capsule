import { prisma } from "@/lib/prisma";
import { verifySecret } from "@/lib/auth";

export const MAX_PIN_ATTEMPTS = 5;
export const PIN_LOCKOUT_MS = 15 * 60 * 1000; // 15 menit

export interface PinCheckResult {
  ok: boolean;
  status: 200 | 401 | 429;
  error?: string;
  lockedUntil?: Date;
  remainingAttempts?: number;
}

export async function verifyCapsulePinWithLockout(
  capsule: {
    id: string;
    pinHash: string;
    pinFailedAttempts: number;
    pinLockedUntil: Date | null;
  },
  plainPin: string
): Promise<PinCheckResult> {
  const now = new Date();

  if (capsule.pinLockedUntil && capsule.pinLockedUntil > now) {
    const minutesLeft = Math.max(
      1,
      Math.ceil((capsule.pinLockedUntil.getTime() - now.getTime()) / 60_000)
    );
    return {
      ok: false,
      status: 429,
      lockedUntil: capsule.pinLockedUntil,
      error: `Terlalu banyak percobaan PIN salah. Coba lagi dalam ${minutesLeft} menit.`,
    };
  }

  const isMatch = await verifySecret(plainPin, capsule.pinHash);

  if (isMatch) {
    if (capsule.pinFailedAttempts > 0 || capsule.pinLockedUntil) {
      await prisma.capsule.update({
        where: { id: capsule.id },
        data: { pinFailedAttempts: 0, pinLockedUntil: null },
      });
    }
    return { ok: true, status: 200 };
  }

  // Jika sebelumnya lockout sudah kadaluarsa, mulai hitung ulang dari 1
  const baseAttempts =
    capsule.pinLockedUntil && capsule.pinLockedUntil <= now
      ? 0
      : capsule.pinFailedAttempts;
  const nextAttempts = baseAttempts + 1;

  if (nextAttempts >= MAX_PIN_ATTEMPTS) {
    const lockedUntil = new Date(now.getTime() + PIN_LOCKOUT_MS);
    await prisma.capsule.update({
      where: { id: capsule.id },
      data: {
        pinFailedAttempts: nextAttempts,
        pinLockedUntil: lockedUntil,
      },
    });
    return {
      ok: false,
      status: 429,
      lockedUntil,
      error:
        "PIN salah 5 kali. Akses PIN dikunci sementara selama 15 menit demi keamanan.",
    };
  }

  await prisma.capsule.update({
    where: { id: capsule.id },
    data: {
      pinFailedAttempts: nextAttempts,
      pinLockedUntil: null,
    },
  });

  const remaining = MAX_PIN_ATTEMPTS - nextAttempts;
  return {
    ok: false,
    status: 401,
    remainingAttempts: remaining,
    error: `PIN salah. Sisa percobaan sebelum dikunci: ${remaining} kali.`,
  };
}
