import {describe,expect,it} from 'vitest';
import raw from '../../data/world.json';
import {cathedralStatue,composeDistricts,groundCoordinates,jadeAxis} from '../../render/site-layout';
import {Streets,Walker} from '../../core/navigation';
import {civicEstates,civicGrounds,groundPoint,inCivicGround} from '../../render/civic-grounds';
import {townhouse} from '../../render/house-frontages';
import {streetHouse} from '../../styles/papercraft-autumn/townhouses';

const world=composeDistricts(raw),streets=new Streets(world),survey=new Streets(raw);
describe('Mặt bằng các khu phố',()=>{
 it('vào Quảng trường Ba Đình từ đường Độc Lập, qua trục cờ đến bậc Lăng',()=>{
  const g=civicGrounds(world).find(g=>g.id==='ba-dinh')!,s=streets.surface;
  const site=world.sites!.find(s=>s.id==='ba-dinh')!,gate=streets.at(site.arrival);
  const street=s.segments.filter(e=>e.name==='Đường Hùng Vương');
  expect(street.filter(e=>e.a.id===gate.id||e.b.id===gate.id)).toHaveLength(2);
  expect(street.some(e=>!e.carriageway)).toBe(true);
  expect(site.x).toBeLessThan(gate.x);expect(Math.sin(site.angle)).toBeGreaterThan(.90);
  const flag=groundPoint(g,.30,g.axis);expect(s.travel(flag)).toBeNull();
  const east=groundPoint(g,1,g.axis+.014),west=groundPoint(g,0,g.axis+.014);
  expect(s.canWalkStraight(east,west)).toBe(true);
  expect(s.canWalkStraight(west,gate)).toBe(true);
  expect(s.canWalkStraight(gate,groundCoordinates(site,0,site.halfDepth+.15))).toBe(true);
 });
 it('giữ lối vườn Cột Cờ – Đoan Môn và ranh giới hai khu di sản',()=>{
  const s=streets.surface,g=civicGrounds(world).find(p=>p.id==='hoang-thanh')!;
  expect(groundPoint(g,.5,.8).z).toBeLessThan(groundPoint(g,.5,.20).z);
  expect(s.canWalkStraight(groundPoint(g,.5,.20),groundPoint(g,.5,.78))).toBe(true);
  for(const estate of civicEstates(world)){
   expect(s.placements.filter(p=>/^(house|stall|cart|sanitation)/.test(p.key)&&inCivicGround(estate,p))).toEqual([]);
   expect(s.alleys.filter(a=>inCivicGround(estate,a.b))).toEqual([]);
  }
 });
 it('đặt xe hàng trên đất khô, giữ điểm đứng trước quầy và tách xe gom rác khỏi đồ ăn',()=>{
  const s=streets.surface,lots=s.placements;
  const food=lots.filter(l=>l.key==='stall1'||l.key==='stall4'),bins=lots.filter(l=>l.key==='sanitation');
  expect(new Set(lots.filter(l=>l.key.startsWith('garden')).map(l=>l.key)).size).toBe(9);
  for(const key of ['stall1','stall4'])expect(food.filter(l=>l.key===key).length).toBeGreaterThan(3);
  expect(bins.length).toBeGreaterThan(0);
  for(const l of [...food,...bins]){
   expect(s.isWater(l)).toBe(false);
   expect(s.travel(l)).toBeNull();
   const front={x:l.x+1.12*Math.sin(l.rot),z:l.z+1.12*Math.cos(l.rot)};
   expect(s.travel(front),l.key+' '+l.x+', '+l.z).toBe('foot');
  }
  for(const bin of bins)for(const f of food)expect(Math.hypot(bin.x-f.x,bin.z-f.z)).toBeGreaterThanOrEqual(6);
 });
 it('xếp khách theo món, chừa lối lấy hàng và xen kẽ quầy vắng',()=>{
  const surface=streets.surface,lots=surface.placements;
  const carts=lots.filter(l=>/^stall[1-4]$/.test(l.key)),guests=lots.filter(l=>l.key.startsWith('guest-'));
  const menu=['rice','skewer','roll','bread'],distance=(a:{x:number;z:number},b:{x:number;z:number})=>Math.hypot(a.x-b.x,a.z-b.z);
  expect(new Set(guests.map(g=>g.key))).toEqual(new Set([...menu,'order'].map(k=>'guest-'+k)));
  let busy=0,pairs=0,total=0;
  for(const cart of carts){
   const customers=guests.filter(g=>distance(g,cart)<1.45);
   expect(customers.length).toBeLessThanOrEqual(2);
   if(!customers.length)continue;
   busy++;total+=customers.length;
   expect(surface.travel({x:cart.x+1.12*Math.sin(cart.rot),z:cart.z+1.12*Math.cos(cart.rot)})).toBe('foot');
   if(customers.length===2){
    pairs++;
    expect(distance(customers[0],customers[1])).toBeGreaterThanOrEqual(.85);
    expect(new Set(customers.map(g=>g.key)).size).toBe(2);
   }
   for(const g of customers){
    expect([menu[Number(cart.key.slice(-1))-1],'order']).toContain(g.key.slice(6));
    expect(surface.isWater(g)).toBe(false);expect(surface.travel(g)).toBeNull();
   }
  }
  expect(total).toBe(guests.length);
  expect(pairs).toBeGreaterThan(1);
  expect(busy).toBeGreaterThan(10);expect(busy).toBeLessThan(carts.length*.60);
  for(const seated of ['rice','roll'])expect(guests.filter(g=>g.key==='guest-'+seated).length).toBeGreaterThan(1);
 });
 it('đặt mọi mẫu nhà mới lên lô có thật và giữ mặt tiền trong khoảng chừa cho hè',()=>{
  const lots=new Set(streets.surface.placements.map(p=>p.key));
  for(const type of Object.values(townhouse)){
   expect(lots.has('house'+type)).toBe(true);
   const model=streetHouse(type).geometry();model.computeBoundingBox();
   const {min,max}=model.boundingBox!;
   expect(Math.max(Math.abs(min.x),max.x)).toBeLessThan(1.05);
   expect(Math.max(Math.abs(min.z),max.z)).toBeLessThan(1.16);
   model.dispose();
  }
 });
 it('rời bờ Hồ Gươm qua Hàng Trống, dọc hai dãy nhà rồi vào sân Nhà thờ Lớn',()=>{
  const church=world.sites!.find(s=>s.id==='nha-tho-lon')!,gate=streets.at(church.arrival);
  const bank=world.landmarks.find(l=>l.id==='thap-rua')!.arrival;
  const route=streets.route(bank,church.arrival);
  expect(route.ids).toEqual([bank,'103011363','103010881',church.arrival]);
  expect(route.meters).toBeCloseTo(274.865,2);
  const names=route.ids.slice(1).map((b,i)=>world.edges.find(e=>
   (e.a===b&&e.b===route.ids[i])||(e.b===b&&e.a===route.ids[i]))?.name);
  expect(names).toEqual(['Phố Hàng Trống','Phố Nhà Thờ','Phố Nhà Chung']);
  const surveyed=raw.landmarks.find(s=>s.id===church.id)!,entry=survey.at(church.arrival);
  expect(church.angle).toBeCloseTo(Math.atan2(entry.x-surveyed.x,entry.z-surveyed.z),5);
  const lake=world.waters.find(w=>w.id==='hoan-kiem')!;
  expect(lake.points).toEqual(raw.waters.find(w=>w.id===lake.id)!.points);
  const westShore=Math.min(...lake.points.map(p=>p.x));
  for(const x of [-church.halfWidth,church.halfWidth]){
   expect(westShore-groundCoordinates(church,x,church.halfDepth+church.apron).x).toBeGreaterThan(30);
  }
  const street=streets.surface.segments.find(s=>s.name==='Phố Nhà Thờ')!;
  const dx=street.b.x-street.a.x,dz=street.b.z-street.a.z,len=Math.hypot(dx,dz),sides=[0,0];
  for(const p of streets.surface.placements.filter(p=>p.key.startsWith('house'))){
   const x=p.x-street.a.x,z=p.z-street.a.z,along=(x*dx+z*dz)/len,side=(z*dx-x*dz)/len;
   if(along>0&&along<len&&Math.abs(side)<5.5)sides[Number(side>0)]++;
  }
  expect(Math.min(...sides)).toBeGreaterThanOrEqual(3);
  expect(streets.surface.travel(groundCoordinates(church,0,cathedralStatue(church).z))).toBeNull();
  for(const side of [-1,1]){
   const entry=groundCoordinates(church,side*1.15,church.halfDepth+church.apron+.1);
   const steps=groundCoordinates(church,side*1.15,church.halfDepth+.12);
   expect(streets.surface.canWalkStraight(gate,entry)).toBe(true);
   expect(streets.surface.canWalkStraight(entry,steps)).toBe(true);
  }
 });
 it('từ Hàng Khay qua ba ngã phố Tràng Tiền mới đến quảng trường Nhà hát Lớn',()=>{
  const opera=world.sites!.find(s=>s.id==='nha-hat-lon')!,museum=world.sites!.find(s=>s.id==='lich-su')!;
  const crosses=['75617751','317367071','75618029','4022961195',opera.arrival];
  const route=streets.route(crosses[0],opera.arrival);
  expect(route.ids.filter(id=>crosses.includes(id))).toEqual(crosses);
  expect(route.meters).toBeCloseTo(459.139,2);
  for(const id of crosses.slice(1,-1))expect(streets.links.get(id)!.length).toBeGreaterThanOrEqual(3);
  const lake=world.waters.find(w=>w.id==='hoan-kiem')!;
  expect(opera.x).toBeGreaterThan(Math.max(...lake.points.map(p=>p.x))+55);
  expect(opera.z).toBeGreaterThan(Math.max(...lake.points.map(p=>p.z)));
  expect(museum.x).toBeGreaterThan(opera.x);expect(museum.z).toBeLessThan(opera.z);
  const gate=streets.at(opera.arrival),surveyGate=survey.at(opera.arrival);
  const monument=raw.landmarks.find(l=>l.id===opera.id)!;
  expect(opera.angle).toBeCloseTo(Math.atan2(surveyGate.x-monument.x,surveyGate.z-monument.z),5);
  const steps=groundCoordinates(opera,0,opera.halfDepth+.08);
  expect(streets.surface.canWalkStraight(gate,steps)).toBe(true);
  const a=streets.at(crosses[1]),b=streets.at(crosses[2]);
  const point=streets.onSurvey({x:(a.x+b.x)/2,z:(a.z+b.z)/2});
  expect(point.x).toBeCloseTo((a.survey!.x+b.survey!.x)/2,5);
  expect(point.z).toBeCloseTo((a.survey!.z+b.survey!.z)/2,5);
 });
 it('qua mép nước lên thuyền, trở về bờ và phân biệt cỏ với nền nhà',()=>{
  const surface=streets.surface,bank=streets.at(world.landmarks.find(p=>p.id==='thap-rua')!.arrival);
  const water={x:-2.75,z:.65};
  expect(surface.travel(bank)).toBe('foot');
  expect(surface.travel(water)).toBe('boat');
  expect(surface.canTravel(bank,water)).toBe(true);
  expect(surface.canTravel(water,bank)).toBe(true);
  const house=surface.placements.find(o=>o.key.startsWith('house')&&!surface.contains(o))!;
  expect(surface.travel(house)).toBe(null);
  const candidates=Array.from({length:400},(_,i)=>({x:bank.x-3-(i%20)*.2,z:bank.z-2+Math.floor(i/20)*.2}));
  expect(candidates.some(p=>!surface.contains(p)&&!surface.isWater(p)&&surface.travel(p)===null)).toBe(true);
 });
 it('cho đi bộ trên cỏ ven phố trung tâm và giữ ranh giới Long Biên',()=>{
  const surface=streets.surface;
  function accessibleGrass(id:string){
   const gate=streets.at(world.landmarks.find(l=>l.id===id)!.arrival);
   for(let x=gate.x-7;x<gate.x+7;x+=.5)for(let z=gate.z-7;z<gate.z+7;z+=.5){
    const p={x,z};if(!surface.contains(p)&&!surface.isWater(p)&&surface.travel(p)==='foot')return p;
   }return null;
  }
  expect(accessibleGrass('hang-dao')).toBeTruthy();
  expect(accessibleGrass('nha-tho-lon')).toBeTruthy();
  expect(accessibleGrass('long-bien')).toBeNull();
 });
 it('giữ mét khảo sát, cả mạng đi được sau khi nắn đường',()=>{
  expect(world.sites).toHaveLength(raw.landmarks.length);
  for(const l of world.landmarks){
   expect(streets.route(world.spawn,l.arrival).meters).toBeCloseTo(survey.route(raw.spawn,l.arrival).meters,6);
   const site=world.sites!.find(s=>s.id===l.id)!;
   expect([l.x,l.z]).toEqual([site.x,site.z]);expect(streets.surface.contains(streets.at(l.arrival))).toBe(true);
  }
  for(const e of world.edges)expect(streets.surface.canWalkStraight(streets.at(e.a),streets.at(e.b)),e.a+' / '+e.b).toBe(true);
 });
 it('đi qua cầu đỏ rồi qua cổng đến sân đền; không bước tắt trên mặt nước',()=>{
  const bridge=jadeAxis(world)!,l=world.landmarks.find(s=>s.id==='ngoc-son')!;
  const route=streets.route(world.spawn,l.arrival).ids;
  expect(route.indexOf(bridge.bank.id)).toBeGreaterThan(-1);
  expect(route.indexOf(bridge.gate.id)).toBeGreaterThan(route.indexOf(bridge.bank.id));
  expect(l.arrival).not.toBe(bridge.gate.id);
  const walker=new Walker(streets,bridge.bank.id),stamp=streets.at(l.arrival);
  const steps=walker.planToPoint(stamp);expect(steps.length).toBeGreaterThan(0);
  while(steps.length){walker.advanceWaypoints(.09,steps);expect(streets.surface.contains(walker.pos)).toBe(true);}
  expect(walker.pos.x).toBeCloseTo(stamp.x);
  const mid={x:(bridge.bank.x+bridge.gate.x)/2-bridge.dz,z:(bridge.bank.z+bridge.gate.z)/2+bridge.dx};
  expect(streets.surface.contains(mid)).toBe(false);
 });
 it('đặt điểm ngắm Long Biên trên nhịp giàn qua nước và nối những ngõ mới ra phố',()=>{
  const l=world.landmarks.find(s=>s.id==='long-bien')!;
  expect(streets.surface.isWater(streets.at(l.arrival))).toBe(true);
  expect(world.edges.filter(e=>e.crossing==='iron'&&(e.a===l.arrival||e.b===l.arrival))).toHaveLength(2);
  expect(streets.surface.alleys.length).toBeGreaterThan(10);
  for(const a of streets.surface.alleys){
   const walker=new Walker(streets,a.parent.a.id);
   expect(walker.planToPoint(a.b).length).toBeGreaterThan(0);
  }
 });
});
