"use client";

import { useState } from "react";
import { Layers, Eye, Code, Compass, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function ProceduralInspectorCard() {
  const [selectedNode, setSelectedNode] = useState("chassis");

  const HIERARCHY = [
    {
      id: "chassis",
      name: "Chassis & Safety Cell",
      primitives: "BoxGeometry, ConeGeometry, TorusGeometry (Halo)",
      transform: "Root Origin (0, 0, 0) · Ground Reference Frame",
      details: "Monocoque carbon structure with integrated cockpit cavity, steering assembly, titanium Halo hoop, sidepod radiators, and underbody floor diffuser.",
    },
    {
      id: "frontWing",
      name: "Front Wing Assembly",
      primitives: "BoxGeometry, Extruded Airfoil, Endplate Plates",
      transform: "T(-2.55, 0.18, 0) · Pivot: Hinge line (0, 0, 0)",
      details: "Multi-element front wing. Upper flap is grouped under frontFlapPivot with a local rotation axis for 2026 Active Aero Z/X mode articulation.",
    },
    {
      id: "rearWing",
      name: "Rear Wing & DRS Assembly",
      primitives: "BoxGeometry, Twin Swan-Neck Pylons, Endplates",
      transform: "T(+2.05, 0.72, 0) · Pivot: Trailing Edge (+0.12, 0.18, 0)",
      details: "Rear mainplane supported by dual central pylons. Upper flap rotates about its trailing edge pivot by +24° for DRS / Straight Mode drag reduction.",
    },
    {
      id: "wheels",
      name: "Wheels & Kinematic Suspension",
      primitives: "CylinderGeometry (Tires/Rims), TorusGeometry (Sidewall)",
      transform: "Ackermann Steer Pivot (Y) → Wheel Spin Pivot (Z)",
      details: "Nested 2-axis transform: front steering knuckles rotate about Y-axis (Ackermann curvature) while wheel hub spins continuously about Z-axis.",
    },
  ];

  const current = HIERARCHY.find((h) => h.id === selectedNode) || HIERARCHY[0];

  return (
    <div className="rounded-xl border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Layers className="size-4 text-accent" />
          <h3 className="font-display text-xs uppercase tracking-[0.2em] text-ink">
            Procedural 3D Scene Graph (Three.js)
          </h3>
        </div>
        <Badge variant="outline" className="text-[10px] font-mono text-ink-secondary">
          Mesh Primitives
        </Badge>
      </div>

      <div className="mt-3 flex flex-col gap-3">
        {/* Tree hierarchy selector */}
        <div className="flex flex-col gap-1 rounded-lg bg-ground/60 p-2 font-mono text-[11px]">
          <span className="text-ink-tertiary text-[10px]">Scene Graph Hierarchy:</span>
          {HIERARCHY.map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedNode(node.id)}
              className={`flex items-center justify-between rounded px-2 py-1 text-left transition-colors ${
                selectedNode === node.id ? "bg-accent/20 text-accent font-bold" : "text-ink-secondary hover:text-ink"
              }`}
            >
              <span>├── {node.name}</span>
              <ArrowRight className="size-3 opacity-60" />
            </button>
          ))}
        </div>

        {/* Selected Node Details */}
        <div className="rounded-lg border border-border/80 bg-surface/50 p-3">
          <h4 className="text-xs font-bold text-ink">{current.name}</h4>
          <div className="mt-1 space-y-1 text-[11px]">
            <p className="text-ink-secondary">
              <span className="text-ink-tertiary">Primitives: </span>
              <span className="font-mono text-accent">{current.primitives}</span>
            </p>
            <p className="text-ink-secondary">
              <span className="text-ink-tertiary">Transform: </span>
              <span className="font-mono text-positive">{current.transform}</span>
            </p>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-ink-secondary">{current.details}</p>
        </div>

        {/* Mathematical Kinematics Box */}
        <div className="rounded-lg bg-ground/80 p-2.5 font-mono text-[10px] text-ink-tertiary border border-border/60">
          <div className="font-bold text-ink mb-0.5">Hierarchical Affine Transform Formula:</div>
          <div>M_world = M_chassis · M_assembly · M_pivot · M_mesh</div>
          <div className="mt-1 text-ink-secondary">
            Pivots rotate strictly in local space via Quaternions: q(θ) = [cos(θ/2), sin(θ/2)·u]
          </div>
        </div>
      </div>
    </div>
  );
}
