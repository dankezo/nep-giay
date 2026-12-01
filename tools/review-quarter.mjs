import {chromium} from '@playwright/test';
import {mkdir} from 'node:fs/promises';

const folder=process.argv[2]??'evidence/quy-hoach/sau';
const base=process.env.ATLAS_URL??'http://127.0.0.1:4179/';
const shots=[
 ['dong-xuan','approach','afternoon'],['lich-su','gate','afternoon'],
 ['ba-dinh','stamp','morning'],['pho-duong-tau','gate','night'],
 ['hang-dao','gate','afternoon'],['van-mieu','stamp','morning']
];
await mkdir(folder,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const [id,station,light] of shots){
  const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1,reducedMotion:'reduce'});
  await page.addInitScript(v=>localStorage.setItem('nepgiay.daylight',JSON.stringify(v)),light);
  await page.goto(base+'?lang=vi&capture=1');
  await page.waitForSelector('body[data-style="papercraft-autumn"]');
  await page.waitForFunction(v=>document.body.dataset.light===v,light);
  await page.evaluate(async ([id,station])=>{await document.fonts.ready;await window.atlasReview.view(id,.92,station);},[id,station]);
  await page.waitForTimeout(400);
  await page.locator('#scene canvas').screenshot({path:folder+'/'+id+'.jpg',quality:92,
   style:'#place-title,#zone-pop,#achievement,#announce{visibility:hidden!important}'});
  await page.close();
 }
}finally{await browser.close();}
