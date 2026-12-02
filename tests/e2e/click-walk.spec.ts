import {expect,test,type Page} from '@playwright/test';
type Position={x:number;z:number};
type Review={state:()=>{pos:Position;footTarget:Position|null};project:(p:Position)=>Position};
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
