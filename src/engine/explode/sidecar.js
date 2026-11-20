// Compiled / plain JS mirror of sidecar functions for Node runtimes without type stripping

const RESERVED_RE = /[[\].:/]/g;

export function sanitizeNodeName(name) {
  return name.replace(/\s/g, "_").replace(RESERVED_RE, "");
}

export function isSafeNodeName(name) {
  return /^[A-Za-z0-9_-]+$/.test(name);
}

const isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const isVec3 = (v) => Array.isArray(v) && v.length === 3 && v.every(isNum);
const isStr = (v) => typeof v === "string" && v.length > 0;
const key = (k) => (isSafeNodeName(k) ? `.${k}` : `[${JSON.stringify(k)}]`);

export function validateSidecar(input) {
  const errors = [];
  const err = (m) => errors.push(m);
  if (!isObj(input)) return { ok: false, errors: ["sidecar must be an object"] };

  if (input.schema !== 1) err("schema must be 1");
  if (!isStr(input.model)) err("model must be a string (the GLB's URL under /models/)");

  const assembly = input.assembly ?? {};
  if (!isObj(assembly)) err("assembly must be an object");
  else {
    if (assembly.centre != null && !isVec3(assembly.centre)) err("assembly.centre must be [x, y, z] or null");
    if (assembly.radius != null && !(isNum(assembly.radius) && assembly.radius > 0)) err("assembly.radius must be a positive number or null");
    if (assembly.axis != null && !["x", "y", "z"].includes(assembly.axis)) err('assembly.axis must be "x", "y", "z" or null');
    if (assembly.frame != null && !(isNum(assembly.frame) && assembly.frame > 0)) err("assembly.frame must be a positive number or null");
    const cam = assembly.camera;
    if (cam != null && !(isObj(cam) && isNum(cam.azimuth) && isNum(cam.polar))) err("assembly.camera must be { azimuth: number, polar: number } or null");
  }

  const groups = input.groups ?? {};
  if (!isObj(groups)) err("groups must be an object");
  else {
    for (const [id, g] of Object.entries(groups)) {
      const at = `groups${key(id)}`;
      if (!isObj(g)) { err(`${at} must be an object`); continue; }
      if (!isStr(g.label)) err(`${at}.label must be a non-empty string`);
      if (!(Number.isInteger(g.stage) && g.stage >= 0)) err(`${at}.stage must be a whole number >= 0`);
      if (g.explode !== undefined && !isVec3(g.explode)) err(`${at}.explode must be [x, y, z]`);
    }
  }

  if (!isObj(input.parts) || Object.keys(input.parts).length === 0) err("parts must be an object with at least one part");
  else {
    const partIds = new Set(Object.keys(input.parts));
    for (const [id, p] of Object.entries(input.parts)) {
      const at = `parts${key(id)}`;
      if (!isSafeNodeName(id)) err(`${at}: key is not a safe node name (use only A-Z, a-z, 0-9, _ and -)`);
      if (!isObj(p)) { err(`${at} must be an object`); continue; }
      if (!isStr(p.label)) err(`${at}.label must be a non-empty string`);
      if (!isStr(p.copy)) err(`${at}.copy must be a non-empty string (a CopyBook key)`);
      if (p.group !== undefined && !(isStr(p.group) && isObj(groups) && p.group in groups)) err(`${at}.group "${String(p.group)}" is not a key of groups`);
      if (p.explode !== undefined && !isVec3(p.explode)) err(`${at}.explode must be [x, y, z]`);
      if (p.stage !== undefined && !(Number.isInteger(p.stage) && p.stage >= 0)) err(`${at}.stage must be a whole number >= 0`);
      if (p.order !== undefined && !(isNum(p.order) && p.order >= 0 && p.order <= 1)) err(`${at}.order must be a number from 0 to 1`);
      if (p.pickable !== undefined && typeof p.pickable !== "boolean") err(`${at}.pickable must be a boolean`);
      if (p.leader !== undefined && p.leader !== "always" && p.leader !== "hover") err(`${at}.leader must be "always" or "hover"`);
      if (p.procedural !== undefined && typeof p.procedural !== "boolean") err(`${at}.procedural must be a boolean`);
      if (p.view !== undefined && !(isObj(p.view) && isVec3(p.view.position) && isVec3(p.view.target))) err(`${at}.view must be { position: [x, y, z], target: [x, y, z] }`);
      if (p.assemble !== undefined) {
        const a = p.assemble;
        if (!isObj(a) || !isStr(a.slot) || !(isNum(a.snap) && a.snap > 0) || !Array.isArray(a.after)) {
          err(`${at}.assemble must be { slot: string, snap: number > 0, after: string[] }`);
        } else {
          for (const dep of a.after) if (!partIds.has(dep)) err(`${at}.assemble.after names "${String(dep)}", which is not a part`);
        }
      }
    }
  }

  if (input.xray !== undefined) {
    if (!Array.isArray(input.xray) || input.xray.length === 0) err("xray must be a non-empty array of group ids");
    else {
      const seen = new Set();
      for (const g of input.xray) {
        if (!(isStr(g) && isObj(groups) && Object.hasOwn(groups, g))) err(`xray names "${String(g)}", which is not a key of groups`);
        else if (seen.has(g)) err(`xray names "${g}" twice`);
        else seen.add(g);
      }
    }
  }

  return errors.length ? { ok: false, errors } : { ok: true, sidecar: input };
}

export function parseSidecar(input, name = "sidecar") {
  const r = validateSidecar(input);
  if (!r.ok) throw new Error(`${name} is invalid:\n  ${r.errors.join("\n  ")}`);
  return r.sidecar;
}
