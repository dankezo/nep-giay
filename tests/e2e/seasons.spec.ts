import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import type {Point,World} from '../../render/contract';
const world:World=JSON.parse(readFileSync(new URL('../../data/play-world.json',import.meta.url),'utf8'));
const tower=world.landmarks.find(l=>l.id==='thap-rua')!;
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
 const home=world.nodes.find(n=>n.id===world.spawn)!,towardHome=Math.hypot(home.x-bank.x,home.z-bank.z);
 const near=await page.evaluate(p=>window.nepTest!.stand(p),{x:bank.x+(home.x-bank.x)*1.65/towardHome,z:bank.z+(home.z-bank.z)*1.65/towardHome});
 expect(near).toBe(true);
 await page.keyboard.press('i');await expect(page.locator('.factwow')).toBeVisible();await page.keyboard.press('Escape');
 // Follow the line of sight between the public viewing point and the tower island.
 const water={x:bank.x+(tower.x-bank.x)*.55,z:bank.z+(tower.z-bank.z)*.55};
 expect(await page.evaluate(p=>window.nepTest!.stand(p),water)).toBe(true);
 expect(await page.evaluate(()=>window.nepTest!.state().travel)).toBe('boat');
 expect(await page.evaluate(()=>window.nepTest!.state().arrival)).not.toBe('thap-rua');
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
