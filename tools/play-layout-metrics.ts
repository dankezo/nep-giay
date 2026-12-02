import {Vector3} from 'three';
import {overlaps as parcelsOverlap,parcel,touchesWay} from '../render/parcel-footprints';
import {Streets} from '../core/navigation';
import {nearPlaces} from '../core/nearby';
import type {Point, Site, World, Courtyard} from '../render/contract';
import type {WalkSurface} from '../core/walk-surface';
import {groundCoordinates, onParcel} from '../render/site-layout';
import {civicGrounds, inCivicGround} from '../render/civic-grounds';
import {townhouse} from '../render/house-frontages';
import {streetHouse} from '../styles/papercraft-autumn/townhouses';
import {landmark} from '../styles/papercraft-autumn/pieces';

export const walkSpeed = 3.35;
const distance = (a:Point,b:Point) => Math.hypot(a.x-b.x,a.z-b.z);
const mix = (a:Point,b:Point,t:number) => ({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const round = (v:number) => Number(v.toFixed(3));
const point = (p:Point) => ({x:round(p.x),z:round(p.z)});
const bounds = (ps:Point[]) => ({
  minX:Math.min(...ps.map(p=>p.x)), maxX:Math.max(...ps.map(p=>p.x)),
  minZ:Math.min(...ps.map(p=>p.z)), maxZ:Math.max(...ps.map(p=>p.z))
});

function project(p:Point,a:Point,b:Point){
  const dx=b.x-a.x, dz=b.z-a.z;
  const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
  const q=mix(a,b,t);
  return {t,p:q,span:distance(p,q)};
}

function insidePolygon(p:Point,outline:Point[]){
  let inside=false;
  for(let i=0,j=outline.length-1;i<outline.length;j=i++){
    const a=outline[i],b=outline[j];
    if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)inside=!inside;
  }
  return inside;
}

function insideCourt(p:Point,c:CourtYard){
  const x=p.x-c.center.x,z=p.z-c.center.z,co=Math.cos(c.angle??0),si=Math.sin(c.angle??0);
  return Math.abs(x*co-z*si)<c.halfWidth&&Math.abs(x*si+z*co)<c.halfDepth;
}
type CourtYard=Courtyard;

// Keep this sample definition in sync with the measured baseline (commit e1f1351).
// A previously peripheral dry empty cell remains flagged unless it has explicit intent.
function density(world:World,surface:WalkSurface){
  const area=bounds(world.nodes),churchyards=civicGrounds(world);
  const cells:{ix:number;iz:number;cls:string}[]=[];
  const flagged:{x:number;z:number;nearestSite:string}[]=[];
  const counts:Record<string,number>={furnished:0,intent:0,route:0,flag:0};
  const intent=(p:Point)=>surface.isWater(p)||surface.courtyards.some(c=>insideCourt(p,c))
    ||churchyards.some(g=>inCivicGround(g,p))||world.sites!.some(s=>onParcel(s,p,0,true))
    ||world.openSpaces?.some(o=>insidePolygon(p,o.points));
  const cellSize=8;
  for(let iz=Math.floor((area.minZ-12)/8);iz<=Math.floor((area.maxZ+12)/8);iz++){
    for(let ix=Math.floor((area.minX-12)/8);ix<=Math.floor((area.maxX+12)/8);ix++){
      const p={x:(ix+.5)*8,z:(iz+.5)*8};
      if(!surface.segments.some(s=>project(p,s.a,s.b).span<=s.radius+12))continue;
      let open=0,road=0;
      for(const dx of [-3,0,3])for(const dz of [-3,0,3]){
        const q={x:p.x+dx,z:p.z+dz};
        if(intent(q))open++;
        if([...surface.segments,...surface.alleys].some(s=>project(q,s.a,s.b).span<s.radius+.09))road++;
      }
      const furnished=surface.placements.some(o=>Math.abs(p.x-o.x)<4&&Math.abs(p.z-o.z)<4);
      const cls=furnished?'furnished':open>=3?'intent':road>=2?'route':'flag';
      counts[cls]++;cells.push({ix,iz,cls});
      if(cls==='flag')flagged.push({...p,nearestSite:world.sites!.reduce((a,b)=>distance(a,p)<distance(b,p)?a:b).id});
    }
  }
  return {cellSize,eligible:cells.length,counts,flagged,cells};
}

type Roof={key:string;origin:Point;corners:Point[];height:number};
function transformedCorners(center:Point,angle:number,min:Point,max:Point){
  const cos=Math.cos(angle),sin=Math.sin(angle);
  return [[min.x,min.z],[max.x,min.z],[max.x,max.z],[min.x,max.z]]
    .map(([x,z])=>({x:center.x+x*cos+z*sin,z:center.z-x*sin+z*cos}));
}
function satOverlap(a:Point[],b:Point[]){
  for(const poly of [a,b])for(let i=0;i<2;i++){
    const p=poly[i],q=poly[i+1],x=p.z-q.z,z=q.x-p.x;
    const dot=(p:Point)=>p.x*x+p.z*z;
    const as=a.map(dot),bs=b.map(dot);
    if(Math.min(...as)>=Math.max(...bs)-.001||Math.min(...bs)>=Math.max(...as)-.001)return false;
  }
  return true;
}

function housing(surface:WalkSurface){
  type Model={min:Vector3;max:Vector3};
  const models=new Map<string,Model>();
  return surface.placements.filter(o=>o.key.startsWith('house')).map(o=>{
    let model=models.get(o.key);
    if(!model){
      const geo=streetHouse(Number(o.key.slice(5))).geometry();geo.computeBoundingBox();
      model=geo.boundingBox!.clone();models.set(o.key,model);geo.dispose();
    }
    const corners=transformedCorners(o,o.rot,{x:model.min.x*o.size,z:model.min.z*o.size},{x:model.max.x*o.size,z:model.max.z*o.size});
    return {key:o.key,origin:o,corners,height:model.max.y*o.size};
  });
}

function siteModel(s:Site){
  const g=(s.kind==='street'?streetHouse(townhouse.courtyard):landmark(s.id)).geometry();
  g.computeBoundingBox();const dims=g.boundingBox!.getSize(new Vector3()).multiplyScalar(s.scale);g.dispose();
  return {w:round(dims.x),h:round(dims.y),d:round(dims.z)};
}

function dryLine(surface:WalkSurface,a:Point,b:Point){
  const n=Math.max(1,Math.ceil(distance(a,b)/.13));
  for(let i=0;i<=n;i++)if(surface.travel(mix(a,b,i/n))!=='foot')return false;
  return true;
}

function centerRoutes(world:World,streets:Streets){
  const sites=world.sites!,distances:Record<string,Record<string,number>>={};
  const matrix:Record<string,Record<string,number>>={};
  for(const s of sites){
    const times:Record<string,number>={};
    for(const n of world.nodes){
      const route=streets.route(n.id,s.arrival);
      const span=route.ids.slice(1).reduce((d,id,i)=>d+distance(streets.at(id),streets.at(route.ids[i])),0);
      times[n.id]=route.ids.length?span:Infinity;
    }
    distances[s.id]=times;
  }
  const pairs:{from:string;to:string;seconds:number}[]=[];
  for(const a of sites){
    matrix[a.id]={};
    for(const b of sites){
      const seconds=round(distances[b.id][a.arrival]/walkSpeed);matrix[a.id][b.id]=seconds;
      if(a.id<b.id)pairs.push({from:a.id,to:b.id,seconds});
    }
  }
  pairs.sort((a,b)=>b.seconds-a.seconds);
  let farthestEdge={from:'',to:'',site:'',point:{x:0,z:0},seconds:0};
  for(const e of streets.surface.segments){
    const length=distance(e.a,e.b);
    for(const s of sites){
      const d=distances[s.id],t=Math.max(0,Math.min(1,(d[e.b.id]+length-d[e.a.id])/(2*length)));
      const seconds=Math.min(d[e.a.id]+t*length,d[e.b.id]+(1-t)*length)/walkSpeed;
      if(seconds>farthestEdge.seconds)farthestEdge={from:e.a.id,to:e.b.id,site:s.id,point:point(mix(e.a,e.b,t)),seconds:round(seconds)};
    }
  }
  return {distances,matrix,pairs,farthestEdge};
}

function siteChecks(world:World,streets:Streets,houses:Roof[],distances:Record<string,Record<string,number>>){
  const surface=streets.surface,near=nearPlaces(world);
  return Object.fromEntries(world.sites!.map(s=>{
    const gate=streets.at(s.arrival),model=siteModel(s),local=groundCoordinates(s,0,s.halfDepth+s.apron*.5);
    const parcel=transformedCorners(s,s.angle,{x:-s.halfWidth,z:-s.halfDepth},{x:s.halfWidth,z:s.halfDepth+s.apron});
    const nearby=surface.placements.filter(o=>distance(o,s)<12);
    return [s.id,{arrival:point(gate),center:point(s),kind:s.kind,context:s.context??'',model,angle:round(s.angle),apron:s.apron,
      parcel:{width:round(s.halfWidth*2),depth:round(s.halfDepth*2+s.apron)},walkable:surface.travel(gate)==='foot',
      readable:near(gate).some(l=>l.id===s.id&&l.gap<=0),apronWalkable:surface.travel(local)==='foot',
      spawnWalkSeconds:round(distances[s.id][world.spawn]/walkSpeed),housesWithin12:nearby.filter(o=>o.key.startsWith('house')).length,
      propsWithin12:nearby.filter(o=>!o.key.startsWith('garden')).length, nearbyTypes:[...new Set(nearby.map(o=>o.key))].sort(),
      roofBoundsIntersectParcel:houses.filter(h=>satOverlap(parcel,h.corners)).map(h=>({key:h.key,...point(h.origin)}))}];
  }));
}

function obstructionChecks(world:World,streets:Streets,houses:Roof[]){
  const overlaps:{a:Point;b:Point}[]=[];
  for(const [i,a] of houses.entries())for(const b of houses.slice(i+1)){
    if(distance(a.origin,b.origin)<8&&satOverlap(a.corners,b.corners))overlaps.push({a:point(a.origin),b:point(b.origin)});
  }
  const blocked:{from:string;to:string;point:Point;lane:string}[]=[];
  for(const segment of streets.surface.segments){
    const {a,b}=segment,span=distance(a,b);
    const n=Math.ceil(span/.13),dx=(b.z-a.z)/span,dz=(a.x-b.x)/span;
    for(const offset of [0,.16,-.16]){
      for(let i=0;i<=n;i++){
        const p=mix(a,b,i/n);p.x+=dx*offset;p.z+=dz*offset;
        if(streets.surface.travel(p)==='foot')continue;
        blocked.push({from:a.id,to:b.id,point:point(p),lane:offset===0?'center':offset>0?'right':'left'});break;
      }
    }
  }
  const conflicts:string[]=[],props=streets.surface.placements;
  const feet=props.map(p=>p.footprint?parcel(p,p.rot,p.footprint.halfWidth,p.footprint.halfDepth):null);
  for(let i=0;i<feet.length;i++){
    const a=feet[i];if(!a){conflicts.push('missing footprint '+props[i].key);continue;}
    for(let j=0;j<i;j++)if(feet[j]&&parcelsOverlap(a,feet[j]!))conflicts.push(props[i].key+' / '+props[j].key);
  }
  const carriagewayClips:string[]=[];
  for(const s of world.sites!){
    if(!['court','shore','street'].includes(s.kind))continue;
    const lot=parcel(s,s.angle,s.halfWidth,s.halfDepth);
    for(const e of streets.surface.segments){
      if(touchesWay(lot,e.a,e.b,e.radius-.03))carriagewayClips.push(s.id+' / '+e.a.id+' / '+e.b.id);
    }
  }
  return {blocked,placementConflicts:conflicts,carriagewayClips,roofBoundsOverlaps:{count:overlaps.length,examples:overlaps},sites:world.sites!.length};
}

type CueTarget=Point & {id:string;height:number;width:number};
function sightlines(world:World,streets:Streets,houses:Roof[],targets:CueTarget[]){
  // Three target samples (crown and shoulders). Clip observer rays against the
  // actual oriented house envelopes. This conservative test is camera independent.
  const obstacles=[...houses];
  for(const site of world.sites!){
    const model=targets.find(t=>t.id===site.id)!;
    if(site.kind==='bridge'||site.kind==='gate')continue;
    obstacles.push({origin:site,key:site.id,height:model.height,
      corners:transformedCorners(site,site.angle,{x:-site.halfWidth,z:-site.halfDepth},{x:site.halfWidth,z:site.halfDepth})});
  }
  function isVisible(observer:Point,target:CueTarget){
    const length=distance(observer,target);
    if(length>24)return false;
    if(length<.2)return true;
    const dx=(target.z-observer.z)/length,dz=(observer.x-target.x)/length;
    const between=obstacles.filter(h=>h.key!==target.id&&project(h.origin,observer,target).span<6);
    for(const side of [0,-.32,.32]){
      const endpoint={x:target.x+side*target.width*dx,z:target.z+side*target.width*dz};
      const aimedHeight=target.height*(side===0?.94:.72);
      let occluded=false;
      for(let i=1;i<Math.ceil(length/.25);i++){
        const t=i/Math.ceil(length/.25),p=mix(observer,endpoint,t),rayY=1.25+(aimedHeight-1.25)*t;
        if(between.some(h=>h.height>=rayY&&insidePolygon(p,h.corners))){occluded=true;break;}
      }
      if(!occluded)return true;
    }
    return false;
  }
  return world.nodes.map(n=>{
    const visible=targets.filter(t=>isVisible(n,t)).map(t=>t.id);
    const declared=n.cues??[];
    const signs=(world.directions??[]).flatMap((s,i)=>{
      if(s.origin!==n.id)return [];
      const post=streets.surface.placements.find(p=>p.key==='guidepost-'+i);
      return post&&distance(post,n)<5?['guidepost/'+s.destination]:[];
    });
    return {signs,guideCount:new Set([...declared.filter(id=>visible.includes(id)),...signs]).size,id:n.id,role:n.role??'bend',degree:streets.links.get(n.id)!.length,declared,
      visible,visibleDeclared:declared.filter(id=>visible.includes(id))};
  });
}

function pacing(world:World,streets:Streets){
  const surface=streets.surface;
  const moments:Point[]=[...world.sites!,...surface.gardenScenes,
    ...surface.placements.filter(o=>/^(stall|cart|chess|silk|flower|fishing|beer|sanitation|picnic|reader|guest-)/.test(o.key))];
  // Compute the largest distance to a rendered moment or a real decision along every path.
  // Two times the largest distance bounds an uninterrupted crossing between consecutive moments.
  for(const n of world.nodes)if(streets.links.get(n.id)!.length>=3)moments.push(n);
  const anchors=new Map<string,number[]>();
  for(const s of surface.segments){
    const ts:number[]=[];
    for(const m of moments){
      const q=project(m,s.a,s.b);if(q.span<=6)ts.push(q.t);
    }
    anchors.set(s.a.id+'|'+s.b.id,ts.sort((a,b)=>a-b));
  }
  const nearest=new Map(world.nodes.map(n=>[n.id,Infinity]));
  for(const s of surface.segments){
    const span=distance(s.a,s.b),ts=anchors.get(s.a.id+'|'+s.b.id)!;
    for(const t of ts){
      nearest.set(s.a.id,Math.min(nearest.get(s.a.id)!,t*span));
      nearest.set(s.b.id,Math.min(nearest.get(s.b.id)!,(1-t)*span));
    }
  }
  relaxDistances(world.nodes.length,surface.segments.map(s=>[s.a.id,s.b.id,distance(s.a,s.b)]),nearest);
  let worst={from:'',to:'',seconds:0};
  for(const s of surface.segments){
    const span=distance(s.a,s.b),distances=[-nearest.get(s.a.id)!,
      ...anchors.get(s.a.id+'|'+s.b.id)!.map(t=>span*t),span+nearest.get(s.b.id)!];
    for(let i=1;i<distances.length;i++){
      const lo=distances[i-1],hi=distances[i],mid=Math.max(0,Math.min(span,(hi+lo)*.5));
      const seconds=2*Math.min(mid-lo,hi-mid)/walkSpeed;
      if(seconds>worst.seconds)worst={from:s.a.id,to:s.b.id,seconds:round(seconds)};
    }
  }
  return {moments:moments.length,maximumGap:worst};
}

function relaxDistances<T>(count:number,edges:[T,T,number][],d:Map<T,number>){
  // Euclidean edge lengths stay positive, and a small baked district graph settles quickly.
  for(let pass=0;pass<count;pass++){
    let improved=false;
    for(const [a,b,len] of edges){
      if(d.get(a)!>d.get(b)!+len+1e-7){d.set(a,d.get(b)!+len);improved=true;}
      if(d.get(b)!>d.get(a)!+len+1e-7){d.set(b,d.get(a)!+len);improved=true;}
    }
    if(!improved)break;
  }
}

function fieldSamples(world:World,streets:Streets,nodeDistance:Record<string,Record<string,number>>){
  const surface=streets.surface;
  const landmarks=world.sites!;
  const edges:[number,number,number][]=[];
  const samples:{p:Point;road:ReturnType<WalkSurface['nearest']>}[]=[];
  const index=new Map<string,number>();
  const area=bounds([...world.nodes,...world.waters.flatMap(w=>w.points)]);
  const step=1;
  for(let iz=Math.floor(area.minZ-8);iz<=Math.ceil(area.maxZ+8);iz+=step){
    for(let ix=Math.floor(area.minX-8);ix<=Math.ceil(area.maxX+8);ix+=step){
      const p={x:ix,z:iz};
      if(surface.travel(p)!=='foot')continue;
      const id=samples.length;
      // A hedge can separate a lawn from the mathematically nearest street.
      // Connect the sample to its walkable entrance, including the farther side of the block.
      const exits=surface.segments.map(segment=>({segment,...project(p,segment.a,segment.b)}))
        .filter(hit=>hit.span<8).sort((a,b)=>a.span-b.span);
      const hit=exits.find(q=>dryLine(surface,p,q.p));
      const entry=hit?null:surface.routingEntry(p);
      const road=hit?{segment:hit.segment,point:hit.p,distance:hit.span,t:hit.t}
        :entry&&dryLine(surface,p,entry.point)?entry:null;
      samples.push({p,road});index.set(ix+','+iz,id);
      for(const [dx,dz] of [[-1,-1],[0,-1],[1,-1],[-1,0]]){
        const other=index.get((ix+dx)+','+(iz+dz));
        if(other!==undefined&&dryLine(surface,p,samples[other].p))edges.push([id,other,Math.hypot(dx,dz)]);
      }
    }
  }
  let farthest={x:0,z:0,site:'',seconds:0},unreachable:Point[]=[];
  const over40:{id:string;count:number}[]=[];
  for(const site of landmarks){
    const d=nodeDistance[site.id],costs=new Map<number,number>();
    for(const [i,s] of samples.entries()){
      const q=s.road,gate=streets.at(site.arrival);
      const direct=distance(s.p,gate)<12&&dryLine(surface,s.p,gate)?distance(s.p,gate):Infinity;
      if(!q){costs.set(i,direct);continue;}
      const span=distance(q.segment.a,q.segment.b);
      costs.set(i,Math.min(direct,q.distance+Math.min(d[q.segment.a.id]+q.t*span,d[q.segment.b.id]+(1-q.t)*span)));
    }
    relaxDistances(samples.length,edges,costs);
    if(site===landmarks[0])unreachable=samples.filter((_,i)=>!Number.isFinite(costs.get(i))).map(s=>s.p);
    let count=0;
    for(const [i,len] of costs){
      if(!Number.isFinite(len))continue;
      const seconds=len/walkSpeed;if(seconds>40)count++;
      if(seconds>farthest.seconds)farthest={...samples[i].p,site:site.id,seconds:round(seconds)};
    }
    if(count)over40.push({id:site.id,count});
  }
  return {step,drySamples:samples.length,unreachable,over40,farthest};
}

export function measurePlayLayout(world:World){
  if(!world.sites?.length)throw new Error('Missing baked sites');
  const streets=new Streets(world),houses=housing(streets.surface);
  const routes=centerRoutes(world,streets),sites=siteChecks(world,streets,houses,routes.distances);
  const targets=world.sites.map(s=>({...s,height:sites[s.id].model.h,width:sites[s.id].model.w}));
  const sight=sightlines(world,streets,houses,targets);
  const heat=density(world,streets.surface),extent=bounds(world.nodes);
  const surface=fieldSamples(world,streets,routes.distances);
  return {world:{width:round(extent.maxX-extent.minX),depth:round(extent.maxZ-extent.minZ),nodes:world.nodes.length,
    edges:world.edges.length,placements:streets.surface.placements.length,houses:houses.length,alleys:streets.surface.alleys.length},
    timing:{walkingUnitsPerSecond:walkSpeed,reachable:routes.pairs.every(p=>Number.isFinite(p.seconds)),uniquePairs:routes.pairs.length,
      pairsOver40:routes.pairs.filter(p=>p.seconds>40).length,median:routes.pairs[Math.floor(routes.pairs.length/2)].seconds,
      maximum:routes.pairs[0].seconds,worst:routes.pairs[0],farthestEdge:routes.farthestEdge,surface},
    ...obstructionChecks(world,streets,houses),bySite:sites,pacing:pacing(world,streets),sightlines:sight,
    cellStats:{cellSize:8,eligible:heat.eligible,counts:heat.counts,flagged:heat.flagged},cells:heat.cells,matrix:routes.matrix};
}
