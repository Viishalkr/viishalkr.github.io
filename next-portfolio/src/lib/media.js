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

// The films in public/reel come in two formats with the same cut. HEVC needs
// about half the data, so it goes to every browser that says it can play it.
export function filmUrl(path) {
  const hevc = document.createElement("video").canPlayType('video/mp4; codecs="hvc1.1.6.L123.B0"');
  return hevc === "probably" ? path.replace(".mp4", "-hevc.mp4") : path;
}
