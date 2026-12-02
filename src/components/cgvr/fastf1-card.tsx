"use client";
import { CIRCUITS, type CircuitKey } from "@/data/circuits";
import { CircuitMap } from "./circuit-map";
import { setLapBridge, useLapBridge } from "@/app/lap-bridge";

export function FastF1Card() {
  const bridge = useLapBridge();
  const id = bridge.circuit ?? "monza";
  const circuit = CIRCUITS[id];
  return <section className="min-w-0 border border-border bg-surface p-4" aria-label="Circuit library">
    <h3 className="font-display text-xs uppercase tracking-widest">Two iconic circuits</h3>
    <div className="mt-4 grid grid-cols-2 gap-2">
      {(Object.keys(CIRCUITS) as CircuitKey[]).map(key => <button key={key} type="button" aria-pressed={key === id} onClick={() => setLapBridge({ circuit: key, seek: undefined, restarts: bridge.restarts + 1 })} className="min-h-10 border border-field-border px-3 text-sm aria-pressed:border-accent aria-pressed:bg-accent/15">{CIRCUITS[key].name}</button>)}
    </div>
    <div className="mx-auto h-44 w-44"><CircuitMap circuit={id} /></div>
    <dl className="grid grid-cols-2 gap-3 border-t border-border pt-3 text-sm">
      <div><dt className="text-ink-secondary">Lap length</dt><dd className="font-mono text-lg">{(circuit.length / 1000).toFixed(3)} km</dd></div>
      <div><dt className="text-ink-secondary">Corners</dt><dd className="font-mono text-lg">{circuit.corners}</dd></div>
    </dl>
    <p className="mt-3 text-xs leading-relaxed text-ink-secondary">Select a circuit, then choose Take a lap. Geographic layouts with simulated car performance. Flat elevation and illustrative road widths; not a surveyed digital twin.</p>
    <p className="mt-3 flex flex-wrap gap-3 text-xs text-accent"><a className="underline" href={circuit.source} target="_blank" rel="noreferrer">Official F1 dimensions</a><a className="underline" href={circuit.geometrySource} target="_blank" rel="noreferrer">Geographic data · MIT</a></p>
  </section>;
}
