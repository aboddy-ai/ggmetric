/**
 * Image loader for next/image. With Cloudflare Image Transformations turned on for ggmetric.com (dashboard: Images >
 * Transformations; set NEXT_PUBLIC_IMAGE_RESIZE=1), images are resized to the width the browser needs and served
 * as WebP/AVIF from Cloudflare's edge. Without it, the original URL is used, exactly as before.
 */
export default function cloudflareLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  if (process.env.NEXT_PUBLIC_IMAGE_RESIZE !== "1") return src;
  if (src.startsWith("data:") || src.endsWith(".svg")) return src;
  const options = `width=${width},quality=${quality ?? 80},format=auto,fit=scale-down`;
  return `/cdn-cgi/image/${options}/${src.startsWith("/") ? src.slice(1) : src}`;
}
