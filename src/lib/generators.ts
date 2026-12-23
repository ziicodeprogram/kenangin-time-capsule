import crypto from "node:crypto";

// Base62 non-ambigu: tanpa 0, O, 1, l, I
const SAFE_NFC_ALPHABET =
  "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

export function generateNfcCode(length = 6): string {
  const chars: string[] = [];
  for (let i = 0; i < length; i++) {
    const idx = crypto.randomInt(0, SAFE_NFC_ALPHABET.length);
    chars.push(SAFE_NFC_ALPHABET[idx]!);
  }
  return chars.join("");
}

export function generatePin(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function generateBatchCode(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `BATCH-${yyyy}${mm}${dd}-${suffix}`;
}

export function buildNfcPublicUrl(nfcCode: string): string {
  const protocol = process.env.NEXT_PUBLIC_PROTOCOL || "http";
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
  return `${protocol}://${rootDomain}/t/${nfcCode}`;
}
