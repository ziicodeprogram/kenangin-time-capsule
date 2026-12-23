import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "admin_session";
export const CAPSULE_COOKIE_NAME = "capsule_session";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 hari

export interface AdminSessionPayload {
  adminId: string;
  email: string;
  name: string;
  role: "SUPER_ADMIN" | "STAFF";
}

export interface CapsuleSessionPayload {
  capsuleId: string;
  role: "OWNER";
}

function getSecretKey(envName: "ADMIN_JWT_SECRET" | "CAPSULE_JWT_SECRET"): Uint8Array {
  const secret = process.env[envName];
  if (!secret || secret.length < 16) {
    throw new Error(`Environment variable ${envName} belum dikonfigurasi dengan benar.`);
  }
  return new TextEncoder().encode(secret);
}

export function getRootCookieDomain(): string | undefined {
  if (process.env.NODE_ENV !== "production") {
    return undefined;
  }
  const configured = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "";
  const host = configured.toLowerCase().split(":")[0];
  if (!host || host === "localhost" || host === "127.0.0.1") {
    return undefined;
  }
  return `.${host}`;
}

export async function hashSecret(plain: string, rounds = 10): Promise<string> {
  return bcrypt.hash(plain, rounds);
}

export async function verifySecret(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function signAdminToken(payload: AdminSessionPayload): Promise<string> {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.adminId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey("ADMIN_JWT_SECRET"));
}

export async function verifyAdminToken(token: string): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey("ADMIN_JWT_SECRET"));
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      (payload.role !== "SUPER_ADMIN" && payload.role !== "STAFF")
    ) {
      return null;
    }
    return {
      adminId: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export async function signCapsuleToken(capsuleId: string): Promise<string> {
  return new SignJWT({
    capsuleId,
    role: "OWNER",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(capsuleId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey("CAPSULE_JWT_SECRET"));
}

export async function verifyCapsuleToken(token: string): Promise<CapsuleSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey("CAPSULE_JWT_SECRET"));
    if (typeof payload.capsuleId !== "string" || payload.role !== "OWNER") {
      return null;
    }
    return {
      capsuleId: payload.capsuleId,
      role: "OWNER",
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function getCapsuleSession(): Promise<CapsuleSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CAPSULE_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyCapsuleToken(token);
}

export function buildAdminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export function buildCapsuleCookieOptions() {
  const domain = getRootCookieDomain();
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
    ...(domain ? { domain } : {}),
  };
}
