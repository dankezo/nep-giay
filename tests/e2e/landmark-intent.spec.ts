import {test,expect} from '@playwright/test';

type Point={x:number;z:number};
type Review=Window & {atlasReview:{
 view(id:string):Promise<void>;
 state():{pos:Point;stamps:string[];target:string|null;arrival:string|null};
 project(p:Point):Point;
}};

for(const style of ['papercraft-autumn','swap-test','_placeholder'])test('đến Ô Quan Chưởng và chọn lại mô hình chỉ dẫn đường, mở thẻ mới đóng dấu · '+style,async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/?lang=vi&capture=test&style='+style);
 await expect(page.locator('body')).toHaveAttribute('data-style',style);
 await page.evaluate(()=>(window as Review).atlasReview.view('o-quan-chuong'));
 await expect(page.locator('#head-read')).toBeVisible();
 const state=()=>page.evaluate(()=>(window as Review).atlasReview.state());
 const atGate=await state();
 expect(atGate.arrival).toBe('o-quan-chuong');
 const pixel=await page.evaluate(p=>(window as Review).atlasReview.project(p),atGate.pos);
 // Pick the gate pier in the model, or its central symbol on the flat maps.
 const x=pixel.x+(style==='papercraft-autumn'?32:0),y=pixel.z-(style==='papercraft-autumn'?48:0);
 const card=page.locator('dialog');
 await page.mouse.click(x,y);
 await expect.poll(async()=>(await state()).target).toBe('o-quan-chuong');
 await expect(card).not.toBeVisible();expect((await state()).stamps).toEqual([]);
 await page.keyboard.press('i');await expect(card.locator('h2')).toHaveText('Ô Quan Chưởng');
 await page.keyboard.press('Escape');
 await page.mouse.click(x,y);await expect(card).not.toBeVisible();
 expect((await state()).target).toBe('o-quan-chuong');
 await page.evaluate(()=>(window as Review).atlasReview.view('thap-rua'));
 await page.keyboard.press('m');
 await card.locator('.map-pin[data-pick="o-quan-chuong"]').press('Enter');
 await expect(card).not.toBeVisible();expect((await state()).target).toBe('o-quan-chuong');
 await page.keyboard.press('b');await card.locator('[data-nav="passport"]').click();
 await card.locator('[data-modal-pick="o-quan-chuong"]').click();
 await expect(card.locator('h2')).toHaveText('Ô Quan Chưởng');
 expect((await state()).stamps).toEqual(['o-quan-chuong']);
});
