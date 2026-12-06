import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { getLegacyRedirect } from "./lib/route-contract";

const handleI18nRouting = createMiddleware(routing);
export default function proxy(request: NextRequest) {
  const redirect = getLegacyRedirect(request.nextUrl.pathname);
  if (redirect) {
    const url = request.nextUrl.clone();
    url.pathname = redirect;
    return NextResponse.redirect(url, 308);
  }
  return handleI18nRouting(request);
}
export const config = {
  matcher: "/((?!api|static|.*\\..*|_next|magical-app).*)",
};
