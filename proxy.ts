import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AUTH_COOKIE = "central_management_session";

export function proxy(request: NextRequest) {
  const session = request.cookies.get(AUTH_COOKIE)?.value;

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/employee/:path*",
    "/finance/:path*",
    "/payroll/:path*",
    "/customer-directory/:path*",
    "/customer-insights/:path*",
    "/slip/:path*",
  ],
};
