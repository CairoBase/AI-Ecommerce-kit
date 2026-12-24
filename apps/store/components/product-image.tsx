import { getImageProps } from "next/image";

/** Sends each screen a picture of a suitable size, in WebP. Adds no JavaScript to the page. */
export function ProductImage({ src, alt = "", sizes, first }: { src: string | null; alt?: string; sizes: string; first?: boolean }) {
  if (!src) return null;
  const { props } = getImageProps({
    src,
    alt,
    sizes,
    width: 640,
    height: 640,
    // Pictures on other sites are linked as they are, so this server never fetches unknown addresses.
    unoptimized: !src.startsWith("/"),
    ...(first ? { loading: "eager", fetchPriority: "high" } : {}),
  });
  return <img {...props} alt={alt} />;
}
