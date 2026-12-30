/**
 * The DRAGON wordmark, traced from the logo (DR in red, AGON in white).
 * Served as one cached SVG file instead of inlining the paths on every page.
 */
export default function Wordmark({ className, title = "Dragon", eager = false, full = false }: { className?: string; title?: string; eager?: boolean; /** with "Marketing Agency" under it, as in the logo */ full?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={full ? "/brand/dragon-name-2.svg" : "/brand/dragon-wordmark-2.svg"}
      alt={title}
      width={1259}
      height={full ? 340 : 174}
      className={className}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding="async"
    />
  );
}
