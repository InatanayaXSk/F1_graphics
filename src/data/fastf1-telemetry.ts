import rawData from "./fastf1-circuits.json";

export interface FastF1Sample {
  distance: number;
  time: number;
  x: number;
  y: number;
  z: number;
  speed: number;
  throttle: number;
  brake: number;
  gear: number;
  rpm: number;
  drs: boolean;
  energy_mj: number;
}

export interface DRSZone {
  id: number;
  name: string;
  start_m: number;
  end_m: number;
  detection_m: number;
}

export interface SpeedTrapAnalysis {
  location: string;
  drs_open_speed_kmh: number;
  drs_closed_speed_kmh: number;
  delta_kmh: number;
  drag_reduction_pct: number;
  accel_200_to_300_s_drs_open: number;
  accel_200_to_300_s_drs_closed: number;
  caveat: string;
}

export interface FastF1CircuitData {
  circuit_id: string;
  name: string;
  country: string;
  year: number;
  session: string;
  driver: string;
  lap_time: string;
  length_meters: number;
  drs_zones: DRSZone[];
  speed_trap_analysis: SpeedTrapAnalysis;
  samples?: FastF1Sample[];
}

export const FASTF1_DATA = rawData as {
  source: string;
  timestamp: string;
  circuits: Record<string, FastF1CircuitData>;
};

export const MONZA_CIRCUIT = FASTF1_DATA.circuits.monza;
export const SILVERSTONE_CIRCUIT = FASTF1_DATA.circuits.silverstone;

/** Interpolate FastF1 sample at normalized lap progress (0.0 to 1.0) */
export function getFastF1SampleAtProgress(circuit: FastF1CircuitData, progress: number): FastF1Sample {
  const samples = circuit.samples;
  if (!samples || samples.length === 0) {
    return {
      distance: 0,
      time: 0,
      x: 0,
      y: 0,
      z: 0,
      speed: 0,
      throttle: 0,
      brake: 0,
      gear: 1,
      rpm: 10000,
      drs: false,
      energy_mj: 4.0,
    };
  }

  const p = Math.max(0, Math.min(1, progress));
  const idx = p * (samples.length - 1);
  const low = Math.floor(idx);
  const high = Math.min(samples.length - 1, Math.ceil(idx));
  const f = idx - low;

  const s0 = samples[low];
  const s1 = samples[high];

  return {
    distance: s0.distance + (s1.distance - s0.distance) * f,
    time: s0.time + (s1.time - s0.time) * f,
    x: s0.x + (s1.x - s0.x) * f,
    y: s0.y + (s1.y - s0.y) * f,
    z: s0.z + (s1.z - s0.z) * f,
    speed: Math.round(s0.speed + (s1.speed - s0.speed) * f),
    throttle: Math.round(s0.throttle + (s1.throttle - s0.throttle) * f),
    brake: Math.round(s0.brake + (s1.brake - s0.brake) * f),
    gear: f > 0.5 ? s1.gear : s0.gear,
    rpm: Math.round(s0.rpm + (s1.rpm - s0.rpm) * f),
    drs: f > 0.5 ? s1.drs : s0.drs,
    energy_mj: Math.round((s0.energy_mj + (s1.energy_mj - s0.energy_mj) * f) * 100) / 100,
  };
}
