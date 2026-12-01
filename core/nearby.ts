import type {World,Point} from '../render/contract';
export function nearPlaces(world:World){
 const nodes=new Map(world.nodes.map(p=>[p.id,p]));
 const sites=(world.sites??[]).map(s=>({s,gate:nodes.get(s.arrival)!}));
 return (p:Point)=>{
  const d=(q:Point)=>Math.hypot(p.x-q.x,p.z-q.z);
  return sites.map(({s,gate})=>{
   const fromGate=d(gate),center=d(s);
   // Two circular catchments keep both the public approach and the visible building usable.
   const reach=s.kind==='bridge'||s.kind==='street'?3.6:s.kind==='island'?2.65:3.0;
   const rim=Math.min(s.halfDepth,s.halfWidth)+2.25;
   const entrance=s.kind==='court'?d({x:s.x+Math.sin(s.angle)*(s.halfDepth+.55*s.apron),z:s.z+Math.cos(s.angle)*(s.halfDepth+.55*s.apron)}):Infinity;
   const gap=s.id==='thap-rua'?fromGate-reach:Math.min(fromGate-reach,center-rim,entrance-reach);
   return {id:s.id,district:s.district,range:Math.min(fromGate,center,entrance),gap};
  }).sort((a,b)=>a.range-b.range);
 };
}
