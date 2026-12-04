import { NextResponse, type NextRequest } from "next/server";

// BetterAuth stores its session in these cookies. The "__Secure-" variant is
// used in production (HTTPS).
const SESSION_COOKIES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
];

// This is only an optimistic check so a logged-out visitor never sees dashboard
// markup. Real authorization happens in the dashboard layouts and the API.
export function proxy(request: NextRequest) {
  const hasSessionCookie = SESSION_COOKIES.some((name) =>
    request.cookies.has(name)
  );

  if (hasSessionCookie) {
    return NextResponse.next();
  }

  const signInUrl = new URL("/sign-in", request.url);
  signInUrl.searchParams.set("redirect", request.nextUrl.pathname);
  return NextResponse.redirect(signInUrl);
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
