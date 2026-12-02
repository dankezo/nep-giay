import type {Point} from './contract';
import {distanceToSegment} from './green-spaces';

export type Footprint={halfWidth:number;halfDepth:number};
export type Parcel=Point & Footprint & {rot:number;c:number;s:number;radius:number};
export function parcel(p:Point,rot:number,w:number,d:number):Parcel{
 return {...p,rot,c:Math.cos(rot),s:Math.sin(rot),halfWidth:w,halfDepth:d,radius:Math.hypot(w,d)};
}
export function corner(p:Parcel,x:number,z:number):Point{
 return {x:p.x+x*p.c+z*p.s,z:p.z-x*p.s+z*p.c};
}
export function corners(p:Parcel){
 return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>corner(p,x*p.halfWidth,z*p.halfDepth));
}
function local(p:Parcel,q:Point){
 const x=q.x-p.x,z=q.z-p.z;
 return {x:x*p.c-z*p.s,z:x*p.s+z*p.c};
}
export function overlaps(a:Parcel,b:Parcel){
 if(Math.abs(a.x-b.x)>a.radius+b.radius||Math.abs(a.z-b.z)>a.radius+b.radius)return false;
 const ca=Math.abs(a.c*b.c+a.s*b.s),sa=Math.abs(a.s*b.c-a.c*b.s);
 const ab=local(a,b),ba=local(b,a);
 return Math.abs(ab.x)<a.halfWidth+ca*b.halfWidth+sa*b.halfDepth&&
        Math.abs(ab.z)<a.halfDepth+sa*b.halfWidth+ca*b.halfDepth&&
        Math.abs(ba.x)<b.halfWidth+ca*a.halfWidth+sa*a.halfDepth&&
        Math.abs(ba.z)<b.halfDepth+sa*a.halfWidth+ca*a.halfDepth;
}
function touchesSegment(p:Parcel,a:Point,b:Point){
 const u=local(p,a),v=local(p,b);let enter=0,leave=1;
 for(const [x,delta,limit] of [[u.x,v.x-u.x,p.halfWidth],[u.z,v.z-u.z,p.halfDepth]]){
  if(Math.abs(delta)<1e-9){if(Math.abs(x)>limit)return false;continue;}
  const left=(-limit-x)/delta,right=(limit-x)/delta;enter=Math.max(enter,Math.min(left,right));leave=Math.min(leave,Math.max(left,right));
  if(enter>leave)return false;
 }
 return true;
}
export function touchesWay(p:Parcel,a:Point,b:Point,r:number){
 if(distanceToSegment(p,a,b)>p.radius+r)return false;
 if(touchesSegment(p,a,b))return true;
 for(const q of [a,b]){
  const at=local(p,q);
  if(Math.hypot(Math.max(0,Math.abs(at.x)-p.halfWidth),Math.max(0,Math.abs(at.z)-p.halfDepth))<r)return true;
 }
 return corners(p).some(q=>distanceToSegment(q,a,b)<r);
}
function inPolygon(p:Point,poly:readonly Point[]){
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];
  if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)inside=!inside;
 }
 return inside;
}
export function touchesPolygon(p:Parcel,poly:readonly Point[]){
 if(!poly.length)return false;
 if(inPolygon(p,poly))return true;
 return poly.some((a,i)=>touchesSegment(p,a,poly[(i+1)%poly.length]));
}
