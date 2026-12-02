import {expect,test} from '@playwright/test';

test('the registered map folds once after the scene mounts and releases its layers',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.addInitScript(()=>{
  document.addEventListener('animationstart',event=>{
   if(event.animationName!=='map-depart')return;
   const loader=document.querySelector('#loading')!;
   document.body.dataset.folds=String(Number(document.body.dataset.folds||0)+1);
   document.body.dataset.printFaces=String(loader.querySelectorAll('.opening-face').length);
   document.body.dataset.uncoveredStyle=document.body.dataset.style;
  });
 });
 await page.goto('/?lang=vi&capture=motion');
 await expect(page.locator('body')).toHaveAttribute('data-uncovered-style','papercraft-autumn');
 await expect(page.locator('body')).toHaveAttribute('data-print-faces','3');
 await expect(page.locator('#loading')).toBeHidden();
 await expect(page.locator('.opening-packet')).toHaveCount(0);
 await page.evaluate(()=> (window as unknown as {atlasReview:{swap:(style:string)=>Promise<void>}}).atlasReview.swap('swap-test'));
 await expect(page.locator('body')).toHaveAttribute('data-style','swap-test');
 await expect(page.locator('body')).toHaveAttribute('data-folds','1');
});

test('portrait admission uses a quiet dissolve and the first tap opens the guide',async({browser,baseURL})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 try{
  const page=await context.newPage();
  await page.addInitScript(()=>document.addEventListener('animationstart',e=>{
   if(e.animationName==='print-dissolve')document.body.dataset.dissolved='true';
  }));
  await page.goto(baseURL+'/?lang=en&style=swap-test');
  await page.getByRole('button',{name:'Play in portrait'}).tap();
  await expect(page.locator('body')).toHaveAttribute('data-style','swap-test');
  const loader=page.locator('#loading');
  await expect(loader).toHaveAttribute('data-reveal','dissolve');
  await expect(page.locator('body')).toHaveAttribute('data-dissolved','true');
  await page.locator('#manual').tap();
  await expect(page.locator('#dlg')).toBeVisible();
  await expect(loader).toBeHidden();await expect(page.locator('.opening-map')).toHaveCount(0);
 }finally{await context.close();}
});
