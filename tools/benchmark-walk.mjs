import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const browser = await chromium.launch({channel:process.env.PW_CHANNEL || 'chrome'});
const runs = [];
try {
 for (const [device,width,height] of [['desktop',1366,900],['mobile-emulation',390,844]]) {
  const mobile = device === 'mobile-emulation';
  const page = await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1});
  await page.goto((process.env.ATLAS_URL||'http://127.0.0.1:4179/')+'?lang=vi&capture=motion');
  await page.waitForSelector('body[data-style="papercraft-autumn"]');
  for (const [from,to] of [['thap-rua','nha-tho-lon'],['hang-dao','dong-xuan']]) {
   await page.evaluate(id=>window.atlasReview.view(id),from);
   await page.locator('#manual').click();
   await page.locator('[data-nav="list"]').click();
   await page.locator('[data-modal-pick="'+to+'"]').click();
   await page.locator('[data-act="follow"]').click();
   const data = await page.evaluate(async()=>{
    const start = performance.now(), intervals = [];
    let lastTime = start, lastPos = {...window.atlasReview.state().pos}, walked = 0;
    await new Promise(done=>{
     function take(now) {
      const state = window.atlasReview.state(), next = {...state.pos};
      const delta = Math.hypot(next.x-lastPos.x,next.z-lastPos.z);
      if (delta > .00001) {intervals.push(now-lastTime);walked+=delta;}
      lastPos = next;lastTime = now;
      if (now-start < 35000 && state.auto) requestAnimationFrame(take);
      else done();
     }
     requestAnimationFrame(take);
    });
    intervals.sort((a,b)=>a-b);
    const fps = q => +(1000 / intervals[Math.floor(q * intervals.length)]).toFixed(1);
    const frameMs=q=>+intervals[Math.floor(q*intervals.length)].toFixed(2);
    return {timeMs:Math.round(performance.now()-start),movingFrames:intervals.length,walkedDisplayUnits:+walked.toFixed(2),medianFps:fps(.5),onePercentLow:fps(.99),p95Ms:frameMs(.95),p99Ms:frameMs(.99),over50ms:intervals.filter(ms=>ms>50).length,arrived:!window.atlasReview.state().auto};
   });
   if (!data.arrived||data.walkedDisplayUnits < 2 || data.movingFrames < 25) throw Error('Tuyến chưa hoàn thành hoặc thiếu mẫu khi đang đi '+from);
   runs.push({device,width,height,from,to,...data});
  }
  await page.close();
 }
 await writeFile(process.argv[2]??'evidence/khu-pho/hieu-nang-khi-di.json',JSON.stringify({browser:browser.version(),mode:'Đi theo tuyến bằng UI ở tốc độ chơi, chỉ lấy các khung nhân vật có di chuyển.',runs},null,2)+'\n');
 console.table(runs);
} finally {await browser.close();}
