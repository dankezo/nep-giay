import {chromium} from '@playwright/test';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out='evidence/mat-pho',url=process.env.ATLAS_URL??'http://127.0.0.1:4179/';
const world=JSON.parse(await readFile('data/world.json','utf8'));
await mkdir(out,{recursive:true});const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({viewport:{width:1060,height:700}}),errors=[],facades=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(/shader error|WebGLProgram.*error/i.test(m.text()))errors.push(m.text());});
 await page.goto(url+'?capture=motion&lang=vi');await page.waitForSelector('body[data-style="papercraft-autumn"]');
 const state=()=>page.evaluate(()=>window.atlasReview.state());
 const shot=name=>page.screenshot({path:out+'/'+name+'.jpg',quality:86});
 // Approach on foot from outside each square via the game's own Walk command.
 for(const [id,label,angle] of [['nha-tho-lon','nha-tho',110],['nha-hat-lon','nha-hat',-111],['lich-su','bao-tang',-84]]){
  await page.evaluate(id=>window.atlasReview.view(id,1,'approach'),id);
  await page.keyboard.press('c');await page.locator('input[value=foot]').check();await page.locator('#cab-dest').selectOption(id);await page.locator('[data-act=hail]').click();
  await page.waitForFunction(()=>!window.atlasReview.state().auto);await page.waitForTimeout(1600);
  const s=await state();assert.equal(s.arrival,id);const front=Math.cos(s.bearing-angle*Math.PI/180);assert.ok(front>.84,id+' '+front);
  await shot(label);facades.push({id,front,entrance:s.arrival});
 }
 // Also sample all 19 stamp positions, including courtyard subjects close to a neighbour.
 const locations=JSON.parse(await readFile(out+'/vi-tri.json','utf8'));const gates=[];
 for(const {id} of world.landmarks){
  await page.evaluate(id=>window.atlasReview.view(id),id);await page.waitForTimeout(1150);
  const s=await state();const site=locations.axes.find(v=>v.id===id),front=['court','shore','gate'].includes(site.kind)?Math.cos(s.bearing-site.angle):null;
  gates.push({id,arrival:s.arrival,bearing:s.bearing,front});assert.equal(s.arrival,id);assert.ok(front===null||front>.63,id+' orientation '+front);
 }
 await page.keyboard.press('v');await page.keyboard.press('v');await page.keyboard.press('v');assert.equal((await state()).view,'first');
 await page.keyboard.press('h');await page.waitForFunction(()=>window.atlasReview.state().flight>.73);await shot('ha-canh');
 await page.waitForFunction(()=>!window.atlasReview.state().ride);const home=await state();assert.equal(home.view,'street');assert.ok(Math.hypot(home.pos.x-world.nodes.find(n=>n.id===world.spawn).x,home.pos.z-world.nodes.find(n=>n.id===world.spawn).z)<.01);
 await page.keyboard.down('w');await page.waitForTimeout(380);await page.keyboard.up('w');const moved=await state();assert.ok(Math.hypot(moved.pos.x-home.pos.x,moved.pos.z-home.pos.z)>.05);
 await page.keyboard.press('g');await page.locator('[data-nav=options]').click();await page.locator('[data-light=night]').click();await page.keyboard.press('Escape');
 await page.evaluate(()=>window.atlasReview.view('nha-hat-lon'));await page.waitForTimeout(3700);await shot('den-nha-hat');
 await page.keyboard.press('g');await page.locator('[data-nav=options]').click();await page.locator('[data-light=afternoon]').click();await page.keyboard.press('Escape');await page.waitForTimeout(3450);
 for(const kind of ['bia','cau-ca']){
  const p=locations.entries.find(v=>v.kind===kind);
  const ok=await page.evaluate(p=>{for(const r of [1.4,2.2,.65])for(const angle of [p.rot,p.rot+Math.PI/2,p.rot-Math.PI/2]){
   if(window.atlasReview.stand({x:p.x+r*Math.sin(angle),z:p.z+r*Math.cos(angle)}))return true;
  }return false;},p);
  assert.ok(ok,kind);await page.waitForTimeout(1550);await shot(kind);
 }
 assert.deepEqual(errors,[]);await writeFile(out+'/kiem-tra.json',JSON.stringify({facades,gates,home:home.pos,errors},null,2)+'\n');console.log(facades,gates.length+' điểm, Home trở về sa bàn.');
}finally{await browser.close();}
