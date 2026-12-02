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
  const shown=()=>el.ariaHidden==='false';
  const opacity=()=>Number(getComputedStyle(el).opacity);
  await next(()=>!shown());
  const start=await next(shown),text=el.textContent;
  let fadedIn=false,fadedOut=false;
  const solid=await next(()=>{const a=opacity();if(a>0&&a<1)fadedIn=true;return a===1;});
  const fadeStart=await next(()=>!shown());
  const end=await next(()=>{const a=opacity();if(a>0&&a<1)fadedOut=true;return a===0;});
  const again=await next(shown);
  return {duration:fadeStart-solid,rest:again-end,entry:solid-start,fadedIn,fadedOut,changed:el.textContent!==text};
 });
 expect(timing.duration).toBeGreaterThan(4950);
 expect(timing.duration).toBeLessThan(8300);
 expect(timing.fadedIn&&timing.fadedOut&&timing.changed).toBe(true);
 expect(timing.entry).toBeGreaterThan(150);
 expect(timing.rest).toBeGreaterThan(1850);
 expect(timing.rest).toBeLessThan(3800);
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(bubble).toHaveCSS('transition-duration','0s');
 await page.keyboard.press('b');
 await expect(page.locator('dialog[open]')).toBeVisible();
 await expect(bubble).toBeHidden();
});
