import { NextResponse, type NextRequest } from "next/server";
import { giftGuideOpen } from "./lib/gift-guide";

/**
 * The gift guide is seasonal (Thanksgiving through Christmas). Out of season, send a real 307 to Free Games here:
 * a redirect inside the page streams as a 200, which Google would still index.
 */
export function middleware(request: NextRequest) {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" });
  if (!giftGuideOpen(today)) return NextResponse.redirect(new URL("/free-games", request.url), 307);
  return NextResponse.next();
}

export const config = { matcher: ["/gift-guide"] };
