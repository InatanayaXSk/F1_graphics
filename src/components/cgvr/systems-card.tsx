"use client";
import { useExplodeState, useExplodeStore } from "@/engine/explode";
import { useLapBridge } from "@/app/lap-bridge";
import { usePitBridge } from "@/app/pit-stop-bridge";
import { showStage } from "@/app/dock";

const SYSTEMS = [
  { id: "front-suspension", name: "Suspension", detail: "Wishbones and wheel supports", stage: 0.45 },
  { id: "pu-ice", name: "V6 engine", detail: "Combustion and crankshaft", stage: 1 },
  { id: "pu-mgu-k", name: "Electric drive", detail: "Motor and energy recovery", stage: 1 },
  { id: "pu-energy-store", name: "Energy store", detail: "Battery and power delivery", stage: 1 },
  { id: "pu-radiator-left", name: "Cooling", detail: "Radiators inside the sidepods", stage: 1 },
  { id: "pu-gearbox", name: "Transmission", detail: "Power to the rear wheels", stage: 1 },
];

export function SystemsCard() {
  const store = useExplodeStore();
  const { ready, selected } = useExplodeState(store);
  const lap = useLapBridge(), pit = usePitBridge();
  return <section className="border border-border bg-surface p-4" aria-label="Explore car systems">
    <h3 className="font-display text-xs uppercase tracking-widest">Inside the car</h3>
    <p className="mt-2 text-xs text-ink-secondary">Open a system in the 3D model. Select a part to read its specifications.</p>
    <div className="mt-3 grid grid-cols-2 gap-2">
      {SYSTEMS.map(system => <button type="button" key={system.id} disabled={!ready || lap.active || pit.active} aria-pressed={selected === system.id}
        onClick={() => { store.setTarget(system.stage); store.select(system.id); showStage(); }}
        className="min-w-0 border border-field-border p-3 text-left hover:bg-accent/10 aria-pressed:bg-accent/15 disabled:opacity-40">
        <span className="block text-sm font-semibold">{system.name}</span><span className="mt-1 block text-xs text-ink-secondary">{system.detail}</span>
      </button>)}
    </div>
  </section>;
}
