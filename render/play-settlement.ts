import grammar from '../data/district-grammar.json';
import type {Point,StreetSurface,World} from './contract';
import {corner,corners,overlaps,parcel,touchesPolygon,touchesWay,type Parcel} from './parcel-footprints';
import type {Placement} from './settlement';
import {streetCustomers} from './street-customers';
import {jadeAxis} from './site-layout';

type District=keyof typeof grammar.districts;
type Context=keyof typeof grammar.rims;
type Street=StreetSurface['segments'][number];
type Lot=Placement & {anchor:string};
type Use='home'|'tree'|'bed'|'furniture';
// The visual envelope includes the eaves, balcony and shopfront. All fronts face local +Z.
const houseWidths=[.80,.83,.85,.72,.75,.78,.80,.83,.86,.72,.75,.78,.81,.83,.70,.68,.96,.68,.70,.74,.72,.66,.77,.68,.76,.71,.66];
const houseDepths=[1.22,1.32,1.33,1.30,1.22,1.23,1.20,1.31,1.32,1.29,1.21,1.22,1.37,1.29,1.30,1.14,1.08,1.06,1.04,1.05,1.05,1.14,1.09,1.08,1.02,1.11,1.04];
const bedWidths=[1.10,.60,.67,1.11,.44,.47,.51,.47,.50,.94,.94,1.05],bedDepths=[.74,.37,.43,.70,.33,.33,.37,.35,.38,.64,.64,.77];
function dimensions(key:string):[number,number,Use]{
 const index=Number(key.match(/\d+$/)?.[0]??0);
 if(key.startsWith('house'))return [houseWidths[index]+.015,houseDepths[index]+.015,'home'];
 if(key.startsWith('tree'))return [.40,.40,'tree'];
 if(key.startsWith('garden'))return [bedWidths[index],bedDepths[index],'bed'];
 if(key==='eatery-tea')return [.92,.62,'furniture'];
 if(key.startsWith('eatery-'))return [1.34,.77,'furniture'];
 if(key.startsWith('guest-'))return [.25,.25,'furniture'];
 if(key==='precinct-market'||key==='precinct-workshop')return [.90,.53,'furniture'];
 if(key.startsWith('precinct-'))return [.91,.16,'furniture'];
 if(key.startsWith('stall'))return [.60,.39,'furniture'];
 if(key.startsWith('silk'))return [.50,.32,'furniture'];
 if(key.startsWith('guidepost-'))return [.65,.18,'furniture'];
 if(key==='lamp')return [.18,.20,'furniture'];
 if(key==='bench')return [.42,.19,'furniture'];
 if(key==='motorbike'||key==='bike')return [.58,.24,'furniture'];
 if(key==='sanitation')return [.62,.36,'furniture'];
 return [.32,.32,'furniture'];
}
function noise(id:string){
 let seed=2166136261;
 for(const ch of grammar.seed+'/'+id)seed=Math.imul(seed^ch.charCodeAt(0),16777619);
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
const pick=<T>(choices:readonly T[],random:()=>number)=>choices[Math.floor(random()*choices.length)];
const distance=(p:Point,q:Point)=>Math.hypot(p.x-q.x,p.z-q.z);
const streetKey=(s:Street)=>[s.a.id,s.b.id].sort().join('/');
function frame(s:Street,side:number){
 const a=s.a.id<s.b.id?s.a:s.b,b=a===s.a?s.b:s.a;
 const length=distance(a,b),dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
 return {length,angle:Math.atan2(side*dz,-side*dx),at:(along:number,out:number):Point=>({
  x:a.x+dx*along-dz*side*(s.radius+out),z:a.z+dz*along+dx*side*(s.radius+out),
 })};
}
function bounds(points:Point[]){
 return {left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.z)),bottom:Math.max(...points.map(p=>p.z))};
}

/** Address each bay by street, side and ordinal so adding a street does not reroll its neighbours. */
export function playPlacements(world:World,surface:StreetSurface):Placement[]{
 const lots:Lot[]=[],occupied:Parcel[]=[],crowns:Parcel[]=[],walls:Parcel[]=[];
 const nodes=new Map(world.nodes.map(n=>[n.id,n])),sites=world.sites??[];
 const streets=[...surface.segments].sort((a,b)=>streetKey(a).localeCompare(streetKey(b),'en'));
 const land=streets.filter(s=>!s.bridge&&s.crossing!=='access');
 const spaces=(world.openSpaces??[]).map(s=>({...s,box:bounds(s.points)}));
 const protectedPlots=sites.map(site=>{
  const rect=parcel(site,site.angle,site.halfWidth+.09,site.halfDepth+site.apron/2+.09);
  return {...rect,...corner(rect,0,site.apron/2)};
 });
 const clearways=(surface.entranceWalks??[]).map(w=>parcel(w.center,w.angle??0,w.halfWidth+.08,w.halfDepth+.08));
 const jade=jadeAxis(world);
 if(jade){
  protectedPlots.push(parcel(jade.tower,jade.angle,.94,.94));
  for(const p of jade.arch)protectedPlots.push(parcel(p,jade.angle,.23,.23));
 }
 const arrived=sites.map(s=>nodes.get(s.arrival)).filter(p=>p!==undefined);
 const wave=(q:Parcel)=>surface.isWater(q)||corners(q).some(c=>surface.isWater(c));
 const inSpace=(q:Parcel,use:Use)=>spaces.some(s=>{
  if((use==='bed'||use==='tree')&&(s.kind==='garden'||s.kind==='riverbank'))return false;
  const b=s.box;
  return q.x+q.radius>=b.left&&q.x-q.radius<=b.right&&q.z+q.radius>=b.top&&q.z-q.radius<=b.bottom&&touchesPolygon(q,s.points);
 });
 const districtOf=(s:Street):District=>{
  if(s.district&&Object.hasOwn(grammar.districts,s.district))return s.district as District;
  return 'pho-co';
 };
 const rootSafe=(q:Parcel)=>!protectedPlots.some(site=>overlaps(site,q))&&!clearways.some(w=>overlaps(w,q))
  &&!arrived.some(p=>distance(q,p)<q.radius+.64)&&!surface.alleys.some(l=>touchesWay(q,l.a,l.b,l.radius));
 function place(key:string,p:Point,rot:number,size:number,anchor:string){
  const [w,d,use]=dimensions(key),foot=parcel(p,rot,w*size,d*size);
  if(!rootSafe(foot)||wave(foot)||inSpace(foot,use)||occupied.some(old=>overlaps(old,foot)))return false;
  if(streets.some(s=>touchesWay(foot,s.a,s.b,s.radius+.025)))return false;
  const crown=use==='tree'?parcel(p,rot,1.12*size,1.10*size):undefined;
  if(crown&&(crowns.some(t=>overlaps(t,crown))||walls.some(h=>overlaps(h,crown))||protectedPlots.some(s=>overlaps(s,crown))))return false;
  if(use==='home'&&crowns.some(t=>overlaps(foot,t)))return false;
  const y=use==='home'?-.01+size*(Number(key.slice(5))<15?.08:.02):-.01;
  lots.push({...p,key,rot,size,y,anchor,footprint:{halfWidth:foot.halfWidth,halfDepth:foot.halfDepth}});
  occupied.push(foot);if(crown)crowns.push(crown);if(use==='home')walls.push(foot);
  return true;
 }
 if(jade){
  const beds=['garden10','garden6','garden9','garden11'];
  for(const side of [-1,1])for(let i=0;i<9;i++){
   const along=jade.shore+.47+(i%3)*.77,cross=side*(1.09+Math.floor(i/3)*.82);
   const p={x:jade.gate.x+jade.dx*along-jade.dz*cross,z:jade.gate.z+jade.dz*along+jade.dx*cross};
   place(beds[(i+(side>0?2:0))%beds.length],p,jade.angle+i*.73,.65+.045*(i%3),'site/ngoc-son/bank');
  }
 }
 // Turn a sign blade along the next connected street. Both faces carry the destination.
 for(const [i,sign] of (world.directions??[]).entries()){
  const at=nodes.get(sign.origin)!,toward=nodes.get(sign.via)!;
  const bearing=Math.atan2(-(toward.z-at.z),toward.x-at.x);
  let fitted=false;
  for(const radius of [2.2,2.9,3.6,4.3]){
   for(let j=0;j<16;j++){
    const a=j*Math.PI/8;
    const p={x:at.x+radius*Math.cos(a),z:at.z+radius*Math.sin(a)};
    if(place('guidepost-'+i,p,bearing,1,'sign/'+sign.origin)){fitted=true;break;}
   }
   if(fitted)break;
  }
 }
 // Public buildings claim their edge first: two flanks and a rear boundary leave the front open.
 for(const site of sites){
  const context=(site.context??grammar.contexts[site.id as keyof typeof grammar.contexts]) as Context;
  const kit=grammar.rims[context];if(!kit)continue;
  const frame=parcel(site,site.angle,site.halfWidth,site.halfDepth),anchor='site/'+site.id;
  for(const side of [-1,1]){
   const length=2*site.halfDepth+site.apron;
   const bays=Math.max(2,Math.floor(length/1.88));
   for(let i=0;i<bays;i++){
    const key=kit[i%kit.length],tree=key.startsWith('tree'),inset=tree?1.63:.68;
    const z=-site.halfDepth+(i+.5)*length/bays;
    place(key,corner(frame,side*(site.halfWidth+inset),z),site.angle-side*Math.PI/2,tree?.89:.90,anchor);
   }
  }
  const bays=Math.max(2,Math.floor(site.halfWidth*2/1.85));
  for(let i=0;i<bays;i++){
   const key=kit[(i+1)%kit.length];
   place(key,corner(frame,-site.halfWidth+(i+.5)*site.halfWidth*2/bays,-site.halfDepth-(key.startsWith('tree')?1.6:.71)),site.angle,.92,anchor);
  }
 }
 // Reserve frontage for each programmed business while the bays are still available.
 for(const [name,menu] of Object.entries(grammar.foodStreets)){
  const key=menu.startsWith('stall')?menu:'eatery-'+menu;
  const streets=land.filter(s=>s.name===name&&s.carriageway).sort((a,b)=>distance(b.a,b.b)-distance(a.a,a.b));
  let opened=false;
  for(const s of streets){
   for(const along of [.50,.28,.72,.38,.62]){
    for(const side of [-1,1]){
     const f=frame(s,side),size=.94,depth=dimensions(key)[1]*size+.10;
     const p=f.at(along*f.length,depth);
     if(lots.some(l=>(l.key.startsWith('eatery-')||l.key.startsWith('stall'))&&distance(l,p)<3.8))continue;
     if(!place(key,p,f.angle,size,'kitchen/'+name))continue;
     if(key==='stall1'||key==='stall2'){
      for(const shift of [1.02,-1.02]){
       const guest=f.at(along*f.length+shift,.42);
       if(place(key==='stall1'?'guest-rice':'guest-order',guest,Math.atan2(p.x-guest.x,p.z-guest.z),.93,'queue/'+name))break;
      }
     }
     opened=true;break;
    }
    if(opened)break;
   }
   if(opened)break;
  }
 }
 // Small tea terraces sit across the promenade from the lake. Guests face the water,
 // with space between vendors and a clear path around the shore and the bridge head.
 for(const [name,limit] of Object.entries(grammar.lakeTea)){
  let count=0;
  const walks=land.filter(s=>s.promenade&&s.name===name)
   .sort((a,b)=>distance(b.a,b.b)-distance(a.a,a.b));
  for(const s of walks){
   for(const along of [.50,.30,.70,.18,.82]){
    for(const side of [-1,1]){
     const f=frame(s,side),opposite=frame(s,-side),t=along*f.length;
     const facesLake=[.7,1.6,3.3,5].some(out=>surface.isWater(opposite.at(t,out)));
     const p=f.at(t,.63);
     if(!facesLake||lots.some(l=>l.key==='eatery-tea'&&distance(l,p)<7.5))continue;
     if(place('eatery-tea',p,f.angle,.94,'lake-tea/'+streetKey(s))){count++;break;}
    }
    if(count>=limit)break;
   }
   if(count>=limit)break;
  }
 }
 // Plant the outer side of the lake walk first. The water side stays open at the stamp.
 for(const s of land.filter(s=>s.district==='ho-guom'&&s.promenade)){
  for(const side of [-1,1]){
   const f=frame(s,side);
   if(surface.isWater(f.at(f.length*.5,2.8)))continue;
   for(let t=2.4;t<f.length-.6;t+=5.1){
    const at=f.at(t,1.5);
    if(distance(at,nodes.get(world.spawn)!)<2.9)continue;
    const random=noise(streetKey(s)+'/bank/'+side+'/'+t);
    if(place('tree'+pick(grammar.districts['ho-guom'].trees,random),at,f.angle,1.01+random()*.21,'lakeshore/'+streetKey(s))){
     place('bench',f.at(t+.96,.36),f.angle,.95,'lakeshore/'+streetKey(s));
    }
   }
  }
 }
 const pockets:{p:Point;angle:number;district:District;anchor:string}[]=[];
 // Street-addressed houses fill real bays. A pocket replaces a complete bay at a junction
 // or a garden entrance, never a random roof or an unclaimed point in the middle of a block.
 for(const street of land){
  const district=districtOf(street),g=grammar.districts[district];
  const address=streetKey(street);
  const gardenWay=!street.carriageway&&['di-san','ho-tay','long-bien'].includes(district);
  for(const side of [-1,1]){
   const f=frame(street,side),bays=Math.max(1,Math.floor(f.length/g.pitch));
   for(let i=0;i<bays;i++){
    const anchor='front/'+address+'/'+side+'/'+i,random=noise(anchor);
    const along=(i+.5)*f.length/bays;
    const model=pick(g.fronts,random),size=g.scale*(.97+.06*random()),gap=.09+.09*random();
    // Courtyard footpaths are planted walks. Wide civic roads retain an occasional villa.
    const pocket=gardenWay||random()<g.yards;
    if(!pocket&&place('house'+model,f.at(along,(houseDepths[model]+.015)*size+gap),f.angle,size,anchor)){
     if(i%4===1)place(i%3===0?'motorbike':'bike',f.at(along+size*houseWidths[model]+.38,.48),f.angle+1.45,.76,anchor+'/wall');
     if(random()<.40)pockets.push({p:f.at(along,3.6+random()*1.8),angle:f.angle,district,anchor});
     continue;
    }
    const green=f.at(along,1.15+random()*.5);
    const nodeBay=i===0||i===bays-1;
    let kiosk=false;
    if(pocket&&nodeBay&&g.trade.length&&random()<.45){
     const key='stall'+pick(g.trade,random),p=f.at(along,.49);
     if(!lots.some(l=>l.key.startsWith('stall')&&distance(l,p)<4.6))kiosk=place(key,p,f.angle,.93,anchor);
    }
    if(!kiosk&&pocket&&random()<.58)place('tree'+pick(g.trees,random),green,random()*Math.PI,1.01+random()*.15,anchor);
    pockets.push({p:green,angle:f.angle,district,anchor});
   }
   // Lights share a curb line. A seat is paired with the shade at selected promenade bays.
   const lamps=Math.floor(f.length/g.lampGap);
   for(let i=0;i<lamps;i++){
    const along=(i+.5)*f.length/lamps,p=f.at(along,.27);
    const anchor='curb/'+address+'/'+side+'/'+i;
    if(!lots.some(l=>l.key==='lamp'&&distance(l,p)<4.7))place('lamp',p,f.angle,.93,anchor);
    if(street.promenade||district==='ho-tay'){
     const seat=f.at(along+.92,.38);
     if(crowns.some(t=>distance(t,seat)<4))place('bench',seat,f.angle,.96,anchor);
    }
   }
  }
 }
 // Reserve the customers' standing room before groundcover claims these bays.
 for(const guest of streetCustomers(lots,surface,nodes.get(world.spawn)!,p=>rootSafe(parcel(p,0,.30,.30)))){
  const box=parcel(guest,guest.rot,.25,.25);if(occupied.some(p=>overlaps(p,box)))continue;
  lots.push({...guest,y:surface.isSidewalk?.(guest)?.045:-.01,anchor:'customer',footprint:{halfWidth:.25,halfDepth:.25}});occupied.push(box);
 }
 // A small Poisson cluster per planted bay: candidates remain attached to a garden/backyard,
 // and canopies, roots and individual beds each retain their own minimum clearance.
 for(const pocket of pockets){
  const g=grammar.districts[pocket.district],random=noise(pocket.anchor+'/soil');
  const count=pocket.district==='pho-co'?3:6;
  for(let i=0;i<count;i++){
   const angle=random()*Math.PI*2,r=.45+random()*1.70;
   const p={x:pocket.p.x+r*Math.cos(angle),z:pocket.p.z+r*Math.sin(angle)};
   const key='garden'+pick(g.beds,random),size=.64+random()*.31;
   if(!lots.some(l=>l.key.startsWith('garden')&&distance(l,p)<.70))place(key,p,pocket.angle+random()*.5,size,pocket.anchor+'/garden');
  }
 }
 // Behind shopfronts, blocks end in planted courtyards. Along the dyke these are
 // windbreaks and riparian plantings. Bays share a centre and a broken outer edge.
 for(const street of land){
  const district=districtOf(street),g=grammar.districts[district],address=streetKey(street);
  for(const side of [-1,1]){
   const f=frame(street,side),bays=Math.max(1,Math.ceil(f.length/5.2));
   for(let i=0;i<bays;i++){
    const anchor='yard/'+address+'/'+side+'/'+i,random=noise(anchor);
    const along=(i+.30+random()*.4)*f.length/bays;
    for(const depth of [4.7,8.4,12.0,15.6]){
     const center=f.at(along,depth+random()*.8),kind=pick(g.trees,random);
     if(!crowns.some(t=>distance(t,center)<2.65)&&
        !land.some(s=>s!==street&&touchesWay(parcel(center,0,.4,.4),s.a,s.b,s.radius+1.4))){
      place('tree'+kind,center,f.angle+random(),.92+.35*random(),anchor);
     }
     for(let j=0;j<3;j++){
      const a=random()*Math.PI*2,r=.9+1.35*random(),pt={x:center.x+r*Math.cos(a),z:center.z+r*Math.sin(a)};
      if(!lots.some(l=>l.key.startsWith('garden')&&distance(l,pt)<1.2))
       place('garden'+pick(g.beds,random),pt,f.angle+a,.72+.22*random(),anchor);
     }
    }
   }
  }
 }
 // Orchard rows and floodplain allotments run with the long side of each garden plot.
 for(const space of spaces.filter(s=>s.kind==='riverbank'||s.id==='museum-orchard')){
  if(space.points.length!==4)continue;
  const [a,b,,d]=space.points,rows=Math.max(2,Math.floor(distance(a,b)/2.6)),depth=Math.max(2,Math.floor(distance(a,d)/2.7));
  const rand=noise(space.id),river=space.kind==='riverbank',angle=Math.atan2(b.x-a.x,b.z-a.z);
  for(let i=0;i<rows;i++)for(let j=0;j<depth;j++){
   const u=(i+.4+rand()*.2)/rows,v=(j+.4+rand()*.2)/depth;
   const p={x:a.x+(b.x-a.x)*u+(d.x-a.x)*v,z:a.z+(b.z-a.z)*u+(d.z-a.z)*v};
   place(i%2===0&&j%2===0?(river?'tree5':'tree8'):(river?'garden3':'garden7'),p,angle,.88+rand()*.16,'plot/'+space.id);
  }
 }
 // An understory follows the drip line instead of scattering isolated flowers in the street.
 // Keep gaps between groups and leave the public lawn panels open.
 for(const tree of lots.filter(l=>l.key.startsWith('tree'))){
  const random=noise(tree.anchor+'/understory/'+tree.x.toFixed(2));
  if(random()<.22)continue;
  const angle=random()*Math.PI*2,fern=random()<.45;
  for(let i=0;i<3;i++){
   const a=angle+i*.55,r=tree.size*(.94+random()*.56);
   const p={x:tree.x+Math.cos(a)*r,z:tree.z+Math.sin(a)*r};
   const key=i===1?(fern?'garden11':'garden10'):'garden9';
   place(key,p,a,.48+random()*.26,tree.anchor+'/understory');
  }
 }
 return lots;
}
