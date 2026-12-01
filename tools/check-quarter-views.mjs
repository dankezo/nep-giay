import {chromium} from '@playwright/test';
import {createServer} from 'vite';
import {readFile,mkdir,writeFile} from 'node:fs/promises';

const root='evidence/quy-hoach',base=process.env.ATLAS_URL??'http://127.0.0.1:4179/';
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},appType:'custom',optimizeDeps:{noDiscovery:true}});
const browser=await chromium.launch({channel:'chrome'});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
try{
 const {composeDistricts,groundCoordinates,jadeAxis}=await server.ssrLoadModule('/render/site-layout.ts');
 const {Streets}=await server.ssrLoadModule('/core/navigation.ts');
 const world=composeDistricts(JSON.parse(await readFile('data/world.json','utf8'))),streets=new Streets(world);
 function backFromDoor(start,end,lead){
  const path=streets.route(start,end).ids.map(id=>streets.at(id)).reverse();
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],length=dist(a,b);
   if(length>lead)return {x:a.x+(b.x-a.x)*lead/length,z:a.z+(b.z-a.z)*lead/length};
   lead-=length;
  }
  return path.at(-1);
 }
 const layout=world.sites.map(s=>{
  const stamp=streets.at(s.arrival),street=streets.surface.segments.filter(r=>r.name&&!r.bridge&&r.crossing!=='access')
   .map(r=>{const dx=r.b.x-r.a.x,dz=r.b.z-r.a.z,t=Math.min(1,Math.max(0,((s.x-r.a.x)*dx+(s.z-r.a.z)*dz)/(dx*dx+dz*dz)));return {name:r.name,distance:dist(s,{x:r.a.x+dx*t,z:r.a.z+dz*t})};}).sort((a,b)=>a.distance-b.distance)[0];
  const approach=backFromDoor(world.spawn,s.arrival,6.8);
  const candidates=[...streets.nodes.keys()].filter(n=>n!==s.arrival&&dist(streets.at(n),stamp)>6.8&&dist(streets.at(n),stamp)<32)
   .map(id=>backFromDoor(id,s.arrival,6.8)).sort((a,b)=>dist(b,approach)-dist(a,approach));
  const alternate=candidates.find(p=>dist(p,approach)>4);
  const courtyard=s.kind==='court'||s.kind==='shore';
  const facade=courtyard?groundCoordinates(s,0,s.halfDepth):{x:s.x,z:s.z};
  let entrance=courtyard?groundCoordinates(s,0,s.halfDepth+s.apron):stamp;
  if(s.id==='ngoc-son')entrance=jadeAxis(world).bank;
  if(s.id==='long-bien'){
   const spans=world.edges.filter(e=>e.crossing==='iron');
   entrance=spans.flatMap(e=>[streets.at(e.a),streets.at(e.b)]).sort((a,b)=>a.x-b.x)[0];
  }
  return {id:s.id,kind:s.kind,model:{x:s.x,z:s.z,angle:s.angle,halfWidth:s.halfWidth,halfDepth:s.halfDepth,apron:s.apron},facade,entrance,street:street?.name,stamp,approach,alternate,
   metersFromSpawn:streets.route(world.spawn,s.arrival).meters};
 });
 await mkdir(root+'/kiem-cam',{recursive:true});
 const roads=streets.surface.segments.map(r=>({a:r.a,b:r.b,radius:r.radius,sidewalk:r.sidewalkWidth,name:r.name,crossing:r.crossing}));
 const houses=streets.surface.placements.filter(o=>o.key.startsWith('house'));
 await writeFile(root+'/khu-pho.json',JSON.stringify({layout,roads,houses,entranceWalks:streets.surface.entranceWalks}));
 const all=[];
 for(const style of ['papercraft-autumn','swap-test']){
  const page=await browser.newPage({viewport:{width:1000,height:625},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'?lang=vi&capture=test&style='+style);
  await page.waitForSelector('body[data-style="'+style+'"]');await page.evaluate(()=>document.fonts.ready);
  for(const row of layout){
   for(const [station,pos] of Object.entries({entree:row.approach,...(row.alternate?{autre:row.alternate}:{}),porte:row.stamp})){
    await page.evaluate(id=>window.atlasReview.view(id,1,'stamp'),row.id);
    const accepted=await page.evaluate(p=>window.atlasReview.stand(p),pos);
    if(!accepted)throw Error('Không đứng được '+row.id+' '+station);
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    const state=await page.evaluate(()=>({s:window.atlasReview.state(),open:document.querySelector('dialog').open}));
    if(state.open||state.s.stamps.length)throw Error('Tự mở thẻ hoặc tự đóng dấu '+row.id);
    if(style==='papercraft-autumn'){
     await page.locator('#scene canvas').screenshot({path:root+'/kiem-cam/'+row.id+'-'+station+'.jpg',quality:80});
    }
    all.push({id:row.id,style,station,x:pos.x,z:pos.z,arrival:state.s.arrival,bearing:state.s.bearing,readPrompt:state.s.arrival===row.id});
    if(station==='porte'&&state.s.arrival!==row.id)throw Error('Sai thẻ tại điểm dấu '+row.id+' '+state.s.arrival);
   }
  }
  if(errors.length)throw Error(errors.join('\n'));await page.close();
 }
 await writeFile(root+'/kiem-cam.json',JSON.stringify(all,null,2));
 console.log(all.length+' góc đã kiểm trên hai phong cách');
}finally{await browser.close();await server.close();}
