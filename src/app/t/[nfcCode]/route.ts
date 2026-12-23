import { NextRequest, NextResponse } from "next/server";
import { CapsuleStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ nfcCode: string }>;
}

function getBaseConfig() {
  const protocol = process.env.NEXT_PUBLIC_PROTOCOL || "http";
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
  return { protocol, rootDomain };
}

export async function GET(_req: NextRequest, context: RouteContext) {
  const { nfcCode } = await context.params;
  const { protocol, rootDomain } = getBaseConfig();
  const rootUrl = `${protocol}://${rootDomain}`;

  const capsule = await prisma.capsule.findUnique({
    where: { nfcCode },
    select: {
      nfcCode: true,
      subdomain: true,
      status: true,
    },
  });

  if (!capsule) {
    return NextResponse.redirect(`${rootUrl}/`, { status: 307 });
  }

  if (capsule.status === CapsuleStatus.UNCLAIMED) {
    return NextResponse.redirect(
      `${rootUrl}/claim/${encodeURIComponent(capsule.nfcCode)}`,
      { status: 307 }
    );
  }

  if (capsule.status === CapsuleStatus.ACTIVE && capsule.subdomain) {
    return NextResponse.redirect(
      `${protocol}://${capsule.subdomain}.${rootDomain}`,
      { status: 307 }
    );
  }

  // Status SUSPENDED (atau ACTIVE tanpa subdomain)
  const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Kapsul Dinonaktifkan · Digital Time Capsule NFC</title>
  <style>
    body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #FAF8F5; color: #1A1A18; font-family: system-ui, -apple-system, sans-serif; padding: 24px; }
    .box { max-width: 400px; border: 1px solid rgba(26,26,24,0.14); background: #F2EDE6; padding: 32px; }
    .eyebrow { font-family: ui-monospace, monospace; font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #8C7A6B; }
    h1 { font-family: Georgia, serif; font-size: 26px; margin: 14px 0 10px; font-weight: 500; }
    p { font-size: 14px; line-height: 1.65; color: #6B655E; margin: 0 0 24px; }
    a { display: inline-block; border: 1px solid #1A1A18; padding: 10px 16px; color: #1A1A18; text-decoration: none; font-family: ui-monospace, monospace; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; }
  </style>
</head>
<body>
  <main class="box">
    <div class="eyebrow">Status · Dinonaktifkan</div>
    <h1>Kapsul ini sedang tidak aktif.</h1>
    <p>Halaman kenangan yang terhubung dengan chip NFC ini sedang dinonaktifkan sementara oleh administrator. Silakan hubungi tim bantuan jika kamu adalah pemiliknya.</p>
    <a href="${rootUrl}/">Kembali ke Beranda</a>
  </main>
</body>
</html>`;

  return new NextResponse(html, {
    status: 403,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
