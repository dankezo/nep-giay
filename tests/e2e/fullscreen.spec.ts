import {test,expect} from '@playwright/test';
test('edge-to-edge game opens a keyboard-accessible book and keeps browser shortcuts available',async({page})=>{
 await page.goto('/?lang=vi&style=swap-test');await expect(page.locator('body')).toHaveAttribute('data-ready','true');await expect(page.locator('dialog')).not.toBeVisible();
 const geometry=await page.locator('#scene').evaluate(el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width-innerWidth,r.height-innerHeight]});expect(geometry).toEqual([0,0,0,0]);
 await page.keyboard.press('ArrowRight');await expect.poll(()=>page.evaluate(()=>Boolean(document.fullscreenElement))).toBe(false);
 await expect(page.locator('#manual')).toHaveAttribute('aria-keyshortcuts','B');
 await page.keyboard.press('b');await expect(page.locator('dialog')).toBeVisible();
 await page.keyboard.press('b');await expect(page.locator('dialog')).not.toBeVisible();
 await page.keyboard.press('l');await page.locator('#search').fill('');await page.locator('#search').press('b');
 await expect(page.locator('#search')).toHaveValue('b');await page.keyboard.press('Escape');
 await page.keyboard.press('b');await expect(page.locator('#dialogtitle')).toHaveText('Sổ tay khám phá');
 await page.locator('[data-nav="options"]').click();await expect(page.locator('[data-act="full"]')).toHaveCount(0);
 await page.keyboard.press('Escape');await page.keyboard.press('Alt+v');await expect(page.locator('[data-act="view"]')).toHaveAttribute('data-view-name','Sa bàn');
 await page.keyboard.press('v');await expect(page.locator('[data-act="view"]')).toHaveAttribute('data-view-name','Từ trên cao');
 await page.keyboard.press('c');await expect(page.locator('#cab-dest')).toBeVisible();await page.keyboard.press('Escape');
 await page.locator('#manual').click();await page.locator('.dialog-close').click();await expect(page.locator('#manual')).toBeFocused();
});
