export default function driveImageLoader({ src }: { src: string }) {
  if (!src) return '';

  if (
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    src.startsWith('/') ||
    src.startsWith('data:')
  ) {
    return src;
  }

  return `https://lh3.googleusercontent.com/d/${src}`;
}
