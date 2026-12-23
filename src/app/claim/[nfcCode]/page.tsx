import Link from "next/link";
import { redirect } from "next/navigation";
import { CapsuleStatus } from "@prisma/client";
import { ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ClaimCapsuleForm } from "@/components/editor/ClaimCapsuleForm";

interface ClaimPageProps {
  params: Promise<{ nfcCode: string }>;
}

export default async function ClaimCapsulePage({ params }: ClaimPageProps) {
  const { nfcCode } = await params;
  const protocol = process.env.NEXT_PUBLIC_PROTOCOL || "http";
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";

  const capsule = await prisma.capsule.findUnique({
    where: { nfcCode },
    select: {
      nfcCode: true,
      subdomain: true,
      status: true,
    },
  });

  if (!capsule) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#EDE8E0] px-6 py-12">
        <div className="w-full max-w-[400px] border border-[var(--capsule-border)] bg-[var(--capsule-bg)] p-8">
          <div className="flex items-center gap-2 text-[#8C2618]">
            <ShieldAlert className="h-4 w-4" strokeWidth={1.6} />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
              Kode Tidak Valid
            </span>
          </div>
          <h1 className="mt-4 font-serif text-2xl text-[var(--capsule-ink)]">
            Kode NFC tidak terdaftar.
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[var(--capsule-muted)]">
            Pastikan kamu memindai QR atau menempelkan chip NFC resmi dari produk Digital Time Capsule.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block border border-[var(--capsule-ink)] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </main>
    );
  }

  if (capsule.status === CapsuleStatus.ACTIVE && capsule.subdomain) {
    redirect(`${protocol}://${capsule.subdomain}.${rootDomain}`);
  }

  if (capsule.status === CapsuleStatus.SUSPENDED) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#EDE8E0] px-6 py-12">
        <div className="w-full max-w-[400px] border border-[var(--capsule-border)] bg-[var(--capsule-bg)] p-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8C2618]">
            Kapsul Dinonaktifkan
          </p>
          <h1 className="mt-3 font-serif text-2xl text-[var(--capsule-ink)]">
            Akses kapsul ini sedang ditangguhkan.
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[var(--capsule-muted)]">
            Hubungi tim dukungan jika kamu adalah pemilik kode NFC{" "}
            <code className="font-mono text-[var(--capsule-ink)]">{capsule.nfcCode}</code>.
          </p>
        </div>
      </main>
    );
  }

  return <ClaimCapsuleForm nfcCode={capsule.nfcCode} rootDomain={rootDomain} />;
}
