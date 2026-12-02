"use client";
import { useMemo } from "react";
import { CIRCUITS, type CircuitKey } from "@/data/circuits";
import { buildCircuitTrack } from "@/models/f1/real-circuit";
import { sampleAt } from "@/models/f1/lap-track";

export function CircuitMap({ circuit, progress = 0 }: { circuit: CircuitKey; progress?: number }) {
  const map = useMemo(() => {
    const track = buildCircuitTrack(circuit);
    const minX = Math.min(...track.x), maxX = Math.max(...track.x);
    const minY = Math.min(...track.y), maxY = Math.max(...track.y);
    const scale = 180 / Math.max(maxX - minX, maxY - minY);
    const point = (x: number, y: number) => [100 + (x - (minX + maxX) / 2) * scale, 100 - (y - (minY + maxY) / 2) * scale];
    const path = Array.from({ length: track.count }, (_, i) => `${i ? "L" : "M"}${point(track.x[i], track.y[i]).join(",")}`).join(" ") + " Z";
    return { track, point, path };
  }, [circuit]);
  const at = sampleAt(map.track, progress * map.track.length);
  const [cx, cy] = map.point(at.x, at.y);
  const [sx, sy] = map.point(map.track.x[0], map.track.y[0]);
  return <svg viewBox="0 0 200 200" role="img" aria-label={`${CIRCUITS[circuit].name} circuit, ${(progress * 100).toFixed(0)} percent complete`} className="h-full w-full">
    <path d={map.path} fill="none" stroke="var(--border)" strokeWidth="9" strokeLinejoin="round" />
    <path d={map.path} fill="none" stroke="var(--ink-secondary)" strokeWidth="3" strokeLinejoin="round" />
    <rect x={sx - 4} y={sy - 4} width="8" height="8" fill="var(--ink)" />
    <circle cx={cx} cy={cy} r="6" fill="var(--accent)" stroke="var(--bg)" strokeWidth="2" />
  </svg>;
}
