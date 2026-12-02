import { describe, expect, it } from "vitest";
import { CIRCUITS, type CircuitKey } from "@/data/circuits";
import { buildCircuitTrack, circuitForSetup } from "./real-circuit";
import { sampleAt } from "./lap-track";
import { buildProfile } from "./lap-profile";
import { createRun, stepRun } from "./lap-car";

describe.each(["monza", "monaco"] as CircuitKey[])("%s mapped circuit", id => {
  it("preserves published distance, closes smoothly and turns clockwise", () => {
    const track = buildCircuitTrack(id);
    expect(track.length).toBe(CIRCUITS[id].length);
    let measured = 0;
    for (let i = 0; i < track.count; i++) {
      const j = (i + 1) % track.count;
      measured += Math.hypot(track.x[j] - track.x[i], track.y[j] - track.y[i]);
      expect(Number.isFinite(track.curvature[i])).toBe(true);
    }
    expect(Math.abs(measured - track.length)).toBeLessThan(2);
    const before = sampleAt(track, track.length - 0.01), after = sampleAt(track, 0.01);
    expect(Math.hypot(before.x - after.x, before.y - after.y)).toBeLessThan(0.03);
    expect(Math.abs(Math.atan2(Math.sin(before.heading - after.heading), Math.cos(before.heading - after.heading)))).toBeLessThan(0.01);
    expect(track.curvature.reduce((sum, k) => sum + k * track.step, 0)).toBeCloseTo(-2 * Math.PI, 1);
    expect(circuitForSetup(id).segments.reduce((sum, s) => sum + s.lengthM, 0)).toBeCloseTo(track.length, 5);
  });
  it("finishes a whole simulated lap with finite speed, clock and suspension", () => {
    const profile = buildProfile(buildCircuitTrack(id));
    const run = createRun(profile);
    for (let frame = 0; frame < 60 * 300 && run.phase !== "stopped"; frame++) stepRun(run, 1 / 60);
    expect(run.phase).toBe("stopped");
    expect(run.speed).toBe(0);
    expect(run.lap).toBeGreaterThan(40);
    expect(run.lap).toBeLessThan(180);
    expect(run.lap).toBeCloseTo(profile.lapSeconds, 0);
    expect(Object.values(run.corners).every(Number.isFinite)).toBe(true);
  });
});
