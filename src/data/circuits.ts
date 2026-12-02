import monza from "./circuits/monza.json";
import monaco from "./circuits/monaco.json";

export type CircuitKey = "monza" | "monaco";
export const CIRCUITS = {
  monza: {
    id: "monza", name: "Monza", length: 5793, corners: 11,
    coordinates: monza.features[0].geometry.coordinates,
    source: "https://www.formula1.com/en/information/italy-autodromo-nazionale-monza.FiJN1jnQlRLeHqOxIt13m",
    geometrySource: "https://github.com/bacinger/f1-circuits/blob/master/circuits/it-1922.geojson",
  },
  monaco: {
    id: "monaco", name: "Monaco", length: 3337, corners: 19,
    coordinates: monaco.features[0].geometry.coordinates,
    source: "https://www.formula1.com/en/information/monaco-circuit-de-monaco-monte-carlo.2ZWRtIcSI6ZzVGX1uGRpkJ",
    geometrySource: "https://github.com/bacinger/f1-circuits/blob/master/circuits/mc-1929.geojson",
  },
} as const;
