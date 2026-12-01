import {expect,test} from '@playwright/test';

type Snapshot={pos:{x:number;z:number};target:string|null;ride:string|null;view:string;arrival:string|null;stamps:string[]};
type W=Window & {atlasReview:{state():Snapshot}};
for(const style of ['papercraft-autumn','swap-test','_placeholder'])test('bản đồ, taxi, góc máy và đĩa bay · '+style,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?lang=vi&capture=test&style='+style);await expect(page.locator('body')).toHaveAttribute('data-style',style);
 const state=()=>page.evaluate(()=>(window as W).atlasReview.state());
 const start=(await state()).pos;
 await page.locator('#mini').click();await expect(page.locator('dialog .map-pin')).toHaveCount(19);
 await page.locator('.map-directory [data-modal-pick="dong-xuan"]').click();
 expect((await state()).target).toBe('dong-xuan');
 await page.locator('#street-tools [data-act="view"]').click();expect((await state()).view).toBe('high');
 await page.locator('#street-tools [data-act="phone"]').click();await expect(page.locator('#cab-dest')).toHaveValue('dong-xuan');
 await page.locator('[data-act="hail"]').click();await expect.poll(async()=>(await state()).arrival).toBe('dong-xuan');
 await expect.poll(async()=>(await state()).ride).toBe(null);
 await page.keyboard.press('i');await expect(page.locator('.factwow')).toBeVisible();await page.keyboard.press('Escape');
 await page.locator('#home-key').click();await expect.poll(async()=>(await state()).ride).toBe(null);
 expect((await state()).pos).toEqual(start);expect((await state()).stamps).toContain('dong-xuan');
 expect(errors).toEqual([]);
});
