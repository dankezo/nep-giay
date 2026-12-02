import {civicEstates,inCivicGround} from './civic-grounds';
import {streetCustomers} from './street-customers';
import {clearsWays,plantTrees,rootRadius} from './green-spaces';
import {alleyRow,cathedralRow,lakeRow,railwayRow,silkRow,streetRow,townhouse as h} from './house-frontages';
import type {Point,World,StreetSurface} from './contract';
import type {Site} from './contract';
import {onParcel,groundCoordinates,jadeAxis} from './site-layout';
const rng=(seed:number)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
export type Placement=Point & {key:string;rot:number;size:number;y?:number;footprint?:{halfWidth:number;halfDepth:number}};
export const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
function projection(p:Point,a:Point,b:Point){
 const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
 return {x:a.x+dx*t,z:a.z+dz*t};
}
// Separating axes for the roof overhang and the entire public parcel, including its steps.
function houseTouchesCourt(s:Site,p:Point,angle:number,size:number){
 const axes=(a:number)=>[[Math.cos(a),-Math.sin(a)],[Math.sin(a),Math.cos(a)]];
 const [sx,sz]=axes(s.angle),[hx,hz]=axes(angle);
 const cx=s.x+sz[0]*s.apron/2,cz=s.z+sz[1]*s.apron/2;
 const dot=(a:number[],b:number[])=>Math.abs(a[0]*b[0]+a[1]*b[1]);
 return [sx,sz,hx,hz].every(axis=>Math.abs((p.x-cx)*axis[0]+(p.z-cz)*axis[1])<=
  (s.halfWidth+.12)*dot(sx,axis)+(s.halfDepth+s.apron/2+.12)*dot(sz,axis)+size*(1.05*dot(hx,axis)+1.14*dot(hz,axis)));
}
// Project the two houses onto both pairs of wall axes. Street corners can be
// tight enough for centres to clear each other while a party wall cuts the next shop.
function housesOverlap(a:Placement,b:Point,angle:number,size:number){
 const x=a.x-b.x,z=a.z-b.z;
 if(x*x+z*z>(1.25*(size+a.size))**2)return false;
 const radius=(turn:number,axis:number,scale:number)=>scale*(.79*Math.abs(Math.cos(turn-axis))+.945*Math.abs(Math.sin(turn-axis)));
 return [a.rot,a.rot+Math.PI/2,angle,angle+Math.PI/2].every(axis=>
  Math.abs(x*Math.cos(axis)-z*Math.sin(axis))<radius(a.rot,axis,a.size)+radius(angle,axis,size)+.02);
}
export function districtPlacements(world:World,street:StreetSurface){
 const spawn=world.nodes.find(n=>n.id===world.spawn)!,features=world.sites??[],lots:Placement[]=[],homes:{p:Point;r:number}[]=[];
 const precincts=civicEstates(world);
 const reserved=(p:Point,pad=0)=>precincts.some(g=>inCivicGround(g,p,pad));
 const lines=street.segments;
 const margin=(p:Point)=>{let m=Infinity;for(const s of lines){
   if(p.x<Math.min(s.a.x,s.b.x)-6||p.x>Math.max(s.a.x,s.b.x)+6||p.z<Math.min(s.a.z,s.b.z)-6||p.z>Math.max(s.a.z,s.b.z)+6)continue;
   m=Math.min(m,dist(p,projection(p,s.a,s.b))-s.radius);
 }return m;};
 const island=jadeAxis(world);
 const landmarkClear=(p:Point)=>!reserved(p,1.25)&&!(street.entranceWalks??[]).some(c=>{
  const dx=p.x-c.center.x,dz=p.z-c.center.z,a=c.angle??0;
  return Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<c.halfWidth+1.45&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<c.halfDepth+1.45;
 })&&!lines.some(e=>e.crossing==='iron'&&dist(p,projection(p,e.a,e.b))<4.5)&&features.every(l=>{
  if(onParcel(l,p,1.80,true))return false;
  if(['nha-tho-lon','nha-hat-lon','lich-su','dong-xuan','ba-dinh'].includes(l.id)){
   const dx=p.x-l.x,dz=p.z-l.z,along=dx*Math.sin(l.angle)+dz*Math.cos(l.angle),side=dx*Math.cos(l.angle)-dz*Math.sin(l.angle);
   if(along>l.halfDepth&&along<l.halfDepth+l.apron+5.5&&Math.abs(side)<l.halfWidth+.4)return false;
  }
  const dx=p.x-l.x,dz=p.z-l.z,co=Math.cos(l.angle),si=Math.sin(l.angle);
  return Math.abs(dx*co-dz*si)>l.halfWidth+1.55||Math.abs(dx*si+dz*co)>l.halfDepth+1.55;
 }) && (!island||dist(p,island.bank)>1.45);
 const buildings:Placement[]=[];
 const place=(key:string,p:Point,rot:number,size:number)=>{
  if(!key.startsWith('tree')&&reserved(p,key.startsWith('house')?1.55*size:.45*size))return false;
  const lot={key,x:p.x,z:p.z,rot,size};
  if(key.startsWith('house')){
   if(features.some(s=>s.kind==='court'&&houseTouchesCourt(s,p,rot,size))||buildings.some(b=>housesOverlap(b,p,rot,size)))return false;
   buildings.push(lot);
  }
  lots.push(lot);return true;
 };
 // The museum garden, the ceremonial square and the temple courts have a
 // planted perimeter. Reserve its soil before assigning residential addresses.
 for(const site of features.filter(s=>['lich-su','ba-dinh','van-mieu'].includes(s.id))){
  const museum=site.id==='lich-su',formal=site.id==='ba-dinh';
  const w=site.halfWidth,d=site.halfDepth,depth=site.apron;
  const planting:[number,number][]=[];
  for(const side of [-1,1]){
   for(const z of [-d-2,-d+.9,d+.85,d+depth-1])planting.push([side*(w+(formal?3.2:2.1)),z]);
  }
  for(const x of [-w-1,-w*.52,0,w*.52,w+1])planting.push([x,-d-(formal?4.4:3.2)]);
  for(const [i,[x,z]] of planting.entries()){
   const p=groundCoordinates(site,x,z);
   if(margin(p)<.8||street.isWater(p)||street.alleys.some(l=>dist(p,projection(p,l.a,l.b))<l.radius+.8)||
    features.some(s=>s!==site&&onParcel(s,p,.8,true))||homes.some(h=>dist(p,h.p)<2.1))continue;
   const variant=(formal?[3,8,4]:museum?[1,3,5,8]:[8,2,3,0])[i%(formal?3:4)];
   place('tree'+variant,p,site.angle+i*.41,1.16+(i%3)*.12);homes.push({p,r:1.20});
  }
 }
 // The street wall follows the tangent of the west bank. The near block has its own shop rhythm.
 const axis={x:.245,z:.970},normal={x:.970,z:-.245};
 for(let i=-4;i<=3;i++){
  const along=i*2.78,depth=4.78,p={x:spawn.x+axis.x*along-normal.x*depth,z:spawn.z+axis.z*along-normal.z*depth};
  if(margin(p)<1.17||street.isWater(p)||!landmarkClear(p))continue;
  if(!place('house'+lakeRow[i+4],p,Math.atan2(normal.x,normal.z),1.64))continue;
  homes.push({p,r:1.47});
 }
 // Permanent lots are allocated once in map order, so visiting from another side never reshuffles a block.
 // Lay out the paired shopfronts on Nhà Thờ first. Keep both intersection
 // mouths and the long view from Hàng Trống to the cathedral doors open.
 const addresses:Record<string,number[]>={
  'Phố Nhà Thờ':cathedralRow,'Phố Cầu Đông':[h.workshop,3,h.timber,4,h.loggia],'Phố Hàng Khoai':[4,h.enclosed,2,h.gallery,h.timber],
  'Phố Nguyễn Thiện Thuật':[h.timber,2,h.gallery,11,h.loggia],'Phố Phạm Ngũ Lão':[7,h.corner,6,h.stepped],
  'Phố Trần Phú':railwayRow
 };
 for(const s of lines.filter(s=>s.name&&addresses[s.name])){
  const a=s.a.x<s.b.x?s.a:s.b,b=a===s.a?s.b:s.a;
  const frontage=addresses[s.name!],length=dist(a,b),dx=(b.x-a.x)/length,dz=(b.z-a.z)/length,bays=Math.floor(length/2.8);
  for(const side of [-1,1])for(let i=0;i<bays;i++){
   const at=(i+.5)*length/bays,variant=(i+(side>0?3:0))%frontage.length;
   const size=1.14+.04*(variant%3),offset=side*(s.radius+1.15*size+.16);
   const p={x:a.x+at*dx-offset*dz,z:a.z+at*dz+offset*dx};
   if(!landmarkClear(p)||street.isWater(p)||margin(p)<size*1.14||homes.some(h=>dist(h.p,p)<h.r+size*.86))continue;
   if(street.alleys.some(l=>dist(p,projection(p,l.a,l.b))<l.radius+size*1.15))continue;
   if(place('house'+frontage[variant],p,Math.atan2(side*dz,-side*dx),size))homes.push({p,r:size});
  }
 }
 let sequence=0;
 for(const s of lines){
  if(s.bridge)continue;
  const row=streetRow(s.name??'');
  const length=dist(s.a,s.b),dx=(s.b.x-s.a.x)/length,dz=(s.b.z-s.a.z)/length;
  for(const side of [-1,1])for(let at=.48;at<length;at+=2.73){
   const rand=rng(++sequence*49999),size=1.10+rand()*.30,offset=s.radius+1.15*size+.18;
   const p={x:s.a.x+dx*at-dz*side*offset,z:s.a.z+dz*at+dx*side*offset};
   if(features.some(s=>s.kind==='street'&&dist(s,p)<10)||street.alleys.some(a=>dist(p,projection(p,a.a,a.b))<a.radius+size*1.15)||dist(p,spawn)<11||street.isWater(p)||margin(p)<size*1.12||!landmarkClear(p))continue;
   if(homes.some(h=>dist(h.p,p)<h.r+size*.78))continue;
   if(rand()<.10){place('tree'+(sequence%10),p,rand()*6,1.22+rand()*.35);homes.push({p,r:.72});continue;}
   if(!place('house'+row[sequence%row.length],p,Math.atan2(dz*side,-dx*side),size))continue;
   homes.push({p,r:size*.85});
   if(sequence%9===0){
    const q={x:p.x+dz*side*size*.94,z:p.z-dx*side*size*.94};
    if(margin(q)>.1)place(['cart','stool','person2','motorbike'][sequence%4],q,Math.atan2(dx,dz),.80);
   }
  }
 }
 // Reserve the actual mouth of each alley. Street-facing houses continue around the corner.
 for(const [i,p] of street.laneLots.entries()){
  if(!landmarkClear(p)||homes.some(h=>dist(h.p,p)<h.r+1.05))continue;
  if(!place('house'+alleyRow[p.variant%alleyRow.length],p,p.angle,p.size))continue;
  homes.push({p,r:1.05});
  if(i%3===0)place('garden'+(i%5),{x:p.x+.74*Math.cos(p.angle),z:p.z-.74*Math.sin(p.angle)},p.angle,.73);
 }
 // Place inner gardens and rear courts behind street frontages in dry, unused parcels.
 const corners=new Set<string>();
 for(const h of homes.slice()){
  const ix=Math.round(h.p.x/4),iz=Math.round(h.p.z/4);
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const key=(ix+u)+','+(iz+v);if(corners.has(key))continue;corners.add(key);
   const r=rng(((ix+u)*79831^(iz+v)*19289)>>>0),p={x:(ix+u)*4+(r()-.5)*1.3,z:(iz+v)*4+(r()-.5)*1.3};
   if(!landmarkClear(p)||street.isWater(p)||margin(p)<1.22||street.alleys.some(a=>dist(p,projection(p,a.a,a.b))<a.radius+1.12)||homes.some(q=>dist(q.p,p)<q.r+1.14))continue;
   const i=Math.floor(r()*10);
   if(i<7)place('garden'+i%9,p,r()*6.28,1.18);
   if(i<5)place('tree'+i,p,r()*6.28,1.03+r()*.46);
   else if(i>=7)place('garden'+i%9,p,r()*6.28,1.26);
  }
 }
 const dao=features.find(s=>s.id==='hang-dao');
 if(dao){
  const gate=world.nodes.find(n=>n.id===dao.arrival)!;
  const along={x:.315,z:.949},side={x:.949,z:-.315};
  for(const sign of [-1,1])for(let i=-3;i<=3;i++){
   const p={x:gate.x+along.x*i*2.42+side.x*sign*4.52,z:gate.z+along.z*i*2.42+side.z*sign*4.52};
   if(street.contains(p)||street.isWater(p)||features.some(s=>s!==dao&&onParcel(s,p,1.25,true)))continue;
   const angle=Math.atan2(-sign*side.x,-sign*side.z),n=(i+3+(sign+1)*2)%9;
   const type=silkRow[i+3+(sign>0?7:0)],landmarkBay=sign===-1&&i===0;
   if(!landmarkBay&&!place('house'+type,p,angle,1.48))continue;
   if(landmarkBay||[h.timber,1,5,3].includes(type))
    place('silk'+(n%3),{x:p.x-sign*side.x*1.63,z:p.z-sign*side.z*1.63},angle,1.05);
  }
 }
 for(const [i,s] of features.entries()){
  if(s.kind!=='court'&&s.kind!=='shore')continue;
  for(const side of [-1,1])for(let j=0;j<3;j++){
   const p=groundCoordinates(s,side*(s.halfWidth+.73),s.halfDepth+.45+j*(s.apron-.35)/3);
   if(!street.contains(p)&&!street.isWater(p))place('garden'+[5,1,7,8,6][(i+j)%5],p,s.angle+.7*j,.92);
   if(j===0 && !street.isWater(p))place('tree'+((i+3*side+10)%10),groundCoordinates(s,side*(s.halfWidth+1.15),-.4*s.halfDepth),s.angle,1.23);
  }
 }
 for(const [i,h] of homes.entries()){
  if(i%3)continue;const p={x:h.p.x+h.r+.44,z:h.p.z+.35};
  if(!street.contains(p)&&!street.isWater(p)&&landmarkClear(p))place('garden'+(i%5),p,i*.41,.92);
 }
 // Every shore prop has a fixed address and is positioned on the dry side of the surveyed kerb.
 for(const lake of world.waters){
  let accumulated=0,next=1,index=0;
  for(let j=0;j<lake.points.length;j++){
   const a=lake.points[j],b=lake.points[(j+1)%lake.points.length],L=dist(a,b);if(L<.01)continue;
   const dx=(b.x-a.x)/L,dz=(b.z-a.z)/L;
   while(next<accumulated+L){
    const k=next-accumulated;next+=2.23;index++;const p={x:a.x+dx*k,z:a.z+dz*k};
    const side=street.isWater({x:p.x-dz*.24,z:p.z+dx*.24})?-1:1;
    const shore={x:p.x-dz*.21*side,z:p.z+dx*.21*side},angle=Math.atan2(dx,dz);
    if(dist(shore,spawn)<8||!landmarkClear(shore)||street.isWater(shore))continue;
    if(index%6===0)place('tree'+(index%10),shore,angle,1.45);
    else if(index%6===2)place('lamp',shore,angle,1.04);
    else if(index%6===3)place('bench',shore,angle+Math.PI/2,1.1);
    else if(index%6===5)place('person'+(index%5),shore,angle,.82);
   }accumulated+=L;
  }
 }
 for(const item of street.fixtures)place(item.key,item,item.angle,item.scale);
 for(const [key,x,z,angle,scale] of [
  ['person2',-8.04,-2.4,1.7,.94],['bike',-8.05,-3.24,.1,.94],
  ['cart',-11.8,-5.7,1.9,1],['person1',-11.36,-5.54,2.3,.92],
 ] as const)place(key,{x,z},angle,scale);
 if(island){
  for(const [x,z,i,size] of [[-1.65,-1.60,3,1.08],[-1.92,.83,8,.95],[.77,-1.65,6,.70],[-.35,1.73,9,.74],[-1.6,1.43,5,.47]]){
   place('tree'+i,{x:island.center.x+x,z:island.center.z+z},i*.63,size);
  }
 }

 const used=new Set<string>();
 for(const s of lines){
  if(s.bridge)continue;
  const L=dist(s.a,s.b);if(!L)continue;
  const dx=(s.b.x-s.a.x)/L,dz=(s.b.z-s.a.z)/L;
  for(let along=1;along<L;along+=3.6)for(const side of [-1,1])for(const setback of [4.8,8.9]){
   const r=rng(Math.round((s.a.x+along)*9193+(s.b.z+setback*side)*4079)),dep=s.radius+setback+r();
   const p={x:s.a.x+dx*along-dz*side*dep,z:s.a.z+dz*along+dx*side*dep};
   const key=Math.floor(p.x/1.7)+','+Math.floor(p.z/1.7);
   if(used.has(key)||!landmarkClear(p)||street.isWater(p)||margin(p)<1||street.alleys.some(l=>dist(p,projection(p,l.a,l.b))<l.radius+.8)||lots.some(l=>(l.key.startsWith('house')||l.key.startsWith('tree')||l.key.startsWith('garden'))&&dist(l,p)<1.55*l.size))continue;
   used.add(key);
   const rot=Math.atan2(dz*side,-dx*side),variant=Math.floor(r()*9);
   if(setback>8&&r()<.47)place('garden'+variant,p,rot,1.28+r()*.22);
   else {place('garden'+variant,p,r()*6,.8+r()*.48);if(r()<.36)place('tree'+variant,p,r()*6,1+r()*.38);}
  }
 }
 // Counters face the sidewalk. The open side is kept clear of the road and the front door.
 const stallSpots:Point[]=[],menu=[0,1,2,3,0,4,2,3];
 for(const [index,building] of lots.filter(p=>p.key.startsWith('house')).entries()){
  if(index%4!==0&&dist(building,spawn)>13)continue;
  const depth=building.size*1.05+.45,front={x:building.x+Math.sin(building.rot)*depth,z:building.z+Math.cos(building.rot)*depth};
  if(street.isWater(front)||!landmarkClear(front)||stallSpots.some(p=>dist(p,front)<4.4)||margin(front)<-1.0)continue;
  place('stall'+menu[stallSpots.length%menu.length],front,building.rot,.94);stallSpots.push(front);
 }
 // Plant beds alongside the backs of frontages. Keep entrances and landmark squares open.
 for(const h of lots.filter(o=>o.key.startsWith('house')).filter((_,i)=>i%3===0)){
  const cos=Math.cos(h.rot),sin=Math.sin(h.rot);
  for(const side of [-1,1]){const p={x:h.x-sin*(h.size+1.1)+side*cos*.67,z:h.z-cos*(h.size+1.1)-side*sin*.67};
   if(street.contains(p)||street.isWater(p)||!landmarkClear(p)||homes.some(q=>dist(p,q.p)<q.r+.31))continue;
   place('garden'+(Math.round(Math.abs(h.x+h.z))%9),p,h.rot,1.12);}
 }
 // Street lamps follow the outer pavement, clear of intersections and entrances.
 const lampLots=lots.filter(p=>p.key==='lamp');
 for(const [i,s] of lines.entries()){
  const L=dist(s.a,s.b);if(s.bridge||!s.name||s.promenade||L<4.6)continue;
  const dx=(s.b.x-s.a.x)/L,dz=(s.b.z-s.a.z)/L,side=i%2?1:-1;
  for(let at=2.7;at<L-1.5;at+=8.4){
   const p={x:s.a.x+dx*at-dz*side*(s.radius-.19),z:s.a.z+dz*at+dx*side*(s.radius-.19)};
   if(!street.isSidewalk?.(p)||street.isWater(p)||!landmarkClear(p)||lampLots.some(q=>dist(p,q)<5.9)||lots.some(q=>dist(p,q)<.6))continue;
   const lamp={...p,key:'lamp',size:.96,rot:0,y:.056};lots.push(lamp);lampLots.push(lamp);
  }
 }
 // The outer edge of a named sidewalk can host a cart where a gap opens
 // between frontages. Keep the inner walking strip and the approaches free.
 const plantedLots=plantTrees(world,street,lots);
 const trunks=plantedLots.filter(l=>l.key.startsWith('tree'));
 const planted=plantedLots.filter(l=>{
  if(l.key!=='stall1'&&l.key!=='stall4')return true;
  const customer={x:l.x+1.12*Math.sin(l.rot),z:l.z+1.12*Math.cos(l.rot)};
  return clearsWays(street,l,.36)&&street.contains(customer)&&!street.isWater(customer)
    &&!trunks.some(t=>dist(t,customer)<rootRadius(t.size)+.18);
 });
 const cartStops=[
  ['stall4','thap-rua'],['stall1','hang-dao'],['stall4','dong-xuan'],
  ['stall1','nha-tho-lon'],['stall4','van-mieu'],['stall1','tran-quoc'],
  ['sanitation','dong-xuan'],['sanitation','hoa-lo'],['sanitation','tran-quoc']
 ] as const;
 const edges=lines.filter(s=>s.name&&!s.bridge&&!s.promenade&&!s.crossing&&s.sidewalkWidth>.38);
 for(const [key,near] of cartStops){
  const landmark=features.find(s=>s.id===near);if(!landmark)continue;
  let best:Placement|undefined,bestDistance=27;
  for(const s of edges){
   if(dist(landmark,projection(landmark,s.a,s.b))>bestDistance+3)continue;
   const length=dist(s.a,s.b),dx=(s.b.x-s.a.x)/length,dz=(s.b.z-s.a.z)/length;
   for(let at=1.5;at<length-1.5;at+=1.25)for(const side of [-1,1]){
    const offset=side*(s.radius+.41);
    const p={x:s.a.x+at*dx-dz*offset,z:s.a.z+at*dz+dx*offset};
    const proximity=dist(p,landmark);
    if(proximity>=bestDistance||margin(p)<.31||!landmarkClear(p)||street.isWater(p))continue;
    if(street.alleys.some(a=>dist(p,projection(p,a.a,a.b))<a.radius+.72))continue;
    const rot=Math.atan2(dz*side,-dx*side);
    const cornerWet=[-1,1].some(i=>[-1,1].some(j=>street.isWater({x:p.x+dx*i*.59-dz*j*.34,z:p.z+dz*i*.59+dx*j*.34})));
    if(cornerWet)continue;
    const occupied=planted.some(l=>{
     const distance=dist(p,l);
     if(l.key==='sanitation'||l.key.startsWith('stall'))return distance<(key==='sanitation'||l.key==='sanitation'?6:3.9);
     if(l.key.startsWith('house')){
      if(distance>2.7)return false;
      const x=p.x-l.x,z=p.z-l.z,c=Math.cos(l.rot),sn=Math.sin(l.rot);
      return Math.abs(x*c-z*sn)<l.size*.85+.65&&Math.abs(x*sn+z*c)<l.size*1.07+.55;
     }
     return distance<.66+(l.key.startsWith('tree')?.39:.49)*l.size;
    });
    if(!occupied){best={...p,key,rot,size:.95};bestDistance=proximity;}
   }
  }
  if(!best)continue;
  planted.push(best);
  if(key==='sanitation')continue;
  const c=Math.cos(best.rot),sn=Math.sin(best.rot);
  for(const side of [-1,1]){
   const seller={x:best.x+side*.75*c-.16*sn,z:best.z-side*.75*sn-.16*c};
   if(street.isWater(seller)||margin(seller)<.17||!landmarkClear(seller)||
      street.alleys.some(a=>dist(seller,projection(seller,a.a,a.b))<a.radius+.22)||
      planted.some(l=>l!==best&&dist(l,seller)<.24+(l.key.startsWith('house')?1.30:.55)*l.size))continue;
   planted.push({...seller,key:key==='stall1'?'person4':'person2',rot:best.rot-side*.80,size:.91});
   break;
  }
 }
 return [...planted,...streetCustomers(planted,street,spawn,landmarkClear)];
}
