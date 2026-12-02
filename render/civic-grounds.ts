import type {Point,World} from './contract';

export type Grounds={id:'ba-dinh'|'hoang-thanh';corners:[Point,Point,Point,Point];axis:number};
const cache=new WeakMap<World,Grounds[]>();
const lerp=(a:Point,b:Point,t:number)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
export function groundPoint(g:Grounds,u:number,v:number){
 return lerp(lerp(g.corners[0],g.corners[1],u),lerp(g.corners[3],g.corners[2],u),v);
}
// Corners run from southwest to southeast, northeast and northwest.
export function civicGrounds(world:World){
 const saved=cache.get(world);if(saved)return saved;
 const grounds:Grounds[]=[];
 if(world.layoutVersion){
  for(const [id,key] of [['ba-dinh','ba-dinh'],['hoang-thanh','ky-dai']] as const){
   const space=world.openSpaces?.find(s=>s.id===key);
   if(space?.points.length===4)grounds.push({id,corners:space.points as Grounds['corners'],axis:.5});
  }
  cache.set(world,grounds);return grounds;
 }
 const [sw,se,ne,nw]=['98047390','13089508833','98047219','10161188214'].map(id=>world.nodes.find(n=>n.id===id));
 const mausoleum=world.sites?.find(s=>s.id==='ba-dinh');
 if(sw&&se&&ne&&nw&&mausoleum){
  const gate=world.nodes.find(n=>n.id===mausoleum.arrival)!;
  const dx=nw.x-sw.x,dz=nw.z-sw.z;
  const axis=Math.max(.25,Math.min(.75,((gate.x-sw.x)*dx+(gate.z-sw.z)*dz)/(dx*dx+dz*dz)));
  grounds.push({id:'ba-dinh',corners:[sw,se,ne,nw],axis});
 }
 const tower=world.sites?.find(s=>s.id==='cot-co'),gate=world.sites?.find(s=>s.id==='doan-mon');
 if(tower&&gate){
  const dx=gate.x-tower.x,dz=gate.z-tower.z,len=Math.hypot(dx,dz),ux=-dz/len,uz=dx/len;
  const corner=(p:Point,side:number,extension:number)=>({x:p.x+ux*side+dx/len*extension,z:p.z+uz*side+dz/len*extension});
  grounds.push({id:'hoang-thanh',axis:.5,corners:[corner(tower,-6.3,-3.4),corner(tower,6.3,-3.4),corner(gate,6.3,3.8),corner(gate,-6.3,3.8)]});
 }
 cache.set(world,grounds);return grounds;
}
// The planted grounds behind the monuments belong to the same civic blocks.
const estates=new WeakMap<World,Grounds[]>();
export function civicEstates(world:World){
 if(world.layoutVersion)return civicGrounds(world);
 const cached=estates.get(world);if(cached)return cached;
 const result=civicGrounds(world).map(g=>{
  const [w,e,s,n]=g.id==='ba-dinh'?[-1.1,1.1,-.07,1.06]:[-.74,1.74,-.05,1.25];
  const corners:Grounds['corners']=[groundPoint(g,w,s),groundPoint(g,e,s),groundPoint(g,e,n),groundPoint(g,w,n)];
  return {...g,corners};
 });
 estates.set(world,result);return result;
}
export function inCivicGround(g:Grounds,p:Point,pad=0){
 for(let i=0;i<4;i++){
  const a=g.corners[i],b=g.corners[(i+1)%4],dx=b.x-a.x,dz=b.z-a.z;
  if(dx*(p.z-a.z)-dz*(p.x-a.x)>pad*Math.hypot(dx,dz))return false;
 }
 return true;
}
