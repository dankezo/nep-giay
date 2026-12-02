import {expect,test} from '@playwright/test';

type Visit=Window & {atlasReview:{state():{pos:{x:number;z:number};auto:boolean;footTarget:unknown}}};
test('releasing the walking finger stops the traveller on that frame, including interrupted drags',async({browser,baseURL})=>{
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 try{
  const page=await ctx.newPage();
  await page.goto(baseURL+'/?lang=vi&style=swap-test&capture=test');
  await page.locator('body[data-ready="true"]').waitFor();
  const cdp=await ctx.newCDPSession(page),stick=page.locator('#stick'),b=(await stick.boundingBox())!;
  const finger={id:1,x:b.x+b.width/2,y:b.y+b.height/2},forward={...finger,y:finger.y-30};
  const other={id:2,x:12,y:85};
  const pos=()=>page.evaluate(()=>(window as Visit).atlasReview.state().pos);
  const touch=(type:'touchStart'|'touchMove'|'touchEnd'|'touchCancel',touchPoints:typeof finger[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  for(const interrupted of [false,true]){
   const start=await pos();
   await touch('touchStart',[finger]);
   await touch('touchMove',[forward]);
   await expect.poll(pos).not.toEqual(start);
   if(interrupted){
    // A browser can deliver the native end after losing the captured pointer's end.
    await page.evaluate(()=>{
     for(const type of ['pointerup','lostpointercapture'])
      window.addEventListener(type,e=>e.stopImmediatePropagation(),{capture:true,once:true});
    });
   }
   await touch('touchStart',[forward,other]);
   await page.evaluate(()=>{
    window.addEventListener('touchend',()=>{document.body.dataset.liftAt=JSON.stringify((window as Visit).atlasReview.state().pos);},{capture:true,once:true});
   });
   await touch('touchEnd',[forward]);
   await expect.poll(()=>stick.evaluate(el=>el.style.getPropertyValue('--jz'))).toBe('');
   await page.waitForTimeout(350);
   const atLift=JSON.parse((await page.locator('body').getAttribute('data-lift-at'))!);
   expect(await pos()).toEqual(atLift);
   await touch('touchEnd',[]);
  }
  await touch('touchStart',[finger]);await touch('touchMove',[forward]);
  await expect.poll(()=>stick.evaluate(el=>el.style.getPropertyValue('--jz'))).not.toBe('');
  await touch('touchCancel',[]);
  await expect.poll(()=>stick.evaluate(el=>el.style.getPropertyValue('--jz'))).toBe('');
 }finally{await ctx.close();}
});
