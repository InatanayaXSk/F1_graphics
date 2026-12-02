import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const base = process.env.STAGE_URL ?? 'http://localhost:3000';
const browser = await chromium.launch({headless:true,channel:"msedge"});
const page = await browser.newPage({viewport:{width:1440,height:1000}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
mkdirSync('.stage-shots',{recursive:true});
try {
  await page.goto(base,{waitUntil:'networkidle',timeout:120000});
  await page.locator('[data-stage-ready=true]').waitFor({timeout:120000});
  await page.locator('[data-simulator]').screenshot({path:'.stage-shots/viewer.png'});
  console.log('HOME',await page.locator('[data-stage-gate]').getAttribute('data-stage-gate'));
  assert.ok(await page.getByLabel('Horizontal viewing angle').isEnabled());
  await page.locator('[data-lap-open]').click();
  await page.locator('[data-lap-toggle]:enabled').waitFor({timeout:60000});
  await page.getByLabel('Lap circuit',{exact:true}).selectOption('monaco');
  await page.waitForTimeout(2000);
  await page.getByRole('button',{name:'Fullscreen 3D',exact:true}).click();
  await page.waitForTimeout(500);
  console.log('FULLSCREEN',await page.evaluate(()=>({native:!!document.fullscreenElement,fallback:!!document.querySelector('[data-immersive]'),dock:document.fullscreenElement?.contains(document.querySelector('[data-lap-panel]'))})));
  await page.screenshot({path:'.stage-shots/lap-fullscreen.png'});
  await page.getByRole('button',{name:'Exit Fullscreen',exact:true}).click();
  await page.goto(base + '/tunnel',{waitUntil:'networkidle',timeout:120000});
  await page.locator('[data-stage-ready=true]').waitFor({timeout:120000});
  await page.waitForTimeout(3000);
  await page.locator('[data-simulator]').screenshot({path:'.stage-shots/tunnel.png'});
  await page.getByRole('button',{name:'Fullscreen 3D',exact:true}).click();
  await page.waitForTimeout(1000);
  await page.screenshot({path:'.stage-shots/tunnel-fullscreen.png'});
  await page.getByRole('button',{name:'Exit Fullscreen',exact:true}).click();
  await page.setViewportSize({width:390,height:844});
  await page.goto(base,{waitUntil:'networkidle'});
  console.log('MOBILE',await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth})));
  await page.screenshot({path:'.stage-shots/mobile.png',fullPage:true});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth), 'No mobile horizontal overflow');
  assert.deepEqual(errors, [], 'No browser or shader errors');
  console.log('PASS desktop, mobile, lap, tunnel and fullscreen smoke checks');
} finally {await browser.close();}


