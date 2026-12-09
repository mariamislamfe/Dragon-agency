/**
 * The DRAGON wordmark, traced from the logo (DR in red, AGON in paper white).
 * Served as one cached SVG file instead of inlining the paths on every page.
 */
export default function Wordmark({ className, title = "Dragon", eager = false }: { className?: string; title?: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/dragon-wordmark.svg"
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
