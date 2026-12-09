"use client";

import { useEffect, useRef, useState } from "react";

/** Software renderers (SwiftShader, llvmpipe) can't hold 60 fps: keep the flat emblem there. */
function hasHardwareGPU(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}

/**
 * The Dragon emblem in 3D, extruded from the traced logo. It stays big and
 * comes down the page with the visitor (the layer around it is sticky), and
 * the brand panels slide over it.
 * - On scroll it drifts down a little and turns; the 3D only re-renders while moving.
 * - three.js loads on the first interaction (move, touch, scroll, key).
 * - Geometry is built in a worker. The flat emblem shows first and stays on
 *   weak devices or without WebGL. Everything is disposed on unmount.
 */
export default function DragonCanvas({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  // Drift: over the first screen, sink a little and grow, like it's following you down
  useEffect(() => {
    const el = host.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
      const e = 1 - Math.pow(1 - p, 3);
      el.style.transform = `translate3d(0, ${(e * 9).toFixed(2)}vh, 0) scale(${(1 + e * 0.1).toFixed(3)})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      el.style.transform = "";
    };
  }, []);

  // 3D
  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const weak = (nav.hardwareConcurrency ?? 8) <= 2 || (nav.deviceMemory ?? 8) <= 2 || nav.connection?.saveData;
    if (weak || typeof Worker === "undefined" || !hasHardwareGPU()) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    let teardown: (() => void) | null = null;

    const start = () =>
      import("./dragonScene")
        .then(({ mountDragon }) => mountDragon(el, { reduce, isCancelled: () => cancelled }))
        .then((t) => {
          if (!t) return;
          if (cancelled) return t();
          teardown = t;
          setReady(true);
        })
        .catch(() => {
          /* keep the flat emblem */
        });

    // Wakes on the visitor's first move, touch, scroll or key press, so the
    // page's first seconds stay light on phones.
    const events = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;
    let started = false;
    const wake = () => {
      if (started) return;
      started = true;
      events.forEach((ev) => window.removeEventListener(ev, wake));
      void start();
    };
    events.forEach((ev) => window.addEventListener(ev, wake, { passive: true, once: true }));

    return () => {
      cancelled = true;
      events.forEach((ev) => window.removeEventListener(ev, wake));
      teardown?.();
    };
  }, []);

  return (
    <div ref={host} className={className} data-ready={ready || undefined} aria-hidden="true">
      {/* Flat emblem: shows first, and stays if 3D can't run */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/dragon-emblem-3d.svg" alt="" width={871} height={987} fetchPriority="high" />
    </div>
  );
}
