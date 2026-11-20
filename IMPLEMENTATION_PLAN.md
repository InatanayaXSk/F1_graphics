# Interactive F1 – Phase-I Review Implementation Plan

## Project Overview

This project is a browser-based interactive 3D experience that lets users **pull a 2026 Formula 1 car apart, explore its parts, and test it in a GPU wind tunnel**. The existing app already supports:

- **Two rule sets**: 2022 (DRS-based) vs 2026 (Active Aero) regulations
- **8 liveries** painted via shader from vertex-position data
- **Wind tunnel** with qualitative GPU-accelerated airflow (SDF-based particles)
- **Lap simulation** with active aero (wing flaps open on straights, close in corners)
- **Pit-stop challenge** with wheel-gun animation
- **AR view** support
- **Part inspection** with copy data and sources
- **Exploded view** in two stages (bodywork separation, then power unit exposure)

## PPTX Phase-I Review Alignment

The attached PPTX (`F1_WebXR_DRS_Phase1_Review_Visual.pptx`) is a **7th-semester experiential-learning review** that outlines the pedagogical and technical foundations for this project. Key alignments:

| PPTX Slide | Concept | Project Alignment |
|---|---|---|
| Slide 1 | "Phase-I Review on Experiential Learning - 7th semester" | This project IS the experiential learning output |
| Slide 4 | F1 performance = f(aerodynamic config, vehicle speed, driver inputs, energy deployment) | Core model already drives headline figures (power, mass, aero targets) |
| Slide 4 | DRS opens rear-wing flap on straights, reduces drag, improves straight-line speed, sacrifices downforce | **2026 replacement**: Active Aero with Corner Mode / Straight Mode; Overtake Mode as the new DRS-like assist |
| Slide 4 | Interactive browser-based 3D learning environment | **Already live** – Next.js + Three.js + react-three-fiber |
| Slide 4 | Procedural F1 car in Three.js (without Blender) | **Already live** – meshes/primitives with parent-child hierarchy |
| Slide 4 | FastF1 session data connecting speed, throttle, brake, DRS, position samples to track replay | **Extend**: Add Overtake Mode energy boost and X-mode / Straight Mode visuals |
| Slide 4 | 3D airflow = qualitative visualization, not CFD | **Already live** – SDF particle ribbons with transparent caveats |
| Slide 4 | Telemetry comparisons = observed associations, not isolated causal DRS measurements | **Maintain** – transparent disclaimer already present |
| Slide 7 | Existing telemetry tools = charts, maps, replay interfaces; CFD/Wind-tunnel for aero | **Bridge**: Combine chart-based telemetry with 3D procedural visualization |
| Slide 8 | Objectives: procedural car, wing animation, circuit from FastF1, qualitative airflow, multi-camera, replay sync, DRS comparison | **All achieved or partially achieved – see enhancement plan below** |

## 2026 F1 Rules Changes (New Rules 2026)

Websearch of 2026 regulations reveals these key changes that should guide the enhancements:

| Rule | 2022 (Current) | 2026 (New) | Project Impact |
|---|---|---|---|
| **Aerodynamic system** | DRS: rear-wing flap only, available when within 1s of car ahead in designated zones | **Active Aero**: Both front & rear wings move; Corner Mode (high downforce) and Straight Mode (low drag); available to any driver at predetermined straights regardless of gap | Replace DRS toggle with Active Aero visualizer; add Straight Mode / Corner Mode UI |
| **Overtaking aid** | DRS (retractable rear wing flap) | **Overtake Mode**: +0.5MJ extra electrical energy when within 1s of car ahead at detection point; also Boost (manual electric deployment) and Recharge (energy recovery) | Add Overtake Mode HUD element; energy boost visualization |
| **Wing elements** | Front wing: multiple elements; Rear wing: DRS flap + beam wing | **Simpler wings**: Front wing 2-element active flap; Rear wing 3 elements, **beam wing removed**; lower beam wing gone, simpler endplates | Update 3D car model to remove beam wing; simplify wing geometry |
| **Energy management** | 120 kW MGU-K, ~2 MJ/lap harvest | **350 kW MGU-K**, 4 MJ battery window, 8.5 MJ/lap max harvest; deployment fades above 290 km/h | Update headline figures; add energy budget HUD |
| **Car dimensions** | Wheelbase 3600 mm, width 2000 mm | **Wheelbase 3400 mm** (–200 mm), **width 1900 mm** (–100 mm), mass 724 kg + tyres | Update headline figures; adjust car model scaling |
| **Power unit** | V6 turbo + MGU-H (75 kW heat recovery) | **MGU-H removed**, ~400 kW engine power, ~50/50 power split, advanced sustainable fuel | Update power unit diagram in tunnel; remove MGU-H; add sustainable fuel notice |

## Proposed Enhancements – "Make This Even Better"

Based on the PPTX review goals and 2026 rule changes, here is a prioritized enhancement plan:

### 1. Active Aero Visualization (High Priority)
**What**: Replace the DRS toggle with a full Active Aero system visualizer showing Corner Mode / Straight Mode wing positions.

**How**:
- Add a three-position wing state selector (Corner / Straight / Overtake) beside the existing aero mode controls
- Animate front and rear wing flaps pivoting between positions
- When Straight Mode is active, render wing ribbons particle effects showing airflow attachment
- Add tooltips explaining: "In Corner Mode, wings are closed for downforce. In Straight Mode, wings open to reduce drag. Overtake Mode gives +0.5MJ energy boost when within 1s of leader."
- Use the existing `n8ao` (NAO audio) and particle system infrastructure for visual feedback

**Code locations**: `src/app/car-experience.tsx`, `src/models/f1/tunnel-frame.ts`, wind tunnel route

### 2. Overtake Mode HUD (High Priority)
**What**: Visualize the new 2026 Overtake Mode energy boost mechanism.

**How**:
- Add a small HUD overlay showing current energy state (0–4 MJ) and Overtake Mode availability
- When a driver gets "within 1s of car ahead" (simulated), highlight the Overtake button/indicator
- On activation: play a brief particle effect, add +0.5MJ to the energy budget, show a transient speed boost in the lap chart
- Transparent disclaimer: "Overtake Mode provides extra electrical energy for attacking moves – does not calculate validated aerodynamic forces"

**Code locations**: `src/app/lap-launcher.tsx`, `src/app/lap-panel.tsx`, `src/data/facts-2026.ts`

### 3. Circuit with DRS Zones (Medium Priority)
**What**: Build a 3D circuit from FastF1 position samples, highlighting Active Aero zones.

**How**:
- Use the existing FastF1 data infrastructure (already referenced in PPTX slide 4)
- Add a circuit view toggle that shows a simplified track layout
- Highlight Active Aero zones (straights ≥3 seconds) with visual markers
- As the car replays a lap, animate wing state changes at zone boundaries
- Display speed-trap and straight-speed comparisons between DRS-open/closed segments – with clear caveats

**Code locations**: `scripts/`, `src/app/lap-circuit.tsx`, `src/models/f1/lap-car.ts`

### 4. Enhanced Power Unit Diagram (Medium Priority)
**What**: Code-built power unit reflecting 2026 regulations (no MGU-H, higher electric power).

**How**:
- Update the procedural power unit model to remove MGU-H
- Rebalance the electric/motor power split to reflect ~50/50 peak power distribution
- Add display of: V6 turbo, MGU-K (350 kW), battery (4 MJ window), and energy recovery indicators
- Connect power unit state to the wind tunnel: adjustable ride height, halo, and now also electrical energy state

**Code locations**: `src/models/f1/power-unit.ts`, `src/models/f1/tunnel-frame.ts`

### 5. Telemetry + 3D Integration (Medium Priority)
**What**: Synchronize replay, play/pause/scrubbing and HUD charts for speed, throttle, brake, Active Aero, gear/RPM and available energy deployment.

**How**:
- Extend the existing store to publish per-frame values for aero mode, energy, and overtake state
- Add HUD charts that update live during replay scrubbing
- Show the correlation between wing position and speed/energy consumption
- Maintain the existing disclaimer: "Animated wings communicate aero concepts, but do not calculate validated aerodynamic forces"

**Code locations**: `src/engine/store.ts`, `src/app/lap-launcher.tsx`, `src/app/lap-panel.tsx`

### 6. WebXR Immersion Enhancements (Low Priority but "Neat")
**What**: Leverage the PPTX's "immersive WebXR" vision for deeper engagement.

**How**:
- Add WebXR portal mode: when viewed in-headset, the car surrounds the user, and they can walk around/inspect parts at scale
- Hand/interactor controls to "grab" and pull parts apart in 3D space
- In tunnel mode, flight through the airflow particle stream with positional audio
- AR marker improvement: printable marker that renders the car at correct scale with active aero state

**Code locations**: `src/app/ar-export.ts`, `src/engine/gate.tsx`, `src/models/f1/livery-ar.ts`

### 7. 2022 vs 2026 Rule Comparison Deep-Dive (Low Priority)
**What**: Expand the existing SpecDeltas table with more 2026-specific rules.

**How**:
- Add rows for: "Beam wing removed", "Overtake Mode energy", "MGU-H removed", " tyre specifications", "Sustainable fuel"
- Add source links to FIA documents for each rule
- Make the comparison table sortable and filterable
- Add "click to explore" links to relevant parts of the 3D car (e.g., click "beam wing removed" → highlight that area on the car)

**Code locations**: `src/data/car-specs.ts`, `src/app/car-experience.tsx`

## Implementation Roadmap

| Phase | Deliverables | Estimated Effort |
|---|---|---|
| **Phase 1** (2 weeks) | Active Aero visualizer (Corner/Straight modes); Overtake Mode HUD; update headline figures; remove beam wing from 3D model | 20–25% of dev time |
| **Phase 2** (2 weeks) | Circuit with Active Aero zone markers; energy budget HUD; power unit diagram update; telemetry + 3D sync | 25–30% of dev time |
| **Phase 3** (2 weeks) | WebXR portal mode; hand interactor part-grabbing; AR marker improvements; test on Quest browser | 20–25% of dev time |
| **Phase 4** (1 week) | Expanded 2022 vs 2026 comparison table; source links; part-explore interactions | 10–15% of dev time |

## Technical Notes & Guardrails

### Preserve Existing Principles
- **Never run `gltf-transform optimize` with defaults** – keep named parts separated (already documented)
- **`<Canvas flat>`, never `<Canvas shadows>`** – maintain flat shading for correct material colors
- **WebGL 2 only** – any WebXR additions must accept only webgl2 context
- **One console warning allowed** – R3F 9.8 Clock deprecation; keep test:stage passing
- **`<Canvas flat>`, never `<Canvas shadows>`** – no shadows, use PCFShadowMap in onCreated
- **One console warning is allowed, exactly: R3F 9.8 constructs a THREE.Clock** – monitor test:stage

### Performance Budgets (from test:stage)
- Stage budget: 120 KB gzipped (three excluded)
- Three 0.186 gzipped size constraints
- Three must not appear in initial chunk (import via dynamic import sibling)
- Console warnings: exactly one allowed (the Clock deprecation)

### Data Management
- **Models are cached as immutable** – changed GLB must have new filename (hash-based)
- **Sidecar keys are node names after three's sanitiser** – maintain node name consistency
- **One authored `view` is for the exploded pose** – write position/target against where part sits at k=1

## Conclusion

This project already delivers a compelling experiential-learning tool for 2026 F1 regulations. By aligning the enhancement plan with the PPTX Phase-I Review concepts and the actual 2026 rule changes, the app can:

1. **Educate** users on how DRS has been replaced by Active Aero + Overtake Mode
2. **Demonstrate** the aerodynamic trade-offs (downforce vs drag) in real time
3. **Engage** users with interactive energy management and overtaking scenarios
4. **Extend** to WebXR immersion for "pulling apart" a life-size car in your room

The key is to maintain the project's existing performance budgets, transparent caveats (qualitative not CFD), and the clean separation between code-built data and 3D geometry that has made it so stable and testable.

---
*Implementation plan derived from PPTX Phase-I Review (F1_WebXR_DRS_Phase1_Review_Visual.pptx), 2026 FIA Formula 1 Technical Regulations, and the existing interactive-f1 codebase.*