import { NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(req: NextRequest) {
  // 1. Run Supabase auth and session management
  let res = await updateSession(req);

  // If Supabase triggered a redirect (e.g. unauthenticated access to /account), return it immediately
  if (res.headers.get("location")) {
    return res;
  }

  // 2. Subdomain routing logic
  const host = req.headers.get("host") || "";
  const url = req.nextUrl.clone();
  
  // Do not rewrite API routes or Next.js internal paths
  if (url.pathname.startsWith("/api") || url.pathname.startsWith("/_next")) {
    return res;
  }

  let rewriteUrl: URL | null = null;

  if (host.startsWith("studio.") && !url.pathname.startsWith("/studio")) {
    url.pathname = `/studio${url.pathname === "/" ? "" : url.pathname}`;
    rewriteUrl = url;
  } else if (host.startsWith("store.") && !url.pathname.startsWith("/store")) {
    url.pathname = `/store${url.pathname === "/" ? "" : url.pathname}`;
    rewriteUrl = url;
  } else if (host.startsWith("admin.") && !url.pathname.startsWith("/admin")) {
    url.pathname = `/admin${url.pathname === "/" ? "" : url.pathname}`;
    rewriteUrl = url;
  }

  // If we need to rewrite for a subdomain, create a new response and copy Supabase cookies over
  if (rewriteUrl) {
    const rewriteRes = NextResponse.rewrite(rewriteUrl);
    
    res.headers.forEach((value, key) => {
        if (key.toLowerCase() === 'set-cookie') {
            rewriteRes.headers.append(key, value);
        }
    });

    return rewriteRes;
  }

  return res;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
