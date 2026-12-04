import type { Metadata } from "next";
import Link from "next/link";
import { PrivacyChoicesLink } from "@/components/consent-banner";
import { LegalPage, LegalSection } from "@/components/legal-page";
import { CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/contact";
import { pageMeta } from "@/lib/search";

export const metadata: Metadata = pageMeta({
  title: "Privacy Policy · GGMetric",
  description: "What GGMetric collects, why, who we share it with, and how to opt out.",
  path: "/privacy",
});

const choice = "inline font-semibold text-[#5ee08a] hover:underline";

function Contact() {
  return CONTACT_EMAIL ? (
    <a href={`mailto:${CONTACT_EMAIL}`} className={choice}>
      {CONTACT_EMAIL}
    </a>
  ) : (
    <span>the contact address we&apos;ll post here</span>
  );
}

export default function PrivacyPage() {
  return (
    <LegalPage
      kicker="Privacy"
      title="Privacy Policy"
      updated={LEGAL_UPDATED}
      intro={
        <p>
          The short version: GGMetric has no accounts, no ads and nothing to buy. We use Google Analytics to see what people
          read, a cookie to keep reader votes fair, and we count clicks on our store links. We don&apos;t sell your data. You
          can turn analytics off anytime with <PrivacyChoicesLink className={choice} />.
        </p>
      }
    >
      <LegalSection id="who" title="Who We Are">
        <p>
          GGMetric (ggmetric.com) is an independent website based in Texas, USA, that scores video games before and after
          launch. &quot;We&quot; and &quot;us&quot; mean GGMetric.
        </p>
      </LegalSection>

      <LegalSection id="collect" title="What We Collect">
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <strong className="text-white">Analytics.</strong> Google Analytics (through Google Tag Manager) records the pages
            you view, how you got here, your device and browser, your general location (city or region, worked out from your
            IP address), and actions like clicking a &quot;Get It Free&quot; button. It uses cookies whose names start with
            <code className="mx-1 rounded bg-white/10 px-1">_ga</code>.
          </li>
          <li>
            <strong className="text-white">Your Call votes.</strong> When you vote on a game, we store your pick with a random
            ID kept in a cookie (<code className="rounded bg-white/10 px-1">gg_voter</code>) so you can change your vote and see
            your record. To stop one network from flooding a vote, we also store a one-way, salted fingerprint of your IP
            address, not the address itself.
          </li>
          <li>
            <strong className="text-white">Store link clicks.</strong> Links that start with ggmetric.com/go/ count one click
            for that game that day, then send you to the store. Nothing about you is saved with that count.
          </li>
          <li>
            <strong className="text-white">Kept only in your browser.</strong> Calendar notes, the free games you mark as
            claimed, and your privacy choice (the <code className="rounded bg-white/10 px-1">gg_consent</code> cookie) stay on
            your device. We never receive them.
          </li>
          <li>
            <strong className="text-white">Server logs.</strong> Our host, Cloudflare, sees standard request details (IP
            address, browser, time) to deliver the site and block attacks.
          </li>
        </ul>
        <p>We don&apos;t collect names, email addresses, passwords or payment details, and we don&apos;t run ads.</p>
      </LegalSection>

      <LegalSection id="use" title="How We Use It">
        <ul className="ml-5 list-disc space-y-2">
          <li>To run the site and keep it secure.</li>
          <li>To see which pages and features people use, so we know what to build next.</li>
          <li>To keep Your Call fair (one vote per reader per game).</li>
          <li>To know which store links get used, and later to get credit from stores we partner with.</li>
        </ul>
      </LegalSection>

      <LegalSection id="share" title="Who We Share It With">
        <p>
          We don&apos;t sell personal information, and we don&apos;t share it for targeted advertising. We use these service
          providers, who handle data for us under their own privacy terms:
        </p>
        <ul className="ml-5 list-disc space-y-2">
          <li>Google (Analytics and Tag Manager)</li>
          <li>Cloudflare (hosting, security and delivery)</li>
          <li>Neon (our database)</li>
          <li>GitHub (our code and scheduled jobs)</li>
        </ul>
        <p>We may also share information if the law requires it, or to protect the site and its readers.</p>
      </LegalSection>

      <LegalSection id="affiliates" title="Store Links and Affiliates">
        <p>
          We link games to the stores that sell them, like Epic, Xbox, PlayStation, Steam and Nintendo. Some of those links may
          become affiliate links, which means we may earn a commission if you buy something, at no extra cost to you. It never
          changes a score. When you click through, the store may set its own cookies and its privacy policy applies from there.
          Links we send through ggmetric.com/go/ add tags (like utm_source=ggmetric) so the store can see the visit came from
          us.
        </p>
      </LegalSection>

      <LegalSection id="choices" title="Your Choices">
        <ul className="ml-5 list-disc space-y-2">
          <li>
            Turn analytics off (or back on) anytime with <PrivacyChoicesLink className={choice} />, also in the footer of every
            page. Opting out stops Google Analytics in this browser and clears its cookies.
          </li>
          <li>
            We honor Global Privacy Control. If your browser sends it, we treat that as an opt-out automatically.
          </li>
          <li>
            Google also offers a browser add-on that blocks Google Analytics on every site:{" "}
            <a href="https://tools.google.com/dlpage/gaoptout" className={choice} rel="noopener" target="_blank">
              tools.google.com/dlpage/gaoptout
            </a>
            .
          </li>
          <li>Clearing your cookies and site data removes your voter ID, notes and choices from this browser.</li>
        </ul>
      </LegalSection>

      <LegalSection id="rights" title="Your Rights">
        <p>
          Depending on where you live (including California, Texas and other US states), you can ask what we hold about you,
          ask us to correct or delete it, and opt out of any sale or targeted-advertising sharing (we do neither). Because we
          don&apos;t have accounts, most of what we hold is tied only to a random ID, so include your voter ID if you can (your
          browser&apos;s cookie for ggmetric.com). Send requests to <Contact />. We won&apos;t treat you differently for using
          these rights.
        </p>
      </LegalSection>

      <LegalSection id="kids" title="Children">
        <p>
          GGMetric isn&apos;t aimed at children under 13, and we don&apos;t knowingly collect their personal information. If you
          think a child has sent us something, contact us and we&apos;ll delete it.
        </p>
      </LegalSection>

      <LegalSection id="retention" title="How Long We Keep It">
        <p>
          Google Analytics keeps detailed event data for no more than 14 months. Votes stay as part of the public crowd record for each game. Click
          counts are totals with nothing personal attached, and we keep them.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="Changes and Contact">
        <p>
          If we change this policy, we&apos;ll update the date at the top. Questions or requests: <Contact />. See also our{" "}
          <Link href="/terms" className={choice}>
            Terms of Use
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
