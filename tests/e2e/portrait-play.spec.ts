import {expect, test} from '@playwright/test';

for(const [lang,width,height] of [['vi',320,568],['en',390,844]] as const){
 test('portrait visit, speech and orientation preference · '+lang,async({browser,baseURL})=>{
  const ctx=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width,height},reducedMotion:'reduce'});
  try{
   const page=await ctx.newPage();
   await page.goto(baseURL+'/?lang='+lang);
   const enter=page.getByRole('button',{name:lang==='vi'?'Chơi dọc':'Play in portrait',exact:true});
   await expect(enter).toBeVisible();await enter.tap();
   await expect(page.locator('body')).toHaveAttribute('data-ready','true');
   const author=page.locator('#author-key'),manual=page.locator('#manual');
   const left=await author.boundingBox(),right=await manual.boundingBox();
   expect(left!.x).toBeLessThan(30);expect(left!.x+left!.width).toBeLessThan(right!.x);
   const bubble=page.locator('#npc-line[aria-hidden="false"]');
   await expect(bubble).toBeVisible({timeout:16000});
   await expect.poll(()=>bubble.evaluate(el=>{
    const rect=el.getBoundingClientRect();
    return rect.left>=0 && rect.right<=innerWidth && rect.top>=0 && rect.bottom<=innerHeight;
   })).toBe(true);
   await expect(bubble).toHaveCSS('font-size','12.5px');
   await author.tap();await expect(page.locator('.author-letter')).toBeVisible();await page.locator('.dialog-close').tap();
   await page.locator('#mini').tap();await page.locator('.bigmap [data-pick="thap-rua"]').tap();
   const follow=page.locator('#routeAction [data-act="follow"]');if(await follow.count())await follow.tap();
   await page.locator('#head-read').tap({timeout:35000});await expect(page.locator('.landmark-reading')).toBeVisible();
   const reader=page.locator('.landmark-reading');
   const size=page.getByRole('button',{name:lang==='vi'?'Chữ lớn trong cẩm nang':'Large text in the field guide'});
   await expect(reader.locator(':scope > p').first()).toHaveCSS('font-size','18px');
   await size.tap();await expect(size).toHaveAttribute('aria-pressed','true');
   await expect(reader.locator(':scope > p').first()).toHaveCSS('font-size','22px');
   expect(await reader.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
   await page.setViewportSize({width:height,height:width});await expect(page.locator('.landmark-reading')).toBeVisible();
   await page.setViewportSize({width,height});await expect(enter).toHaveCount(0);await expect(page.locator('.landmark-reading')).toBeVisible();
   await page.evaluate(()=>localStorage.setItem('nepgiay.portraitPlay','true'));
   await page.reload();await expect(enter).toBeVisible();
   await expect(page.locator('body')).not.toHaveAttribute('data-ready','true');
   await enter.tap();await expect(page.locator('body')).toHaveAttribute('data-ready','true');
   await manual.tap();await page.locator('[data-nav="options"]').tap();
   await expect(size).toHaveAttribute('aria-pressed','true');
   await page.locator('[data-act="portrait-play"]').tap();await expect(enter).toBeVisible();
   await enter.tap();await expect(enter).toHaveCount(0);
   await expect(page.locator('[data-act="portrait-play"]')).toHaveAttribute('aria-pressed','true');
  }finally{await ctx.close();}
 });
}
