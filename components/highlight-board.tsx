"use client";

import { useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Ban,
  Clock,
  Cpu,
  Eye,
  Flag,
  Flame,
  Handshake,
  History,
  Layers,
  Newspaper,
  PenLine,
  Power,
  Rocket,
  RotateCcw,
  ScrollText,
  ShieldAlert,
  ShoppingCart,
  Star,
  TrendingUp,
  UserMinus,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { CiteControl } from "@/components/cite-control";
import { GameArt } from "@/components/game-art";
import { StudioMark } from "@/components/studio-mark";
import { buttonVariants } from "@/components/ui/button";
import { HIGHLIGHT_ARTICLES } from "@/lib/article-highlight-map";
import {
  articleHref,
  PURPOSE_LABEL,
  type ArticlePurpose,
} from "@/lib/articles";
import { citationLine } from "@/lib/citation";
import { formatPrecision } from "@/lib/format";
import { highlightBelongsToStudio, highlightSentence } from "@/lib/highlights";
import type { SourceView } from "@/lib/queries";
import { SourceLine } from "./source-groups";

const SPEC_TYPES = [
  "departure",
  "delay",
  "layoffs",
  "acquisition",
  "reveal",
  "launch",
  "review",
  "patch",
  "controversy",
  "breakout",
];

const TYPE_LABEL: Record<string, string> = {
  departure: "Departure",
  delay: "Delay",
  layoffs: "Layoffs",
  acquisition: "Acquisition",
  reveal: "Reveal",
  launch: "Launch",
  review: "Review",
  patch: "Patch",
  controversy: "Controversy",
  breakout: "Breakout",
  founding: "Founding",
  restart: "Restart",
  shutdown: "Shutdown",
  cancellation: "Cancelled",
  revival: "Revived",
  baseline: "Baseline",
  rename: "Rename",
  engine: "Engine",
  policy: "Policy",
  restructure: "Restructure",
  article: "Article",
  // Demand signals (pre-order charts, analyst estimates): context on the page, never a red flag.
  preorders: "Pre-Orders",
  // Third-party curator flag (DEI Detected / Sweet Baby Inc detected): shown for readers, never scored.
  dei_flag: "DEI Flag",
};

const TYPE_ICON: Record<string, LucideIcon> = {
  departure: UserMinus,
  delay: Clock,
  layoffs: Users,
  acquisition: Handshake,
  reveal: Eye,
  launch: Rocket,
  review: Star,
  patch: Wrench,
  controversy: Flame,
  breakout: TrendingUp,
  founding: Flag,
  restart: RotateCcw,
  shutdown: Power,
  cancellation: Ban,
  revival: RotateCcw,
  baseline: History,
  rename: PenLine,
  engine: Cpu,
  policy: ScrollText,
  restructure: Layers,
  article: Newspaper,
  preorders: ShoppingCart,
  dei_flag: ShieldAlert,
};

const TYPE_CLASS: Record<string, string> = {
  departure: "text-violet-300",
  delay: "text-mixed",
  layoffs: "text-flop",
  acquisition: "text-sky-300",
  reveal: "text-teal-200",
  preorders: "text-hit",
  dei_flag: "text-mixed",
  launch: "text-hit",
  review: "text-[var(--gold)]",
  patch: "text-muted-foreground",
  controversy: "text-[#5ee08a]",
  breakout: "text-[#ffb547]",
  restart: "text-violet-200",
  shutdown: "text-flop",
  cancellation: "text-flop",
  revival: "text-hit",
  baseline: "text-muted-foreground",
  article: "text-[#5ee08a]",
};

export type HighlightRow = {
  id: string;
  type: string;
  date: string | null;
  date_precision: string;
  headline: string;
  summary: string | null;
  status: string;
  impact: number | null;
  game_slug: string | null;
  game_title: string | null;
  event_studio_slug: string | null;
  event_studio_name: string | null;
  game_studio_slug: string | null;
  game_studio_name: string | null;
  /** True when the linked game's stored phase is cancelled. */
  game_cancelled?: boolean;
  sources: SourceView[];
  /** Set on article rows mixed into the feed (type "article"). */
  article?: { slug: string; purpose: ArticlePurpose; author: string };
  /** An article whose facts created or linked this highlight (lib/article-read-more.ts). */
  read_more?: { slug: string; title: string };
};

export type HighlightContext = {
  hideGameSlug?: string;
  hideStudioSlug?: string;
};

function labelFor(type: string) {
  if (type.startsWith("article:")) {
    const purpose = type.slice("article:".length) as ArticlePurpose;
    return `Article: ${PURPOSE_LABEL[purpose] ?? purpose}`;
  }
  return TYPE_LABEL[type] ?? type.replaceAll("_", " ");
}

function rowLabel(row: HighlightRow) {
  return row.article
    ? `Article · ${PURPOSE_LABEL[row.article.purpose]}`
    : labelFor(row.type);
}

function impactText(impact: number) {
  const rounded = Math.round(impact * 10) / 10;
  return rounded > 0 ? `▲ +${rounded}` : `▼ ${rounded}`;
}

function studioOf(row: HighlightRow) {
  if (row.game_studio_slug && row.game_studio_slug !== row.event_studio_slug) {
    return {
      slug: row.game_studio_slug,
      name: row.game_studio_name ?? row.game_studio_slug,
    };
  }
  return {
    slug: row.event_studio_slug,
    name: row.event_studio_name,
  };
}

export function HighlightBoard({
  rows,
  types,
  games,
  studios,
  filters,
  showFilters = true,
  context,
  showSummary = false,
  preview,
  showCount = false,
}: {
  rows: HighlightRow[];
  types: string[];
  games: { slug: string; title: string }[];
  studios: { slug: string; name: string }[];
  filters: {
    type: string;
    game: string;
    studio: string;
    impact: string;
    sort: string;
  };
  showFilters?: boolean;
  context?: HighlightContext;
  showSummary?: boolean;
  /** Studio pages show this many rows, then a button for the rest. */
  preview?: number;
  showCount?: boolean;
}) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [studio, setStudio] = useState(filters.studio);
  useEffect(() => {
    setStudio(filters.studio);
  }, [filters.studio]);
  const visible = showFilters
    ? rows.filter((row) => highlightBelongsToStudio(row, studio))
    : rows;
  const shown =
    preview != null && !expanded ? visible.slice(0, preview) : visible;
  const hidden = visible.length - shown.length;
  const typeOptions = [
    ...new Set([
      ...SPEC_TYPES,
      ...types.filter((type) => !type.startsWith("article")),
    ]),
  ];
  const articleTypes = types.filter((type) => type.startsWith("article"));
  const groups: { label: string; rows: HighlightRow[] }[] = [];
  for (const row of shown) {
    const label = formatPrecision(row.date, row.date_precision);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.rows.push(row);
    else groups.push({ label, rows: [row] });
  }

  function chooseStudio(value: string) {
    setStudio(value);
    const params = new URLSearchParams(window.location.search);
    if (!value || value === "all") params.delete("studio");
    else params.set("studio", value);
    const qs = params.toString();
    router.replace(qs ? `/highlights?${qs}` : "/highlights", { scroll: false });
  }

  return (
    <div className="flex flex-col gap-4">
      {showCount ? (
        <p className="text-sm text-muted-foreground">
          {visible.length} rows. Impact is blank where the case file did not
          assign a score change.
        </p>
      ) : null}
      <form
        className={`${showFilters ? "grid" : "hidden"} grid-cols-2 gap-2 rounded-md bg-card p-3 ring-1 ring-white/10 md:grid-cols-6`}
        action="/highlights"
      >
        <Filter label="Type" name="type" value={filters.type}>
          <option value="all">All types</option>
          {articleTypes.length ? (
            <optgroup label="Articles">
              {articleTypes.map((type) => (
                <option key={type} value={type}>
                  {type === "article" ? "All articles" : labelFor(type)}
                </option>
              ))}
            </optgroup>
          ) : null}
          <optgroup label="Events">
            {typeOptions.map((type) => (
              <option key={type} value={type}>
                {labelFor(type)}
              </option>
            ))}
          </optgroup>
        </Filter>
        <Filter label="Game" name="game" value={filters.game}>
          <option value="all">All games</option>
          {games.map((game) => (
            <option key={game.slug} value={game.slug}>
              {game.title}
            </option>
          ))}
        </Filter>
        <Filter
          label="Studio"
          name="studio"
          value={studio}
          onChange={chooseStudio}
        >
          <option value="all">All studios</option>
          {studios.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </Filter>
        <Filter label="Impact" name="impact" value={filters.impact}>
          <option value="all">Any impact</option>
          <option value="scored">Has a score impact</option>
          <option value="unscored">No score impact</option>
        </Filter>
        <Filter label="Sort" name="sort" value={filters.sort}>
          <option value="date">Date</option>
          <option value="impact">Impact</option>
        </Filter>
        <div className="flex items-end gap-2">
          <button type="submit" className={buttonVariants()}>
            Filter
          </button>
          <Link
            href="/highlights"
            className={buttonVariants({ variant: "outline" })}
          >
            Clear
          </Link>
        </div>
      </form>

      {visible.length === 0 ? (
        <div className="rounded-md border border-dashed border-border px-4 py-12 text-center">
          <p className="text-xl font-bold">No highlights match these filters</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {filters.impact === "scored"
              ? "The case files did not attach a score delta to any event, so “Has a score impact” is empty on purpose."
              : "Nothing in the seeded case files matches this combination."}
          </p>
          <Link
            href="/highlights"
            className={`${buttonVariants({ variant: "outline" })} mt-4`}
          >
            Show every highlight
          </Link>
        </div>
      ) : (
        <div className="flex flex-col">
          {groups.map((group) => (
            <section key={group.label}>
              <h3 className="sticky top-14 z-20 border-b border-white/10 bg-background/95 px-1 py-2 text-[11px] font-semibold tracking-[0.16em] text-[#5ee08a] uppercase backdrop-blur">
                {group.label}
              </h3>
              {group.rows.map((row) => (
                <FeedItem
                  key={row.id}
                  row={row}
                  context={context}
                  showSummary={showSummary}
                />
              ))}
            </section>
          ))}
          {hidden > 0 ? (
            <button
              type="button"
              className={`${buttonVariants()} mt-4`}
              onClick={() => setExpanded(true)}
            >
              View more
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}

function Filter({
  label,
  name,
  value,
  onChange,
  children,
}: {
  label: string;
  name: string;
  value: string;
  onChange?: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs text-muted-foreground">
      {label}
      <select
        name={name}
        value={onChange ? value : undefined}
        defaultValue={onChange ? undefined : value}
        onChange={
          onChange
            ? (event: ChangeEvent<HTMLSelectElement>) =>
                onChange(event.target.value)
            : undefined
        }
        className="h-8 rounded-sm border border-input bg-background px-2 text-sm text-foreground"
      >
        {children}
      </select>
    </label>
  );
}

function FeedItem({
  row,
  context,
  showSummary,
}: {
  row: HighlightRow;
  context?: HighlightContext;
  showSummary: boolean;
}) {
  const Icon = TYPE_ICON[row.type] ?? Flag;
  const tone = TYPE_CLASS[row.type] ?? "text-foreground";
  const studio = studioOf(row);
  const showGame = Boolean(
    row.game_slug && row.game_slug !== context?.hideGameSlug,
  );
  const showStudio = Boolean(
    studio.slug && studio.slug !== context?.hideStudioSlug,
  );
  const isArticle = Boolean(row.article);
  const href = row.article
    ? articleHref(row.article.slug)
    : row.game_slug
      ? `/games/${row.game_slug}`
      : studio.slug
        ? `/studios/${studio.slug}`
        : null;
  const citePath = row.article
    ? articleHref(row.article.slug)
    : row.game_slug
      ? `/games/${row.game_slug}#e-${row.id}`
      : `/highlights#e-${row.id}`;
  const citeWhen = row.date
    ? formatPrecision(row.date, row.date_precision)
    : "date not set";
  const sentence = highlightSentence(row.headline, row.summary);
  const article = isArticle
    ? undefined
    : (row.read_more ?? HIGHLIGHT_ARTICLES[row.id]);
  const showBody =
    (showSummary || isArticle) &&
    sentence.length > 0 &&
    sentence !== row.headline.trim();
  const headline = href ? (
    <Link href={href} className="font-semibold hover:text-[#5ee08a]">
      {row.headline}
    </Link>
  ) : (
    <span className="font-semibold">{row.headline}</span>
  );

  return (
    <article
      id={`e-${row.id}`}
      className="flex gap-3 border-b border-white/10 py-3"
    >
      <span
        className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-full ${isArticle ? "bg-[#5ee08a]/15" : "bg-white/5"} ${tone}`}
        title={rowLabel(row)}
      >
        <Icon className="size-4" aria-hidden />
        <span className="sr-only">{rowLabel(row)}</span>
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="leading-snug">{headline}</p>
          {row.impact != null ? (
            <span
              className={`shrink-0 font-mono text-xs ${row.impact > 0 ? "text-flop" : "text-hit"}`}
            >
              {impactText(row.impact)}
            </span>
          ) : null}
        </div>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] font-semibold tracking-wide uppercase">
          <span className="text-white/45">
            {row.date
              ? formatPrecision(row.date, row.date_precision)
              : "Date not set"}
          </span>
          <span className={tone}>{rowLabel(row)}</span>
          {row.article ? (
            <span className="text-white/45">By {row.article.author}</span>
          ) : null}
        </p>
        {showGame || showStudio ? (
          <div className="mt-2 flex flex-wrap items-center gap-3">
            {showGame && row.game_slug ? (
              <Link
                href={`/games/${row.game_slug}`}
                className="flex items-center gap-2 hover:text-[#5ee08a]"
              >
                <GameArt
                  slug={row.game_slug}
                  title={row.game_title ?? row.game_slug}
                  className="w-11 shadow-none"
                  cancelled={row.game_cancelled === true}
                />
                <span className="text-sm">{row.game_title}</span>
              </Link>
            ) : null}
            {showStudio && studio.slug ? (
              <Link
                href={`/studios/${studio.slug}`}
                className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground hover:text-[#5ee08a]"
              >
                <StudioMark
                  slug={studio.slug}
                  name={studio.name}
                  className="h-4 w-36 max-w-full"
                />
              </Link>
            ) : null}
          </div>
        ) : null}
        {showBody ? (
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/70">
            {sentence}
          </p>
        ) : null}
        {isArticle && href ? (
          <Link
            href={href}
            className="mt-1 inline-block text-xs font-bold text-[#5ee08a] hover:underline"
          >
            Read the Article →
          </Link>
        ) : null}
        {article ? (
          <Link
            href={articleHref(article.slug)}
            className="mt-1 inline-block text-xs font-bold text-[#5ee08a] hover:underline"
          >
            Read More: {article.title} →
          </Link>
        ) : null}
        <CiteControl
          path={citePath}
          citation={citationLine({ subject: row.headline, detail: citeWhen })}
          compact
        />
        {row.summary ||
        row.sources.length > 0 ||
        (row.status && row.status !== "confirmed") ? (
          <details className="mt-2">
            <summary className="cursor-pointer text-xs font-semibold text-[#5ee08a]">
              {row.sources.length > 0
                ? `Sources (${row.sources.length})`
                : "More"}
            </summary>
            {row.summary ? (
              <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
                {row.summary}
              </p>
            ) : null}
            {row.status && row.status !== "confirmed" ? (
              <p className="mt-2 text-xs tracking-wide text-muted-foreground uppercase">
                {row.status}
              </p>
            ) : null}
            {row.sources.length > 0 ? (
              <ul className="mt-2 max-w-md">
                {row.sources.map((source) => (
                  <SourceLine key={source.id} source={source} />
                ))}
              </ul>
            ) : null}
          </details>
        ) : null}
      </div>
    </article>
  );
}
