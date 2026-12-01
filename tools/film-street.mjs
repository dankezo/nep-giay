import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
const folder='evidence/lam-lai',base=process.env.REVIEW_URL||'http://127.0.0.1:4179/';
await mkdir(folder,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader']});
try{
 const ctx=await browser.newContext({viewport:{width:1280,height:800},recordVideo:{dir:folder+'/.record',size:{width:1280,height:800}}});
 const page=await ctx.newPage(),video=page.video();
 await page.goto(base+'?lang=vi&capture=motion');await page.waitForSelector('body[data-style="papercraft-autumn"]');await page.evaluate(()=>document.fonts.ready);
 const start=(await page.evaluate(()=>window.atlasReview.state())).pos;
 const mark=async p=>{const q=await page.evaluate(p=>window.atlasReview.project(p),p);await page.mouse.click(q.x,q.z);};
 await page.waitForTimeout(650);await mark({x:start.x-.9,z:start.z-.65});await page.waitForTimeout(1000);
 await mark({x:start.x+.45,z:start.z-.95});await page.waitForTimeout(1100);
 await page.keyboard.down('w');await page.waitForTimeout(1250);await page.keyboard.up('w');
 await page.keyboard.press('m');await page.waitForTimeout(850);await page.keyboard.press('Escape');
 await page.keyboard.press('l');await page.locator('[data-modal-pick="hang-dao"]').click();await page.locator('[data-act="follow"]').click();
 await page.waitForTimeout(6000);
 await ctx.close();const src=await video.path();
 const ff=spawnSync('ffmpeg',['-v','error','-y','-i',src,'-vf','fps=30','-an','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',folder+'/di-bo.mp4'],{stdio:'inherit'});
 if(ff.status!==0)throw Error('Không chuyển được bản ghi sang MP4');
 const normal=await browser.newPage({viewport:{width:1280,height:800}});await normal.goto(base+'?lang=vi&capture=motion');await normal.waitForSelector('body[data-style="papercraft-autumn"]');await normal.waitForTimeout(700);
 await normal.keyboard.down('w');const sample=await normal.evaluate(async()=>{
  const delta=[];let last=performance.now();const until=last+5000;
  await new Promise(done=>{function frame(now){if(now>last)delta.push(now-last);last=now;if(now<until)requestAnimationFrame(frame);else done();}requestAnimationFrame(frame);});
  delta.sort((a,b)=>a-b);return {samples:delta.length,medianFps:Math.round(1000/delta[Math.floor(.5*delta.length)]),p95FrameMs:+delta[Math.floor(.95*delta.length)].toFixed(1),elapsedMs:Math.round(delta.reduce((s,x)=>s+x,0))};
 });await normal.keyboard.up('w');await writeFile(folder+'/do-nhip-khung-hinh.json',JSON.stringify(sample,null,2));await normal.close();console.log(sample);
}finally{await browser.close();}
