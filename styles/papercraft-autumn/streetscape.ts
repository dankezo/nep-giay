import type {Point,World,StreetSurface} from '../../render/contract';
import {Card,ink} from './paper';
export type {Placement} from '../../render/settlement';

export function streetLots(world:World,street:StreetSurface){
 const lots=street.placements,wires=new Card();
 const anchors=world.landmarks.filter(l=>l.id==='hang-dao'||l.id==='nha-tho-lon');
 const frontage=lots.filter(l=>l.key.startsWith('house')&&anchors.some(a=>Math.hypot(a.x-l.x,a.z-l.z)<16));
 // Porcelain insulators carry the service wires along each row of adjoining façades.
 // A break in the row or a turn onto a cross street ends the wire run.
 for(const h of frontage){
  const fx=Math.sin(h.rot),fz=Math.cos(h.rot),tx=fz,tz=-fx;
  let next:typeof h|undefined,distance=6;
  for(const candidate of frontage){
   if(candidate===h||Math.cos(candidate.rot-h.rot)<.95)continue;
   const x=candidate.x-h.x,z=candidate.z-h.z,along=x*tx+z*tz;
   if(along<1.2||along>=distance||Math.abs(x*fx+z*fz)>.55)continue;
   next=candidate;distance=along;
  }
  if(!next)continue;
  const wall=(p:typeof h)=>({x:p.x+Math.sin(p.rot)*p.size*.91,z:p.z+Math.cos(p.rot)*p.size*.91});
  const a=wall(h),b=wall(next);
  for(const [point,house] of [[a,h],[b,next]] as const){
   wires.beam([point.x,house.y??.068,point.z],[point.x,1.7*house.size+.11,point.z],.040,ink.wood);
  }
  for(const lift of [0,.11]){
   const y0=1.7*h.size+lift,y1=1.7*next.size+lift;
   wires.cyl(a.x,y0,a.z,.041,.046,.075,'#aaaca4',6);
   let prior:[number,number,number]=[a.x,y0,a.z];
   for(let i=1;i<=8;i++){
    const t=i/8,tip:[number,number,number]=[a.x+(b.x-a.x)*t,y0+(y1-y0)*t-.20*Math.sin(Math.PI*t),a.z+(b.z-a.z)*t];
    wires.beam(prior,tip,.012,ink.deep);prior=tip;
   }
  }
 }
 const geometry=wires.geometry();
 // A 6.5-unit streaming stride leaves the complete 16.6-unit folding band resident.
 return (center:Point)=>({items:lots.filter(p=>Math.abs(p.x-center.x)<25&&Math.abs(p.z-center.z)<25),wires:geometry});
}
