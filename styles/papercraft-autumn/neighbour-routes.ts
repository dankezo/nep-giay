import * as T from 'three';
import type {Point,StreetSurface} from '../../render/contract';

type Road=StreetSurface['segments'][number];
const length=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
const vec=(p:Point)=>new T.Vector2(p.x,p.z);
// Offset the two directions onto separate lanes. Round both ends and every street corner.
export function neighbourhoodLoop(nodes:readonly Point[],width=.55){
 const points=nodes.map(vec),normals:T.Vector2[]=[];
 for(let i=0;i<points.length-1;i++){
  const d=points[i+1].clone().sub(points[i]).normalize();normals.push(new T.Vector2(-d.y,d.x));
 }
 const offsets=points.map((_,i)=>normals[Math.max(0,i-1)].clone().add(normals[Math.min(i,normals.length-1)]).normalize().multiplyScalar(width));
 const right=points.map((p,i)=>p.clone().add(offsets[i])),left=points.map((p,i)=>p.clone().sub(offsets[i])).reverse();
 const end=points.at(-1)!,last=normals.at(-1)!,back=new T.Vector2(-normals[0].y,normals[0].x);
 const corners=[...right,end.clone().add(new T.Vector2(last.y,-last.x).multiplyScalar(width)),...left,points[0].clone().addScaledVector(back,width)];
 const curve=new T.CurvePath<T.Vector2>();
 const enter:T.Vector2[]=[],exit:T.Vector2[]=[];
 for(let i=0;i<corners.length;i++){
  const p=corners[i],prev=corners[(i+corners.length-1)%corners.length],next=corners[(i+1)%corners.length];
  const trim=Math.min(.64,prev.distanceTo(p)*.43,next.distanceTo(p)*.43);
  enter.push(p.clone().lerp(prev,trim/(prev.distanceTo(p)||1)));
  exit.push(p.clone().lerp(next,trim/(next.distanceTo(p)||1)));
 }
 for(let i=0;i<corners.length;i++){
  curve.add(new T.QuadraticBezierCurve(enter[i],corners[i],exit[i]));
  curve.add(new T.LineCurve(exit[i],enter[(i+1)%corners.length]));
 }
 const total=curve.getLength(),count=Math.max(48,Math.ceil(total/.10)),samples=Array.from({length:count},(_,i)=>curve.getPoint(i/count));
 // Steer along the chord between the two wheels so that a short bend cannot snap the rider's head.
 const axle=Math.min(Math.round(count/8),Math.max(1,Math.round(.33*count/total)));
 const headings=samples.map((_,i)=>samples[(i+axle)%count].clone().sub(samples[(i+count-axle)%count]).normalize());
 // getPoint on CurvePath already uses distance along the component curves.
 return {length:total,pose(distance:number,out:T.Object3D){
  const u=((distance%total+total)%total)*count/total,i=Math.floor(u),f=u-i;
  const j=(i+1)%count,a=samples[i],b=samples[j],from=headings[i],to=headings[j];
  out.position.set(T.MathUtils.lerp(a.x,b.x,f),.071,T.MathUtils.lerp(a.y,b.y,f));
  out.rotation.y=Math.atan2(-T.MathUtils.lerp(from.y,to.y,f),T.MathUtils.lerp(from.x,to.x,f));
 }};
}
export function scooterItineraries(surface:StreetSurface){
 const probe=new T.Object3D();
 const streets=surface.segments.filter(e=>e.name&&!e.bridge&&!e.promenade&&length(e.a,e.b)>.6);
 const byNode=new Map<string,Road[]>();for(const e of streets)for(const p of [e.a,e.b]){
  const items=byNode.get(p.id)??[];items.push(e);byNode.set(p.id,items);
 }
 const used=new Set<Road>(),routes:ReturnType<typeof neighbourhoodLoop>[]=[],anchors:Point[]=[];
 for(const seed of streets){
  const center={x:(seed.a.x+seed.b.x)/2,z:(seed.a.z+seed.b.z)/2};
  if(used.has(seed)||length(seed.a,seed.b)<3.5||anchors.some(p=>length(p,center)<15))continue;
  const chain=[seed.a,seed.b];used.add(seed);
  for(let pass=0;pass<2;pass++){let travel=0;chain.reverse();
   while(travel<15){
    const tail=chain.at(-1)!,last=chain.at(-2)!;const dx=tail.x-last.x,dz=tail.z-last.z;
    let best:Road|undefined,score=-Infinity;
    for(const e of byNode.get(tail.id)??[]){if(used.has(e))continue;const other=e.a.id===tail.id?e.b:e.a;
     if(chain.some(p=>p.id===other.id))continue;
     const dot=(dx*(other.x-tail.x)+dz*(other.z-tail.z))/(length(last,tail)*length(tail,other));
     if(dot<-.45)continue;const value=dot+ (e.name===seed.name ? .4 : 0);
     if(value>score){best=e;score=value;}
    }
    if(!best)break;used.add(best);const next=best.a.id===tail.id?best.b:best.a;travel+=length(tail,next);chain.push(next);
   }
  }
  const route=neighbourhoodLoop(chain);
  // A named bank road may border a simplified lake polygon on its inner lane.
  let dry=true;
  for(let d=0;d<route.length;d+=.18){
   route.pose(d,probe);
   if(surface.isWater(probe.position)){dry=false;break;}
  }
  if(dry){anchors.push(center);routes.push(route);}
 }
 return routes;
}
