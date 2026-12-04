"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DogGamerArt } from "@/components/dog-gamer-art";

type YTPlayer = { destroy: () => void };
type YTApi = {
  Player: new (
    el: HTMLElement,
    options: {
      videoId: string;
      host?: string;
      width?: string;
      height?: string;
      playerVars?: Record<string, number | string>;
      events?: { onReady?: (event: { target: { mute: () => void; playVideo: () => void } }) => void; onError?: () => void };
    },
  ) => YTPlayer;
};
type YTWindow = Window & { YT?: YTApi; onYouTubeIframeAPIReady?: () => void };

/** Loads YouTube's player API once. Resolves null if it can't load (blocked, offline). */
function loadYouTubeApi(): Promise<YTApi | null> {
  const w = window as YTWindow;
  if (w.YT?.Player) return Promise.resolve(w.YT);
  return new Promise((resolve) => {
    const previous = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(w.YT ?? null);
    };
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    }
  });
}

/**
 * Plays the picked dog video. Falls back to our own illustration when the video was removed,
 * blocks embedding (YouTube's onError), or the player hasn't loaded within 8 seconds.
 */
function DogVideo({ id, title }: { id: string; title: string }) {
  const slot = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let player: YTPlayer | null = null;
    let ready = false;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (!ready) setFailed(true);
    }, 8000);
    loadYouTubeApi().then((api) => {
      if (cancelled) return;
      if (!api || !slot.current) {
        setFailed(true);
        return;
      }
      player = new api.Player(slot.current, {
        videoId: id,
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        // Autoplay, muted (browsers only allow muted autoplay), looping.
        playerVars: { autoplay: 1, mute: 1, loop: 1, playlist: id, controls: 0, rel: 0, playsinline: 1, modestbranding: 1 },
        events: {
          onReady: (event) => {
            ready = true;
            event.target.mute();
            event.target.playVideo();
          },
          onError: () => setFailed(true),
        },
      });
    });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      player?.destroy();
    };
  }, [id]);

  if (failed) {
    return (
      <figure className="relative size-full">
        <DogGamerArt className="size-full" />
        <figcaption className="absolute inset-x-0 bottom-0 bg-black/60 px-3 py-1.5 text-center text-xs text-white/80">
          The video ran off too. Here&apos;s a good boy holding the controller instead.
        </figcaption>
      </figure>
    );
  }
  return (
    <div className="size-full" aria-label={title}>
      <div ref={slot} className="size-full" />
    </div>
  );
}

type Clip = { id: string; title: string; kind: "dog" | "smash" };

/** Short clips. All allow embedding; one is picked at random, and its kind picks the jokes. */
const CLIPS: Clip[] = [
  { id: "9hixKlO_YBA", title: "This dog takes gaming too seriously", kind: "dog" },
  { id: "IgrjU9wnieE", title: "Curious dog accidentally turns on the Xbox", kind: "dog" },
  { id: "-lioP-I72rg", title: "Husky yells at his owner for playing video games", kind: "dog" },
  { id: "ev4PZ9A_H18", title: "Gamer uses her dog's nose as an extra joystick", kind: "dog" },
  { id: "j2Dig9BHZ74", title: "Don't bother the dog, he's playing video games", kind: "dog" },
  { id: "GO2f1wtSv0Y", title: "Yorkie plays a video game", kind: "dog" },
  { id: "dPuyagq27hs", title: "Dog throws a Hadouken", kind: "dog" },
  { id: "6hHElT6zD-E", title: "Dog helps score a goal in Rocket League", kind: "dog" },
  { id: "_3LRm36JXqc", title: "Rottweiler tries to turn on the TV with a PS4", kind: "dog" },
  { id: "-5fuGKtUi8Q", title: "Guy destroys his brand new PS5", kind: "smash" },
  { id: "1RRVNZgEMW4", title: "Gamer smashes a faulty Xbox 360", kind: "smash" },
  { id: "FZ2faq1nUK4", title: "Guy breaks his TV with a thrown controller", kind: "smash" },
  { id: "ZA8XtCB8is4", title: "When you rage and break the controller", kind: "smash" },
];

const JOKES: Record<Clip["kind"], { line: string[]; lead: string[] }> = {
  dog: {
    line: [
      "Your ping is too high. Kidding, it's ours. We're rubber-banding.",
      "We'd blame your ping, but we checked, and it's our server lagging.",
      "Ping: 999 ms. We're unplugging the router and plugging it back in.",
    ],
    lead: [
      "While we reconnect, here's a dog who games better than our servers.",
      "Our server is a good boy, but not a smart one. Here's one who is.",
    ],
  },
  smash: {
    line: [
      "Our server took one look at your request and did this.",
      "We asked the database nicely. Then we tried the method below.",
      "Your ping is fine. Our patience with the server is not.",
    ],
    lead: [
      "Live footage of our server room right now:",
      "Our IT department, reacting to this error:",
      "How we're fixing it (please don't try this at home):",
    ],
  },
};

const pickOne = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

const SUGGESTIONS = [
  { href: "/rankings", label: "Rankings" },
  { href: "/calendar", label: "Calendar" },
  { href: "/free-games", label: "Free Games" },
];

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // Picked after mount so the server and browser never disagree.
  const [pick, setPick] = useState<{ video: Clip; line: string; lead: string } | null>(null);
  useEffect(() => {
    const video = pickOne(CLIPS);
    setPick({ video, line: pickOne(JOKES[video.kind].line), lead: pickOne(JOKES[video.kind].lead) });
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-5 py-12">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] text-white/45 uppercase">Connection lost</p>
        <h1 className="font-display mt-1 text-3xl font-extrabold md:text-4xl">Sorry, We&apos;re Having Issues</h1>
        <p className="mt-2 text-white/75">{pick?.line ?? JOKES.dog.line[0]} Give it a second and try again.</p>
        {pick ? <p className="mt-1 text-white/75">{pick.lead}</p> : null}
      </div>

      <div className="aspect-video w-full overflow-hidden rounded-lg bg-black ring-1 ring-white/10">
        {pick ? <DogVideo key={pick.video.id} id={pick.video.id} title={pick.video.title} /> : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition hover:brightness-110"
        >
          Try Again
        </button>
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? window.history.back() : window.location.assign("/"))}
          className="rounded-md bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/15"
        >
          Go Back
        </button>
        <Link href="/" className="rounded-md bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/15">
          Home
        </Link>
      </div>

      <div>
        <p className="font-mono text-[10px] tracking-[0.16em] text-white/45 uppercase">Or try one of these</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SUGGESTIONS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-1 text-sm font-semibold text-[#5ee08a] ring-1 ring-[#5ee08a]/40 transition hover:bg-[#5ee08a]/10"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      {error.digest ? <p className="text-[11px] text-white/30">Error code {error.digest}</p> : null}
    </section>
  );
}
