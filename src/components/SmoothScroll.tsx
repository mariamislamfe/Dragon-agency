"use client";

import { useEffect } from "react";

/** Gentle smooth scrolling on desktop. Off for reduced motion and touch screens. */
export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (matchMedia("(pointer: coarse)").matches) return;

    let destroyed = false;
    let cleanup = () => {};

    import("lenis").then(({ default: Lenis }) => {
      if (destroyed) return;
      const lenis = new Lenis({ duration: 1.1, autoRaf: true, anchors: { offset: -72 } });
      cleanup = () => lenis.destroy();
    });

    return () => {
      destroyed = true;
      cleanup();
    };
  }, []);

  return null;
}
