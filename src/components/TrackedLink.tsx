"use client";

import { trackContact } from "./Pixels";

/** A link that reports a "Contact" event to the tracking pixels when clicked. */
export default function TrackedLink({
  href,
  event,
  className,
  external,
  children,
}: {
  href: string;
  event: string;
  className?: string;
  external?: boolean;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className={className}
      onClick={() => trackContact(event)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
