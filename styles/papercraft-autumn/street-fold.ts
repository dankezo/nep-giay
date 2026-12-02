import type {Point} from '../../render/contract';
import type {Placement} from './streetscape';

export type Frontage=Point & {opening:number;velocity:number;target:number};

// Build local groups once, using fixed addresses. Streaming only changes which groups draw.
export function frontageGroups(lots:readonly Placement[],spawn:Point){
 const members=new Map<Placement,Frontage>(),bins=new Map<string,Frontage[]>();
 const priority=(p:Placement)=>p.key.startsWith('house')?0:p.key.startsWith('eatery')?1:p.key.startsWith('tree')?2:3;
 const sorted=lots.slice().sort((a,b)=>priority(a)-priority(b)||a.x-b.x||a.z-b.z);
 const cell=3.1;
 for(const p of sorted){
  const ix=Math.floor(p.x/cell),iz=Math.floor(p.z/cell);
  let best:Frontage|undefined,range=cell*cell;
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   for(const g of bins.get((ix+dx)+'/'+(iz+dz))??[]){
    const r=(p.x-g.x)**2+(p.z-g.z)**2;
    if(r<range){range=r;best=g;}
   }
  }
  if(!best){
   const opening=Math.hypot(p.x-spawn.x,p.z-spawn.z)<15.4?1:0;
   best={x:p.x,z:p.z,opening,velocity:0,target:opening};
   const key=ix+'/'+iz,list=bins.get(key)??[];list.push(best);bins.set(key,list);
  }
  members.set(p,best);
 }
 return members;
}

// Exact critically damped motion preserves velocity on a U-turn and is independent of frame rate.
export function advanceFrontage(g:Frontage,hero:Point,dt:number){
 const r=(g.x-hero.x)**2+(g.z-hero.z)**2;
 if(r<15.4**2)g.target=1;
 else if(r>18.2**2)g.target=0;
 if(g.opening===g.target&&g.velocity===0)return;
 const rate=7,delta=g.opening-g.target,slope=g.velocity+rate*delta,decay=Math.exp(-rate*dt);
 g.opening=Math.min(1,Math.max(0,g.target+(delta+slope*dt)*decay));
 g.velocity=(g.velocity-rate*slope*dt)*decay;
 if(Math.abs(g.opening-g.target)<.0006&&Math.abs(g.velocity)<.006){g.opening=g.target;g.velocity=0;}
}

export function foldBreadth(t:number){
 const x=Math.min(1,t/.53);
 return Math.max(.0001,x*x*(3-2*x));
}
