import {expect, test} from '@playwright/test';

for (const lang of ['vi', 'en']) {
  test('author letter opens and returns focus · ' + lang, async ({page}) => {
    await page.setViewportSize({width: lang === 'vi' ? 320 : 1365, height: 740});
    await page.goto('/?lang=' + lang + '&style=swap-test');
    const trigger = page.getByRole('button', {name: lang === 'vi' ? 'Tác giả' : 'Author', exact: true});
    await trigger.click();
    const letter = page.locator('.author-letter');
    await expect(page.getByRole('dialog', {name: 'Danny Phan'})).toBeVisible();
    await expect(letter.getByRole('link', {name: 'papercraft'})).toHaveAttribute('href', 'https://github.com/xikhar/papercraft');
    await expect(letter.getByRole('link', {name: /dannyphan.me/})).toHaveAttribute('href', 'https://dannyphan.me/');
    await expect(letter.getByRole('link', {name: /GitHub/})).toHaveAttribute('href', 'https://github.com/dankezo');
    await expect.poll(() => letter.locator('img').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
    expect(await letter.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });
}
