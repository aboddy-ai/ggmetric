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

/** Short, simple clips of dogs and games. All allow embedding; one is picked at random each time. */
const DOG_VIDEOS = [
  { id: "9hixKlO_YBA", title: "This dog takes gaming too seriously" },
  { id: "IgrjU9wnieE", title: "Curious dog accidentally turns on the Xbox" },
  { id: "-lioP-I72rg", title: "Husky yells at his owner for playing video games" },
  { id: "ev4PZ9A_H18", title: "Gamer uses her dog's nose as an extra joystick" },
  { id: "j2Dig9BHZ74", title: "Don't bother the dog, he's playing video games" },
  { id: "GO2f1wtSv0Y", title: "Yorkie plays a video game" },
  { id: "dPuyagq27hs", title: "Dog throws a Hadouken" },
  { id: "6hHElT6zD-E", title: "Dog helps score a goal in Rocket League" },
  { id: "_3LRm36JXqc", title: "Rottweiler tries to turn on the TV with a PS4" },
];

const PING_JOKES = [
  "Your ping is too high. Kidding, it's ours. We're rubber-banding.",
  "We'd blame your ping, but we checked, and it's our server lagging.",
  "Ping: 999 ms. We're unplugging the router and plugging it back in.",
];

const SUGGESTIONS = [
  { href: "/rankings", label: "Rankings" },
  { href: "/calendar", label: "Calendar" },
  { href: "/free-games", label: "Free Games" },
];

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // Picked after mount so the server and browser never disagree.
  const [pick, setPick] = useState<{ video: (typeof DOG_VIDEOS)[number]; joke: string } | null>(null);
  useEffect(() => {
    setPick({
      video: DOG_VIDEOS[Math.floor(Math.random() * DOG_VIDEOS.length)],
      joke: PING_JOKES[Math.floor(Math.random() * PING_JOKES.length)],
    });
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-5 py-12">
      <div>
        <p className="font-mono text-[11px] tracking-[0.18em] text-white/45 uppercase">Connection lost</p>
        <h1 className="font-display mt-1 text-3xl font-extrabold md:text-4xl">Sorry, We&apos;re Having Issues</h1>
        <p className="mt-2 text-white/75">{pick?.joke ?? PING_JOKES[0]} Give it a second and try again.</p>
        <p className="mt-1 text-white/75">While we reconnect, here&apos;s a dog who games better than our servers.</p>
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
