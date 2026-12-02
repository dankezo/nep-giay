import {expect,test} from '@playwright/test';
import type {Point} from '../../render/contract';
type Review={view:(id:string)=>Promise<void>;state:()=>{pos:Point;travel:string;arrival:string|null;daylight:string};stand:(p:Point)=>boolean;project:(p:Point)=>Point};
declare global {interface Window {nepTest?:Review}}
for(const pack of ['papercraft-autumn','swap-test','_placeholder'])test('hồ, bản đồ thường trực, vùng nhận dấu và âm thanh phố · '+pack,async({page})=>{
 const audioRequests:string[]=[];
 page.on('request',r=>{if(r.resourceType()==='media'||r.url().includes('/music/'))audioRequests.push(r.url());});
 await page.addInitScript(()=>localStorage.setItem('nepgiay.piano','false'));
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram/.test(m.text()))errors.push(m.text());});
 await page.goto('/?lang=vi&capture=motion&style='+pack);
 await expect(page.locator('body')).toHaveAttribute('data-style',pack);
 await page.evaluate(()=>{window.nepTest=(window as unknown as {atlasReview:Review}).atlasReview;});
 await expect(page.locator('#mini-chart svg')).toBeVisible();
 await page.evaluate(()=>window.nepTest!.view('thap-rua'));
 const bank=await page.evaluate(()=>window.nepTest!.state().pos);
 const near=await page.evaluate(p=>window.nepTest!.stand({x:p.x,z:p.z+1.65}),bank);
 expect(near).toBe(true);
 await page.keyboard.press('i');await expect(page.locator('.factwow')).toBeVisible();await page.keyboard.press('Escape');
 await page.evaluate(()=>window.nepTest!.stand({x:-3,z:.7}));
 await page.keyboard.down('d');await page.waitForTimeout(440);await page.keyboard.up('d');
 const enter=await page.evaluate(()=>{
  for(const x of [-3.3,-2.9,-2.5,-1.8,1.8])for(const z of [.3,2.0,3.0]){
   if(window.nepTest!.stand({x,z})&&window.nepTest!.state().travel==='boat')return {x,z};
  }
  return null;
 });
 expect(enter).toBeTruthy();
 await page.evaluate(()=>window.nepTest!.view('pho-duong-tau'));
 await expect(page.locator('#zone-pop')).toHaveText('Phố đường tàu');
 await expect(page.locator('#zone-pop')).not.toHaveClass('appear',{timeout:5000});
 await page.locator('#manual').click();await page.locator('[data-nav="options"]').click();await page.locator('[data-light="night"]').click();
 await expect(page.locator('body')).toHaveAttribute('data-light','night');
 await expect(page.getByRole('button',{name:'Piano nền'})).toHaveAttribute('aria-pressed','false');
 await expect(page.locator('[data-act="sound"]')).toBeVisible();
 await page.keyboard.press('Escape');
 await page.reload();await expect(page.locator('body')).toHaveAttribute('data-light','night');await expect(page.locator('#mini-chart')).toBeVisible();
 expect(errors).toEqual([]);expect(audioRequests).toEqual([]);
});
