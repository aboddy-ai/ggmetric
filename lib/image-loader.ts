/**
 * Image loader for next/image. With Cloudflare Image Transformations turned on for ggmetric.com (dashboard: Images >
 * Transformations; set NEXT_PUBLIC_IMAGE_RESIZE=1), images are resized to the width the browser needs and served
 * as WebP/AVIF from Cloudflare's edge. Without it, hosts that resize on their own (Microsoft Store, PlayStation)
 * are asked for the needed width, and everything else is used as-is.
 */
import optimized from "./optimized-art.json";

type Optimized = { base?: string; widths?: number[]; svg?: string };
const OPTIMIZED = optimized as Record<string, Optimized>;

/**
 * Our own covers and studio logos: the GitHub Action (scripts/optimize-images.mjs) keeps resized WebP copies in
 * public/<folder>/opt/. Pick the smallest copy at least as wide as the slot; anything not optimized yet falls back
 * to the original file.
 */
export function optimizedLocal(src: string, width: number): string | null {
  const entry = OPTIMIZED[src.split("?")[0]];
  if (!entry) return null;
  if (entry.svg) return entry.svg;
  if (!entry.base || !entry.widths?.length) return null;
  const pick = entry.widths.find((w) => w >= width) ?? entry.widths[entry.widths.length - 1];
  return `${entry.base}-${pick}.webp`;
}

export default function cloudflareLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  if (src.startsWith("data:")) return src;
  if (src.startsWith("/covers/") || src.startsWith("/logos/")) {
    const local = optimizedLocal(src, width);
    if (local) return local;
  }
  if (src.endsWith(".svg")) return src;
  if (process.env.NEXT_PUBLIC_IMAGE_RESIZE === "1") {
    const options = `width=${width},quality=${quality ?? 80},format=auto,fit=scale-down`;
    return `/cdn-cgi/image/${options}/${src.startsWith("/") ? src.slice(1) : src}`;
  }
  // Steam's hashed asset folders hold a 300x450 capsule beside the 600x900 one: use it for small slots.
  if (
    width <= 384 &&
    /steamstatic\.com\/.*\/library_capsule_2x\.jpg(\?.*)?$/.test(src)
  ) {
    return src.replace(/library_capsule_2x\.jpg/, "library_capsule.jpg");
  }
  // IGDB serves WebP at the same path, and a 569px screenshot is enough for small slots (68KB JPEG vs 24KB WebP).
  if (/^https:\/\/images\.igdb\.com\/igdb\/image\/upload\/t_[a-z0-9_]+\/[^/]+\.jpg$/.test(src)) {
    const shot = width <= 640 ? src.replace(/\/t_(screenshot_big|screenshot_huge|720p|1080p)\//, "/t_screenshot_med/") : src;
    return shot.replace(/\.jpg$/, ".webp");
  }
  if (
    /^https:\/\/(store-images\.s-microsoft\.com|image\.api\.playstation\.com)\//.test(
      src,
    )
  ) {
    // Covers are often stored with a fixed ?w=600; swap it for the width this slot needs (an 80px row cover was
    // downloading the 600px image).
    const bare = src.replace(/([?&])w=\d+&?/, "$1").replace(/[?&]$/, "");
    return `${bare}${bare.includes("?") ? "&" : "?"}w=${width}`;
  }
  return src;
}
