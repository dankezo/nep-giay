import {expect,test} from '@playwright/test';
type V={x:number;z:number};
type Eye=Window & {atlasReview:{view(id:string):Promise<void>;state():{screenUp:V;arrival:string|null;view:string}}};

test('người chơi giữ hướng nhìn thứ nhất khi gặp một di tích mới',async({page})=>{
 await page.goto('/?lang=vi&capture=test');
 await page.waitForSelector('body[data-style="papercraft-autumn"]');
 await page.evaluate(()=>(window as Eye).atlasReview.view('thap-rua'));
 for(let i=0;i<3;i++)await page.keyboard.press('v');
 const look=()=>page.evaluate(()=>(window as Eye).atlasReview.state().screenUp);
 await expect.poll(()=>page.evaluate(()=>(window as Eye).atlasReview.state().view)).toBe('first');
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const before=await look();
 await page.evaluate(()=>(window as Eye).atlasReview.view('ba-dinh'));
 await expect.poll(()=>page.evaluate(()=>(window as Eye).atlasReview.state().arrival)).toBe('ba-dinh');
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const after=await look();expect(after.x).toBeCloseTo(before.x,4);expect(after.z).toBeCloseTo(before.z,4);
 await expect(page.locator('dialog')).not.toBeVisible();
});
