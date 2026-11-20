/**
 * Procedural F1-style 3D Car built purely in Three.js using geometric primitives.
 * Implements a strict parent-child transform hierarchy:
 *
 * proceduralCarRoot (Group)
 * ├── chassis (Group)
 * │   ├── nose (Mesh)
 * │   ├── cockpit (Group)
 * │   │   ├── cavity (Mesh)
 * │   │   └── steeringWheel (Mesh)
 * │   ├── halo (Group)
 * │   │   ├── centralStrut (Mesh)
 * │   │   └── safetyHoop (Mesh)
 * │   ├── sidepods (Group: left & right sidepods + intakes)
 * │   ├── engineCover (Mesh: dorsal fin + shark fin)
 * │   └── floor (Mesh: tea-tray splitter + rear diffuser)
 * ├── frontWingAssembly (Group)
 * │   ├── mainplane (Mesh)
 * │   ├── endplates (Meshes)
 * │   └── frontFlapPivot (Group - articulated rotation axis)
 * │       └── frontFlapMesh (Mesh)
 * ├── rearWingAssembly (Group)
 * │   ├── pillars (Meshes)
 * │   ├── endplates (Meshes)
 * │   ├── lowerBeam (Mesh)
 * │   └── rearFlapPivot (Group - DRS hinge axis)
 * │       └── rearFlapMesh (Mesh)
 * └── suspensionAndWheels (Group)
 *     ├── frontLeft (steerPivot -> spinPivot -> wheelMesh)
 *     ├── frontRight (steerPivot -> spinPivot -> wheelMesh)
 *     ├── rearLeft (spinPivot -> wheelMesh)
 *     ├── rearRight (spinPivot -> wheelMesh)
 *     └── wishbones (Meshes)
 */

import * as THREE from "three";

export interface ProceduralPivots {
  frontFlapPivot: THREE.Group;
  rearFlapPivot: THREE.Group;
  frontLeftSteerPivot: THREE.Group;
  frontRightSteerPivot: THREE.Group;
  wheels: THREE.Group[];
}

export interface ProceduralF1Car {
  root: THREE.Group;
  chassis: THREE.Group;
  frontWing: THREE.Group;
  rearWing: THREE.Group;
  pivots: ProceduralPivots;
  materials: {
    bodywork: THREE.MeshStandardMaterial;
    carbon: THREE.MeshStandardMaterial;
    titanium: THREE.MeshStandardMaterial;
    rubber: THREE.MeshStandardMaterial;
    accent: THREE.MeshStandardMaterial;
    glow: THREE.MeshStandardMaterial;
  };
  setAeroConfiguration(mode: "corner" | "straight" | "drs", ratio?: number): void;
  setSteerAngle(radians: number): void;
  setWheelSpin(radians: number): void;
}

export function createProceduralF1Car(accentColor = "#00d2be"): ProceduralF1Car {
  const root = new THREE.Group();
  root.name = "procedural-f1-car";

  // -------------------------------------------------------------
  // Materials
  // -------------------------------------------------------------
  const bodywork = new THREE.MeshStandardMaterial({
    color: "#0b0c0e",
    roughness: 0.22,
    metalness: 0.35,
    name: "proc-bodywork",
  });

  const carbon = new THREE.MeshStandardMaterial({
    color: "#181a1e",
    roughness: 0.65,
    metalness: 0.15,
    name: "proc-carbon",
  });

  const titanium = new THREE.MeshStandardMaterial({
    color: "#8a919e",
    roughness: 0.3,
    metalness: 0.85,
    name: "proc-titanium",
  });

  const rubber = new THREE.MeshStandardMaterial({
    color: "#1a1a1a",
    roughness: 0.88,
    metalness: 0.05,
    name: "proc-rubber",
  });

  const accent = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.2,
    metalness: 0.4,
    name: "proc-accent",
  });

  const glow = new THREE.MeshStandardMaterial({
    color: "#ff3b3b",
    emissive: "#ff2222",
    emissiveIntensity: 0.8,
    roughness: 0.5,
  });

  // -------------------------------------------------------------
  // 1. Chassis Group
  // -------------------------------------------------------------
  const chassis = new THREE.Group();
  chassis.name = "chassis";

  // Monocoque / Nose Cone (tapered towards front, nose is -X)
  const noseGeo = new THREE.BoxGeometry(2.1, 0.28, 0.52);
  const noseMesh = new THREE.Mesh(noseGeo, bodywork);
  noseMesh.position.set(-1.15, 0.36, 0);
  noseMesh.scale.set(1.0, 0.8, 0.7);
  chassis.add(noseMesh);

  // Nose tip
  const tipGeo = new THREE.ConeGeometry(0.24, 0.65, 16);
  tipGeo.rotateZ(Math.PI / 2);
  const tipMesh = new THREE.Mesh(tipGeo, bodywork);
  tipMesh.position.set(-2.45, 0.28, 0);
  chassis.add(tipMesh);

  // Cockpit area & safety cell
  const monocoqueGeo = new THREE.BoxGeometry(1.6, 0.52, 0.72);
  const monocoqueMesh = new THREE.Mesh(monocoqueGeo, bodywork);
  monocoqueMesh.position.set(0.15, 0.45, 0);
  chassis.add(monocoqueMesh);

  // Cockpit rim & seat opening
  const cockpitHoleGeo = new THREE.BoxGeometry(0.75, 0.25, 0.46);
  const cockpitHole = new THREE.Mesh(cockpitHoleGeo, carbon);
  cockpitHole.position.set(0.05, 0.62, 0);
  chassis.add(cockpitHole);

  // Steering Wheel
  const wheelHubGeo = new THREE.BoxGeometry(0.04, 0.14, 0.22);
  const steeringWheel = new THREE.Mesh(wheelHubGeo, carbon);
  steeringWheel.position.set(-0.25, 0.58, 0);
  chassis.add(steeringWheel);

  // Halo Safety Structure (Titanium hoop + central support strut)
  const haloGroup = new THREE.Group();
  haloGroup.name = "halo";

  const centralStrutGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.34, 16);
  centralStrutGeo.rotateZ(-0.25);
  const centralStrut = new THREE.Mesh(centralStrutGeo, titanium);
  centralStrut.position.set(-0.22, 0.68, 0);
  haloGroup.add(centralStrut);

  const hoopCurve = new THREE.EllipseCurve(0, 0, 0.32, 0.26, 0, Math.PI, false, 0);
  const hoopGeo = new THREE.TubeGeometry(
    new THREE.CurvePath<THREE.Vector3>(),
    24,
    0.024,
    8,
    false
  );
  // Simpler robust torus representation for safety hoop
  const hoopTorus = new THREE.TorusGeometry(0.26, 0.022, 12, 24, Math.PI);
  hoopTorus.rotateX(Math.PI / 2);
  hoopTorus.rotateY(Math.PI / 2);
  const hoopMesh = new THREE.Mesh(hoopTorus, titanium);
  hoopMesh.position.set(0.08, 0.82, 0);
  haloGroup.add(hoopMesh);
  chassis.add(haloGroup);

  // Sidepods (Left and Right) with cooling inlets
  const sidepodGeo = new THREE.BoxGeometry(1.5, 0.42, 0.42);
  const leftSidepod = new THREE.Mesh(sidepodGeo, bodywork);
  leftSidepod.position.set(0.35, 0.36, 0.55);
  chassis.add(leftSidepod);

  const rightSidepod = new THREE.Mesh(sidepodGeo, bodywork);
  rightSidepod.position.set(0.35, 0.36, -0.55);
  chassis.add(rightSidepod);

  // Sidepod radiator intakes (hollow dark mouth)
  const intakeGeo = new THREE.BoxGeometry(0.06, 0.32, 0.36);
  const leftIntake = new THREE.Mesh(intakeGeo, carbon);
  leftIntake.position.set(-0.41, 0.38, 0.55);
  chassis.add(leftIntake);

  const rightIntake = new THREE.Mesh(intakeGeo, carbon);
  rightIntake.position.set(-0.41, 0.38, -0.55);
  chassis.add(rightIntake);

  // Engine cover & Shark Fin dorsal spine
  const engineCoverGeo = new THREE.BoxGeometry(1.4, 0.45, 0.45);
  const engineCover = new THREE.Mesh(engineCoverGeo, bodywork);
  engineCover.position.set(1.2, 0.52, 0);
  chassis.add(engineCover);

  const sharkFinGeo = new THREE.BoxGeometry(0.85, 0.35, 0.025);
  const sharkFin = new THREE.Mesh(sharkFinGeo, accent);
  sharkFin.position.set(1.4, 0.8, 0);
  chassis.add(sharkFin);

  // Floor & Underbody with Diffuser
  const floorGeo = new THREE.BoxGeometry(3.6, 0.05, 1.6);
  const floorMesh = new THREE.Mesh(floorGeo, carbon);
  floorMesh.position.set(0.1, 0.12, 0);
  chassis.add(floorMesh);

  // Rear rain light (FIA red LED)
  const rainLightGeo = new THREE.BoxGeometry(0.05, 0.08, 0.14);
  const rainLight = new THREE.Mesh(rainLightGeo, glow);
  rainLight.position.set(2.4, 0.22, 0);
  chassis.add(rainLight);

  root.add(chassis);

  // -------------------------------------------------------------
  // 2. Front Wing Assembly (with Articulated Flap Pivot)
  // -------------------------------------------------------------
  const frontWing = new THREE.Group();
  frontWing.name = "frontWingAssembly";
  frontWing.position.set(-2.55, 0.18, 0);

  // Front Mainplane
  const fMainGeo = new THREE.BoxGeometry(0.48, 0.04, 1.85);
  const fMainMesh = new THREE.Mesh(fMainGeo, carbon);
  frontWing.add(fMainMesh);

  // Front Endplates (Left & Right)
  const fEndplateGeo = new THREE.BoxGeometry(0.55, 0.28, 0.03);
  const fEndL = new THREE.Mesh(fEndplateGeo, accent);
  fEndL.position.set(0.02, 0.1, 0.92);
  frontWing.add(fEndL);

  const fEndR = new THREE.Mesh(fEndplateGeo, accent);
  fEndR.position.set(0.02, 0.1, -0.92);
  frontWing.add(fEndR);

  // Front Flap Pivot (Articulated for 2026 Active Aero Z/X mode)
  const frontFlapPivot = new THREE.Group();
  frontFlapPivot.name = "frontFlapPivot";
  frontFlapPivot.position.set(-0.06, 0.05, 0); // Hinge line

  const fFlapGeo = new THREE.BoxGeometry(0.24, 0.025, 1.76);
  const frontFlapMesh = new THREE.Mesh(fFlapGeo, bodywork);
  frontFlapMesh.position.set(0.12, 0.02, 0);
  frontFlapPivot.add(frontFlapMesh);
  frontWing.add(frontFlapPivot);

  root.add(frontWing);

  // -------------------------------------------------------------
  // 3. Rear Wing Assembly (with DRS Flap Pivot)
  // -------------------------------------------------------------
  const rearWing = new THREE.Group();
  rearWing.name = "rearWingAssembly";
  rearWing.position.set(2.05, 0.72, 0);

  // Twin Center Mounting Pylons / Swan-necks
  const pylonGeo = new THREE.BoxGeometry(0.06, 0.65, 0.035);
  const pylonL = new THREE.Mesh(pylonGeo, carbon);
  pylonL.position.set(-0.1, -0.22, 0.14);
  rearWing.add(pylonL);

  const pylonR = new THREE.Mesh(pylonGeo, carbon);
  pylonR.position.set(-0.1, -0.22, -0.14);
  rearWing.add(pylonR);

  // Rear Wing Endplates
  const rEndplateGeo = new THREE.BoxGeometry(0.58, 0.52, 0.03);
  const rEndL = new THREE.Mesh(rEndplateGeo, accent);
  rEndL.position.set(0, 0.06, 0.58);
  rearWing.add(rEndL);

  const rEndR = new THREE.Mesh(rEndplateGeo, accent);
  rEndR.position.set(0, 0.06, -0.58);
  rearWing.add(rEndR);

  // Lower Mainplane
  const rMainGeo = new THREE.BoxGeometry(0.32, 0.04, 1.14);
  const rMainMesh = new THREE.Mesh(rMainGeo, carbon);
  rMainMesh.position.set(-0.08, -0.06, 0);
  rearWing.add(rMainMesh);

  // Rear Flap Pivot (DRS / Straight Mode hinge axis)
  const rearFlapPivot = new THREE.Group();
  rearFlapPivot.name = "rearFlapPivot";
  rearFlapPivot.position.set(0.12, 0.18, 0); // Trailing edge pivot

  const rFlapGeo = new THREE.BoxGeometry(0.26, 0.03, 1.12);
  const rearFlapMesh = new THREE.Mesh(rFlapGeo, bodywork);
  rearFlapMesh.position.set(-0.12, 0, 0);
  rearFlapPivot.add(rearFlapMesh);
  rearWing.add(rearFlapPivot);

  root.add(rearWing);

  // -------------------------------------------------------------
  // 4. Wheels & Suspension Group
  // -------------------------------------------------------------
  const wheelsGroup = new THREE.Group();
  wheelsGroup.name = "suspensionAndWheels";

  const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.36, 24);
  wheelGeo.rotateX(Math.PI / 2);

  const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.365, 16);
  rimGeo.rotateX(Math.PI / 2);

  function createWheel(id: string): { assembly: THREE.Group; spin: THREE.Group } {
    const assembly = new THREE.Group();
    assembly.name = `${id}-assembly`;

    const spin = new THREE.Group();
    spin.name = `${id}-spin`;

    const tire = new THREE.Mesh(wheelGeo, rubber);
    spin.add(tire);

    const rim = new THREE.Mesh(rimGeo, carbon);
    spin.add(rim);

    // Pirelli style accent ring on tire sidewall
    const ringGeo = new THREE.TorusGeometry(0.345, 0.012, 8, 24);
    ringGeo.rotateY(Math.PI / 2);
    const ringMesh = new THREE.Mesh(ringGeo, accent);
    spin.add(ringMesh);

    assembly.add(spin);
    return { assembly, spin };
  }

  // Front Left
  const fl = createWheel("wheel-fl");
  const frontLeftSteerPivot = new THREE.Group();
  frontLeftSteerPivot.name = "fl-steer";
  frontLeftSteerPivot.position.set(-1.68, 0.35, 0.82);
  frontLeftSteerPivot.add(fl.assembly);
  wheelsGroup.add(frontLeftSteerPivot);

  // Front Right
  const fr = createWheel("wheel-fr");
  const frontRightSteerPivot = new THREE.Group();
  frontRightSteerPivot.name = "fr-steer";
  frontRightSteerPivot.position.set(-1.68, 0.35, -0.82);
  frontRightSteerPivot.add(fr.assembly);
  wheelsGroup.add(frontRightSteerPivot);

  // Rear Left
  const rl = createWheel("wheel-rl");
  rl.assembly.position.set(1.72, 0.36, 0.82);
  wheelsGroup.add(rl.assembly);

  // Rear Right
  const rr = createWheel("wheel-rr");
  rr.assembly.position.set(1.72, 0.36, -0.82);
  wheelsGroup.add(rr.assembly);

  // Suspension Wishbone Rods
  const wishboneGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.58, 8);
  wishboneGeo.rotateZ(Math.PI / 3);

  const wbFL = new THREE.Mesh(wishboneGeo, carbon);
  wbFL.position.set(-1.42, 0.36, 0.52);
  wheelsGroup.add(wbFL);

  const wbFR = new THREE.Mesh(wishboneGeo, carbon);
  wbFR.position.set(-1.42, 0.36, -0.52);
  wheelsGroup.add(wbFR);

  root.add(wheelsGroup);

  const allSpinWheels = [fl.spin, fr.spin, rl.spin, rr.spin];

  return {
    root,
    chassis,
    frontWing,
    rearWing,
    pivots: {
      frontFlapPivot,
      rearFlapPivot,
      frontLeftSteerPivot,
      frontRightSteerPivot,
      wheels: allSpinWheels,
    },
    materials: { bodywork, carbon, titanium, rubber, accent, glow },

    /**
     * Animate active aero wings via pivot rotations:
     * - Corner Mode (Z-Mode): Front flap 0 rad, Rear flap 0 rad (high downforce)
     * - Straight Mode (X-Mode): Front flap -0.14 rad, Rear flap +0.38 rad (low drag)
     * - DRS Mode: Rear flap +0.48 rad
     */
    setAeroConfiguration(mode: "corner" | "straight" | "drs", ratio = 1.0) {
      const r = Math.max(0, Math.min(1, ratio));
      if (mode === "corner") {
        frontFlapPivot.rotation.z = THREE.MathUtils.lerp(frontFlapPivot.rotation.z, 0, r);
        rearFlapPivot.rotation.z = THREE.MathUtils.lerp(rearFlapPivot.rotation.z, 0, r);
      } else if (mode === "straight") {
        frontFlapPivot.rotation.z = THREE.MathUtils.lerp(frontFlapPivot.rotation.z, -0.16, r);
        rearFlapPivot.rotation.z = THREE.MathUtils.lerp(rearFlapPivot.rotation.z, 0.42, r);
      } else if (mode === "drs") {
        frontFlapPivot.rotation.z = 0;
        rearFlapPivot.rotation.z = THREE.MathUtils.lerp(rearFlapPivot.rotation.z, 0.52, r);
      }
    },

    setSteerAngle(radians: number) {
      frontLeftSteerPivot.rotation.y = radians;
      frontRightSteerPivot.rotation.y = radians;
    },

    setWheelSpin(radians: number) {
      for (const w of allSpinWheels) {
        w.rotation.z = radians;
      }
    },
  };
}
