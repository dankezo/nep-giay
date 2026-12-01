import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const folder='evidence/hoan-thien',url=process.env.ATLAS_URL||'http://127.0.0.1:4179/';
await mkdir(folder,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({viewport:{width:1120,height:740}});
 const errors=[];page.on('pageerror',err=>errors.push(err.message));
 await page.addInitScript(()=>{
  window.footSamples=[];
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer&&[.054,.062].some(t=>Math.abs(this.buffer.duration-t)<.00008)){
    const data=this.buffer.getChannelData(0),state=window.atlasReview?.state();
    if(state)window.footSamples.push({ms:Math.round(performance.now()),duration:this.buffer.duration,peak:Math.max(...data.map(Math.abs)),position:state.pos});
   }
   return start.apply(this,args);
  };
 });
 await page.goto(url+'?lang=vi&capture=motion');await page.waitForSelector('body[data-style="papercraft-autumn"]');
 const view=id=>page.evaluate(id=>window.atlasReview.view(id),id);
 const shot=async id=>page.screenshot({path:folder+'/'+id+'.jpg',quality:91});
 await page.evaluate(()=>{localStorage.setItem('nepgiay.daylight','"night"')});await page.reload();
 await page.waitForSelector('body[data-style="papercraft-autumn"]');await page.waitForTimeout(3750);await view('ba-dinh');await page.waitForTimeout(780);await shot('quang-truong');
 await page.locator('#head-read').click();await page.locator('.fact-year').waitFor();await shot('moc-lich-su');await page.keyboard.press('Escape');
 await page.locator('#head-read').click();await page.locator('[data-act="study"]').click();await page.locator('[data-act="study-zoom"]').click();await page.waitForTimeout(220);await shot('tieu-binh');await page.keyboard.press('Escape');await page.keyboard.press('Escape');
 await page.evaluate(()=>{localStorage.setItem('nepgiay.daylight','"afternoon"')});await page.reload();await page.waitForSelector('body[data-style="papercraft-autumn"]');
 for(const k of ['taxi','motorbike','cyclo','foot']){
  await view('hang-dao');await page.locator('[data-act="phone"]').click();await page.locator('input[value="'+k+'"]').check();
  await page.locator('#cab-dest').selectOption('dong-xuan');if(k==='cyclo')await shot('dien-thoai');
  await page.locator('[data-act="hail"]').click();await page.waitForTimeout(1250);
  await shot(k);await page.waitForFunction(()=>!window.atlasReview.state().auto);
 }
 const footsteps=await page.evaluate(()=>window.footSamples);if(footsteps.length<4)throw Error('Chưa thu được tiếng chạm chân');
 await view('hang-dao');const button=page.locator('[data-act="view"]');await button.click();await button.click();await page.waitForTimeout(260);await shot('sau-vai');
 await button.click();await page.waitForTimeout(240);await shot('thu-nhat');await page.keyboard.down('ArrowRight');await page.waitForTimeout(450);await page.keyboard.up('ArrowRight');await shot('quay-dau');
 const phone=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const mobile=await phone.newPage();await mobile.goto(url+'?lang=vi&capture=test');await mobile.waitForSelector('body[data-style="papercraft-autumn"]');await mobile.evaluate(()=>window.atlasReview.view('ba-dinh'));
 await mobile.screenshot({path:folder+'/doc.jpg',quality:89});await mobile.locator('#head-read').tap();await mobile.locator('.fact-year').waitFor();await phone.close();
 await writeFile(folder+'/thu-nghiem.json',JSON.stringify({errors,footsteps},null,2));if(errors.length)throw Error(errors.join('\n'));
 console.log('Đã chụp 4 cách đi, góc thấp, tiêu binh, pháo hoa, thẻ năm và màn hình dọc;',footsteps.length,'tiếng chân.');
}finally{await browser.close();}
