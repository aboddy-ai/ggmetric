/**
 * Image loader for next/image. With Cloudflare Image Transformations turned on for ggmetric.com (dashboard: Images >
 * Transformations; set NEXT_PUBLIC_IMAGE_RESIZE=1), images are resized to the width the browser needs and served
 * as WebP/AVIF from Cloudflare's edge. Without it, hosts that resize on their own (Microsoft Store, PlayStation)
 * are asked for the needed width, and everything else is used as-is.
 */
export default function cloudflareLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  if (src.startsWith("data:") || src.endsWith(".svg")) return src;
  if (process.env.NEXT_PUBLIC_IMAGE_RESIZE === "1") {
    const options = `width=${width},quality=${quality ?? 80},format=auto,fit=scale-down`;
    return `/cdn-cgi/image/${options}/${src.startsWith("/") ? src.slice(1) : src}`;
  }
  if (
    /^https:\/\/(store-images\.s-microsoft\.com|image\.api\.playstation\.com)\//.test(
      src,
    ) &&
    !/[?&]w=/.test(src)
  ) {
    return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
  }
  return src;
}
