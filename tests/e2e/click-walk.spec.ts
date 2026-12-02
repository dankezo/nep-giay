import {expect,test,type Page} from '@playwright/test';
type Position={x:number;z:number};
type Review={state:()=>{pos:Position;footTarget:Position|null};project:(p:Position)=>Position};

test('chạm vào bụi hoa rồi dùng cần đi xuyên bụi ở vườn Chùa Một Cột',async({browser,baseURL})=>{
 const bed={x:-47.81145433172522,z:-26.29633482160166};
 const start={x:bed.x,z:-29};
 const ctx=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:844,height:390},reducedMotion:'reduce'});
 try{
  const page=await ctx.newPage();
  await page.goto(baseURL+'/?capture=motion&lang=vi');
  await expect(page.locator('body')).toHaveAttribute('data-style','papercraft-autumn');
  const placed=await page.evaluate(p=>(window as unknown as {atlasReview:{stand:(p:Position)=>boolean}}).atlasReview.stand(p),start);
  expect(placed).toBe(true);
  await page.waitForTimeout(250);
  await clickGround(page,bed,true);
  await expect.poll(async()=>{const p=(await state(page)).pos;return Math.hypot(p.x-bed.x,p.z-bed.z);}).toBeLessThan(.13);
  const up=await page.evaluate(()=>(window as unknown as {atlasReview:{state:()=>{screenUp:Position}}}).atlasReview.state().screenUp);
  const dx=start.x-bed.x,dz=start.z-bed.z,length=Math.hypot(dx,dz);
  const stick=(await page.locator('#stick').boundingBox())!,x=stick.x+stick.width/2,y=stick.y+stick.height/2;
  const drag=stick.width*.42/length,session=await ctx.newCDPSession(page);
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(-up.z*dx+up.x*dz)*drag,y:y-(up.x*dx+up.z*dz)*drag}]});
  await expect.poll(async()=>{const p=(await state(page)).pos;return ((p.x-bed.x)*dx+(p.z-bed.z)*dz)/length;}).toBeGreaterThan(.8);
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }finally{await ctx.close();}
});
async function state(page:Page){return page.evaluate(()=> (window as unknown as {atlasReview:Review}).atlasReview.state());}
async function clickGround(page:Page,p:Position,touch:boolean){
 const pixel=await page.evaluate(p=>(window as unknown as {atlasReview:Review}).atlasReview.project(p),p);
 if(touch)await page.touchscreen.tap(pixel.x,pixel.z);else await page.mouse.click(pixel.x,pixel.z);
}
for(const style of ['_placeholder','swap-test','papercraft-autumn'])test('click steers across the street and keyboard takes over · '+style,async({page})=>{
 await page.goto('/?lang=vi&capture=motion&style='+style);await expect(page.locator('body')).toHaveAttribute('data-style',style);
 const start=(await state(page)).pos,goal={x:start.x-.72,z:start.z-.48};
 await clickGround(page,goal,false);
 await expect.poll(async()=>Math.hypot((await state(page)).pos.x-goal.x,(await state(page)).pos.z-goal.z)).toBeLessThan(.06);
 const next={x:start.x+.68,z:start.z-1.1};await clickGround(page,next,false);
 await expect.poll(async()=>Boolean((await state(page)).footTarget)).toBe(true);
 await page.keyboard.down('ArrowDown');
 try{await expect.poll(async()=>(await state(page)).footTarget).toBeNull();}finally{await page.keyboard.up('ArrowDown');}
 expect((await state(page)).footTarget).toBeNull();await page.keyboard.press('m');await expect(page.locator('.bigmap')).toBeVisible();
});
test('tap walks to the pavement on an actual touch event',async({browser,baseURL})=>{
 const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:780,height:430}});
 try{
  await page.goto(baseURL+'/?capture=motion&lang=vi');await expect(page.locator('body')).toHaveAttribute('data-style','papercraft-autumn');
  const start=(await state(page)).pos,goal={x:start.x-.6,z:start.z-.8};await clickGround(page,goal,true);
  await expect.poll(async()=>Math.hypot((await state(page)).pos.x-goal.x,(await state(page)).pos.z-goal.z)).toBeLessThan(.07);
 }finally{await page.close();}
});
