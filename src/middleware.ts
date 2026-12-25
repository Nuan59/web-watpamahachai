import { NextResponse, type NextRequest } from "next/server";

// Some proxies, in-app browsers and security software send "(" ")" as %28 %29. Next.js then cannot
// find a build file whose path has both a route group and a dynamic segment, e.g.
// /_next/static/chunks/app/%28site%29/dhamma/%5Bslug%5D/page-….js → 404, and the page breaks after
// loading. Put the brackets back before Next looks the file up.
export function middleware(req: NextRequest) {
  const raw = req.nextUrl.pathname;
  if (!/%2[89]/i.test(raw)) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = raw.replace(/%28/gi, "(").replace(/%29/gi, ")");
  return NextResponse.rewrite(url);
}

export const config = { matcher: ["/_next/static/:path*"] };
