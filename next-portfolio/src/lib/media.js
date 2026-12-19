// A resized copy of an image for use as a video poster, so phones don't
// download full-size frames. Sanity images use the CDN; local ones go
// through Next.js's image optimizer.
export function posterUrl(src, width = 828) {
  if (!src) return undefined;
  if (src.startsWith("https://cdn.sanity.io/")) {
    return `${src}?w=${width}&q=70&auto=format&fit=max`;
  }
  if (src.startsWith("/")) {
    return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
  }
  return src;
}
