import {expect,test} from '@playwright/test';

test('đọc hết một lượt thoại rồi mới đến lượt kế, cẩm nang ẩn lời thoại',async({page})=>{
 await page.goto('/?style=papercraft-autumn&lang=vi&capture=test');
 const bubble=page.locator('#npc-line');
 await expect(bubble).toBeVisible({timeout:15000});
 // Start at the beginning of a fresh line even on a slow-loading browser.
 const timing=await bubble.evaluate(async el=>{
  const next=(check:()=>boolean)=>new Promise<number>(resolve=>{
   const sample=()=>{if(check())resolve(performance.now());else requestAnimationFrame(sample);};sample();
  });
  await next(()=>el.hidden);const start=await next(()=>!el.hidden),text=el.textContent!;
  const end=await next(()=>el.hidden||el.textContent!==text);
  const again=await next(()=>!el.hidden&&el.textContent!==text);
  return {duration:end-start,rest:again-end};
 });
 expect(timing.duration).toBeGreaterThan(4950);
 expect(timing.duration).toBeLessThan(8300);
 expect(timing.rest).toBeGreaterThan(280);
 expect(timing.rest).toBeLessThan(1500);
 await page.keyboard.press('b');
 await expect(page.locator('dialog[open]')).toBeVisible();
 await expect(bubble).toBeHidden();
});
