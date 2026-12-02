import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const base=process.env.ATLAS_URL??'http://127.0.0.1:4179/';
const output=process.argv[2]??'docs/map-review/after';
const browser=await chromium.launch({channel:process.env.PW_CHANNEL??'chrome'});
const reports=[];
try{
 for(const mobile of [false,true]){
  const width=mobile?844:1280,height=mobile?390:720;
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const session=await context.newCDPSession(page);
  await session.send('Network.enable');
  await session.send('Network.setCacheDisabled',{cacheDisabled:true});
  await session.send('Network.emulateNetworkConditions',{offline:false,latency:45,downloadThroughput:1250000,uploadThroughput:250000});
  const url=new URL(base);url.search='lang=vi&capture=motion';
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('body[data-style="papercraft-autumn"]',{timeout:60000});
  const readyMs=await page.evaluate(()=>Math.round(performance.getEntriesByName('scene-ready')[0].startTime));
  await page.locator('#manual').click();await page.locator('dialog[open]').waitFor();
  const firstManualMs=await page.evaluate(()=>Math.round(performance.now()));
  await page.keyboard.press('Escape');
  async function walkTo(id){
   await page.locator('#street-tools [data-act="phone"]').click();
   await page.locator('#cab-dest').selectOption(id);
   await page.locator('input[value="foot"]').check();
   await page.locator('[data-act="hail"]').click();
  }
  await walkTo('thap-rua');
  await page.waitForFunction(()=>!window.atlasReview.state().auto);
  await page.keyboard.press('i');await page.locator('.landmark-reading').waitFor();
  const firstStamp=await page.evaluate(()=>({time:Math.round(performance.now()),stamps:window.atlasReview.state().stamps}));
  if(!firstStamp.stamps.includes('thap-rua')||firstStamp.time>45000)throw Error('First stamp exceeds its budget');
  await page.keyboard.press('Escape');
  const from='hang-dao',to='dong-xuan';
  await page.evaluate(id=>window.atlasReview.view(id),from);await page.waitForTimeout(800);
  await walkTo(to);
  const walk=await page.evaluate(async()=>{
   const t0=performance.now(),initial=window.atlasReview.state().pos,intervals=[];
   let last=t0,previous=initial,end=initial,length=0,frames=0;
   do{
    const now=await new Promise(requestAnimationFrame),s=window.atlasReview.state();
    end=s.pos;const d=Math.hypot(end.x-previous.x,end.z-previous.z);
    if(d>1e-5){length+=d;if(frames&&now>last)intervals.push(now-last);}
    previous=end;last=now;frames++;
    if(!s.auto&&frames>1)break;
   }while(performance.now()-t0<45000);
   intervals.sort((a,b)=>a-b);const quantile=f=>intervals[Math.floor(f*(intervals.length-1))];
   return {from:initial,end,travelUnits:+length.toFixed(2),durationMs:Math.round(performance.now()-t0),
    arrived:!window.atlasReview.state().auto&&window.atlasReview.state().arrival==='dong-xuan',
    samples:intervals.length,medianFps:+(1000/quantile(.5)).toFixed(1),p95FrameMs:+quantile(.95).toFixed(1),p99FrameMs:+quantile(.99).toFixed(1)};
  });
  const adapter=await page.evaluate(()=>{const gl=document.querySelector('#scene canvas').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);});
  if(!walk.arrived||errors.length)throw Error('Route failed: '+JSON.stringify({walk,errors}));
  reports.push({device:mobile?'mobile-emulation':'desktop',width,height,adapter,readyMs,firstManualMs,firstStamp,from,to,walk,errors});
  await context.close();
 }
 await mkdir(output,{recursive:true});
 const result={browser:browser.version(),network:'10 Mbps down, 2 Mbps up, latency 45 ms, cold cache',method:'One cold run per viewport on the same GPU. Ready mark, first opened field guide, then first stamp. Route at ordinary game speed. Mobile viewport uses touch emulation.',reports};
 await writeFile(join(output,'browser-metrics.json'),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(reports));
}finally{await browser.close();}
