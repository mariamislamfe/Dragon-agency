"use client";

import { useEffect, useRef } from "react";

/** Pauses the wall's drift while it's off screen, so it costs nothing there. */
export default function WallMotion() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const wall = ref.current?.parentElement;
    if (!wall) return;
    const io = new IntersectionObserver(([e]) => wall.toggleAttribute("data-paused", !e.isIntersecting));
    io.observe(wall);
    return () => io.disconnect();
  }, []);
  return <span ref={ref} hidden />;
}
