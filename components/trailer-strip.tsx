"use client";

import { useState } from "react";

export type Trailer = { id: string; name: string };

/**
 * Official trailers from IGDB. Thumbnails only until clicked, so YouTube loads nothing (and sets no cookies)
 * until a reader chooses to watch. The player uses youtube-nocookie.com.
 */
export function TrailerStrip({ title, videos }: { title: string; videos: Trailer[] }) {
  const [playing, setPlaying] = useState<string | null>(null);
  if (!videos.length) return null;
  return (
    <section>
      <h2 className="text-2xl font-extrabold tracking-tight">Trailers</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((video) => (
          <figure key={video.id} className="min-w-0">
            <div className="relative aspect-video overflow-hidden rounded-md bg-black ring-1 ring-white/10">
              {playing === video.id ? (
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
                  title={`${title}: ${video.name}`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setPlaying(video.id)}
                  className="group absolute inset-0 h-full w-full"
                  aria-label={`Play ${video.name}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover opacity-85 transition group-hover:opacity-100"
                  />
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid size-14 place-items-center rounded-full bg-black/70 ring-2 ring-white/80 transition group-hover:scale-105">
                      <svg viewBox="0 0 24 24" className="ml-1 size-6 fill-white" aria-hidden>
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                  </span>
                </button>
              )}
            </div>
            <figcaption className="mt-1.5 truncate text-sm text-white/70">{video.name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
