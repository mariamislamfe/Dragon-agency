/**
 * The DRAGON wordmark, traced from the logo: DR in red, AGON in white on dark
 * backgrounds (onDark) or in ink black on the white site.
 * Served as one cached SVG file instead of inlining the paths on every page.
 */
export default function Wordmark({ className, title = "Dragon", eager = false, onDark = false }: { className?: string; title?: string; eager?: boolean; onDark?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={onDark ? "/brand/dragon-wordmark.svg" : "/brand/dragon-wordmark-ink.svg"}
      alt={title}
      width={1259}
      height={174}
      className={className}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding="async"
    />
  );
}
