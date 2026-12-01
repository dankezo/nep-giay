import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {createServer} from 'vite';

const folder='evidence/pho-nha-tho';
await mkdir(folder,{recursive:true});
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},appType:'custom',optimizeDeps:{noDiscovery:true}});
const browser=await chromium.launch({channel:'chrome'});
try{
 const {composeDistricts,groundCoordinates}=await vite.ssrLoadModule('/render/site-layout.ts');
 const {Streets}=await vite.ssrLoadModule('/core/navigation.ts');
 const survey=JSON.parse(await readFile('data/world.json','utf8'));
 const world=composeDistricts(survey),streets=new Streets(world);
 const church=world.sites.find(s=>s.id==='nha-tho-lon');
 const bank=world.landmarks.find(l=>l.id==='thap-rua').arrival;
 const crossing='103011363',square='103010881',route=streets.route(bank,church.arrival);
 const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1,reducedMotion:'reduce'});
 await page.goto((process.env.ATLAS_URL||'http://127.0.0.1:4179/')+'?lang=vi&style=papercraft-autumn&capture=test');
 await page.waitForSelector('body[data-style="papercraft-autumn"]');
 await page.evaluate(()=>document.fonts.ready);
 const frames=[['bo-ho',bank],['hang-trong',crossing],['quang-truong',church.arrival]];
 for(const [key,id] of frames){
  if(id===bank||id===church.arrival)await page.evaluate(id=>window.atlasReview.view(id),id===bank?'thap-rua':church.id);
  else if(!await page.evaluate(p=>window.atlasReview.stand(p),streets.at(id)))throw Error('Điểm đứng ngoài đường '+id);
  await page.waitForTimeout(750);
  await page.screenshot({path:folder+'/'+key+'.jpg',quality:90});
 }
 await page.setViewportSize({width:430,height:780});
 await page.evaluate(()=>window.atlasReview.view('nha-tho-lon'));
 await page.waitForTimeout(450);
 await page.screenshot({path:folder+'/quang-truong-doc.jpg',quality:90});
 const curb=groundCoordinates(church,0,church.halfDepth+church.apron);
 const lake=world.waters.find(w=>w.id==='hoan-kiem');
 const distanceToLake=p=>Math.min(...lake.points.map((a,i)=>{
  const b=lake.points[(i+1)%lake.points.length],dx=b.x-a.x,dz=b.z-a.z;
  const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);
 }));
 const report={bankToGateMetres:route.meters,via:route.ids,
  hangTrongMetres:streets.route(bank,crossing).meters,nhaThoMetres:streets.route(crossing,square).meters,
  squareToStampMetres:streets.route(square,church.arrival).meters,
  edgeOfCourtToLakeInDisplayUnits:distanceToLake(curb),centreToLakeInDisplayUnits:distanceToLake(church),
  building:church,streetEdges:streets.surface.segments.filter(s=>s.name==='Phố Nhà Thờ').map(s=>({a:s.a.id,b:s.b.id,width:s.radius*2})),
  fronts:streets.surface.placements.filter(x=>x.key.startsWith('house')).map(p=>({x:p.x,z:p.z,angle:p.rot,size:p.size})),
  streets:streets.surface.segments.map(e=>({a:e.a,b:e.b,name:e.name,radius:e.radius})),
  entranceWalks:streets.surface.entranceWalks,lake:lake.points,
  stopCoordinates:frames.map(([name,id])=>({name,...streets.at(id)}))};
 const {fronts,streets:roads,lake:shore,entranceWalks,...metrics}=report;
 await writeFile(folder+'/tuyen-di.json',JSON.stringify(metrics,null,2)+'\n');
 await writeFile('.cache/pho-nha-tho-plan.json',JSON.stringify({...metrics,fronts,streets:roads,lake:shore,entranceWalks}));
}finally{await browser.close();await vite.close();}
