'use client';

import { getImageProps } from 'next/image';

export const HERO_BLUR_DATA_URL =
  'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QBMRXhpZgAATU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAIKADAAQAAAABAAAAEgAAAAD/7QA4UGhvdG9zaG9wIDMuMAA4QklNBAQAAAAAAAA4QklNBCUAAAAAABDUHYzZjwCyBOmACZjs+EJ+/8AAEQgAEgAgAwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/bAEMABwcHBwcHDAcHDBEMDAwRFxEREREXHhcXFxcXHiQeHh4eHh4kJCQkJCQkJCsrKysrKzIyMjIyODg4ODg4ODg4OP/bAEMBCQkJDg0OGQ0NGTsoISg7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O//dAAQAAv/aAAwDAQACEQMRAD8A8PNq6jLDFRm3Nei3VhZt1RsnnMfzD+eapx6XaSLuilHH3gwwR9c8V5ax8bXZzNnAtCRTfLrvJNLtNvLLn6//AFqpNpcEeN4Xn3Gfx5rWOMixcx//0PG0lkRgVYjgHg1spNL5afO3Lc8msIfeH0FbKfcT/erxaxyEM8ji5kIY5HTnpWNvchssT+Na8/8Ax8S/jWMOjVpS2Ej/2Q==';

interface HeroPhotoBackgroundProps {
  /** Whether subtle breathing scale animation is enabled (disabled in LITE / reduced motion) */
  animated: boolean;
}

/**
 * Full-bleed LCP hero background using Next.js getImageProps + <picture>.
 * Browser strictly downloads ONE image:
 *  - mobile (<640px): 960px hero-grass-mobile.jpg (104 KB raw, AVIF/WebP served by Next.js)
 *  - desktop (>=640px): 1920px hero-grass.jpg (234 KB raw, AVIF/WebP served by Next.js)
 * Anchored center-bottom so vivid dew-covered grass stays visible and dark misty sky stays on top.
 */
export function HeroPhotoBackground({ animated }: HeroPhotoBackgroundProps) {
  const common = {
    alt: 'Dark misty meadow at golden hour with dew-covered grass',
    fill: true,
    priority: true,
    sizes: '100vw',
    quality: 80,
  };

  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({ ...common, src: '/images/hero-grass.jpg' });

  const {
    props: { srcSet: mobileSrcSet, ...rest },
  } = getImageProps({ ...common, src: '/images/hero-grass-mobile.jpg' });

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 h-full w-full bg-[#06130b] bg-cover bg-bottom"
      style={{ backgroundImage: `url("${HERO_BLUR_DATA_URL}")` }}
    >
      <picture className={animated ? 'hero-breath block h-full w-full' : 'block h-full w-full'}>
        <source media="(min-width: 640px)" srcSet={desktopSrcSet} />
        <source media="(max-width: 639px)" srcSet={mobileSrcSet} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          {...rest}
          alt={common.alt}
          className="h-full w-full object-cover object-[center_88%] sm:object-bottom"
          fetchPriority="high"
        />
      </picture>
    </div>
  );
}
