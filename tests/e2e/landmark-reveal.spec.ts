import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import type {Point,World} from '../../render/contract';

type ObservedMesh={isMesh:boolean;userData:{id?:string};visible:boolean;scale:{y:number}};
type Scene={isScene:boolean;children:ObservedMesh[]};
type ReviewWindow=Window & {
 landmarkScenes:Scene[];
 atlasReview:{stand(p:Point):boolean;state():{arrival:string|null;stamps:string[]}};
};

test('công trình đã dựng xong từ phố dẫn vào, trước vùng nhận dấu',async({page})=>{
 await page.addInitScript(()=>{
  const scenes:Scene[]=[];
  const events=new EventTarget();
  events.addEventListener('observe',event=>{
   const object=(event as CustomEvent<Scene>).detail;
   if(object.isScene)scenes.push(object);
  });
  Object.assign(window,{__THREE_DEVTOOLS__:events,landmarkScenes:scenes});
 });
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/?capture=motion&lang=vi');
 await page.waitForSelector('body[data-style="papercraft-autumn"]');
 const world:World=JSON.parse(readFileSync(new URL('../../data/play-world.json',import.meta.url),'utf8'));
 for(const id of ['nha-tho-lon','dong-xuan','nha-hat-lon','lich-su']){
  const site=world.sites!.find(s=>s.id===id)!;
  const fromBuilding=(p:Point)=>Math.hypot(p.x-site.x,p.z-site.z);
  const point=world.nodes.filter(n=>n.cues?.includes(id)&&n.id!==site.arrival&&fromBuilding(n)<=24)
   .sort((a,b)=>fromBuilding(b)-fromBuilding(a))[0];
  expect(point).toBeDefined();
  expect(Math.hypot(point!.x-site.x,point!.z-site.z)).toBeGreaterThan(13.5);
  expect(await page.evaluate(p=>(window as ReviewWindow).atlasReview.stand(p),point!)).toBe(true);
  await expect.poll(()=>page.evaluate(({id,scale})=>(window as ReviewWindow).landmarkScenes
   .some(scene=>scene.children.some(m=>m.isMesh&&m.userData.id===id&&m.visible&&m.scale.y===scale)),
   {id,scale:site.scale})).toBe(true);
  const state=await page.evaluate(()=>(window as ReviewWindow).atlasReview.state());
  expect(state.arrival).not.toBe(id);
  expect(state.stamps).toHaveLength(0);
  await expect(page.locator('dialog')).not.toBeVisible();
 }
});
