import { NextResponse } from "next/server";
import { verifyToken, AUTH_COOKIE_NAME } from "@/lib/auth";

const PROTECTED_PREFIXES = ["/dashboard", "/api/signals", "/api/whatsapp", "/api/me", "/api/paystack/initialize"];

export async function proxy(request) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  if (!isProtected) return NextResponse.next();

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return redirectOrReject(request, pathname);
  }

  const payload = await verifyToken(token);
  if (!payload) {
    return redirectOrReject(request, pathname);
  }

  // Attach user id to request headers so API routes can read it
  const response = NextResponse.next();
  response.headers.set("x-user-id", payload.sub);
  return response;
}

function redirectOrReject(request, pathname) {
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/api/signals/:path*",
    "/api/whatsapp/:path*",
    "/api/me/:path*",
    "/api/paystack/initialize/:path*",
  ],
};
