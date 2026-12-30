import type { Metadata } from "next";
import Script from "next/script";
import { IBM_Plex_Mono, Outfit } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { ConsentBanner } from "@/components/consent-banner";
import { HashScroll } from "@/components/hash-scroll";
import { SiteHeader } from "@/components/site-header";
import { loadDbCovers, loadedLogos } from "@/lib/db-covers";
import { siteOrigin, FEED_ALTERNATE, ROBOTS_PREVIEW } from "@/lib/search";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: "GGMetric",
  description: "Studio health scores from announcement to lock. Lower Flop Risk is safer.",
  openGraph: { siteName: "GGMetric", type: "website" },
  twitter: { card: "summary" },
  robots: { index: true, follow: true, ...ROBOTS_PREVIEW },
  alternates: { types: FEED_ALTERNATE },
};

export const dynamic = "force-dynamic";

const OPT_OUT_SCRIPT = `window.__GG_GA_ID=${JSON.stringify(process.env.NEXT_PUBLIC_GA_ID ?? "")};window.__GG_OPTOUT=/(?:^|; )gg_consent=out/.test(document.cookie)||navigator.globalPrivacyControl===true;`;

// Google Tag Manager. GA4 and any other tags are configured inside the GTM container.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
// GA4 is loaded directly. Do not also add a GA4 tag inside GTM, or every visit counts twice.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const covers = await loadDbCovers();
  const coverScript = `window.__GG_COVERS=${JSON.stringify(covers).replace(/</g, "\\u003c")};window.__GG_LOGOS=${JSON.stringify(loadedLogos()).replace(/</g, "\\u003c")};`;
  return (
    <html lang="en" className={`dark ${outfit.variable} ${mono.variable} overflow-x-clip`}>
      <body suppressHydrationWarning className="flex min-h-screen flex-col overflow-x-clip antialiased">
        <script dangerouslySetInnerHTML={{ __html: coverScript }} />
        {/* Opted out (cookie) or Global Privacy Control: analytics never start. */}
        <script dangerouslySetInnerHTML={{ __html: OPT_OUT_SCRIPT }} />
        {GA_ID ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;var o=window.__GG_OPTOUT;gtag('consent','default',{analytics_storage:o?'denied':'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});if(o){window['ga-disable-${GA_ID}']=true;}gtag('js',new Date());gtag('config','${GA_ID}');`}
            </Script>
          </>
        ) : null}
        {GTM_ID ? (
          <>
            <Script id="gtm" strategy="afterInteractive">
              {`if(!window.__GG_OPTOUT)(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
            </Script>
            <noscript>
              <iframe
                src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
                height="0"
                width="0"
                style={{ display: "none", visibility: "hidden" }}
              />
            </noscript>
          </>
        ) : null}
        <SiteHeader />
        {/* min-height keeps the footer below the fold while a page streams in, so it doesn't jump. */}
        <main className="mx-auto min-h-[100svh] w-full max-w-7xl flex-1 px-4 py-6">{children}</main>
        <SiteFooter />
        <HashScroll />
        <ConsentBanner />
      </body>
    </html>
  );
}
