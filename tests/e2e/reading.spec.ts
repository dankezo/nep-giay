import {expect, test} from '@playwright/test';
import {readFileSync} from 'node:fs';

const world = JSON.parse(readFileSync(new URL('../../data/play-world.json', import.meta.url), 'utf8'));
const ids = world.landmarks.map((site: {id: string}) => site.id) as string[];

for (const lang of ['vi', 'en']) {
  test(lang + ' · đọc trọn 19 thẻ chỉ bằng cuộn dọc', async ({page}) => {
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.addInitScript(stamps => localStorage.setItem('nepgiay.stamps', JSON.stringify(stamps)), ids);
    await page.goto('/?lang=' + lang + '&style=swap-test&capture=test');
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
    await page.evaluate(() => document.fonts.ready);
    await page.keyboard.press('b');
    for (const width of [320, 768, 1365]) {
      await page.setViewportSize({width, height: 740});
      for (const id of ids) {
        await page.locator('[data-nav="passport"]').click();
        await page.locator('[data-modal-pick="' + id + '"]').click();
        const reader = page.locator('.landmark-reading');
        await expect(reader.locator(':scope > p').nth(1)).toBeVisible();
        const result = await reader.evaluate(el => {
          const bounds = el.getBoundingClientRect();
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          const range = document.createRange();
          const overflow = [];
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            range.selectNodeContents(node);
            for (const rect of range.getClientRects()) {
              if (rect.left < bounds.left - 1 || rect.right > bounds.right + 1) overflow.push(node.textContent);
            }
          }
          el.scrollTop = el.scrollHeight;
          const lastLink = el.querySelector('.sources a:last-child')!.getBoundingClientRect();
          return {extraWidth: el.scrollWidth - el.clientWidth, overflow, lastSourceInView:
            lastLink.top >= bounds.top - 1 && lastLink.bottom <= bounds.bottom + 1};
        });
        expect(result, id + ' · ' + width).toEqual({extraWidth: 0, overflow: [], lastSourceInView: true});
      }
    }
  });
}
