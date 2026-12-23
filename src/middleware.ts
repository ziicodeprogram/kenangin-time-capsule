import { NextRequest, NextResponse } from "next/server";
import { RESERVED_SUBDOMAINS, SUBDOMAIN_REGEX } from "@/lib/validators";

const STATIC_EXTENSION_REGEX =
  /\.(?:png|jpe?g|gif|svg|webp|ico|mp3|mp4|webm|woff2?|ttf|eot|css|js|map|json|txt|xml)$/i;

function stripPort(host: string): string {
  return host.toLowerCase().split(":")[0] ?? "";
}

function getRootHostname(): string {
  const configured = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
  return stripPort(configured);
}

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // 1. Pengecualian wajib: rute sistem, API, NFC redirect, claim, & aset statis
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/t/") ||
    pathname === "/t" ||
    pathname.startsWith("/claim/") ||
    pathname === "/claim" ||
    pathname === "/favicon.ico" ||
    STATIC_EXTENSION_REGEX.test(pathname)
  ) {
    return NextResponse.next();
  }

  const hostHeader = req.headers.get("host") || "";
  const hostname = stripPort(hostHeader);
  const rootHostname = getRootHostname();

  // 2. Admin Subdomain: admin.{ROOT_DOMAIN}
  if (hostname === `admin.${rootHostname}`) {
    if (pathname.startsWith("/admin")) {
      return NextResponse.next();
    }
    const targetPath = pathname === "/" ? "/admin" : `/admin${pathname}`;
    const url = req.nextUrl.clone();
    url.pathname = targetPath;
    url.search = search;
    return NextResponse.rewrite(url);
  }

  // 3. Root Domain: {ROOT_DOMAIN} atau www.{ROOT_DOMAIN}
  if (
    hostname === rootHostname ||
    hostname === `www.${rootHostname}` ||
    hostname === "127.0.0.1"
  ) {
    return NextResponse.next();
  }

  // 4. Tenant Subdomain: {slug}.{ROOT_DOMAIN}
  const suffix = `.${rootHostname}`;
  if (hostname.endsWith(suffix)) {
    const slug = hostname.slice(0, -suffix.length);

    // Tolak multi-level subdomain, format invalid, atau subdomain terlarang
    if (
      !slug ||
      slug.includes(".") ||
      RESERVED_SUBDOMAINS.has(slug) ||
      !SUBDOMAIN_REGEX.test(slug)
    ) {
      return new NextResponse("Not Found", { status: 404 });
    }

    if (pathname.startsWith(`/site/${slug}`)) {
      return NextResponse.next();
    }

    const targetPath =
      pathname === "/" ? `/site/${slug}` : `/site/${slug}${pathname}`;
    const url = req.nextUrl.clone();
    url.pathname = targetPath;
    url.search = search;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/|t/|claim/|.*\\.(?:png|jpe?g|gif|svg|webp|ico|mp3|mp4|webm|woff2?|css|js)$).*)",
  ],
};
