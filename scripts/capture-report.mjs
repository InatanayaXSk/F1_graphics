import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve('reports');
const out = path.join(root, 'screenshots');
mkdirSync(out, { recursive: true });
const base = process.env.STAGE_URL || 'http://localhost:3000';
const browser = await chromium.launch({ headless: true, channel: 'msedge' });
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1.5 });
const page = await context.newPage();
const resume = process.env.REPORT_RESUME;
const figures = resume ? JSON.parse(readFileSync(path.join(root,'screenshot-manifest.json'),'utf8')).figures : [];
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.setDefaultTimeout(30000);
const settle = (ms = 1400) => page.waitForTimeout(ms);
async function open(route = '/') {
  await page.goto(base + route, { waitUntil: 'load', timeout: 120000 });
  await page.locator('[data-stage-ready=true]').first().waitFor({ timeout: 120000 });
  await page.addStyleTag({ content: 'nextjs-portal { display:none !important; }' });
  await settle(3500);
}
async function theme(value) {
  await page.locator(`[data-theme-option="${value}"]`).click();
  await settle();
}
async function camera(yaw, pitch) {
  await page.getByLabel('Horizontal viewing angle', { exact: true }).fill(String(yaw));
  await settle(1200);
  await page.getByLabel('Vertical viewing angle', { exact: true }).fill(String(pitch));
  await settle();
}
async function fullscreen() {
  await page.getByRole('button', { name: 'Fullscreen 3D', exact: true }).click();
  await settle();
}
async function exit() {
  await page.getByRole('button', { name: 'Exit Fullscreen', exact: true }).click();
  await settle(500);
}
async function shot(id, title, caption, selector = '[data-stage-gate]', category = 'Graphics features') {
  const filename = `${id}.png`;
  await page.mouse.move(0, 0);
  if (selector) await page.locator(selector).first().screenshot({ path: path.join(out, filename), timeout: 60000 });
  else await page.screenshot({ path: path.join(out, filename), timeout: 60000 });
  const old = figures.findIndex(f => f.filename === filename);
  const figure = { filename, title, caption, category, url: page.url() };
  if (old >= 0) figures[old] = figure;
  else figures.push(figure);
  console.log('Saved', filename);
}
try {
  if (!resume) {
  await open('/?explode=0&livery=badcodes');
  await theme('light');
  await shot('01-project-interface', 'Interactive F1 workspace', 'The working application combines a WebGL 3D viewport with camera controls, component selection and numerical readouts.', '[data-simulator]');
  await fullscreen();
  await camera(-54, 23);
  await shot('02-hero-light', 'Studio rendering — light theme', 'Perspective projection, physically based materials, environment reflections and ground shadows give the assembled model depth.');
  for (const [id, name] of [['powder-blue','Powder blue and orange'],['white-stripes','White with blue and red stripes'],['black-gold','Black and gold'],['orange-blue','Orange and blue'],['silver','Silver to black with teal'],['racing-red','Racing red'],['ghost','Ghost'],['badcodes','CGVR Lab Edition']]) {
    await exit();
    await page.locator(`[data-livery-option="${id}"]`).check();
    await fullscreen();
    await camera(-54, 23);
    await shot(`livery-${id}`, name, 'The same geometry and camera with a different procedural shader paint scheme. Compare colour regions, stripes and material highlights.', '[data-stage-gate]', 'All eight liveries');
  }
  for (const [id, title, yaw, pitch, caption] of [
    ['03-side-profile','Side profile',0,8,'A low side view shows silhouette, wheelbase, wing positions and component proportions. This remains a perspective view.'],
    ['04-front-view','Front view',-90,8,'A front-facing perspective shows symmetry, tyre spacing, suspension and the front wing.'],
    ['05-rear-view','Rear view',90,12,'The rear view exposes the rear wing, rear tyres, diffuser and exhaust region.'],
    ['06-top-view','Near top view',0,85,'A high camera elevation reveals the plan layout, cockpit, wheel placement and front-to-rear arrangement.'],
    ['07-rear-three-quarter','Rear three-quarter view',45,25,'Orbiting the camera changes the view matrix while the geometry stays in its world coordinate frame.']
  ]) { await camera(yaw,pitch); await shot(id,title,caption); }
  await camera(-54,23);
  await exit(); await theme('dark'); await fullscreen();
  await shot('08-hero-dark','Studio rendering — dark theme','Dark-theme lighting and background provide a second presentation style for the same mesh and paint scheme.');
  await exit(); await theme('light');
  for (const [value,id,title,caption] of [
    ['0.45','09-exploded-bodywork','Exploded bodywork','Interpolated translations separate the wings, wheels and outer assemblies. Child meshes retain their local relationships in the scene graph.'],
    ['1','10-exploded-power-unit','Fully exploded assembly','The second explode stage exposes the illustrative power unit. This demonstrates hierarchical modelling and animated local-to-world transforms.']
  ]) {
    await page.locator('[data-explode-range]').fill(value); await settle(2200);
    await fullscreen(); await shot(id,title,caption); await exit();
  }
  await page.locator('[data-explode-range]').fill('0');
  await page.locator('[data-xray-range]').fill('0.85'); await settle();
  await fullscreen(); await shot('11-xray','X-ray transparency','The X-ray control fades the outer groups to reveal internal geometry; discuss alpha blending, depth ordering and layered surfaces.'); await exit();
  await page.locator('[data-xray-range]').fill('0');
  for (const [part,id,title] of [['front-wing','12-selected-front-wing','Selected front wing'],['pu-ice','13-engine-isolated','Isolated illustrative V6'],['pu-mgu-k','14-motor-isolated','Isolated electric motor']]) {
    const button = page.locator(`[data-part="${part}"]`);
    await button.click(); await settle();
    await page.locator('[data-explode-isolate]').click(); await settle();
    await fullscreen(); await shot(id,title,'Selecting a named scene node and isolating it demonstrates interactive component inspection and visibility filtering. Power-unit shapes are simplified diagrams, not engineering CAD.'); await exit();
    await page.locator('[data-explode-isolate]').click();
  }
  await page.locator('[data-explode-reset]').click();
  const graph = page.getByRole('heading', { name: 'Procedural 3D Scene Graph (Three.js)', exact:true }).locator('..').locator('..').locator('..');
  await graph.screenshot({path:path.join(out,'15-scene-graph.png')});
  figures.push({filename:'15-scene-graph.png',title:'Scene graph and affine transforms',caption:'The inspector describes mesh primitives, local pivots and the product of chassis, assembly, pivot and mesh transforms.',category:'Graphics features',url:page.url()});
  await page.locator('[data-lap-open]').click();
  await page.locator('[data-lap-toggle]:enabled').waitFor({timeout:60000});
  await fullscreen();
  await page.getByLabel('Lap progress',{exact:true}).fill('230'); await settle();
  await shot('16-monza-lap','Monza lap simulation','Vehicle motion follows a circuit path. Wheel spin, steering, body pitch and roll, camera tracking and live HUD demonstrate animation and coordinated transforms.',null,'Simulation');
  await page.locator('[data-lap-view]').click(); await settle();
  await shot('17-lap-camera','Alternate lap camera','An alternate simulation camera changes the relationship between viewer, vehicle and track.',null,'Simulation');
  await page.getByLabel('Lap circuit',{exact:true}).selectOption('monaco'); await settle(2000);
  await page.getByLabel('Lap progress',{exact:true}).fill('420'); await settle();
  await shot('18-monaco-lap','Monaco circuit','The second circuit demonstrates reuse of path-driven motion and road geometry with another layout.',null,'Simulation');
  await exit(); await page.locator('[data-lap-close]').click();
  }
  if (resume && !['repair','views'].includes(resume)) { await open('/?explode=0&livery=badcodes'); await theme('light'); }
  if (!['repair','views'].includes(resume)) {
  if (resume !== 'tunnel') {
  await page.locator('[data-pit-open]').click(); await settle();
  await page.locator('[data-pit-start]:enabled').click();
  await page.locator('[data-pit-target="jack"]').click(); await settle(500);
  await page.locator('[data-pit-target="front-left-wheel"]').click(); await settle(500);
  await page.locator('[data-pit-pause]').click();
  await fullscreen();
  await shot('19-pit-stop','Pit-stop transform animation','The raised chassis and detachable wheel illustrate state-driven rigid transforms and interactive animation.',null,'Simulation');
  await open('/?car=2022&explode=0'); await theme('light'); await fullscreen(); await camera(-54,23);
  await shot('20-2022-model','2022 car — pearl finish','A separate 2022 mesh provides a geometric comparison with the 2026 model. This model uses a neutral pearl finish.');
  await exit(); await page.locator('[data-explode-range]').fill('1'); await settle(2000); await fullscreen();
  await shot('21-2022-exploded','2022 exploded assembly','The shared explosion engine drives another model using its own component hierarchy and offsets.');
  }
  await open('/tunnel'); await theme('dark'); await settle(5000);
  await shot('22-tunnel-workspace','Wind tunnel workspace','The viewport, setup controls and score card link visual changes to adjustable parameters. Airflow and scores are qualitative game models, not validated CFD.', '[data-simulator]','Wind tunnel');
  await fullscreen();
  await shot('23-tunnel-speed-colour','Speed-coloured airflow','GPU-advected ribbons visualize qualitative airflow guided by a baked signed distance field. Colour encodes relative flow speed.', '[data-stage-gate]','Wind tunnel');
  await page.getByLabel('Colour by flow speed',{exact:true}).uncheck(); await settle(3000);
  await shot('24-tunnel-smoke','Monochrome smoke','A monochrome ribbon style emphasizes streamline paths, wake structure and occlusion around the model.', '[data-stage-gate]','Wind tunnel');
  await page.getByLabel('Colour by flow speed',{exact:true}).check();
  await page.locator('[data-tunnel-control="mode"] label').last().click(); await settle(3000);
  await shot('25-tunnel-straight','Straight-mode airflow','A different aero configuration changes flap pose and the qualitative particle field. Compare with the baseline corner-mode image.', '[data-stage-gate]','Wind tunnel');
  await page.locator('[data-tunnel-wand]').click();
  const tunnelBox = await page.locator('[data-stage-gate]').boundingBox();
  await page.mouse.move(tunnelBox.x + tunnelBox.width * 0.45, tunnelBox.y + tunnelBox.height * 0.55);
  await settle(3000);
  await shot('26-tunnel-smoke-wand','Smoke wand probe','A localized smoke source lets the user inspect a narrower region of the visualized field.', '[data-stage-gate]','Wind tunnel');
  await exit(); await theme('light'); await fullscreen(); await settle(2000);
  await shot('27-tunnel-light','Wind tunnel — light theme','The same simulation is shown against the light presentation theme.', '[data-stage-gate]','Wind tunnel');
  }
  if (!resume || resume === 'repair') {
    for (const [part,id,title] of [['front-wing','12-selected-front-wing','Front wing inspection'],['pu-ice','13-engine-isolated','Illustrative V6 inspection'],['pu-mgu-k','14-motor-isolated','Electric motor inspection']]) {
      await open(`/?explode=1&part=${part}&iso=1&livery=badcodes`);
      await theme('light'); await fullscreen();
      for (let i=0;i<3;i++) { await page.getByRole('button',{name:'Zoom out',exact:true}).click(); await settle(500); }
      await shot(id,title,'Component selection and isolation emphasize one named scene node. Surrounding meshes are dimmed for context. Internal power-unit shapes are illustrative diagrams.');
    }
    await open('/?explode=0&livery=badcodes'); await theme('light');
    await page.locator('[data-lap-open]').click();
    await page.locator('[data-lap-toggle]:enabled').waitFor({timeout:60000});
    await fullscreen();
    await page.getByLabel('Lap progress',{exact:true}).fill('230'); await settle();
    for (let i=0;i<2;i++) { await page.locator('[data-lap-view]').click(); await settle(700); }
    await shot('17-lap-camera','TV broadcast camera','An external TV-style camera shows the vehicle on the circuit with synchronized motion and a live simulation HUD.',null,'Simulation');
    await page.getByLabel('Lap circuit',{exact:true}).selectOption('monaco'); await settle(2500);
    await page.getByLabel('Lap progress',{exact:true}).fill('420'); await settle();
    await page.locator('[data-lap-view]').click(); await settle();
    await shot('18-monaco-lap','Monaco from above','A top-down simulation camera reveals the road layout and the car along its path. The same animation system is reused on another circuit.',null,'Simulation');
  }
  if (resume === 'views') {
    await open('/?explode=0&livery=badcodes'); await theme('light'); await fullscreen();
    await camera(90,12);
    await shot('05-rear-view','Rear view','The rear perspective exposes the rear wing, rear tyres, diffuser and exhaust region.');
    await camera(45,25);
    await shot('07-rear-three-quarter','Rear three-quarter view','Orbiting the camera changes the view matrix while the geometry stays in its world coordinate frame.');
  }
} finally {
  const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  writeFileSync(path.join(root,'screenshot-manifest.json'),JSON.stringify({capturedAt:new Date().toISOString(),viewport:'1920 × 1080 CSS pixels; 1.5× device scale',figures,errors},null,2));
  const sections = [...new Set(figures.map(f=>f.category))].map(category=>`<h2>${category}</h2>`+figures.filter(f=>f.category===category).map(f=>`<figure><a href="screenshots/${f.filename}"><img loading="lazy" src="screenshots/${f.filename}" alt="${escape(f.title)}"></a><figcaption><h3>${escape(f.title)}</h3><p>${escape(f.caption)}</p><code>${f.filename}</code></figcaption></figure>`).join('')).join('');
  writeFileSync(path.join(root,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Interactive F1 — Computer Graphics Report Figures</title><style>body{max-width:1200px;margin:40px auto;padding:0 24px;background:#f3f5f8;color:#162335;font:17px/1.6 system-ui}h1{line-height:1.2}h2{margin-top:64px;border-bottom:2px solid #bdc9d7}figure{margin:30px 0;background:white;border:1px solid #d5dce6;border-radius:12px;overflow:hidden;break-inside:avoid}img{display:block;width:100%;height:auto}figcaption{padding:16px 24px}h3,p{margin:0 0 10px}code{font-size:13px;color:#59687a}@media print{body{margin:0;max-width:none}figure{border-radius:0}h2{break-before:page}}</style><h1>Interactive F1: computer graphics figures</h1><p>${figures.length} actual application screenshots captured on 3 December 2026. Open an image for its original PNG. The captions are ready to adapt for a lab report.</p><p>Coverage: all eight supported liveries, light/dark themes, camera viewpoints, explosion, transparency, selection, procedural scene graph, lap and pit animation, both car generations, and wind-tunnel styles. Camera angles are perspective views. The internal power unit is illustrative; airflow is qualitative, not CFD. AR requires a compatible physical device and is not represented here.</p>${sections}</html>`);
  await browser.close();
  console.log(`Finished: ${figures.length} figures. Browser errors: ${errors.length}`);
}
