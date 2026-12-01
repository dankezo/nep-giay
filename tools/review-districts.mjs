import {chromium} from '@playwright/test';
import {mkdir,readFile} from 'node:fs/promises';
const dir='evidence/khu-pho',ids=JSON.parse(await readFile('data/world.json','utf8')).landmarks.map(s=>s.id);
const pilot=process.argv.includes('--pilot'),list=pilot?['ngoc-son','van-mieu','hang-dao']:ids;
await mkdir(dir+'/anh',{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1200,height:750},deviceScaleFactor:1});
 page.on('pageerror',e=>console.error(e.message));page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,150));});
 await page.goto((process.env.ATLAS_URL||'http://127.0.0.1:4179/')+'?lang=vi&capture=1');
 await page.waitForSelector('body[data-style="papercraft-autumn"]');await page.evaluate(()=>document.fonts.ready);
 await page.locator('#place-title').evaluate(e=>e.hidden=true);
 for(const [tag,width,height,stations] of [['ngang',1200,750,['approach','gate','stamp']],['doc',430,780,['stamp']]]){
  await page.setViewportSize({width,height});
  for(const id of list)for(const station of stations){
   await page.evaluate(([id,station])=>window.atlasReview.view(id,1,station),[id,station]);
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   await page.screenshot({path:dir+'/anh/'+id+'-'+tag+'-'+station+'.jpg',quality:87,animations:'disabled'});
  }
 }
 if(!pilot){await import('./audit-districts.mjs');await import('./district-gallery.mjs');}
 console.log(list.length*4,'frames');
}finally{await browser.close();}
