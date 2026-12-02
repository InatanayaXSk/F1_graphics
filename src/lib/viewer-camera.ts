import type { CameraControls } from "@/engine/explode/camera";
import type { ViewCommand } from "@/components/cgvr/viewer-controls";

/** App-level controls; keep the shared exploded-view engine unchanged. */
export function connectViewerControls(controls: CameraControls, dom: HTMLElement, reset?: () => void): () => void {
  const wheel = controls.mouseButtons.wheel;
  controls.mouseButtons.wheel = 0;
  const host = dom.closest("[data-simulator]");
  let published = 0;
  let initial: { yaw: number; polar: number; distance: number } | null = null;
  const publish = () => {
    initial ??= { yaw: controls.azimuthAngle, polar: controls.polarAngle, distance: controls.distance };
    const now = performance.now();
    if (now - published < 80) return;
    published = now;
    host?.dispatchEvent(new CustomEvent("viewer-state", { detail: {
      yaw: Math.round(((controls.azimuthAngle * 180 / Math.PI + 180) % 360 + 360) % 360 - 180),
      pitch: Math.round(90 - controls.polarAngle * 180 / Math.PI),
    } }));
  };
  const command = (event: Event) => {
    if (!controls.enabled) return;
    const c = (event as CustomEvent<ViewCommand>).detail;
    controls.dispatchEvent({ type: "controlstart" });
    if (c.reset && reset) reset();
    else if (c.reset && initial) {
      void controls.rotateTo(initial.yaw, initial.polar, true);
      void controls.dollyTo(initial.distance, true);
    } else {
      if (c.yaw !== undefined || c.pitch !== undefined) void controls.rotateTo(c.yaw === undefined ? controls.azimuthAngle : c.yaw * Math.PI / 180, c.pitch === undefined ? controls.polarAngle : (90 - c.pitch) * Math.PI / 180, true);
      if (c.zoom) void controls.dollyTo(Math.max(controls.minDistance, Math.min(controls.maxDistance, controls.distance * c.zoom)), true);
    }
  };
  host?.addEventListener("viewer-command", command);
  controls.addEventListener("update", publish);
  controls.addEventListener("rest", publish);
  publish();
  return () => {
    controls.mouseButtons.wheel = wheel;
    host?.removeEventListener("viewer-command", command);
    controls.removeEventListener("update", publish);
    controls.removeEventListener("rest", publish);
  };
}
