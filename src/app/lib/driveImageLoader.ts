'use client';

export default function driveImageLoader({ src }: { src: string }) {
  if (!src) return '';

  // Support direct URLs (Cloudflare R2, S3, CDN, local paths, data URIs)
  if (
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    src.startsWith('/') ||
    src.startsWith('data:')
  ) {
    return src;
  }

  // Backward compatibility for existing Google Drive file IDs in the database
  return `https://lh3.googleusercontent.com/d/${src}`;
}
