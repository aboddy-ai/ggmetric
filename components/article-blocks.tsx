import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { ArticlePoll } from "@/components/article-poll";
import { GameArt } from "@/components/game-art";
import { StudioMark } from "@/components/studio-mark";
import { parseInline, type ArticleBlock } from "@/lib/articles";

function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((part, index) => {
        if (part.kind === "bold") return <strong key={index}>{part.text}</strong>;
        if (part.kind === "link") {
          const external = part.href.startsWith("https://");
          return external ? (
            <a key={index} href={part.href} target="_blank" rel="noopener" className="font-semibold text-[#5ee08a] hover:underline">
              {part.text}
            </a>
          ) : (
            <Link key={index} href={part.href} className="font-semibold text-[#5ee08a] hover:underline">
              {part.text}
            </Link>
          );
        }
        return <span key={index}>{part.text}</span>;
      })}
    </>
  );
}

const CALLOUT: Record<"info" | "warn" | "hot", string> = {
  info: "border-[#4aa3ff]/40 bg-[#4aa3ff]/10",
  warn: "border-[#f5c451]/40 bg-[#f5c451]/10",
  hot: "border-[#ff5c6c]/40 bg-[#ff5c6c]/10",
};

const VERDICT: Record<"true" | "false" | "unproven" | "mixed", { label: string; tone: string }> = {
  true: { label: "True", tone: "bg-[#5ee08a]/20 text-[#5ee08a]" },
  false: { label: "False", tone: "bg-[#ff5c6c]/20 text-[#ff5c6c]" },
  unproven: { label: "Unproven", tone: "bg-white/10 text-white/70" },
  mixed: { label: "Mixed", tone: "bg-[#f5c451]/20 text-[#f5c451]" },
};

function SourceLink({ url }: { url?: string }) {
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener" className="ml-1 text-[11px] font-semibold text-[#5ee08a] hover:underline">
      Source
    </a>
  );
}

export function ArticleBlocks({ blocks, polls, games }: { blocks: ArticleBlock[]; polls: Record<string, number[]>; games: Record<string, string> }) {
  return (
    <div className="flex flex-col gap-5 text-[17px] leading-8 text-white/85">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "p":
            return (
              <p key={index}>
                <Inline text={block.text} />
              </p>
            );
          case "h2":
            return (
              <h2 key={index} className="font-display mt-4 text-2xl font-extrabold tracking-tight text-white">
                {block.text}
              </h2>
            );
          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag
                key={index}
                start={block.ordered ? block.start : undefined}
                className={`flex flex-col gap-2 pl-6 ${block.ordered ? "list-decimal" : "list-disc"} marker:text-[#5ee08a]`}
              >
                {block.items.map((item) => (
                  <li key={item}>
                    <Inline text={item} />
                  </li>
                ))}
              </Tag>
            );
          }
          case "quote":
            return (
              <blockquote key={index} className="border-l-4 border-[#5ee08a] pl-4 text-xl font-semibold text-white">
                “{block.text}”
                <footer className="mt-1 text-sm font-normal text-white/55">
                  {block.who}
                  <SourceLink url={block.url} />
                </footer>
              </blockquote>
            );
          case "callout":
            return (
              <aside key={index} className={`rounded-lg border p-4 text-base leading-7 ${CALLOUT[block.tone]}`}>
                <p className="font-extrabold text-white">{block.title}</p>
                <p className="mt-1">
                  <Inline text={block.text} />
                </p>
              </aside>
            );
          case "stats":
            return (
              <div key={index} className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {block.items.map((item) => (
                  <div key={item.label} className="rounded-lg bg-white/5 p-3 ring-1 ring-white/10">
                    <p className="font-display text-3xl font-extrabold text-[#5ee08a]">{item.value}</p>
                    <p className="mt-1 text-xs leading-snug text-white/65">
                      {item.label}
                      <SourceLink url={item.url} />
                    </p>
                  </div>
                ))}
              </div>
            );
          case "timeline":
            return (
              <ol key={index} className="relative ml-2 flex flex-col gap-4 border-l border-white/15 pl-5">
                {block.items.map((item) => (
                  <li key={item.date + item.text} className="relative text-base leading-7">
                    <span aria-hidden className="absolute top-2 -left-[26px] size-2.5 rounded-full bg-[#5ee08a]" />
                    <span className="font-mono text-xs font-bold tracking-wide text-[#5ee08a] uppercase">{item.date}</span>
                    <p>
                      {item.text}
                      <SourceLink url={item.url} />
                    </p>
                  </li>
                ))}
              </ol>
            );
          case "checklist":
            return (
              <section key={index} className="rounded-lg border border-white/10 bg-[#141414] p-5">
                <h3 className="text-lg font-extrabold text-white">{block.title}</h3>
                <ul className="mt-3 flex flex-col gap-3">
                  {block.items.map((item) => (
                    <li key={item.text} className="flex gap-3 text-base leading-6">
                      {item.hit ? (
                        <XCircle className="mt-0.5 size-5 shrink-0 text-[#ff5c6c]" aria-label="Red flag" />
                      ) : (
                        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#5ee08a]" aria-label="Not a red flag" />
                      )}
                      <span>
                        <span className="font-semibold text-white">{item.text}</span>
                        {item.note ? <span className="block text-sm text-white/60">{item.note}</span> : null}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          case "game":
            return (
              <Link
                key={index}
                href={`/games/${block.slug}`}
                className="flex items-center gap-4 rounded-lg bg-white/5 p-3 ring-1 ring-white/10 transition hover:ring-[#5ee08a]/60"
              >
                <GameArt slug={block.slug} title={games[block.slug] ?? block.slug} className="w-20 shrink-0 shadow-none" />
                <span className="min-w-0">
                  <span className="block font-extrabold text-white">{games[block.slug] ?? block.slug}</span>
                  {block.note ? <span className="block text-sm leading-6 text-white/65">{block.note}</span> : null}
                  <span className="mt-1 block text-xs font-semibold text-[#5ee08a]">See its Flop Risk →</span>
                </span>
              </Link>
            );
          case "studio":
            return (
              <Link
                key={index}
                href={`/studios/${block.slug}`}
                className="flex items-center gap-4 rounded-lg bg-white/5 p-3 ring-1 ring-white/10 transition hover:ring-[#5ee08a]/60"
              >
                <StudioMark slug={block.slug} name={block.slug} className="h-6 w-40" />
                {block.note ? <span className="text-sm text-white/65">{block.note}</span> : null}
              </Link>
            );
          case "poll":
            return <ArticlePoll key={index} id={block.id} question={block.question} options={block.options} initial={polls[block.id] ?? block.options.map(() => 0)} />;
          case "youtube":
            return (
              <div key={index} className="aspect-video overflow-hidden rounded-lg ring-1 ring-white/10">
                <iframe
                  className="size-full"
                  src={`https://www.youtube-nocookie.com/embed/${block.id}?rel=0`}
                  title={block.title}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            );
          case "image":
            return (
              <figure
                key={index}
                className={
                  block.portrait
                    ? "mx-auto w-64 overflow-hidden rounded-lg ring-1 ring-white/10 sm:w-72 md:w-80"
                    : "overflow-hidden rounded-lg ring-1 ring-white/10"
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- our own static SVG art */}
                <img
                  src={block.src}
                  alt={block.alt}
                  loading="lazy"
                  width={block.portrait ? 900 : undefined}
                  height={block.portrait ? 1200 : undefined}
                  className={
                    block.portrait
                      ? "block aspect-[3/4] h-auto w-full bg-[#0d0d0d] object-cover"
                      : "block h-auto w-full bg-[#0d0d0d]"
                  }
                />
                {block.caption ? <figcaption className="bg-[#141414] px-3 py-2 text-xs leading-5 text-white/60">{block.caption}</figcaption> : null}
              </figure>
            );
          case "factcheck":
            return (
              <div key={index} className="flex flex-col gap-3">
                {block.items.map((item) => (
                  <div key={item.claim} className="rounded-lg bg-white/5 p-4 ring-1 ring-white/10">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded px-2 py-0.5 text-xs font-extrabold tracking-wide uppercase ${VERDICT[item.verdict].tone}`}>
                        {VERDICT[item.verdict].label}
                      </span>
                      <span className="font-semibold text-white">{item.claim}</span>
                    </div>
                    <p className="mt-1 text-base leading-7 text-white/70">
                      {item.note}
                      <SourceLink url={item.url} />
                    </p>
                  </div>
                ))}
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
