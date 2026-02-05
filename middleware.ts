import { NextResponse } from "next/server";

/**
 /* Middleware aligned with lecturer material:
 * - checks cookie `access_token`
 * - redirects unauthenticated users to /login
 *
 * Note: We only match protected PAGES (not /api) to keep fetch() behavior clean.
 */
export function middleware(req) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("access_token")?.value;

  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/medicines/:path*",
    "/suppliers/:path*",
    "/purchases/:path*",
    "/sales/:path*",
  ],
};
