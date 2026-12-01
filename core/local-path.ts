import type {Point} from '../render/contract';
import type {WalkSurface} from './walk-surface';
/** Short freehand journeys can go around a house, fence or tree between two street anchors. */
export function localPath(surface:WalkSurface,start:Point,end:Point):Point[]{
 const span=Math.hypot(end.x-start.x,end.z-start.z);
 if(span>24)return [];
 const spacing=.48, radius=span+3.5, key=(x:number,z:number)=>x+','+z;
 const frontier=[{x:0,z:0,cost:0,priority:span}],previous=new Map<string,string>(),costs=new Map([['0,0',0]]);
 const point=(x:number,z:number)=>({x:start.x+x*spacing,z:start.z+z*spacing});
 for(let visited=0;frontier.length&&visited<2200;visited++){
  let best=0;for(let i=1;i<frontier.length;i++)if(frontier[i].priority<frontier[best].priority)best=i;
  const [q]=frontier.splice(best,1),id=key(q.x,q.z),here=point(q.x,q.z);
  if(q.cost!==costs.get(id))continue;
  const left=Math.hypot(end.x-here.x,end.z-here.z);
  if(left<1.4&&surface.canTravel(here,end)){
   const path=[end];let k=id;
   while(previous.has(k)){const [x,z]=k.split(',').map(Number);path.push(point(x,z));k=previous.get(k)!;}
   path.reverse();const smooth:Point[]=[];let from=start;
   for(let i=0;i<path.length;){let j=path.length-1;while(j>i&&!surface.canTravel(from,path[j]))j--;smooth.push(path[j]);from=path[j];i=j+1;}
   return smooth;
  }
  for(const [dx,dz] of [[-1,0],[1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const x=q.x+dx,z=q.z+dz,k=key(x,z),cost=q.cost+Math.hypot(dx,dz)*spacing;
   if(cost>radius*1.8||cost>=(costs.get(k)??Infinity))continue;
   const next=point(x,z);if(!surface.canTravel(here,next))continue;
   previous.set(k,id);costs.set(k,cost);frontier.push({x,z,cost,priority:cost+Math.hypot(next.x-end.x,next.z-end.z)});
  }
 }
 return [];
}
