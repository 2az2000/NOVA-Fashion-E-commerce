import { getImageProps } from "next/image";

const DESKTOP = { src: "/assets/images/hero/hero-poster_desktop.jpg", width: 2400, height: 1350 };
const MOBILE = { src: "/assets/images/hero/hero-poster_mobile.jpg", width: 1080, height: 1920 };

/**
 * Static fallback of the live scene, rendered from the same scene by the studio pipeline
 * (docs/3D_PIPELINE.md §7). Art-directed by aspect ratio with <picture>. Decorative: the hero
 * carries an sr-only scene description.
 */
export function HeroPoster() {
  const common = { alt: "", sizes: "100vw", quality: 90 } as const;
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({ ...common, ...DESKTOP });
  const {
    props: { srcSet: mobileSrcSet, ...imgProps },
  } = getImageProps({ ...common, ...MOBILE });

  return (
    <picture>
      <source media="(min-aspect-ratio: 9/10)" srcSet={desktopSrcSet} />
      <source srcSet={mobileSrcSet} />
      {/* Props come from getImageProps — the documented art-direction pattern. */}
      <img {...imgProps} alt="" loading="eager" className="size-full object-cover" />
    </picture>
  );
}
