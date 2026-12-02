import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const runs=[];
const url=new URL(process.env.ATLAS_URL??'http://127.0.0.1:4173/');
url.searchParams.set('lang','vi');
const browser=await chromium.launch({channel:'chrome'});
try{
 for(let pass=0;pass<3;pass++){
  const ctx=await browser.newContext({viewport:{width:1366,height:900},deviceScaleFactor:1});
  const page=await ctx.newPage(),cdp=await ctx.newCDPSession(page);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:45,downloadThroughput:1250000,uploadThroughput:250000});
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('body[data-ready="true"]');
  await page.keyboard.press('b');await page.waitForSelector('dialog[open]');
  runs.push(Math.round(await page.evaluate(()=>performance.now())));await ctx.close();
 }
 await writeFile(process.argv[2]??'evidence/quy-hoach/khoi-dong.json',JSON.stringify({url:url.href,chrome:browser.version(),viewport:[1366,900],downMbps:10,upMbps:2,latencyMs:45,measurement:'Từ navigationStart tới cẩm nang mở bằng phím B. Mỗi lượt dùng bộ nhớ đệm lạnh.',elapsedMs:runs},null,2)+'\n');
 console.log(runs);
}finally{await browser.close();}
