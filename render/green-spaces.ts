import type {Point,StreetSurface,World,GardenScene} from './contract';
import {civicGrounds,civicEstates,groundPoint,inCivicGround} from './civic-grounds';
import {onParcel} from './site-layout';

type Lot=StreetSurface['placements'][number];
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export function distanceToSegment(p:Point,a:Point,b:Point){
 const dx=b.x-a.x,dz=b.z-a.z,ratio=((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1);
 const t=Math.max(0,Math.min(1,ratio));return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);
}
function hitsLine(p:Point,a:Point,b:Point,width:number){
 if(p.x<Math.min(a.x,b.x)-width||p.x>Math.max(a.x,b.x)+width||p.z<Math.min(a.z,b.z)-width||p.z>Math.max(a.z,b.z)+width)return false;
 return distanceToSegment(p,a,b)<width;
}
export function clearsWays(surface:StreetSurface,p:Point,pad:number,includeSidewalk=false){
 for(const s of surface.segments){
  const edge=includeSidewalk||s.bridge?s.radius:s.radius-(!s.carriageway? .65:s.sidewalkWidth);
  if(hitsLine(p,s.a,s.b,edge+pad))return false;
 }
 return !surface.alleys.some(s=>hitsLine(p,s.a,s.b,s.radius+pad));
}
export const rootRadius=(size:number)=>size*.30+.08;
function offCarriageway(surface:StreetSurface,l:Lot){
 const thickness=l.key==='bench'?.49:l.key.startsWith('stall')?.63:l.key==='cart'?.67:l.key==='lamp'?.16:.22;
 return !surface.segments.some(s=>s.carriageway&&!s.bridge&&hitsLine(l,s.a,s.b,s.radius-s.sidewalkWidth+thickness*l.size));
}
function lotRadius(l:Lot){
 if(l.key.startsWith('tree'))return rootRadius(l.size);
 if(l.key.startsWith('house'))return 1.47*l.size;
 if(l.key.startsWith('silk'))return 1.2*l.size;
 return ((l.key==='bench'||l.key.startsWith('stall')) ? .74 : .5)*l.size;
}
// Try the original planting position first, then neighbouring soil. Never displace a wall or a path.
export function plantTrees(world:World,surface:StreetSurface,lots:Lot[]){
 const furnishings=lots.filter(p=>!p.key.startsWith('tree')&&offCarriageway(surface,p));
 const fixed=furnishings.filter(p=>!p.key.startsWith('garden'));
 const planted:Lot[]=[],grounds=civicGrounds(world);
 for(const original of lots.filter(l=>l.key.startsWith('tree'))){
  const root=rootRadius(original.size);
  const island=world.sites?.find(s=>s.id==='ngoc-son'&&distance(s,original)<2.6);
  const fits=(p:Point)=>!grounds.some(g=>inCivicGround(g,p,root))&&clearsWays(surface,p,root)&&(!surface.isWater(p)||!!island&&distance(island,p)<2.55)
   &&!world.sites?.some(s=>s!==island&&onParcel(s,p,root,true))
   &&!fixed.some(l=>distance(l,p)<root+lotRadius(l))&&!planted.some(l=>distance(l,p)<root+rootRadius(l.size)+.5);
  let point:Point|undefined=fits(original)?original:undefined;
  for(const r of [.75,1.5,2.25,3.1,4]){if(point)break;
   for(let i=0;i<12;i++){const a=original.rot+i*Math.PI/6,q={x:original.x+r*Math.cos(a),z:original.z+r*Math.sin(a)};
    if(fits(q)){point=q;break;}}
  }
  if(point)planted.push({...original,...point});
 }
 const citadel=grounds.find(g=>g.id==='hoang-thanh');
 if(citadel)for(const u of [.14,.86])for(const [i,v] of [.24,.38,.52,.66,.80].entries()){
  const p=groundPoint(citadel,u,v),size=1.1+.06*(i%2),root=rootRadius(size);
  if(!clearsWays(surface,p,root+.12,true)||world.sites?.some(s=>onParcel(s,p,root+.30,true))||
   fixed.some(l=>distance(l,p)<root+lotRadius(l))||planted.some(l=>distance(l,p)<2.45))continue;
  planted.push({...p,key:'tree3',size,rot:i*1.37+u});
 }
 return [...furnishings,...planted];
}
const programme=[
 ['chess','hang-dao'],['chess','my-thuat'],['flowers','thap-rua'],['flowers','van-mieu'],
 ['pets','dong-xuan'],['pets','nha-tho-lon'],['pets','van-mieu'],
 ['reading','thap-rua'],['picnic','nha-hat-lon'],['reading','van-mieu'],['picnic','tran-quoc'],
] as const;
const outings=[['guitar','thap-rua'],['photo','ngoc-son'],['guitar','my-thuat'],['picnic','lich-su'],['pets','tran-quoc'],['photo','phu-tay-ho']] as const;
const room={chess:1.13,flowers:1.04,pets:1.26,reading:1.0,picnic:1.38,guitar:1.05,photo:1.35};
export function planGreenSpaces(world:World,surface:StreetSurface){
 const grounds=civicEstates(world);
 const scenes:GardenScene[]=[],trees=surface.placements.filter(p=>p.key.startsWith('tree'));
 const solid=surface.placements.filter(p=>!p.key.startsWith('garden')),candidates:Point[]=[];
 for(const tree of trees)for(const offset of [2.65,3.65])for(let i=0;i<12;i++){
  const a=tree.rot+i*Math.PI/6;candidates.push({x:tree.x+offset*Math.sin(a),z:tree.z+offset*Math.cos(a)});
 }
 candidates.push(...surface.placements.filter(p=>p.key.startsWith('garden')));
 for(const [kind,id] of [...programme,...(world.layoutVersion?outings:[])]){
  const site=world.landmarks.find(l=>l.id===id);if(!site)continue;
  const radius=room[kind],inShade=kind==='reading'||kind==='picnic'||kind==='guitar';
  const nearest=candidates.filter(p=>distance(p,site)<38).sort((a,b)=>distance(a,site)-distance(b,site));
  for(const p of nearest){
   if(grounds.some(g=>inCivicGround(g,p,radius))||surface.contains(p)||scenes.some(q=>distance(q,p)<radius+q.radius+2.2)||!clearsWays(surface,p,radius+.16,true))continue;
   if(world.sites?.some(s=>onParcel(s,p,radius+.3,true))||solid.some(q=>distance(q,p)<lotRadius(q)+radius+.15))continue;
   if(inShade&&!trees.some(q=>distance(q,p)<4.3))continue;
   if(surface.isWater(p)||Array.from({length:8},(_,i)=>i*Math.PI/4).some(a=>surface.isWater({x:p.x+radius*Math.cos(a),z:p.z+radius*Math.sin(a)})))continue;
   let nearestRoad=Infinity,dx=0,dz=0;
   for(const s of surface.segments){if(s.bridge)continue;
    const x=s.b.x-s.a.x,z=s.b.z-s.a.z,t=Math.min(1,Math.max(0,((p.x-s.a.x)*x+(p.z-s.a.z)*z)/(x*x+z*z||1)));
    const vx=s.a.x+x*t-p.x,vz=s.a.z+z*t-p.z,gap=Math.hypot(vx,vz)-s.radius;
    if(gap<nearestRoad){nearestRoad=gap;dx=vx;dz=vz;}
   }
   if(nearestRoad>4.4)continue;
   scenes.push({x:p.x,z:p.z,kind,near:id,radius,angle:Math.atan2(dx,dz)});break;
  }
 }
 return scenes;
}
