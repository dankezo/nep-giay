import {expect,test} from '@playwright/test';

type State={arrival:string|null;view:string;ride:string|null;pos:{x:number;z:number}};
type ReviewWindow=Window & {atlasReview:{view(id:string):Promise<void>;state():State}};
test('điểm đọc, hai góc thấp, bốn cách đi và thành tích',async({page})=>{
 await page.goto('/?lang=vi&capture=test');await expect(page.locator('body')).toHaveAttribute('data-ready','true');
 await page.evaluate(()=>(window as ReviewWindow).atlasReview.view('ba-dinh'));
 const hint=page.locator('#head-read');await expect(hint).toBeVisible();
 await hint.click();await expect(page.locator('.fact-year')).toContainText('1973');
 await expect(page.locator('#achievement')).toContainText('Dấu hộ chiếu mới');
 await page.keyboard.press('Escape');await expect(hint).toBeVisible();
 for(const expected of ['high','shoulder','first']){
  await page.locator('[data-act="view"]').click();expect(await page.evaluate(()=>(window as ReviewWindow).atlasReview.state().view)).toBe(expected);
 }
 for(const type of ['taxi','motorbike','cyclo','foot']){
  await page.evaluate(()=>(window as ReviewWindow).atlasReview.view('hang-dao'));
  await page.locator('[data-act="phone"]').click();await expect(page.locator('.travel-options input')).toHaveCount(4);
  await page.locator('input[value="'+type+'"]').check();await page.selectOption('#cab-dest','dong-xuan');await page.locator('[data-act="hail"]').click();
  const view=()=>page.evaluate(()=>(window as ReviewWindow).atlasReview.state().view);
  if(type!=='foot'){
   await expect(page.locator('body')).toHaveAttribute('data-ride',type);
   expect(await view()).toBe('shoulder');
   await page.locator('[data-act="view"]').click();
  }
  expect(await view()).toBe('first');
  await expect.poll(()=>page.evaluate(()=>(window as ReviewWindow).atlasReview.state().arrival)).toBe('dong-xuan');
  await expect.poll(()=>page.evaluate(()=>(window as ReviewWindow).atlasReview.state().ride)).toBe(null);
  expect(await view()).toBe('first');
 }
});
