import {test,expect} from '@playwright/test';
type ReviewWindow=Window & {atlasReview:{state():{pos:{x:number;z:number};target:string|null;footTarget:unknown};project(p:{x:number;z:number}):{x:number;z:number}}};
for(const pack of ['papercraft-autumn','swap-test','_placeholder'])test('giữ đường khi bấm sang hè và mở bản đồ · '+pack,async({page})=>{
 await page.goto('/?lang=vi&capture=motion&style='+pack);
 await expect(page.locator('body')).toHaveAttribute('data-style',pack);
 await page.keyboard.press('l');await page.locator('[data-modal-pick="ngoc-son"]').click();
 const goal=await page.evaluate(()=>{const review=(window as unknown as ReviewWindow).atlasReview,p=review.state().pos;return review.project({x:p.x-.65,z:p.z-.50});});
 await page.mouse.click(goal.x,goal.z);
 await expect.poll(()=>page.evaluate(()=>(window as unknown as ReviewWindow).atlasReview.state().footTarget!==null)).toBe(true);
 await page.keyboard.press('m');await expect(page.locator('.map-pin[data-pick="ngoc-son"]')).toBeVisible();await page.keyboard.press('Escape');
 await page.keyboard.down('w');await page.waitForTimeout(240);await page.keyboard.up('w');
 const state=await page.evaluate(()=>(window as unknown as ReviewWindow).atlasReview.state());
 expect(state.target).toBe('ngoc-son');expect(state.footTarget).toBe(null);await expect(page.locator('#mini-chart')).toBeVisible();
});