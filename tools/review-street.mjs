import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.REVIEW_URL||'http://127.0.0.1:4179/',dir='evidence/lam-lai';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-sandbox']});
try{
 for(const [label,width,height] of [['mo-man',1440,900],['dien-thoai',430,780]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:width<500});
  page.on('pageerror',e=>console.log('ERROR',e.message));page.on('console',m=>{if(m.type()==='error')console.log(m.text())});
  await page.goto(base+'?capture=motion&lang=vi');await page.waitForSelector('body[data-style="papercraft-autumn"]',{timeout:30000});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1200);
  await page.locator('#place-title').evaluate(el=>el.style.visibility='hidden');
  await page.screenshot({path:dir+'/'+label+'.png'});
  if(width>500){await page.evaluate(()=>window.atlasReview.view('nha-tho-lon',1));await page.waitForTimeout(750);await page.screenshot({path:dir+'/nha-tho.png'});}
  const state=await page.evaluate(()=>window.atlasReview.state());await writeFile(dir+'/'+label+'.json',JSON.stringify(state));await page.close();
 }
}finally{await browser.close();}
