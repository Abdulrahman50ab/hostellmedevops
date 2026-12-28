import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const portal = process.env.PORTAL || "all";
  const path = request.nextUrl.pathname;
  if (path.startsWith("/api") || path.startsWith("/_next")) return NextResponse.next();

  if (portal === "student" && (path.startsWith("/owner") || path.startsWith("/admin") || path.startsWith("/auditor") || path.startsWith("/liaison"))) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  if (portal === "owner" && !path.startsWith("/owner") && path !== "/signin" && path !== "/login" && path !== "/") {
    return NextResponse.redirect(new URL("/owner", request.url));
  }
  if (portal === "staff" && !path.startsWith("/admin") && !path.startsWith("/auditor") && !path.startsWith("/liaison") && path !== "/signin" && path !== "/login" && path !== "/") {
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
