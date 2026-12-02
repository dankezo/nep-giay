import {expect,test} from '@playwright/test';

test('phones begin on the rotation sheet and resume the same card and piano',async({browser,baseURL})=>{
 const context=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
 try{
  const page=await context.newPage();
  await page.addInitScript(()=>{
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    if(!this.isConnected&&!this.dataset.observed){
     this.dataset.observed='yes';
     this.addEventListener('playing',()=>document.body.dataset.music='playing');
     this.addEventListener('pause',()=>document.body.dataset.music='paused');
    }
    return play.call(this);
   };
  });
  const requests:string[]=[];
  page.on('request',r=>requests.push(r.url()));
  await page.goto(baseURL+'/?lang=vi');
  const sheet=page.getByRole('dialog',{name:'Xoay ngang để nhìn rộng hơn'});
  await expect(sheet).toBeVisible();
  await page.keyboard.press('Escape');await expect(sheet).toBeVisible();
  await expect(page.locator('body')).not.toHaveAttribute('data-ready','true');
  expect(requests.filter(u=>u.includes('papercraft-autumn-')||u.includes('lakeside-piano.mp3'))).toEqual([]);
  await page.setViewportSize({width:844,height:390});
  await expect(sheet).toHaveCount(0);
  await expect(page.locator('body')).toHaveAttribute('data-ready','true');
  await page.locator('#mini').tap();
  await page.locator('.bigmap .map-pin[data-pick="thap-rua"]').tap();
  const follow=page.locator('#routeAction [data-act="follow"]');
  if(await follow.count())await follow.tap();
  const read=page.locator('#head-read');
  await expect(read).toBeVisible();
  const bounds=await read.boundingBox(),ink=await read.locator('span').boundingBox();
  expect(bounds!.width).toBeGreaterThanOrEqual(44);expect(bounds!.height).toBeGreaterThanOrEqual(44);
  expect(ink!.width).toBeLessThan(26);
  await read.tap({position:{x:5,y:5}});
  await expect(page.locator('.landmark-reading')).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute('data-music','playing');
  await page.setViewportSize({width:390,height:844});await expect(sheet).toBeVisible();
  await expect(page.locator('body')).toHaveAttribute('data-music','paused');
  await page.setViewportSize({width:844,height:390});await expect(sheet).toHaveCount(0);
  await expect(page.locator('.landmark-reading')).toBeVisible();await expect(page.locator('body')).toHaveAttribute('data-music','playing');
  await page.locator('.dialog-close').tap();await page.locator('#manual').tap();await page.locator('[data-nav="options"]').tap();
  const toggle=page.getByRole('button',{name:'Piano nền'});
  await toggle.tap();await expect(toggle).toHaveAttribute('aria-pressed','false');
  await expect(page.locator('body')).toHaveAttribute('data-music','paused');
  await page.reload();await page.locator('#manual').tap();await page.locator('[data-nav="options"]').tap();
  await expect(toggle).toHaveAttribute('aria-pressed','false');
  await toggle.tap();await expect(page.locator('body')).toHaveAttribute('data-music','playing');
  await page.locator('[data-act="sound"]').tap();await expect(page.locator('body')).toHaveAttribute('data-music','paused');
 }finally{await context.close()}
});
