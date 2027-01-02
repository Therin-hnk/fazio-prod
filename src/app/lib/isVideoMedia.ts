const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogg|ogv)(?:[?#].*)?$/i;

export function isVideoMedia(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return VIDEO_EXT_RE.test(trimmed) || trimmed.startsWith('data:video/');
}
