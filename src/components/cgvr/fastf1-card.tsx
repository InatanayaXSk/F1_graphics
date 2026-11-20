"use client";

import { useState } from "react";
import { Activity, Gauge, MapPin, AlertCircle, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MONZA_CIRCUIT, SILVERSTONE_CIRCUIT, type FastF1CircuitData } from "@/data/fastf1-telemetry";
import { cn } from "@/lib/utils";

export function FastF1Card() {
  const [selectedCircuit, setSelectedCircuit] = useState<"monza" | "silverstone">("monza");
  const circuit: FastF1CircuitData = selectedCircuit === "monza" ? MONZA_CIRCUIT : SILVERSTONE_CIRCUIT;
  const trap = circuit.speed_trap_analysis;

  return (
    <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Activity className="size-4 text-accent" />
          <h3 className="font-display text-xs uppercase tracking-[0.2em] text-ink">
            FastF1 Telemetry & Circuit Analytics
          </h3>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono text-accent border-accent/40">
          FASTF1 v3.6.1
        </Badge>
      </div>

      <div className="mt-3 flex flex-col gap-3">
        {/* Circuit selection buttons */}
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={selectedCircuit === "monza" ? "default" : "outline"}
            onClick={() => setSelectedCircuit("monza")}
            className="flex-1 text-xs"
          >
            🇮🇹 Monza (Temple of Speed)
          </Button>
          <Button
            type="button"
            size="sm"
            variant={selectedCircuit === "silverstone" ? "default" : "outline"}
            onClick={() => setSelectedCircuit("silverstone")}
            className="flex-1 text-xs"
          >
            🇬🇧 Silverstone (High-G)
          </Button>
        </div>

        {/* Lap header details */}
        <div className="rounded-lg bg-ground/50 p-2.5 text-xs">
          <div className="flex justify-between font-semibold">
            <span className="text-ink">{circuit.driver}</span>
            <span className="font-mono text-accent">{circuit.lap_time}</span>
          </div>
          <div className="mt-1 flex justify-between text-[11px] text-ink-tertiary">
            <span>{circuit.name} ({circuit.length_meters.toFixed(0)} m)</span>
            <span>{circuit.session}</span>
          </div>
        </div>

        {/* DRS Zones */}
        <div className="rounded-lg border border-border/70 p-2.5">
          <div className="text-[11px] font-semibold text-ink-secondary mb-1.5 flex items-center gap-1">
            <MapPin className="size-3 text-accent" />
            <span>Curated DRS Activation Zones:</span>
          </div>
          <div className="flex flex-col gap-1 text-[11px]">
            {circuit.drs_zones.map((zone) => (
              <div key={zone.id} className="flex justify-between items-center bg-surface/80 rounded px-2 py-1">
                <span className="font-medium text-ink">Zone {zone.id}: {zone.name}</span>
                <span className="font-mono text-[10px] text-accent">
                  {zone.start_m} m → {zone.end_m} m
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Speed Trap Analysis & DRS Delta */}
        <div className="rounded-lg bg-ground/80 p-3 border border-border">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-ink">{trap.location}</span>
            <Badge variant="secondary" className="text-[10px] font-mono text-positive">
              +{trap.delta_kmh} km/h DELTA
            </Badge>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2 text-center">
            <div className="rounded border border-border/80 bg-surface/50 p-2">
              <span className="text-[10px] uppercase tracking-wider text-ink-tertiary">DRS Open</span>
              <p className="font-mono text-base font-bold text-accent">{trap.drs_open_speed_kmh} <span className="text-[10px]">km/h</span></p>
              <span className="text-[10px] text-ink-tertiary">200-300: {trap.accel_200_to_300_s_drs_open} s</span>
            </div>
            <div className="rounded border border-border/80 bg-surface/50 p-2">
              <span className="text-[10px] uppercase tracking-wider text-ink-tertiary">DRS Closed</span>
              <p className="font-mono text-base font-bold text-ink">{trap.drs_closed_speed_kmh} <span className="text-[10px]">km/h</span></p>
              <span className="text-[10px] text-ink-tertiary">200-300: {trap.accel_200_to_300_s_drs_closed} s</span>
            </div>
          </div>

          <div className="mt-2 text-center text-[11px] font-mono text-positive">
            Aerodynamic Drag Reduction: ~{trap.drag_reduction_pct}%
          </div>
        </div>

        {/* Transparent Academic Caveat */}
        <div className="flex items-start gap-1.5 rounded-lg border border-border/60 bg-surface/40 p-2 text-[10px] text-ink-tertiary">
          <AlertCircle className="size-3.5 text-ink-secondary shrink-0 mt-0.5" />
          <p className="leading-tight">{trap.caveat}</p>
        </div>
      </div>
    </div>
  );
}
