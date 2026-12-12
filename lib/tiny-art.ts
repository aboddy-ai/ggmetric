/**
 * A small version of a game image, for places where it's shown blurred (the hero backdrop, the GG mark, the
 * favicon). Blurred, a 200px image looks the same as the original, which can be several hundred KB. Uses each
 * host's own resizing; images from other hosts are returned as-is.
 */
export function tinyArt(url: string): string {
  // Steam keeps a pre-blurred 192px copy next to each library hero.
  if (/steamstatic\.com\/.*\/library_hero\.jpg$/.test(url))
    return url.replace(/library_hero\.jpg$/, "library_hero_blur.jpg");
  // IGDB sizes are part of the path.
  if (/images\.igdb\.com\/igdb\/image\/upload\/t_[a-z0-9_]+\//.test(url))
    return url.replace(/\/t_[a-z0-9_]+\//, "/t_cover_small/");
  // Microsoft Store and PlayStation take a width parameter.
  if (
    /^https:\/\/(store-images\.s-microsoft\.com|image\.api\.playstation\.com)\//.test(
      url,
    )
  )
    return `${url}${url.includes("?") ? "&" : "?"}w=200`;
  return url;
}
