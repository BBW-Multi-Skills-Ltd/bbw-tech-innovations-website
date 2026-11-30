/**
 * An admin-uploaded Cloudinary image at the size it's shown: Cloudinary picks
 * the format (AVIF/WebP where the browser takes it) and quality, and never
 * scales it up. Other URLs, and Cloudinary URLs that already carry
 * transformations, are returned as they are.
 */
export function sizedImage(url: string, width: number): string
export function sizedImage(url: string | null | undefined, width: number): string | null | undefined
export function sizedImage(url: string | null | undefined, width: number) {
  if (!url) return url
  const match = url.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/)
  if (!match) return url
  // Already transformed (e.g. "f_auto,…/" or "w_400/"): leave it.
  if (/^[a-z]{1,3}_[^/]*\//.test(match[2]) && !/^v\d+\//.test(match[2])) return url
  return `${match[1]}f_auto,q_auto,c_limit,w_${width}/${match[2]}`
}
