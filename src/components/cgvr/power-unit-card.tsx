"use client";

import { useState } from "react";
import { Cpu, Gauge, Flame, BatteryCharging, ChevronDown, ChevronUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const PU_COMPONENTS = [
  {
    id: "ice",
    name: "1.6L V6 Turbo ICE",
    power: "400 kW (~536 hp)",
    fuel: "100% Advanced Sustainable Fuel",
    desc: "Internal combustion engine limited to 3,000 kJ/h energy flow. Employs pre-chamber jet ignition at 350+ bar direct injection.",
    specs: "90° V6 · 15,000 RPM Max · Single Turbocharger",
  },
  {
    id: "mguk",
    name: "MGU-K (Kinetic Motor Generator)",
    power: "350 kW (~469 hp)",
    fuel: "Electric Braking & Deployment",
    desc: "Nearly triples the 2022 electrical output (120 kW → 350 kW). Provides regenerative braking at the rear axle with up to 9 MJ/lap energy recovery.",
    specs: "350 kW Peak · 60,000 RPM · Direct Crankshaft Geared",
  },
  {
    id: "battery",
    name: "Energy Store (Li-Ion Battery)",
    power: "4 MJ Usable / Lap",
    fuel: "Liquid-Cooled Cell Array",
    desc: "Houses the 4.0 MJ electrical storage buffer under the fuel cell. Features composite containment casing to withstand 50G FIA impact deceleration.",
    specs: "4.0 MJ Output Capacity · 1,000V DC Architecture",
  },
  {
    id: "mguh-elimination",
    name: "MGU-H Elimination & Turbo",
    power: "Simplification & Road Relevance",
    fuel: "Anti-Lag ECU Mapping",
    desc: "The Motor Generator Unit - Heat has been completely eliminated for 2026 to reduce development costs and encourage manufacturer entry (Audi, Ford-Red Bull).",
    specs: "Mechanical Turbo Only · Weight Reduction: -15 kg",
  },
];

export function PowerUnitCard() {
  const [selectedId, setSelectedId] = useState("ice");
  const [expanded, setExpanded] = useState(false);

  const active = PU_COMPONENTS.find((c) => c.id === selectedId) || PU_COMPONENTS[0];

  return (
    <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Cpu className="size-4 text-accent" />
          <h3 className="font-display text-xs uppercase tracking-[0.2em] text-ink">
            2026 Hybrid Power Unit (50/50 Split)
          </h3>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono text-positive border-positive/40">
          750 kW TOTAL (~1,005 HP)
        </Badge>
      </div>

      <div className="mt-3">
        {/* Power distribution gauge */}
        <div className="rounded-lg bg-ground/60 p-3">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-ink">ICE: 400 kW (53%)</span>
            <span className="text-accent">MGU-K: 350 kW (47%)</span>
          </div>
          <div className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-full">
            <div className="h-full bg-ink-secondary/70 w-[53%]" title="400 kW ICE" />
            <div className="h-full bg-accent w-[47%]" title="350 kW MGU-K" />
          </div>
          <p className="mt-2 text-[10px] text-ink-tertiary">
            Near 50/50 balance between thermal and electrical power delivery marks the biggest powertrain overhaul in modern Formula 1 history.
          </p>
        </div>

        {/* Component selector pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {PU_COMPONENTS.map((comp) => (
            <button
              key={comp.id}
              type="button"
              onClick={() => setSelectedId(comp.id)}
              className={cn(
                "rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors",
                selectedId === comp.id
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-border text-ink-secondary hover:border-accent/40 hover:text-ink"
              )}
            >
              {comp.name.split(" ")[0]}
            </button>
          ))}
        </div>

        {/* Selected Component Card */}
        <div className="mt-3 rounded-lg border border-border/80 bg-ground/40 p-3">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="text-xs font-bold text-ink">{active.name}</h4>
              <p className="font-mono text-[11px] text-accent font-semibold">{active.power}</p>
            </div>
            <Badge variant="secondary" className="text-[10px]">
              {active.fuel}
            </Badge>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-ink-secondary">{active.desc}</p>
          <div className="mt-2 border-t border-border/50 pt-1.5 font-mono text-[10px] text-ink-tertiary">
            Specs: {active.specs}
          </div>
        </div>
      </div>
    </div>
  );
}
