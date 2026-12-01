import {chromium} from '@playwright/test';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const phase=process.argv.includes('--before')?'truoc':'sau';
const dest='evidence/mat-duong';
const lights=JSON.parse(await readFile('styles/papercraft-autumn/tokens/lights.json','utf8'));
await mkdir(dest,{recursive:true});
const browser=await chromium.launch({channel:process.env.PW_CHANNEL||'chrome'});
try{
 const page=await browser.newPage({viewport:{width:1080,height:720}});
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 // Count actual sun-map clears and world colour passes on the game's WebGL context.
 await page.addInitScript(shadowSize=>{
  const proto=WebGL2RenderingContext.prototype,viewport=proto.viewport,clear=proto.clear,bind=proto.bindFramebuffer;
  const stats=window.surfacePasses={shadows:0,frames:0};
  const state=new WeakMap();
  function record(gl){if(!state.has(gl))state.set(gl,{w:0,h:0,target:null});return state.get(gl);}
  proto.viewport=function(x,y,w,h){const s=record(this);s.w=w;s.h=h;return viewport.call(this,x,y,w,h);};
  proto.bindFramebuffer=function(t,fb){if(t===this.FRAMEBUFFER||t===this.DRAW_FRAMEBUFFER)record(this).target=fb;return bind.call(this,t,fb);};
  proto.clear=function(bits){const s=record(this);if(s.target&&bits&this.DEPTH_BUFFER_BIT){
   if(s.w===shadowSize&&s.h===shadowSize)stats.shadows++;else if(s.w>=380&&s.w!==s.h)stats.frames++;
  }return clear.call(this,bits);};
 },lights.shadowMap);
 await page.goto((process.env.ATLAS_URL||'http://127.0.0.1:4179/')+'?lang=vi&capture=motion');
 await page.waitForSelector('body[data-style="papercraft-autumn"]');
 // Hàng Đào includes asphalt, a corner, shopfronts and contiguous paving.
 await page.evaluate(()=>window.atlasReview.view('hang-dao',1.28,'gate'));
 await page.waitForTimeout(3000);
 const image=async name=>{
  const data=await page.evaluate(async()=>{
   const bitmap=await createImageBitmap(await window.atlasReview.snapshot());
   const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;
   canvas.getContext('2d').drawImage(bitmap,0,0);bitmap.close();return canvas.toDataURL('image/jpeg',.94).split(',')[1];
  });
  await writeFile(join(dest,name+'-'+phase+'.jpg'),Buffer.from(data,'base64'));
 };
 await image('goc-pho');
 for(let i=0;i<5&&await page.evaluate(()=>window.atlasReview.state().view)!=='first';i++)await page.keyboard.press('v');
 await page.waitForTimeout(550);await image('tam-mat');
 const sample=await page.evaluate(async()=>{
  const start={...window.surfacePasses},position={...window.atlasReview.state().pos};
  await new Promise(done=>setTimeout(done,2200));return {idle:JSON.stringify(position)===JSON.stringify(window.atlasReview.state().pos),
   frames:window.surfacePasses.frames-start.frames,shadows:window.surfacePasses.shadows-start.shadows};
 });
 await writeFile(join(dest,'bong-'+phase+'.json'),JSON.stringify({browser:browser.version(),...sample},null,2));
 console.log(sample);assert.ok(sample.idle&&sample.frames>=15);
 if(phase==='sau')assert.equal(sample.shadows,sample.frames);
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
