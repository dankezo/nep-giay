import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
const world=JSON.parse(readFileSync(new URL('../../data/play-world.json',import.meta.url),'utf8')) as {landmarks:{id:string}[]};
for(const style of ['_placeholder','papercraft-autumn','swap-test'])test(style+' · visit, read, collect, reopen and persist',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?lang=vi&capture=test&style='+style);await expect(page.locator('body')).toHaveAttribute('data-style',style);
 await page.keyboard.press('l');await page.locator('#search').fill('thap rua');await page.locator('[data-modal-pick="thap-rua"]').click();
 if(await page.locator('[data-act="follow"]').count())await page.locator('[data-act="follow"]').click();
 await expect(page.locator('#routeAction [data-act="read"]')).toBeVisible({timeout:20000});
 await page.locator('#scene').focus();await page.keyboard.press('i');await expect(page.locator('dialog')).toBeVisible();
 expect((await new AxeBuilder({page}).include('dialog').analyze()).violations.filter(v=>v.impact==='critical'||v.impact==='serious')).toEqual([]);
 await page.keyboard.press('Escape');await expect(page.locator('#scene')).toBeFocused();
 await page.keyboard.press('Enter');await page.locator('.dialog-close').click();await page.keyboard.press('i');await page.mouse.click(2,2);await expect(page.locator('dialog')).not.toBeVisible();
 await page.locator('#manual').click();await page.locator('[data-nav="options"]').click();await page.locator('[data-lang="en"]').click();await page.keyboard.press('Escape');await expect(page.locator('html')).toHaveAttribute('lang','en');
 // The capture=test clock accelerates route travel; inputs, geometry, arrival and stamp logic stay live.

 for(const place of world.landmarks.filter(l=>l.id!=='thap-rua')){
  await page.keyboard.press('l');await page.locator('[data-modal-pick="'+place.id+'"]').click();
  const walk=page.locator('[data-act="follow"]');if(await walk.count())await walk.click();
  await expect(page.locator('#routeAction [data-act="read"]')).toBeVisible({timeout:22000});
  await page.locator('#routeAction [data-act="read"]').click();await page.keyboard.press('Escape');
 }
 await expect(page.locator('dialog h2')).toHaveText('Your passport is complete!');await page.keyboard.press('Escape');
 await page.reload();await expect(page.locator('body')).toHaveAttribute('data-style',style);await page.locator('#manual').click();await page.locator('[data-nav="passport"]').click();await expect(page.locator('.passport-stamp.collected')).toHaveCount(world.landmarks.length);expect(errors).toEqual([]);
});
test('touch, unavailable storage, minimap and language override',async({browser})=>{
 const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:844,height:390},reducedMotion:'reduce'});
 await ctx.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('unavailable')}})});
 const page=await ctx.newPage();await page.goto(('http://127.0.0.1:'+(process.env.PLAY_PORT||4179))+'/?style=swap-test&lang=en&capture=1');await expect(page.locator('body')).toHaveAttribute('data-ready','true');
 await page.locator('#mini').tap();await expect(page.locator('.bigmap')).toBeVisible();await page.locator('.map-pin[data-pick="thap-rua"]').tap();await expect(page.locator('dialog')).not.toBeVisible();
 await expect(page.locator('#stick')).toBeVisible();await page.locator('#manual').tap();await page.locator('[data-nav="options"]').tap();await page.locator('[data-lang="vi"]').tap();await expect(page.locator('html')).toHaveAttribute('lang','vi');await ctx.close();
});
