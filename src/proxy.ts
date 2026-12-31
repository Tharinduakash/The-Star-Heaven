import { NextResponse, type NextRequest } from "next/server";

/**
 * First line of defence for /admin: requests without a session cookie are
 * sent to the login page before any admin code runs. This is only a fast
 * pre-check — every admin page, Server Action and API route still verifies
 * the session against the database itself.
 */
const COOKIE = process.env.NODE_ENV === "production" ? "__Host-tsh_admin" : "tsh_admin";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isLogin = pathname === "/admin/login";
  const isAdminApi = pathname.startsWith("/api/admin/");

  if (!isLogin && !req.cookies.has(COOKIE)) {
    if (isAdminApi) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const res = NextResponse.next();
  res.headers.set("Cache-Control", "no-store, max-age=0");
  res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return res;
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
