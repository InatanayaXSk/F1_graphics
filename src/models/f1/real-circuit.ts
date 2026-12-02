import { CIRCUITS, type CircuitKey } from "@/data/circuits";
import { type Track } from "./lap-track";
import type { Circuit, Segment } from "@/data/aero";

type Point = [number, number];
/** Arc-length sampling preserves the shape, including short chicanes and the hairpin. */
function resample(points: Point[], count: number): { points: Point[]; length: number } {
  const distances = [0];
  for (let i = 1; i <= points.length; i++) {
    const a = points[i - 1], b = points[i % points.length];
    distances.push(distances[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const length = distances[points.length];
  let segment = 0;
  return { length, points: Array.from({ length: count }, (_, i) => {
    const s = i * length / count;
    while (segment < points.length - 1 && distances[segment + 1] < s) segment++;
    const a = points[segment], b = points[(segment + 1) % points.length];
    const f = (s - distances[segment]) / Math.max(1e-9, distances[segment + 1] - distances[segment]);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }) };
}

const cache = new Map<CircuitKey, Track>();
export function buildCircuitTrack(id: CircuitKey): Track {
  const cached = cache.get(id);
  if (cached) return cached;
  const circuit = CIRCUITS[id];
  const origin = circuit.coordinates[0];
  const rad = Math.PI / 180, earth = 6371008.8;
  const coordinates = circuit.coordinates.slice(0, -1);
  // Monaco's source starts near the casino; move the lap origin to the main straight.
  if (id === "monaco") {
    const line = coordinates.findIndex(([lng, lat]) => lng === 7.421341 && lat === 43.734614);
    if (line > 0) coordinates.push(...coordinates.splice(0, line));
  }
  const points: Point[] = coordinates.map(([lng, lat]) => [
    (lng - origin[0]) * rad * earth * Math.cos(origin[1] * rad),
    (lat - origin[1]) * rad * earth,
  ]);
  const count = Math.ceil(circuit.length / 2);
  const raw = resample(points, count).points;
  // A small circular filter removes digitization kinks without cutting across corners.
  const smooth: Point[] = raw.map((_, i) => {
    const p: Point = [0, 0];
    const weights = [1, 4, 6, 4, 1];
    for (let j = -2; j <= 2; j++) {
      const q = raw[(i + j + count) % count], w = weights[j + 2] / 16;
      p[0] += q[0] * w; p[1] += q[1] * w;
    }
    return p;
  });
  const sampled = resample(smooth, count);
  const scale = circuit.length / sampled.length;
  const x = Float64Array.from(sampled.points, p => (p[0] - sampled.points[0][0]) * scale);
  const y = Float64Array.from(sampled.points, p => (p[1] - sampled.points[0][1]) * scale);
  const step = circuit.length / count;
  const heading = new Float64Array(count), curvature = new Float64Array(count);
  const angleDelta = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  for (let i = 0; i < count; i++) {
    const a = (i - 2 + count) % count, b = (i + 2) % count;
    const h = Math.atan2(y[b] - y[a], x[b] - x[a]);
    heading[i] = i ? heading[i - 1] + angleDelta(h, heading[i - 1]) : h;
  }
  for (let i = 0; i < count; i++) curvature[i] = angleDelta(heading[(i + 2) % count], heading[(i - 2 + count) % count]) / (4 * step);
  const track = { count, step, length: circuit.length, x, y, heading, curvature, roadWidth: id === "monaco" ? 8 : 12, runoffWidth: id === "monaco" ? 1 : 14 };
  cache.set(id, track);
  return track;
}

/** Setup comparisons use the same mapped curvature and distance as the 3D lap. */
export function circuitForSetup(id: CircuitKey): Circuit {
  const track = buildCircuitTrack(id);
  const segments: Segment[] = [];
  for (let i = 0; i < track.count; i += 8) {
    const cells = Math.min(8, track.count - i);
    let curvature = 0;
    for (let j = 0; j < cells; j++) curvature += Math.abs(track.curvature[i + j]);
    curvature /= cells;
    const radiusM = curvature < 1 / 700 ? null : 1 / curvature;
    const lengthM = cells * track.step;
    const previous = segments.at(-1);
    if (radiusM === null && previous?.radiusM === null) previous.lengthM += lengthM;
    else segments.push({ lengthM, radiusM });
  }
  return { id: id === "monza" ? "power" : "technical", name: CIRCUITS[id].name, totalLengthM: track.length,
    blurb: `${(track.length / 1000).toFixed(3)} km geographic layout; simulated setup comparison.`, segments };
}
