# Interactive Formula 1: 3D Car, Active Aero & Wind-Tunnel Experience
### Advanced Computer Graphics and Virtual Reality (CGVR) Project

[![Next.js](https://img.shields.io/badge/Next.js-16.4-black?logo=next.js)](https://nextjs.org/)
[![Three.js](https://img.shields.io/badge/Three.js-0.186-blue?logo=three.js)](https://threejs.org/)
[![React Three Fiber](https://img.shields.io/badge/@react--three/fiber-9.8-black)](https://docs.pmnd.rs/react-three-fiber)
[![WebXR](https://img.shields.io/badge/WebXR-Ready-green)](https://immersiveweb.dev/)
[![WebGL 2](https://img.shields.io/badge/WebGL-2.0-red)](https://www.khronos.org/webgl/)

---

## Table of Contents
1. [Project Overview & Product Vision](#1-project-overview--product-vision)
2. [How to Run the Project (Step-by-Step)](#2-how-to-run-the-project-step-by-step)
3. [User Experience & What You Will Be Doing](#3-user-experience--what-you-will-be-doing)
4. [The "Research Aspect" & Academic Contribution](#4-the-research-aspect--academic-contribution)
5. [Computer Graphics (CG) Concepts Applied](#5-computer-graphics-cg-concepts-applied)
6. [Virtual Reality & Augmented Reality (VR/AR) Concepts Applied](#6-virtual-reality--augmented-reality-vrar-concepts-applied)
7. [Technical Architecture & Repository Map](#7-technical-architecture--repository-map)
8. [Rendering Pipeline, Performance & Budgets](#8-rendering-pipeline-performance--budgets)
9. [Verification, Checks & Quality Assurance](#9-verification-checks--quality-assurance)

---

## 1. Project Overview & Product Vision

**Interactive Formula 1** is a high-fidelity 3D web application engineered to demonstrate modern **Computer Graphics (CG)**, **Real-Time Rendering**, and **Virtual Reality / WebXR (VR/AR)** technologies.

The application allows users to interactively disassemble a Formula 1 car through a multi-stage exploded view, inspect individual aerodynamic and mechanical components, visualize the regulatory transition between **2022 Ground Effect (DRS)** and **2026 Active Aerodynamics (Straight Mode vs. Corner Mode)**, explore qualitative airflow within a GPU-accelerated wind tunnel, simulate lap kinematics with synchronized vehicle dynamics, and project the car into physical space via Augmented Reality.

### Key Capabilities at a Glance:
- **CGVR Lab Branding & Identity**: Tailored specifically for the 7th Semester Computer Graphics & Virtual Reality laboratory curriculum.
- **Immersive Fullscreen 3D Mode**: Dedicated floating action button + stage toolbar control enabling borderless 3D spatial exploration.
- **Two-Stage Exploded View**: Hierarchical disassembly separating outer aerodynamic bodywork (Stage 1) followed by the internal 2026 Hybrid Power Unit (Stage 2).
- **Procedural 3D Scene Graph (`src/models/f1/procedural-car.ts`)**: Code-defined Three.js primitive hierarchy (chassis, nose, Halo titanium hoop, sidepods, front wing, rear wing with DRS hinge pivot, and 4 wheels with Ackermann steering knuckles and spin pivots).
- **2022 vs. 2026 Regulation Toggle**: Instant morphing between 2022 DRS kinematics and 2026 Active Aero front/rear wing elements.
- **Monza and Monaco lap simulator**: Geographic paths from [Tomislav Bacinger's MIT-licensed circuit dataset](https://github.com/bacinger/f1-circuits), projected into metres and scaled to Formula 1's published lengths (5,793 m and 3,337 m). The 3D road, minimap and tunnel setup comparisons share this geometry. Road widths, kerbs and flat elevation are illustrative. Speed, lap time, loads and active aero are simulated using the app's car model, not recorded telemetry.
- **Optional FastF1 importer (`scripts/fastf1_telemetry.py`)**: Fetches actual 2023 qualifying laps for both circuits when the upstream feed is accessible. It fails explicitly if the feed is unavailable and never fabricates telemetry. The feed returned HTTP 401 during this update, so playback uses the bundled geographic layouts. Import output is separate from the default simulator.
- **Immersive controls**: Fullscreen includes camera angle sliders, zoom and live readouts. Lap controls include pause, replay, progress scrubbing and 0.5×–4× playback. The wind tunnel adds relative-speed colouring, smoke visibility and slowed airflow; these are qualitative visualizations, not CFD.
- **7 Camera Perspectives**: Chase cam, Cockpit (driver POV behind Halo), TV Broadcast, Top-Down (tactical map), Free Orbit (mouse/keyboard 3D navigation), Front, and Side views.
- **Synchronized Telemetry HUD & Energy Gauge**: Digital speedometer, dynamic throttle/brake gauges, tachometer with shift lights, and 0–4 MJ hybrid energy deployment indicator with simulated Overtake Mode boost.
- **GPU Wind Tunnel Simulation (`/tunnel`)**: Qualitative fluid visualization using a 96×40×48 baked 3D Signed Distance Field (SDF) and GPU particle ribbon advection.
- **8 Shader-Synthesized Liveries**: Real-time GLSL fragment shader procedural texturing calculated from 3D rest-pose vertex positions without UV unwrapping.
- **WebXR / AR Tabletop Projection**: Scale-accurate AR inspection on mobile devices using `@google/model-viewer`.

---

## 2. How to Run the Project (Step-by-Step)

### System Requirements
- **Node.js**: v22.x or v24.x (Tested with Node v22.4.1)
- **Package Manager**: `npm` (comes with Node)
- **Browser**: Any modern WebGL 2 capable browser (Chrome, Edge, Firefox, Brave, Safari)

### Quick Start Commands

```bash
# 1. Clone or navigate to the workspace directory
cd e:\7thsem\cgvrlab

# 2. Verify model geometry and sidecar schemas
npm run check:sidecar

# 3. Verify static types
npm run typecheck

# 4. Start the development server
npm run dev
```

Open your browser and navigate to:
**`http://localhost:3000`** (or `http://localhost:3001` if port 3000 is occupied).

### Running Production Build & Serving
For peak 60 FPS rendering performance with asset optimizations:

```bash
# Build optimized production bundle
npm run build

# Start the production server
npm start
```

### Accessing the Wind Tunnel Directly
Navigate to:
**`http://localhost:3000/tunnel`**

---

## 3. User Experience & What You Will Be Doing

When running and presenting the application, the interactive journey includes:

### 3.1 3D Orbit & Scene Navigation
- **Orbit & Pan**: Click and drag to orbit around the 3D car model; right-click and drag to pan; scroll to zoom in/out smoothly.
- **Rest & Reset**: Double-click or click the reset button to restore the default camera framing.
- **Theme Toggle**: Switch between Dark Studio (carbon fiber styling) and Light Launch Set (photographic white-cyc daylight).

### 3.2 Two-Stage Exploded View (Hierarchical Disassembly)
- Drag the **Explode Slider** from `0.0` to `1.0`:
  - **Stage 1 (`0.0` - `0.5`)**: Exterior bodywork, front wing, rear wing, floor, sidepods, and wheels translate along computed normal/radial vectors, revealing the monocoque chassis and internal cooling geometry.
  - **Stage 2 (`0.5` - `1.0`)**: Internal mechanical components separate, exposing the **2026 Power Unit** (V6 Turbo, MGU-K electric motor, Energy Store battery pack, and sustainable fuel cell).
- Press the **Explode** button for a continuous smooth animation between assembled and disassembled states.

### 3.3 Component Selection & Technical Inspection
- Click on any physical 3D component (e.g., *Front Wing Flap*, *Halo*, *Rear Wing DRS Actuator*, *Sidepod Air Intake*, *MGU-K*).
- The camera smoothly interpolates to center the selected part in the viewport.
- The sidebar panel displays:
  - Component official title and engineering classification.
  - Regulation details citing primary FIA technical rules (Section C, 2026 PU regulations).
  - Quantitative metrics (dimensions, mass targets, power splits: 400 kW ICE + 350 kW Electric).
  - Copyable deep link address (`?part=<component_id>`).

### 3.4 2022 vs. 2026 Regulation Comparison
- Use the **Regulation Switcher** at the top right (`2022` vs `2026`):
  - **2022 Mode**: Features ground-effect tunnels, 18-inch wheels with aero covers, beam wings, and single-flap DRS (Drag Reduction System).
  - **2026 Mode**: Features active aerodynamic wings (flaps articulate front and rear), narrower track width (1900 mm), shorter wheelbase (3400 mm), removed beam wing, and 50/50 electrical/ICE power split.
- **Active Aero Modes (2026)**:
  - **Straight Mode (Low Drag)**: Flaps open to drop drag on straights.
  - **Corner Mode (High Downforce)**: Flaps close to generate peak cornering downforce.
- **Overtake Mode Simulation**:
  - Displays a conceptual 0–4 MJ energy deployment HUD.
  - Activates manual boost simulation when within energy thresholds.

### 3.5 3D GPU Wind Tunnel (`/tunnel`)
- Inspect the car inside a virtual wind tunnel enclosure.
- **Airflow Streamlines**: Millions of particles stream over the bodywork, deflected in real-time by a 3D Signed Distance Field (SDF).
- **Interactive Tuning Controls**:
  - Adjust vehicle ride height.
  - Toggle front and rear wing attack angles.
  - Reposition the smoke injector wand and floor rake.
  - Real-time aerodynamic balance and downforce/drag index readout.

### 3.6 Lap Simulation & Circuit Replay
- Click the **Lap Simulation** launcher.
- The car travels along a 3D spline circuit.
- Observe real-time suspension articulation, chassis pitch during braking, roll during cornering, and automated wing flap opening along straightaway zones.
- Interactive telemetry HUD graphs speed, throttle, brake, gear, and RPM.

### 3.7 Interactive Pit Stop Challenge
- Launch the **Pit Stop Challenge**.
- Click each of the four wheel nuts to operate the high-torque pneumatic wheel-gun.
- Watch the wheel gun vibration, tire removal, new tire mounting, and car descent from the pneumatic jacks.

### 3.8 Livery Picker (Procedural Shaders)
- Choose from 8 custom liveries (Ghost, BadCodes Neon, Racing Red, Powder Blue, Black & Gold, Silver Arrow, White Stripes, Orange/Blue).
- The entire page UI accent and 3D selection outline dynamically match the livery palette.

### 3.9 Mobile Augmented Reality (AR)
- Open on an iOS or Android device and tap **View in AR**.
- Surface detection places a 1:1 scale Formula 1 car onto your floor or tabletop.

---

## 4. The "Research Aspect" & Academic Contribution

### Clarifying the Academic Scope
In an academic review or viva, it is essential to be intellectually honest and precise:
> **This project is an advanced Applied Computer Graphics & Virtual Reality Engineering implementation.** It is **not** a Computational Fluid Dynamics (CFD) research solver (such as OpenFOAM or ANSYS Fluent), nor is it a validated real-world vehicle dynamics telemetry acquisition system.

Instead, its academic and engineering contributions lie in the field of **Interactive 3D Graphics Systems and Spatial Computing**:

```
                                  [ ACADEMIC FOCUS ]
                                           │
          ┌────────────────────────────────┴────────────────────────────────┐
          ▼                                                                 ▼
[ Computer Graphics Architecture ]                               [ Virtual Reality / Spatial UX ]
• Hierarchical Transform Kinematics                              • Progressive WebXR Stereoscopy
• Real-Time GPU Particle Advection via 3D SDF                    • Surface Hit-Testing & Planar Tracking
• Custom Procedural GLSL Vertex Rest-Pose Texturing              • 1:1 Real-World Scale Spatial Perception
• 120 KB Zero-Initial-Bundle Lazy WebGL Architecture             • Spatial Bounding Box Camera Interpolation
```

### Key Engineering Innovations:
1. **Procedural Shading Without UV Maps**:
   Real-world 3D scanned automotive models often lack clean UV coordinate parameterization. This project solves this using an analytical GLSL fragment shader pipeline that evaluates 3D coordinates in **rest-pose space ($x, y, z$ meters)** to procedurally project decals, racing stripes, and dual-tone liveries.
2. **GPU Signed Distance Field (SDF) Particle Flow**:
   Traditional particle systems either pass straight through complex 3D meshes or require costly CPU collision checks ($O(N \cdot M)$). Here, the car's 3D mesh is pre-voxelized into a 96×40×48 3D scalar distance field. A GPU fragment/compute shader samples the field gradient ($\nabla \phi$) to instantly compute deflection normal vectors $\vec{N} = \frac{\nabla \phi}{|\nabla \phi|}$, enabling silky 60 FPS airflow streamlines.
3. **Reversible Parametric Kinematic Trees**:
   A declarative JSON sidecar architecture (`src/data/f1.sidecar.json`) governs multi-stage exploded views, allowing smooth spatial interpolation along local vs. global vectors without mutating the base transform graph.

---

## 5. Computer Graphics (CG) Concepts Applied

The following core computer graphics concepts from your academic curriculum are concretely implemented:

### 5.1 Hierarchical Scene Graph & Local vs. World Coordinate Spaces
- **Concept**: Complex 3D models are structured as Directed Acyclic Graphs (DAG) of nested `THREE.Object3D` nodes.
- **Application**: The F1 car has root assemblies (`chassis`, `front_wing_assembly`, `rear_wing_assembly`, `suspension_fl`, `wheel_fl`).
- **Mathematical Form**:
  $$\mathbf{M}_{\text{world}} = \mathbf{M}_{\text{parent}} \cdot \mathbf{M}_{\text{local}}$$
  When the front wing translates during exploded view Stage 1, the individual active aero flaps remain in the front wing's local frame and can simultaneously rotate about their pivot axes.

### 5.2 Affine Transformations & Kinematic Articulation
- **Translation**: Exploded views apply parametric translation vectors:
  $$\mathbf{P}(t) = \mathbf{P}_0 + s(t) \cdot \vec{d}_{\text{explode}}$$
  where $s(t) \in [0, 1]$ is evaluated using smooth Hermite interpolation (`smoothstep`).
- **Rotation via Pivots**: The DRS flap and 2026 front wing active flaps do not rotate around origin $(0, 0, 0)$; they are grouped under dedicated pivot nodes placed along the physical hinge axis, rotating via Euler angles and Quaternions:
  $$\mathbf{q}_{\text{flap}}(\theta) = \left[ \cos\left(\frac{\theta}{2}\right), \sin\left(\frac{\theta}{2}\right)\vec{u}_{\text{axis}} \right]$$

### 5.3 Physically Based Rendering (PBR) & Material Pipeline
- Realized through Three.js `MeshStandardMaterial` adhering to the Cook-Torrance microfacet BRDF model:
  $$f_r(\mathbf{l}, \mathbf{v}) = \frac{D(\mathbf{h}) \cdot F(\mathbf{v}, \mathbf{h}) \cdot G(\mathbf{l}, \mathbf{v}, \mathbf{h})}{4 (\mathbf{n} \cdot \mathbf{l}) (\mathbf{n} \cdot \mathbf{v})}$$
- **Albedo / Base Color**: Distinguishes carbon fiber weave, painted composite panels, and Pirelli rubber compounds.
- **Roughness & Metalness**: High roughness for rubber tires ($R \approx 0.85$, $M \approx 0.0$); ultra-low roughness and clearcoat for painted bodywork ($R \approx 0.15$, $M \approx 0.2$); high metallic for exposed engine headers and suspension pushrods ($M \approx 0.95$).

### 5.4 Custom GLSL Shader Synthesis (Procedural Texturing)
- Located in `src/models/f1/livery-glsl.ts` and `src/models/f1/livery-apply.ts`.
- Replaces traditional 2D image texture lookups with mathematical spatial boundaries evaluated in the GPU Fragment Shader:
  ```glsl
  // Example procedural stripe mask in rest-pose model coordinates:
  float stripe = smoothstep(0.02, 0.025, abs(vRestPosition.x) - 0.15);
  vec3 finalColor = mix(uLiveryAccent, uLiveryBase, stripe);
  ```

### 5.5 Signed Distance Fields (SDF) & Vector Field Advection
- Located in `scripts/build-sdf.mjs` and `src/app/tunnel/`.
- A 3D scalar grid $\phi(x, y, z)$ stores the signed Euclidean distance from any spatial point to the car's nearest surface:
  $$\phi(\mathbf{x}) = \begin{cases} -d(\mathbf{x}, \partial \Omega) & \text{if } \mathbf{x} \in \Omega \text{ (inside car)} \\ +d(\mathbf{x}, \partial \Omega) & \text{if } \mathbf{x} \notin \Omega \text{ (in air)} \end{cases}$$
- Airflow particles update velocity $\mathbf{v}$ by querying the spatial gradient:
  $$\vec{E} = -\nabla \phi(x, y, z) = -\left( \frac{\partial \phi}{\partial x}, \frac{\partial \phi}{\partial y}, \frac{\partial \phi}{\partial z} \right)$$
  ensuring particles smoothly divert around the nosecone, sidepods, and rear wing.

### 5.6 Spatial Raycasting & Bounding Volume Hierarchies (BVH)
- User pointer clicks cast a ray from the camera lens through the normalized device coordinate (NDC) point $(x_{\text{ndc}}, y_{\text{ndc}}) \in [-1, 1]^2$.
- Accelerated via `three-mesh-bvh` to achieve instantaneous $O(\log N)$ triangle ray intersection for responsive 3D part picking.

### 5.7 Screen-Space Ambient Occlusion (SSAO) & Shadow Mapping
- Integrated via `n8ao` post-processing pass.
- Computes contact shadows in crevices where air intakes meet the chassis by sampling the screen depth buffer.
- Real-time shadows rendered using `PCFShadowMap` (Percentage Closer Filtering) for anti-aliased soft shadow boundaries beneath the floor and diffuser.

---

## 6. Virtual Reality & Augmented Reality (VR/AR) Concepts Applied

### 6.1 WebXR Device API & Dual-Frustum Stereoscopy
- WebXR creates two virtual camera viewports matching the user's inter-pupillary distance (IPD $\approx 64\text{ mm}$):
  $$\mathbf{M}_{\text{proj, left}} \neq \mathbf{M}_{\text{proj, right}}$$
- Dual-pass stereoscopic projection renders slightly offset images to left and right eyes to evoke real optical parallax and depth perception.

### 6.2 6-DoF Spatial Tracking (Degrees of Freedom)
- Tracks 3 translational axes $(X, Y, Z)$ and 3 rotational axes $(\text{Pitch}, \text{Yaw}, \text{Roll})$:
- Allows the user to physically walk around the virtual car, crouch under the front wing, or lean into the cockpit.

### 6.3 AR Surface Detection & Hit-Testing
- Evaluated via ARCore (Android) / ARKit (iOS) integrated through `<model-viewer>`.
- Feature points detected in the camera feed identify planar horizontal surfaces (floor or desk).
- User taps project a ray onto the detected plane, anchoring the car coordinate frame $(0, 0, 0)$ to the physical floor.

### 6.4 1:1 Physical Scale & Spatial Cognition
- In desktop 3D, scale is ambiguous. In VR/AR, the model is calibrated to real FIA metric units:
  - Length: $5.35\text{ m}$ (2022) / $5.00\text{ m}$ (2026).
  - Width: $2.00\text{ m}$ (2022) / $1.90\text{ m}$ (2026).
- Provides immediate physical intuition of the size, cockpit confinement, and aerodynamic scale.

---

## 7. Technical Architecture & Repository Map

```
cgvrlab/
├── public/
│   └── models/
│       ├── f1-2026.1d32fb13.glb      # 2026 Base Car GLB (Meshopt compressed)
│       ├── f222.d2c1885a.glb         # 2022 Regulation Variant GLB
│       ├── f226.f3ba7133.glb         # 2026 Regulation Variant GLB
│       ├── f1-sdf.1db581f0.bin       # 96x40x48 Baked 3D Signed Distance Field
│       └── fixture.476b6be4.glb      # Studio test rig & lighting bounds
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Server component (SEO, zero-JS part list)
│   │   ├── stage.tsx                 # Dynamic Canvas wrapper & WebGL renderer
│   │   ├── stage-client.tsx          # Dynamic import sibling (isolates Three.js chunk)
│   │   ├── car-experience.tsx        # Main interactive 3D UI, HUD, and controls
│   │   ├── livery-picker.tsx         # Livery selection controller
│   │   ├── lap-scene.ts              # Lap simulation kinematics & circuit camera
│   │   ├── pit-stop-scene.ts         # Pit stop challenge animation & sound state
│   │   └── tunnel/
│   │       ├── page.tsx              # Wind tunnel route (/tunnel)
│   │       ├── tunnel-stage.tsx      # Wind tunnel 3D scene & camera framing
│   │       ├── flow.ts               # GPU particle advection loop
│   │       └── ribbon.ts             # Streamline particle geometry buffers
│   ├── data/
│   │   ├── f1.sidecar.json           # Declarative explode offsets, stages, views
│   │   ├── f1.copy.ts                # Technical copybook & FIA regulation citations
│   │   └── aero.ts                   # Aero coefficient tables & downforce weights
│   ├── engine/
│   │   └── explode/
│   │       ├── stage.tsx             # Reusable Exploded View 3D Canvas
│   │       ├── sidecar.ts            # Sidecar validation schema & node sanitization
│   │       ├── sidecar.js            # Pure runtime ESM helper for Node scripts
│   │       ├── plan.ts               # Interpolation solver for multi-stage explode
│   │       └── camera.ts             # Smooth camera transitions & bounding box framing
│   └── models/
│       └── f1/
│           ├── livery-apply.ts       # Material patching with custom GLSL chunks
│           ├── livery-glsl.ts        # Analytical procedural shader definitions
│           ├── livery-*.ts           # 8 unique livery color & stripe parameters
│           └── power-unit.ts         # Procedural 3D 2026 Power Unit generator
├── scripts/
│   ├── check-sidecar.mjs             # Integrity check: GLB nodes vs sidecar keys
│   ├── check-stage.mjs               # Playwright browser test (test:stage)
│   └── build-sdf.mjs                 # Signed distance field voxelizer
├── package.json                      # Dependency declarations and NPM scripts
├── tsconfig.json                     # TypeScript compiler configuration
└── next.config.ts                    # Next.js security headers & caching policies
```

---

## 8. Rendering Pipeline, Performance & Budgets

The application enforces strict performance standards:
1. **Dynamic Stage Lazy Loading**: Three.js and React Three Fiber are never bundled into the initial document chunk. Server components deliver pre-rendered HTML for instant First Contentful Paint (FCP).
2. **Stage Chunk Budget**: The interactive 3D stage bundle is constrained to **$\le 120\text{ KB}$ gzipped** (excluding shared Three.js).
3. **Geometry Compression**: All 3D assets are pre-processed using `meshoptimizer` (`KHR_meshopt_compression` and `KHR_mesh_quantization`), reducing asset transmission size by over 70%.
4. **Target Framerate**: Constant 60 FPS on desktop WebGL 2 and 90/120 FPS on WebXR headsets.

---

## 9. Verification, Checks & Quality Assurance

All validation checks pass out of the box:

```bash
# Verify sidecar node mappings:
npm run check:sidecar
# Output:
# checked src/data/f1.sidecar.json
# checked src/data/f222.sidecar.json
# checked src/data/fixture.sidecar.json
# ok 3 sidecar(s) match their models and copy books

# Verify TypeScript types:
npm run typecheck
# Output: Exit code 0 (zero errors)

# Verify production build:
npm run build
# Output: Compiled successfully, routes generated: / and /tunnel
```

---

## 10. Summary for Viva / Project Presentation

When presenting this project to evaluators:
1. **Start with the assembled car**: Orbit around the vehicle, highlight the PBR shaders and procedural liveries.
2. **Demonstrate 3D Kinematics**: Drag the exploded view slider to demonstrate hierarchical scene-graph translations.
3. **Inspect a component**: Select the Halo or Front Wing to display camera interpolation and FIA technical metadata.
4. **Demonstrate Regulatory Comparison**: Switch to 2026 mode to show Active Aero flap rotation.
5. **Switch to Wind Tunnel (`/tunnel`)**: Showcase the 3D SDF particle streamlines and explain GPU gradient advection.
6. **Conclude with CGVR Concepts**: Articulate how affine transformations, PBR, GLSL shaders, SDF vector fields, and WebXR stereoscopy are utilized throughout the system.
