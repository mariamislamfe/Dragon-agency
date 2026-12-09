/// <reference lib="webworker" />
/**
 * Builds the extruded dragon off the main thread, so the page stays responsive
 * while the 3D model is prepared. Receives the emblem's SVG path data, returns
 * position/normal arrays and material groups.
 */
import { ExtrudeGeometry, ShapePath } from "three";

type In = { d: string; curveSegments: number };

self.onmessage = (e: MessageEvent<In>) => {
  const { d, curveSegments } = e.data;

  // The traced path only uses absolute M, L and C commands.
  const tok = d.match(/[MLC]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? [];
  const sp = new ShapePath();
  let i = 0;
  let cmd = "";
  const n = () => parseFloat(tok[i++]);
  while (i < tok.length) {
    if (/^[MLC]$/i.test(tok[i])) cmd = tok[i++].toUpperCase();
    if (cmd === "M") {
      sp.moveTo(n(), n());
      cmd = "L";
    } else if (cmd === "L") sp.lineTo(n(), n());
    else if (cmd === "C") sp.bezierCurveTo(n(), n(), n(), n(), n(), n());
    else i++;
  }
  // The emblem is 22 separate white islands (the black lines between them are gaps), no holes.
  const shapes = sp.toShapes();
  const geo = new ExtrudeGeometry(shapes, {
    depth: 70,
    bevelEnabled: true,
    bevelThickness: 10,
    bevelSize: 5,
    bevelSegments: 2,
    curveSegments,
  });
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const cx = (bb.min.x + bb.max.x) / 2;
  const cy = (bb.min.y + bb.max.y) / 2;
  const cz = (bb.min.z + bb.max.z) / 2;
  geo.translate(-cx, -cy, -cz);

  const pos = geo.getAttribute("position").array as Float32Array;
  const normal = geo.getAttribute("normal").array as Float32Array;
  const size = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y);
  const groups = geo.groups.map((g) => ({ start: g.start, count: g.count, materialIndex: g.materialIndex ?? 0 }));

  (self as unknown as Worker).postMessage({ pos, normal, groups, size }, [pos.buffer, normal.buffer]);
};
