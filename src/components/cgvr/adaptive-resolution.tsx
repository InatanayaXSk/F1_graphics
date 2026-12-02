"use client";
import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

/** Reduce fill cost only after sustained slow frames; ignore gaps from demand rendering. */
export function AdaptiveResolution() {
  const setDpr = useThree(s => s.setDpr);
  const dpr = useThree(s => s.viewport.dpr);
  const sample = useRef({ frames: 0, time: 0 });
  useFrame((_, dt) => {
    if (dt > 0.1 || dt <= 0 || dpr <= 1) return;
    sample.current.frames++;
    sample.current.time += dt;
    if (sample.current.frames < 90) return;
    if (sample.current.time / sample.current.frames > 0.025) setDpr(Math.max(1, dpr - 0.25));
    sample.current = { frames: 0, time: 0 };
  });
  return null;
}
