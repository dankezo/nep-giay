import {test,expect,type Page} from '@playwright/test';import AxeBuilder from '@axe-core/playwright';import {readFileSync} from 'node:fs';
const world=JSON.parse(readFileSync(new URL('../../data/play-world.json',import.meta.url),'utf8')) as {landmarks:{id:string}[]};
async function tabTo(page:Page,selector:string){for(let i=0;i<80;i++){if(await page.locator(selector).evaluate(e=>e===document.activeElement))return;await page.keyboard.press('Tab')}throw Error('No keyboard focus: '+selector)}
for(const pack of ['swap-test','papercraft-autumn'])for(const touch of [false,true])test(pack+' · '+(touch?'touch':'keyboard')+' completes the passport and navigates the list',async({browser})=>{
 const ctx=await browser.newContext({hasTouch:touch,isMobile:touch,viewport:touch?{width:844,height:390}:{width:1366,height:900},reducedMotion:'reduce'});try{
 const page=await ctx.newPage();await page.goto(('http://127.0.0.1:'+(process.env.PLAY_PORT||4179))+'/?style='+pack+'&lang=vi&capture=test');await expect(page.locator('body')).toHaveAttribute('data-ready','true');
 for(const v of (await new AxeBuilder({page}).include('main').analyze()).violations)expect(['critical','serious'],JSON.stringify({rule:v.id,nodes:v.nodes.map(n=>[n.target,n.failureSummary])})).not.toContain(v.impact);
 if(touch){const cdp=await ctx.newCDPSession(page);const b=(await page.locator('#stick').boundingBox())!,x=b.x+b.width/2,y=b.y+b.height/2;const before=await page.evaluate(()=>JSON.stringify((window as any).atlasReview.state().pos));
 for(const dir of [1,-1]){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dir*25,y:y-10}]});await page.waitForTimeout(250);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});if(before!==await page.evaluate(()=>JSON.stringify((window as any).atlasReview.state().pos)))break}expect(before).not.toBe(await page.evaluate(()=>JSON.stringify((window as any).atlasReview.state().pos)))}
 let first=true;
 for(const l of world.landmarks){if(touch){await page.locator('#manual').tap();await page.locator('[data-nav="list"]').tap()}else await page.keyboard.press('l');
 if(first){first=false;for(const v of (await new AxeBuilder({page}).include('dialog').analyze()).violations)expect(['critical','serious'],JSON.stringify({rule:v.id,nodes:v.nodes.map(n=>[n.target,n.failureSummary])})).not.toContain(v.impact)}
 const place='[data-modal-pick="'+l.id+'"]';if(touch)await page.locator(place).tap();else{await tabTo(page,place);await page.keyboard.press('Enter')}
 const follow='[data-act="follow"]';if(await page.locator(follow).count()){if(touch)await page.locator(follow).tap();else{await tabTo(page,follow);await page.keyboard.press('Enter')}}
 await expect(page.locator('#routeAction [data-act="read"]')).toBeVisible({timeout:20000});
 if(touch){await page.locator('#routeAction [data-act="read"]').tap();await page.locator('.dialog-close').tap()}else{await page.keyboard.press('i');await page.keyboard.press('Escape')}
 }
 await expect(page.locator('dialog h2')).toHaveText('Hộ chiếu đã đủ dấu!');
 }finally{await ctx.close()}
});
