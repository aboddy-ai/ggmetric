import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/legal-page";
import { CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/contact";
import { pageMeta } from "@/lib/search";

export const metadata: Metadata = pageMeta({
  title: "Terms of Use · GGMetric",
  description: "The rules for using GGMetric: what our scores are and aren't, fair voting, store links and affiliates.",
  path: "/terms",
});

const link = "font-semibold text-[#5ee08a] hover:underline";

export default function TermsPage() {
  return (
    <LegalPage
      kicker="Terms"
      title="Terms of Use"
      updated={LEGAL_UPDATED}
      intro={<p>By using ggmetric.com, you agree to these terms. If you don&apos;t agree, please don&apos;t use the site.</p>}
    >
      <LegalSection id="what" title="What GGMetric Is">
        <p>
          GGMetric scores video games from public information: studio history, news, reviews, player numbers and sales
          signals. Flop Risk, our calls, Final Flop Scores, bands and awards are our analysis and opinion. They aren&apos;t
          guarantees, they aren&apos;t facts about any company, and they aren&apos;t financial or investment advice. Don&apos;t
          buy or sell stocks based on them.
        </p>
        <p>
          We&apos;re independent. We aren&apos;t affiliated with or endorsed by any publisher, studio or platform, including
          Microsoft, Sony, Nintendo, Valve or Epic. Game names, covers and logos belong to their owners and appear here only
          to identify the games.
        </p>
      </LegalSection>

      <LegalSection id="accuracy" title="Accuracy">
        <p>
          We work to get things right, but data can be late, incomplete or wrong. We don&apos;t quietly edit a score after the
          fact; mistakes are fixed in the open on our{" "}
          <Link href="/methodology#corrections" className={link}>
            corrections
          </Link>{" "}
          list. Release dates, prices and free-game offers are set by others and can change without notice.
        </p>
      </LegalSection>

      <LegalSection id="your-call" title="Your Call Voting">
        <p>
          One vote per reader per game. Don&apos;t use bots, scripts, multiple browsers or other tricks to stuff the vote. We may
          remove votes that look automated or abusive, and limit votes from a single network.
        </p>
      </LegalSection>

      <LegalSection id="use" title="Using the Site">
        <ul className="ml-5 list-disc space-y-2">
          <li>Don&apos;t attack, overload or try to break into the site.</li>
          <li>Don&apos;t scrape it in a way that slows it down or ignores our robots.txt.</li>
          <li>Reading the RSS feed and sharing links is welcome.</li>
        </ul>
      </LegalSection>

      <LegalSection id="content" title="Our Content">
        <p>
          The site&apos;s text, scores, charts and design are owned by GGMetric. You&apos;re welcome to link to any page and to
          quote short bits with credit and a link back. Please don&apos;t copy whole pages or republish our data as your own.
        </p>
      </LegalSection>

      <LegalSection id="links" title="Store Links, Affiliates and Free Games">
        <p>
          We link to stores like Epic, Xbox, PlayStation, Steam and Nintendo. Some links may be affiliate links, which means
          we may earn a commission if you buy something, at no extra cost to you. Commissions never change a score. Purchases
          happen on the store&apos;s site, under the store&apos;s terms, prices and refund rules; we don&apos;t sell anything and
          can&apos;t help with orders. Free games are offered by the store (for example, Epic&apos;s weekly giveaway); we only
          point to them and can&apos;t promise an offer is still running.
        </p>
      </LegalSection>

      <LegalSection id="privacy" title="Privacy">
        <p>
          How we handle data is in our{" "}
          <Link href="/privacy" className={link}>
            Privacy Policy
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection id="warranty" title="No Warranty and Limits">
        <p>
          The site is provided &quot;as is&quot; without warranties of any kind. To the fullest extent the law allows, GGMetric
          isn&apos;t liable for any loss or damage from using the site, relying on its scores, or using a third-party site we
          link to.
        </p>
      </LegalSection>

      <LegalSection id="law" title="Changes and Governing Law">
        <p>
          We may update these terms; the date at the top shows the latest version, and using the site after a change means you
          accept it. These terms are governed by the laws of the State of Texas, USA.
          {CONTACT_EMAIL ? (
            <>
              {" "}Questions:{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
                {CONTACT_EMAIL}
              </a>
              .
            </>
          ) : null}
        </p>
      </LegalSection>
    </LegalPage>
  );
}
