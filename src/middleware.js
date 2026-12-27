import { NextResponse } from "next/server";
import { SESSION_COOKIE, parseSession } from "@/lib/sessionCookie";

// Give every visitor a Wix visitor session stored in the session cookie.
// Without it the browser created a new anonymous session on each page load,
// so a guest's cart was lost on refresh.
export async function middleware(request) {
  // Keep a valid session; replace a missing or unreadable one
  if (parseSession(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();

  try {
    const res = await fetch("https://www.wixapis.com/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId: process.env.NEXT_PUBLIC_WIX_CLIENT_ID,
        grantType: "anonymous",
      }),
    });
    if (!res.ok) return NextResponse.next();
    const { refresh_token } = await res.json();
    const value = JSON.stringify({ value: refresh_token, role: "visitor" });

    // Make the cookie visible to this request's server components too
    request.cookies.set(SESSION_COOKIE, value);
    const response = NextResponse.next({ request: { headers: request.headers } });
    response.cookies.set(SESSION_COOKIE, value, {
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
      sameSite: "lax",
    });
    return response;
  } catch {
    return NextResponse.next();
  }
}

export const config = {
  // Pages only: skip API routes, Next.js assets and files with an extension
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
