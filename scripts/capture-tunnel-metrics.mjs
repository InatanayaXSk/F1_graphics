import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const out = path.resolve('reports/wind-tunnel-metrics');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ headless: true, channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 1920, height: 1500 }, deviceScaleFactor: 2 });
const results = [], errors = [];
page.on('pageerror', e => errors.push(e.message));
const wait = ms => page.waitForTimeout(ms);
async function choice(group, value) {
  await page.locator(`[data-tunnel-control="${group}"] label`).filter({has:page.locator(`input[value="${value}"]`)}).click();
}
async function range(name, value) {
  await page.locator(`[data-tunnel-range="${name}"]`).fill(String(value));
}
const cases = [
  { id:'01-baseline-250', title:'Baseline setup at 250 km/h', speed:250, wing:'balanced', rear:0, mode:'corner', floor:'standard', circuit:'power', caption:'Reference setup on Monza. Use this image to explain the airflow, setup controls and all nine aerodynamic metrics.' },
  { id:'02-baseline-150', title:'Baseline setup at 150 km/h', speed:150, wing:'balanced', rear:0, mode:'corner', floor:'standard', circuit:'power', caption:'The same geometry at lower inlet speed. Compare downforce, drag, drag power and dynamic pressure with the reference image.' },
  { id:'03-baseline-330', title:'Baseline setup at 330 km/h', speed:330, wing:'balanced', rear:0, mode:'corner', floor:'standard', circuit:'power', caption:'The same geometry at higher inlet speed. Downforce and drag scale with speed squared in this model; drag power scales with speed cubed.' },
  { id:'04-low-drag-straight', title:'Low-drag Straight Mode at 250 km/h', speed:250, wing:'low-drag', rear:-10, mode:'straight', floor:'standard', circuit:'power', caption:'A shallow rear wing, low-drag front wing and Straight Mode demonstrate the trade-off between downforce, drag and top speed.' },
  { id:'05-high-downforce-monaco', title:'High-downforce setup on Monaco at 250 km/h', speed:250, wing:'high-downforce', rear:10, mode:'corner', floor:'aggressive', circuit:'technical', caption:'A high-downforce front wing, steeper rear wing and aggressive floor demonstrate the grip/drag trade-off on the technical circuit.' },
];
try {
  await page.goto((process.env.STAGE_URL || 'http://localhost:3000')+'/tunnel', {waitUntil:'load',timeout:120000});
  await page.locator('[data-stage-ready=true]').first().waitFor({timeout:120000});
  await page.addStyleTag({content:'nextjs-portal { display:none !important; }'});
  await page.locator('[data-theme-option="light"]').click();
  for (const c of cases) {
    await page.locator('[data-tunnel-reset]').click();
    await choice('front-wing',c.wing);
    await choice('mode',c.mode);
    await choice('floor',c.floor);
    await choice('circuit',c.circuit);
    await range('rear-wing',c.rear);
    await range('speed',c.speed);
    if ((await page.locator('[data-tunnel-pause]').innerText()).includes('Play')) {
      await page.locator('[data-tunnel-pause]').click();
    }
    await page.locator('[data-stage-gate]').scrollIntoViewIfNeeded();
    await wait(4500);
    if ((await page.locator('[data-tunnel-pause]').innerText()).includes('Pause')) {
      await page.locator('[data-tunnel-pause]').click();
    }
    await page.mouse.move(0,0);
    await wait(500);
    const file=c.id+'.png';
    await page.locator('[data-simulator]').screenshot({path:path.join(out,file),timeout:60000});
    const metrics = await page.locator('[data-score-card]').innerText();
    const setup = await page.getByRole('form',{name:'Wind tunnel setup'}).innerText();
    results.push({...c,file,metrics,setup});
    console.log('Saved',file,await page.locator('[data-score="downforce"]').innerText(),await page.locator('[data-score="drag"]').innerText());
  }
} finally {
  await browser.close();
  writeFileSync(path.join(out,'metrics.json'),JSON.stringify({capturedAt:new Date().toISOString(),note:'Actual application screenshots. Qualitative game model, not CFD or measured telemetry.',results,errors},null,2));
  const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  writeFileSync(path.join(out,'index.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Wind tunnel — five data and metrics screenshots</title><style>body{max-width:1200px;margin:40px auto;padding:0 20px;font:17px/1.6 system-ui;color:#152639;background:#f0f3f8}figure{margin:36px 0;background:white;padding:20px;border-radius:12px}img{width:100%;height:auto}h1,h2{line-height:1.25}pre{white-space:pre-wrap;font:14px/1.5 system-ui}</style><h1>Wind tunnel: data and metrics</h1><p>Five application screenshots with airflow, setup controls and the complete score card visible. Open an image for its full-resolution PNG. The displayed values come from the app's qualitative game model, not CFD or measured telemetry.</p>${results.map((c,i)=>`<figure><h2>${i+1}. ${esc(c.title)}</h2><p>${esc(c.caption)}</p><a href="${c.file}"><img src="${c.file}" alt="${esc(c.title)}"></a><details><summary>Captured numerical readout</summary><pre>${esc(c.metrics)}</pre></details></figure>`).join('')}</html>`);
  console.log(`Completed ${results.length}/5 screenshots. Browser errors: ${errors.length}`);
}
