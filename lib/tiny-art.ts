/**
 * A small version of a game image, for places where it's shown blurred (the hero backdrop, the GG mark, the
 * favicon). Blurred, a 200px image looks the same as the original, which can be several hundred KB. Uses each
 * host's own resizing; images from other hosts are returned as-is.
 */
export function tinyArt(url: string): string {
  // Steam keeps a pre-blurred 192px copy next to each library hero.
  if (/steamstatic\.com\/.*\/library_hero\.jpg$/.test(url))
    return url.replace(/library_hero\.jpg$/, "library_hero_blur.jpg");
  // Newer Steam apps keep a 300x450 capsule next to the 600x900 _2x one, in the same hashed folder.
  if (/steamstatic\.com\/.*\/library_capsule_2x\.jpg(\?.*)?$/.test(url))
    return url.replace(/library_capsule_2x\.jpg/, "library_capsule.jpg");
  // IGDB sizes are part of the path.
  if (/images\.igdb\.com\/igdb\/image\/upload\/t_[a-z0-9_]+\//.test(url))
    return url.replace(/\/t_[a-z0-9_]+\//, "/t_cover_small/");
  // Microsoft Store and PlayStation take a width parameter.
  if (
    /^https:\/\/(store-images\.s-microsoft\.com|image\.api\.playstation\.com)\//.test(
      url,
    )
  ) {
    const bare = url.replace(/([?&])w=\d+&?/, "$1").replace(/[?&]$/, "");
    return `${bare}${bare.includes("?") ? "&" : "?"}w=200`;
  }
  return url;
}
