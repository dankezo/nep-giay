import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import type {Point,World} from '../../render/contract';

type Batch={name:string;visible:boolean;count:number;instanceMatrix?:{array:Float32Array}};
type Capture=Window & {parkScenes:{children:Batch[]}[];atlasReview:{state():{pos:Point};stand(p:Point):boolean}};
test('cây và luống hoa gấp xuống khi đi xa rồi dựng lại khi quay về',async({page})=>{
 await page.addInitScript(()=>{
  const events=new EventTarget(),scenes:unknown[]=[];
  events.addEventListener('observe',event=>{const obj=(event as CustomEvent).detail;if(obj.isScene)scenes.push(obj);});
  Object.assign(window,{__THREE_DEVTOOLS__:events,parkScenes:scenes});
 });
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/?lang=vi&capture=motion');
 await page.waitForSelector('body[data-style="papercraft-autumn"]');
 const world=JSON.parse(readFileSync(new URL('../../data/play-world.json',import.meta.url),'utf8')) as World;
 const home=world.nodes.find(n=>n.id===world.spawn)!;
 for(const family of ['tree','garden']){
  const sample=await page.evaluate(({family,home,nodes})=>{
   for(const scene of (window as Capture).parkScenes)for(const batch of scene.children){
    if(!batch.visible||!batch.instanceMatrix||!batch.name.startsWith(family))continue;
    const m=batch.instanceMatrix.array;
    for(let i=0;i<batch.count;i++){
     const k=i*16,x=m[k+12],z=m[k+14],openHeight=Math.hypot(m[k+4],m[k+5],m[k+6]);
     if(openHeight<.2||Math.hypot(x-home.x,z-home.z)>8)continue;
     const away=nodes.find(n=>{const d=Math.hypot(n.x-x,n.z-z);return d>22&&d<23.5;});
     if(away)return {name:batch.name,x,z,away,openHeight};
    }
   }return null;
  },{family,home,nodes:world.nodes});
  expect(sample).toBeTruthy();if(!sample)throw Error('Không tìm thấy mẫu '+family);
  const height=()=>page.evaluate(p=>{
   for(const scene of (window as Capture).parkScenes)for(const b of scene.children){
    if(b.name!==p.name||!b.visible||!b.instanceMatrix)continue;
    const m=b.instanceMatrix.array;
    for(let i=0;i<b.count;i++){const k=i*16;if(Math.abs(m[k+12]-p.x)<.001&&Math.abs(m[k+14]-p.z)<.001)return Math.hypot(m[k+4],m[k+5],m[k+6]);}
   }return -1;
  },sample);
  expect(await page.evaluate(p=>(window as Capture).atlasReview.stand(p),sample.away)).toBe(true);
  await expect.poll(async()=>{const h=await height();return h>=0&&h<.015;}).toBe(true);
  expect(await page.evaluate(p=>(window as Capture).atlasReview.stand(p),home)).toBe(true);
  await expect.poll(height).toBeCloseTo(sample.openHeight,2);
 }
});
