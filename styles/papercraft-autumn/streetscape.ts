import type {Point,World,StreetSurface} from '../../render/contract';
import {Card,ink} from './paper';
import type {Placement} from '../../render/settlement';
export type {Placement} from '../../render/settlement';

export function streetLots(world:World,street:StreetSurface){
 const lots=street.placements,wires=new Card();
 const spans:{a:Placement;b:Placement;start:number;end:number;lastA:number;lastB:number}[]=[];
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
  const a=wall(h),b=wall(next),start=wires.positions.length/3;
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
  spans.push({a:h,b:next,start,end:wires.positions.length/3,lastA:-1,lastB:-1});
 }
 const geometry=wires.geometry(),positions=geometry.getAttribute('position');
 geometry.computeBoundingSphere();
 const original=Float32Array.from(positions.array),weights=new Float32Array(positions.count);
 for(const s of spans){
  const wx=(p:Placement)=>p.x+Math.sin(p.rot)*p.size*.91,wz=(p:Placement)=>p.z+Math.cos(p.rot)*p.size*.91;
  const x=wx(s.a),z=wz(s.a),dx=wx(s.b)-x,dz=wz(s.b)-z,den=dx*dx+dz*dz;
  for(let i=s.start;i<s.end;i++)weights[i]=Math.min(1,Math.max(0,((original[i*3]-x)*dx+(original[i*3+2]-z)*dz)/den));
 }
 const updateWires=(opening:(p:Placement)=>number)=>{
  for(const s of spans){
   const a=opening(s.a),b=opening(s.b);if(a===s.lastA&&b===s.lastB)continue;
   s.lastA=a;s.lastB=b;
   for(let i=s.start;i<s.end;i++){
    const t=a+(b-a)*weights[i];positions.setY(i,-.10+(original[3*i+1]+.10)*t);
   }
   positions.needsUpdate=true;
  }
 };
 // Covers the fold threshold, frontage radius and streaming stride, including a small margin.
 return (center:Point)=>({items:lots.filter(p=>(p.x-center.x)**2+(p.z-center.z)**2<30**2),wires:geometry,updateWires});
}
