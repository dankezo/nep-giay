import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import os from 'node:os';
const executable=process.env.PW_CHANNEL||'chrome';
const browser=await chromium.launch({channel:executable,args:['--enable-unsafe-swiftshader','--no-sandbox']});
const results=[];
try{
 for(const [device,viewport,mobile] of [['desktop',{width:1366,height:900},false],['mobile-emulation',{width:390,height:844},true]]){
  for(const id of ['thap-rua','hang-dao']){
   const ctx=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
   const p=await ctx.newPage(),client=await ctx.newCDPSession(p);
   await client.send('Network.enable');await client.send('Network.setCacheDisabled',{cacheDisabled:true});
   await client.send('Network.emulateNetworkConditions',{offline:false,latency:35,downloadThroughput:10000000/8,uploadThroughput:2000000/8});
   const url=(process.env.ATLAS_URL||'http://127.0.0.1:4179/')+'?lang=vi&capture=motion&style=papercraft-autumn';
   await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForSelector('body[data-style="papercraft-autumn"]');
   await p.keyboard.down('ArrowRight');await p.waitForFunction(()=>performance.getEntriesByName('first-movement').length>0);await p.keyboard.up('ArrowRight');
   const first=await p.evaluate(()=>performance.getEntriesByName('first-movement')[0].startTime);
   if(id!=='thap-rua')await p.evaluate(id=>window.atlasReview.view(id),id);
   const renderer=await p.evaluate(()=>{const gl=document.querySelector('#scene canvas').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)});
   const runs=await p.evaluate(async()=>{
    const result=[];for(let r=0;r<3;r++){
      const samples=await new Promise(done=>{const dt=[],start=performance.now();let last=0;function frame(now){if(last)dt.push(now-last);last=now;if(now-start>=30000)done(dt);else requestAnimationFrame(frame)}requestAnimationFrame(frame)});
      samples.sort((a,b)=>a-b);result.push({frames:samples.length,medianFps:+(1000/samples[Math.floor(samples.length*.5)]).toFixed(1),onePercentLow:+(1000/samples[Math.floor(samples.length*.99)]).toFixed(1)});
    }return result;
   });results.push({device,viewport,id,firstInputMs:Math.round(first),renderer,runs});
   await writeFile('evidence/performance.json',JSON.stringify({host:os.cpus()[0].model,platform:os.platform(),browser:browser.version(),network:'10 Mbps down / 2 Mbps up / 35 ms latency, cold cache',results},null,2));await ctx.close();
  }
 }
}finally{await browser.close()}
