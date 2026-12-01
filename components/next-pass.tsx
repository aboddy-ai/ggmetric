"use client";

import { useEffect, useState } from "react";
import { formatChicago } from "@/lib/format";

export function NextPassLine({ nextRunAt }: { nextRunAt: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const when = formatChicago(nextRunAt);
  const remaining = now == null ? null : new Date(nextRunAt).getTime() - now;
  const sentence =
    remaining == null
      ? `The next pass is ${when}.`
      : remaining <= 0
        ? `The next pass is ${when}, and it is due.`
        : `The next pass is ${when}, in ${formatRemaining(remaining)}.`;

  return <p className="mt-3 text-sm leading-6 text-white/55">{sentence}</p>;
}

function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} ${days === 1 ? "day" : "days"}`);
  if (hours > 0 || days > 0) parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
  if (minutes > 0 || hours > 0 || days > 0) parts.push(`${minutes} ${minutes === 1 ? "minute" : "minutes"}`);
  parts.push(`${seconds} ${seconds === 1 ? "second" : "seconds"}`);
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`;
}
