import {localPath} from './local-path';
import {WalkSurface} from './walk-surface';
import type {Point,World,NodePoint} from '../render/contract';
const length=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
type Link={id:string;meters:number};
export class Streets {
  nodes = new Map<string,NodePoint>();
  links = new Map<string,Link[]>();
  scale = Infinity;
  readonly surface:WalkSurface;
  constructor(world:World){
    this.surface=new WalkSurface(world);
    for(const node of world.nodes){this.nodes.set(node.id,node);this.links.set(node.id,[])}
    for(const {a,b,meters} of world.edges){
      this.links.get(a)!.push({id:b,meters});this.links.get(b)!.push({id:a,meters});
      const span=length(this.at(a),this.at(b));if(span>0)this.scale=Math.min(this.scale,meters/span);
    }
  }
  at(id:string){return this.nodes.get(id)!}
  // Express a position in the surveyed street's frame, including its offset
  // from the centreline. Bent display edges retain their share of the survey.
  onSurvey(p:Point & {survey?:Point}):Point{
    if(p.survey)return p.survey;
    const hit=this.surface.nearest(p);
    if(!hit)return p;
    const {a,b}=hit.segment,A=a.survey,B=b.survey;
    if(!A||!B)return p;
    const x=b.x-a.x,z=b.z-a.z,den=x*x+z*z;
    if(den===0)return A;
    const along=((p.x-a.x)*x+(p.z-a.z)*z)/den;
    const across=((p.z-a.z)*x-(p.x-a.x)*z)/den;
    return {x:A.x+along*(B.x-A.x)-across*(B.z-A.z),z:A.z+along*(B.z-A.z)+across*(B.x-A.x)};
  }
  edge(a:string,b:string){return this.links.get(a)!.find(l=>l.id===b)!}
  route(start:string,end:string):{ids:string[];meters:number}{
    const open=new Set([start]),prev=new Map<string,string>(),cost=new Map([[start,0]]);
    const estimate=(id:string)=>cost.get(id)!+length(this.at(id),this.at(end))*this.scale;
    while(open.size){
      let here='';let best=Infinity;
      for(const id of open){const f=estimate(id);if(f<best){here=id;best=f}}
      if(here===end){const ids=[end];while(prev.has(ids[0]))ids.unshift(prev.get(ids[0])!);return {ids,meters:cost.get(end)!}}
      if(!here)break;
      open.delete(here);
      for(const link of this.links.get(here)??[]){
        const next=cost.get(here)!+link.meters;
        if(next<(cost.get(link.id)??Infinity)){cost.set(link.id,next);prev.set(link.id,here);open.add(link.id)}
      }
    }
    return {ids:[],meters:Infinity};
  }
}
export class Walker {
  a:string;b:string;t=0;heading=Math.PI;
  private position:Point;
  constructor(public streets:Streets,start:string){
    this.a=this.b=start;const {x,z}=streets.at(start);this.position={x,z};
  }
  get pos():Point{return {...this.position};}
  reset(id:string){this.a=this.b=id;this.t=0;const {x,z}=this.streets.at(id);this.position={x,z};}
  standAt(p:Point){if(!this.streets.surface.travel(p))return false;this.position={...p};this.anchor();return true;}
  private anchor(){
    const q=this.streets.surface.nearest(this.position);if(!q)return;
    this.a=q.segment.a.id;this.b=q.segment.b.id;this.t=q.t;
    if(q.t<1e-7){this.b=this.a;this.t=0;}
    else if(q.t>1-1e-7){this.a=this.b;this.t=0;}
  }
  route(end:string){
    const q=this.streets.surface.routingEntry(this.position);
    if(!q)return {ids:[],meters:Infinity};
    const {segment,t,distance}=q,len=length(segment.a,segment.b);
    const offset=distance*segment.meters/len;
    if(t<1e-7||t>1-1e-7){
      const result=this.streets.route(t<.5?segment.a.id:segment.b.id,end);
      return {ids:result.ids,meters:result.meters+offset};
    }
    const fromA=this.streets.route(segment.a.id,end),fromB=this.streets.route(segment.b.id,end);
    const costA=fromA.meters+t*segment.meters,costB=fromB.meters+(1-t)*segment.meters;
    return costA<=costB?{ids:fromA.ids,meters:costA+offset}:{ids:fromB.ids,meters:costB+offset};
  }
  planToPoint(target:Point):Point[]{
    const surface=this.streets.surface;if(!surface.travel(target))return [];
    if(surface.canTravel(this.position,target))return [{...target}];
    // At a bench or trunk, search its clear shoulder before taking a longer street route.
    if(length(this.position,target)<9){
      let detour:Point|null=null,best=Infinity;
      for(const q of surface.fixtures)for(let i=0;i<12;i++){
        const a=i*Math.PI/6,r=q.radius+.31,via={x:q.x+Math.cos(a)*r,z:q.z+Math.sin(a)*r};
        const cost=length(this.position,via)+length(via,target);
        if(cost<best&&surface.canTravel(this.position,via)&&surface.canTravel(via,target)){detour=via;best=cost;}
      }
      if(detour)return [detour,{...target}];
    }
    const start=surface.routingEntry(this.position),end=surface.routingEntry(target);
    if(!start||!end)return [];
    let points:Point[]=[],cost=Infinity;
    for(const node of [end.segment.a,end.segment.b]){
      const route=this.route(node.id),c=route.meters+length(node,end.point)*end.segment.meters/length(end.segment.a,end.segment.b);
      if(c<cost&&route.ids.length){cost=c;points=[start.point,...route.ids.map(id=>this.streets.at(id)),end.point,target];}
    }
    let previous=this.position;
    const result:Point[]=[];
    for(let i=0;i<points.length;){
      let j=points.length-1;
      while(j>=i&&!surface.canTravel(previous,points[j]))j--;
      if(j<i)return localPath(surface,this.position,target);
      previous=points[j];if(!result.length||length(result[result.length-1],previous)>1e-6)result.push({...previous});i=j+1;
    }
    return result;
  }
  private commit(p:Point){
    const dx=p.x-this.position.x,dz=p.z-this.position.z;
    if(Math.hypot(dx,dz)<1e-8)return false;
    this.heading=Math.atan2(dx,dz);this.position={x:p.x,z:p.z};return true;
  }
  advanceWaypoints(distance:number,points:Point[]){
    let moved=false;
    while(points.length&&distance>1e-7){
      const to=points[0],span=length(this.position,to);
      if(span<1e-6){points.shift();continue;}
      const frac=Math.min(1,distance/span),next={x:this.position.x+(to.x-this.position.x)*frac,z:this.position.z+(to.z-this.position.z)*frac};
      moved=this.commit(next)||moved;distance-=span*frac;if(frac===1)points.shift();
    }
    if(moved)this.anchor();return moved;
  }
  advance(distance:number,direction:Point|null,steps:string[]=[]){
    if(direction){
      const p=this.streets.surface.move(this.position,{x:direction.x*distance,z:direction.z*distance});
      const moved=this.commit(p);if(moved)this.anchor();return moved;
    }
    let moved=false;
    // A manual walk can start anywhere across the street. Rejoin the measured road before following it.
    const base=this.streets.surface.nearest(this.position);
    if(base&&base.distance>1e-6){
      const consumed=Math.min(distance,base.distance);const dx=base.point.x-this.position.x,dz=base.point.z-this.position.z;
      moved=this.commit({x:this.position.x+dx*consumed/base.distance,z:this.position.z+dz*consumed/base.distance});distance-=consumed;
    }
    while(steps.length&&distance>1e-7){
      const id=steps[0],goal=this.streets.at(id),span=length(this.position,goal);
      if(span<=distance+1e-7){moved=this.commit(goal)||moved;this.reset(id);distance-=span;steps.shift();}
      else{const t=distance/span;moved=this.commit({x:this.position.x+(goal.x-this.position.x)*t,z:this.position.z+(goal.z-this.position.z)*t})||moved;this.anchor();break;}
    }
    return moved;
  }
}
