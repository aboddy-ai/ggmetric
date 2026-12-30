"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Hit = {
  kind: "game" | "studio" | "article" | "hype";
  title: string;
  href: string;
  meta: string;
  image: string | null;
};

const KIND_LABEL: Record<Hit["kind"], string> = {
  game: "Game",
  studio: "Studio",
  article: "Article",
  hype: "Hype Check",
};

/** A search field with a typeahead dropdown; Enter opens the full results page. */
export function SearchBox({
  initial = "",
  autoFocus = false,
  onDone,
}: {
  initial?: string;
  autoFocus?: boolean;
  onDone?: () => void;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  const [hits, setHits] = useState<Hit[]>([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) input.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setHits([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`, {
        signal: controller.signal,
      })
        .then((response) => response.json() as Promise<{ hits: Hit[] }>)
        .then((data) => {
          setHits(data.hits);
          setActive(-1);
        })
        .catch(() => undefined);
    }, 150);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  const go = (href: string) => {
    setOpen(false);
    onDone?.();
    router.push(href);
  };

  const submit = () => {
    if (active >= 0 && hits[active]) return go(hits[active].href);
    if (q.trim().length >= 2) go(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div className="relative w-full">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="flex h-11 items-center gap-2 rounded-lg border border-white/15 bg-[#141414] px-3 focus-within:border-[#5ee08a]"
      >
        <Search className="size-4 shrink-0 text-white/50" aria-hidden />
        <input
          ref={input}
          value={q}
          onChange={(event) => {
            setQ(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActive((i) => Math.min(hits.length - 1, i + 1));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActive((i) => Math.max(-1, i - 1));
            } else if (event.key === "Escape") {
              setOpen(false);
              onDone?.();
            }
          }}
          placeholder="Search games, studios, articles"
          aria-label="Search GGMetric"
          className="h-full min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-white/35"
        />
        {q ? (
          <button
            type="button"
            onClick={() => setQ("")}
            aria-label="Clear search"
            className="text-white/50 hover:text-white"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </form>
      {open && hits.length > 0 ? (
        <ul
          role="listbox"
          className="absolute inset-x-0 top-full z-50 mt-1 max-h-[60dvh] overflow-y-auto rounded-lg bg-[#141414] p-1 shadow-2xl ring-1 ring-white/10"
        >
          {hits.map((hit, index) => (
            <li
              key={`${hit.kind}-${hit.href}`}
              role="option"
              aria-selected={index === active}
            >
              <Link
                href={hit.href}
                onClick={() => {
                  setOpen(false);
                  onDone?.();
                }}
                className={`flex items-center gap-3 rounded-md px-2 py-1.5 ${index === active ? "bg-white/10" : "hover:bg-white/[0.06]"}`}
              >
                {hit.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={hit.image}
                    alt=""
                    className="h-10 w-8 shrink-0 rounded object-cover"
                    loading="lazy"
                  />
                ) : (
                  <span className="grid h-10 w-8 shrink-0 place-items-center rounded bg-white/5 text-sm font-bold text-white/40">
                    {hit.title.slice(0, 1)}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-white">
                    {hit.title}
                  </span>
                  <span className="block truncate text-xs text-white/50">
                    <span className="font-semibold text-[#5ee08a]">
                      {KIND_LABEL[hit.kind]}
                    </span>{" "}
                    · {hit.meta.replace(/^(Game|Studio) · /, "")}
                  </span>
                </span>
              </Link>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => go(`/search?q=${encodeURIComponent(q.trim())}`)}
              className="w-full rounded-md px-2 py-2 text-left text-sm font-semibold text-[#5ee08a] hover:bg-white/[0.06]"
            >
              See all results for &ldquo;{q.trim()}&rdquo; →
            </button>
          </li>
        </ul>
      ) : null}
    </div>
  );
}

/** The magnifier in the nav: opens a search bar across the top of the page. */
export function SearchButton() {
  const [open, setOpen] = useState(false);
  // The panel drops in under the header so the nav stays visible and usable while searching.
  const [top, setTop] = useState(56);
  useEffect(() => {
    if (!open) return;
    const measure = () =>
      setTop(
        Math.round(
          document.querySelector("header")?.getBoundingClientRect().bottom ??
            56,
        ),
      );
    measure();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("resize", measure);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close search" : "Search"}
        aria-expanded={open}
        className={`group relative grid h-9 place-items-center rounded-md px-2 transition hover:bg-white/10 hover:text-white ${
          open ? "bg-white/10 text-white" : "text-white/70"
        }`}
      >
        {open ? (
          <X className="size-5" aria-hidden />
        ) : (
          <Search className="size-5" aria-hidden />
        )}
        <span className="pointer-events-none absolute top-full left-1/2 z-40 mt-2 -translate-x-1/2 rounded-sm bg-white px-2 py-1 text-[11px] font-semibold whitespace-nowrap text-black opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-visible:opacity-100">
          {open ? "Close" : "Search"}
        </span>
      </button>
      {/* Portal: the header's backdrop blur would otherwise trap these fixed layers inside it. */}
      {open && typeof document !== "undefined"
        ? createPortal(
            <>
              <div
                className="fixed inset-x-0 bottom-0 z-40 bg-black/60 backdrop-blur-sm"
                style={{ top }}
                onClick={() => setOpen(false)}
              />
              <div
                className="fixed inset-x-0 z-50 border-b border-white/10 bg-black/95 shadow-2xl"
                style={{ top }}
              >
                <div className="mx-auto w-full max-w-3xl px-3 py-3 sm:px-4">
                  <SearchBox autoFocus onDone={() => setOpen(false)} />
                </div>
              </div>
            </>,
            document.body,
          )
        : null}
    </>
  );
}
