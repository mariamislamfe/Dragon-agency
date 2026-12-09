/**
 * The 3D dragon scene. Loaded on demand by DragonCanvas; geometry is built in
 * a worker from a simplified trace (dragon-emblem-3d.svg: ~40k vertices on
 * phones), so this file only sets up the renderer, lights and interaction.
 */
import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";

type Built = { pos: Float32Array; normal: Float32Array; groups: { start: number; count: number; materialIndex: number }[]; size: number };

function buildInWorker(d: string, curveSegments: number): Promise<Built> {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL("./dragon.worker.ts", import.meta.url), { type: "module" });
    w.onmessage = (e: MessageEvent<Built>) => {
      resolve(e.data);
      w.terminate();
    };
    w.onerror = (e) => {
      reject(e);
      w.terminate();
    };
    w.postMessage({ d, curveSegments });
  });
}

export async function mountDragon(el: HTMLElement, opts: { reduce: boolean; isCancelled: () => boolean }): Promise<(() => void) | null> {
  const { reduce, isCancelled } = opts;

  const svg = await fetch("/brand/dragon-emblem-3d.svg").then((r) => r.text());
  const d = svg.match(/ d="([^"]+)"/)?.[1];
  if (!d || isCancelled()) return null;

  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const built = await buildInWorker(d, small ? 3 : 4);
  if (isCancelled()) return null;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: !small, alpha: true, powerPreference: "high-performance" });
  } catch {
    return null; // no WebGL: the flat emblem stays
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  el.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(built.pos, 3));
  geo.setAttribute("normal", new BufferAttribute(built.normal, 3));
  for (const g of built.groups) geo.addGroup(g.start, g.count, g.materialIndex);

  const face = new MeshStandardMaterial({ color: 0xfbf7ef, roughness: 0.3, metalness: 0.05, emissive: 0x2a2622, emissiveIntensity: 0.35 });
  const side = new MeshStandardMaterial({ color: 0x141010, roughness: 0.35, metalness: 0.5 });
  const mesh = new Mesh(geo, [face, side]);
  const k = 3.6 / built.size;
  mesh.scale.set(k, -k, k); // SVG y points down

  const pivot = new Group();
  pivot.add(mesh);
  scene.add(pivot);

  // Warm key from the front, red from behind for the rim, soft fill
  scene.add(new HemisphereLight(0xfff6ea, 0x3a0d0d, 1.1));
  const key = new DirectionalLight(0xfff4e6, 3.2);
  key.position.set(3, 4, 6);
  scene.add(key);
  const rim = new PointLight(0xffc21a, 60, 20);
  rim.position.set(-4, -1, -3);
  scene.add(rim);
  const fill = new DirectionalLight(0x9fb4ff, 0.4);
  fill.position.set(-5, 2, 3);
  scene.add(fill);

  const target = { x: 0, y: 0 };
  const cur = reduce ? { x: 0, y: 0 } : { x: 0.35, y: -1.1 }; // intro: turned away, swings in
  let scrollTilt = 0;
  let raf = 0;
  let visible = true;

  const frame = () => {
    raf = 0;
    // swings left and right as the visitor scrolls, always coming back to face them
    const tx = target.x + Math.sin(scrollTilt * 1.3) * 0.22;
    const ty = target.y + Math.sin(scrollTilt * 0.9) * 0.85;
    const ease = reduce ? 1 : 0.06;
    cur.x += (tx - cur.x) * ease;
    cur.y += (ty - cur.y) * ease;
    pivot.rotation.set(cur.x, cur.y, 0);
    renderer.render(scene, camera);
    // render on demand: keep going only while it's still settling
    if (Math.abs(tx - cur.x) + Math.abs(ty - cur.y) > 0.0006 && visible) raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (!raf && visible) raf = requestAnimationFrame(frame);
  };

  const resize = () => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    kick();
  };
  const onPointer = (e: PointerEvent) => {
    if (reduce || e.pointerType === "touch") return;
    target.y = (e.clientX / window.innerWidth - 0.5) * 0.7;
    target.x = (e.clientY / window.innerHeight - 0.5) * 0.35;
    kick();
  };
  const onScroll = () => {
    if (reduce) return;
    scrollTilt = window.scrollY / window.innerHeight;
    kick();
  };

  const ro = new ResizeObserver(resize);
  ro.observe(el);
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible) kick();
  });
  io.observe(el);
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  resize();

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("scroll", onScroll);
    geo.dispose();
    face.dispose();
    side.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}
