"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export type ViewCommand = { yaw?: number; pitch?: number; zoom?: number; reset?: boolean };
export function ViewerControls({ disabled = false, onOrbit }: { disabled?: boolean; onOrbit?: () => void }) {
  const bar = useRef<HTMLDivElement>(null);
  const [angles, setAngles] = useState({ yaw: 0, pitch: 20 });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const host = bar.current?.closest("[data-simulator]");
    const update = (event: Event) => {
      setAngles((event as CustomEvent<typeof angles>).detail);
      setReady(true);
    };
    host?.addEventListener("viewer-state", update);
    return () => host?.removeEventListener("viewer-state", update);
  }, []);
  const send = (detail: ViewCommand) => bar.current?.closest("[data-simulator]")?.dispatchEvent(new CustomEvent("viewer-command", { detail }));
  return (
    <div ref={bar} className="viewer-controls" aria-label="3D camera controls">
      <fieldset disabled={disabled || !ready} className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 disabled:opacity-50">
        <legend className="sr-only">Rotate and zoom the car view</legend>
        <label className="viewer-angle">Left / right <output>{angles.yaw}°</output>
          <input aria-label="Horizontal viewing angle" type="range" min={-180} max={180} value={angles.yaw} onChange={(e) => send({ yaw: +e.target.value })} />
        </label>
        <label className="viewer-angle">Up / down <output>{angles.pitch}°</output>
          <input aria-label="Vertical viewing angle" type="range" min={2} max={85} value={angles.pitch} onChange={(e) => send({ pitch: +e.target.value })} />
        </label>
        <div className="flex gap-1">
          <Button size="sm" variant="outline" aria-label="Zoom in" onClick={() => send({ zoom: 0.8 })}>+</Button>
          <Button size="sm" variant="outline" aria-label="Zoom out" onClick={() => send({ zoom: 1.25 })}>−</Button>
          <Button size="sm" variant="outline" onClick={() => send({ reset: true })}>Reset view</Button>
        </div>
      </fieldset>
      {disabled && onOrbit ? <Button size="sm" variant="ghost" className="mt-1" onClick={onOrbit}>Enable free orbit</Button> : <p className="mt-2 text-xs text-ink-secondary">{disabled ? "Camera controls are reserved for the active tool." : "Drag to orbit · scroll to move down the page · use + / − to zoom"}</p>}
    </div>
  );
}
