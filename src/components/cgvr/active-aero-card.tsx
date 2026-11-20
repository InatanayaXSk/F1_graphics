"use client";

import { useEffect, useState } from "react";
import { Zap, Wind, ShieldAlert, Sliders } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ActiveAeroCardProps {
  year: 2022 | 2026;
}

export function ActiveAeroCard({ year }: ActiveAeroCardProps) {
  const [aeroMode, setAeroMode] = useState<"corner" | "straight">("corner");
  const [drsOpen, setDrsOpen] = useState(false);
  const [overtakeActive, setOvertakeActive] = useState(false);
  const [energyMJ, setEnergyMJ] = useState(3.8);

  // Simulated Overtake Mode energy discharge loop
  useEffect(() => {
    if (!overtakeActive) {
      // Slow ERS recovery when overtake is inactive
      const t = setInterval(() => {
        setEnergyMJ((e) => Math.min(4.0, Math.round((e + 0.1) * 10) / 10));
      }, 800);
      return () => clearInterval(t);
    }

    const t = setInterval(() => {
      setEnergyMJ((e) => {
        if (e <= 0.2) {
          setOvertakeActive(false);
          return 0.1;
        }
        return Math.round((e - 0.25) * 10) / 10;
      });
    }, 200);

    return () => clearInterval(t);
  }, [overtakeActive]);

  const toggleOvertake = () => {
    if (energyMJ > 0.4) {
      setOvertakeActive((prev) => !prev);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Wind className="size-4 text-accent" />
          <h3 className="font-display text-xs uppercase tracking-[0.2em] text-ink">
            {year === 2026 ? "Active Aerodynamics & Aero Modes" : "2022 DRS Aerodynamic State"}
          </h3>
        </div>
        <Badge variant={aeroMode === "straight" || drsOpen ? "default" : "outline"} className="text-[10px] font-mono">
          {year === 2026 ? (aeroMode === "straight" ? "X-MODE (LOW DRAG)" : "Z-MODE (HIGH DOWNFORCE)") : drsOpen ? "DRS ACTIVE" : "DRS CLOSED"}
        </Badge>
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {year === 2026 ? (
          <div>
            <div className="flex items-center justify-between text-xs text-ink-secondary">
              <span>Regulation Configuration:</span>
              <span className="font-semibold text-ink">{aeroMode === "straight" ? "Straightaway Mode" : "Cornering Mode"}</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button
                type="button"
                size="sm"
                variant={aeroMode === "corner" ? "default" : "outline"}
                onClick={() => setAeroMode("corner")}
                className="text-xs"
              >
                Corner Mode (Z)
              </Button>
              <Button
                type="button"
                size="sm"
                variant={aeroMode === "straight" ? "default" : "outline"}
                onClick={() => setAeroMode("straight")}
                className="text-xs"
              >
                Straight Mode (X)
              </Button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-ground/50 p-2.5 text-[11px] font-mono">
              <div>
                <span className="text-ink-tertiary">Front Flap: </span>
                <span className="font-bold text-ink">{aeroMode === "straight" ? "-10.0° (Open)" : "0.0° (Max Downforce)"}</span>
              </div>
              <div>
                <span className="text-ink-tertiary">Rear Flap: </span>
                <span className="font-bold text-ink">{aeroMode === "straight" ? "+24.0° (Flat)" : "0.0° (High Attack)"}</span>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between text-xs text-ink-secondary">
              <span>Rear Wing Flap Status:</span>
              <span className="font-semibold text-ink">{drsOpen ? "DRS Slot Open" : "DRS Slot Closed"}</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button
                type="button"
                size="sm"
                variant={!drsOpen ? "default" : "outline"}
                onClick={() => setDrsOpen(false)}
                className="text-xs"
              >
                DRS Closed
              </Button>
              <Button
                type="button"
                size="sm"
                variant={drsOpen ? "default" : "outline"}
                onClick={() => setDrsOpen(true)}
                className="text-xs"
              >
                DRS Open (Actuated)
              </Button>
            </div>
            <p className="mt-2 text-[11px] text-ink-tertiary">
              Drag Reduction System pivots the rear wing upper flap about its hinge, opening an 85 mm slot gap to shed drag on FIA-designated straightaway zones.
            </p>
          </div>
        )}

        {/* Overtake Mode Simulation (Conceptual HUD) */}
        <div className="border-t border-border/80 pt-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Zap className={cn("size-3.5", overtakeActive ? "text-caution animate-pulse" : "text-ink-tertiary")} />
              <span className="font-display text-[11px] uppercase tracking-wider text-ink-secondary">
                Overtake Mode (Simulation)
              </span>
            </div>
            <span className="font-mono text-xs font-bold text-ink">
              {energyMJ.toFixed(1)} <span className="text-[10px] text-ink-tertiary">/ 4.0 MJ</span>
            </span>
          </div>

          {/* Energy battery progress bar */}
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-ground">
            <div
              className={cn(
                "h-full transition-all duration-300",
                overtakeActive ? "bg-caution animate-pulse" : energyMJ > 1.5 ? "bg-positive" : "bg-error"
              )}
              style={{ width: `${(energyMJ / 4.0) * 100}%` }}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between">
            <span className="text-[10px] text-ink-tertiary">
              {overtakeActive ? "Deploying +350 kW MGU-K Boost" : energyMJ <= 0.4 ? "Battery Depleted (Regen required)" : "Boost Available"}
            </span>
            <Button
              type="button"
              size="sm"
              variant={overtakeActive ? "default" : "outline"}
              disabled={energyMJ <= 0.4}
              onClick={toggleOvertake}
              className={cn("h-7 px-3 text-[11px] font-semibold", overtakeActive && "border-caution bg-caution text-ground hover:bg-caution/90")}
            >
              {overtakeActive ? "Disengage Boost" : "Simulate Overtake"}
            </Button>
          </div>
          <p className="mt-1.5 text-[10px] text-ink-tertiary italic">
            Conceptual demonstration of the 2026 Manual Override Mode. Real energy deployment depends on FIA-defined driver delta gaps.
          </p>
        </div>
      </div>
    </div>
  );
}
