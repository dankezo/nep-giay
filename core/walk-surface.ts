import {civicGrounds,civicEstates,inCivicGround,groundPoint} from '../render/civic-grounds';
import {planGreenSpaces,rootRadius} from '../render/green-spaces';
import type {GardenScene} from '../render/contract';
import {playPlacements} from '../render/play-settlement';
import {landmarkVisitors} from '../render/landmark-visitors';
import {districtPlacements,type Placement} from '../render/settlement';
import {cathedralStatue,groundCoordinates,jadeAxis,localCoordinates,onParcel} from '../render/site-layout';
import type {NodePoint, Point, World, Courtyard, Alley, LaneLot} from '../render/contract';

// Fixed furnishings beside the west-bank path. Both collision and art consume these positions.
export const promenadeFittings=[
 {key:'lamp',x:-3.40,z:4.63,angle:.10,scale:1.05,radius:.14},
 {key:'bench',x:-3.83,z:3.10,angle:1.40,scale:1.23,radius:.44},
 {key:'tree3',x:-4.56,z:-1.19,angle:.35,scale:1.56,radius:.22},
 {key:'tree1',x:-.74,z:9.54,angle:-.6,scale:1.48,radius:.23},
 {key:'tree2',x:-10.35,z:8.05,angle:.2,scale:1.46,radius:.23},
] as const;
export type WalkSegment = {a:NodePoint; b:NodePoint; radius:number; sidewalkWidth:number; carriageway:boolean; promenade:boolean; bridge:boolean; district?:string; crossing?:string; name?:string; meters:number};
export type StreetProjection = {segment:WalkSegment; point:Point; t:number; distance:number};

type Box = {left:number; right:number; top:number; bottom:number};
type Lake = {id:string; points:Point[]; holes?:Point[][]; bounds:Box};
const EPS = 1e-7;
const GRID_SIZE = 8;
// Half widths include the pavements in the west-bank streets. The short
// approach on Nhà Thờ reads as a shop street ending at a pedestrian square.
const oldTownWidths:Record<string,number>={
 'Đường Hùng Vương':2.65,'Đường Độc Lập':2.3,'Đường Điện Biên Phủ':2.24,'Đường Hoàng Diệu':2.13,'Phố Hoàng Văn Thụ':1.93,'Phố Chùa Một Cột':1.52,
 'Phố Nhà Thờ':1.54,'Phố Nhà Chung':1.72,'Phố Lý Quốc Sư':1.55,'Phố Ấu Triệu':1.30,'Phố Hàng Trống':1.80,
 'Phố Cầu Đông':1.48,'Phố Hàng Khoai':1.66,'Phố Nguyễn Thiện Thuật':1.46,'Phố Đồng Xuân':1.95
};
const STEP = 0.13;
const length = (a:Point,b:Point) => Math.hypot(a.x-b.x,a.z-b.z);
const dot = (a:Point,b:Point) => a.x*b.x+a.z*b.z;
const minus = (a:Point,b:Point) => ({x:a.x-b.x,z:a.z-b.z});
const cross = (a:Point,b:Point) => a.x*b.z-a.z*b.x;
const mix = (a:Point,b:Point,t:number) => ({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const boxesOverlap = (a:Box,b:Box) => a.left<=b.right && b.left<=a.right && a.top<=b.bottom && b.top<=a.bottom;
function bounds(a:Point,b:Point,pad=0):Box{
  return {left:Math.min(a.x,b.x)-pad,right:Math.max(a.x,b.x)+pad,top:Math.min(a.z,b.z)-pad,bottom:Math.max(a.z,b.z)+pad};
}
function project(p:Point,a:Point,b:Point){
  const v=minus(b,a),t=Math.min(1,Math.max(0,dot(minus(p,a),v)/(dot(v,v)||1)));
  const point=mix(a,b,t);
  return {point,t,distance:length(p,point)};
}
function inLake(p:Point,lake:Lake):boolean{
  if(!boxesOverlap(lake.bounds,bounds(p,p)))return false;
  let inside=false;
  for(let i=0,j=lake.points.length-1;i<lake.points.length;j=i++){
    const a=lake.points[i],b=lake.points[j];
    if((a.z>p.z)!==(b.z>p.z) && p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)inside=!inside;
  }
  return inside && !lake.holes?.some(points=>inLake(p,{points,id:lake.id,bounds:lake.bounds}));
}

/** Each cell stores only the road capsules overlapping it. World units are shared by every style. */
export class WalkSurface {
  readonly gardenScenes:GardenScene[]=[];
  readonly segments:WalkSegment[]=[];
  readonly placements:Placement[]=[];

  private readonly designed:boolean;
  private gardenRoadCells=new Map<string,WalkSegment[]>();
  private gardenZones:{center:Point;radius:number}[]=[];
  private outerBoundary:Point|undefined;
  private solidLots=new Map<string,Placement[]>();
  private playBounds:Box|null=null;
  readonly alleys:(Alley & {parent:WalkSegment})[]=[];
  readonly laneLots:LaneLot[]=[];
  private readonly alleyCells=new Map<string,(Alley & {parent:WalkSegment})[]>();
  private readonly cells=new Map<string,WalkSegment[]>();
  private readonly lakes:Lake[];
  readonly courtyards:Courtyard[]=[];
  readonly entranceWalks:Courtyard[]=[];
  private readonly monuments:(Point & {radius:number})[]=[];
  readonly fixtures:readonly (Point & {key:string;angle:number;scale:number;radius:number})[];
  private readonly plots:NonNullable<World['sites']>;
  constructor(world:World){
    this.designed=!!world.layoutVersion;
    this.plots=world.sites??[];
    const nodes=new Map(world.nodes.map(n=>[n.id,n]));
    const spawn=nodes.get(world.spawn)!;
    const hasPromenade=world.waters.some(l=>l.id==='hoan-kiem');
    const church=world.landmarks.find(l=>l.id==='nha-tho-lon');
    const square=this.plots.find(s=>s.id==='nha-tho-lon');
    const jade=jadeAxis(world);
    if(jade)this.monuments.push(jade.tower,...jade.arch);
    this.monuments.push(...landmarkVisitors(world));
    if(square){const statue=cathedralStatue(square);this.monuments.push({...groundCoordinates(square,0,statue.z),radius:statue.radius});}
    if(church&&!world.sites){const gate=nodes.get(church.arrival)!;this.courtyards.push({center:{x:gate.x-1.42,z:gate.z-1.95},halfWidth:2.1,halfDepth:1.55});}
    for(const s of this.plots)if(s.kind==='court'||s.kind==='shore'){
      const center={x:s.x+Math.sin(s.angle)*(s.halfDepth+s.apron/2),z:s.z+Math.cos(s.angle)*(s.halfDepth+s.apron/2)};
      this.courtyards.push({center,halfWidth:s.halfWidth+.35,halfDepth:s.apron/2+.22,angle:s.angle});
    }
    this.fixtures=hasPromenade&&!world.layoutVersion?promenadeFittings:[];
    this.lakes=world.waters.filter(w=>w.points.length>=3).map(w=>({...w,bounds:{
      left:Math.min(...w.points.map(p=>p.x)),right:Math.max(...w.points.map(p=>p.x)),
      top:Math.min(...w.points.map(p=>p.z)),bottom:Math.max(...w.points.map(p=>p.z)),
    }}));
    for(const edge of world.edges){
      const a=nodes.get(edge.a),b=nodes.get(edge.b);
      if(!a||!b||length(a,b)<EPS)continue;
      const localWidth=edge.crossing==='access'?.32:oldTownWidths[edge.name??''];
      const promenade=world.layoutVersion?edge.surface==='walk'&&!edge.crossing:hasPromenade && !localWidth && (project(spawn,a,b).distance<8 || [a,b].every(p=>this.lakes.some(l=>boxesOverlap(bounds(p,p,2),l.bounds)&&this.bank(p,l).distance<1.3)));
      const carriageway=edge.crossing!=='access'&&!promenade&&(edge.surface?edge.surface==='road':!!edge.name);
      const segment={a,b,carriageway,crossing:edge.crossing,district:edge.district,radius:edge.radius??localWidth??(edge.name==='Cầu Thê Húc'?.40:edge.name==='Cầu Long Biên'?.52:promenade?2.85:edge.name?2.75:1.75),sidewalkWidth:edge.sidewalkWidth??(localWidth?localWidth*.30:edge.name?.90:.76),promenade,name:edge.name,meters:edge.meters,bridge:world.layoutVersion?(edge.crossing==='jade'||edge.crossing==='iron'):/^(cầu\s|bridge\s)|\sbridge$/iu.test(edge.name??'')};
      this.segments.push(segment);
      if(world.sites&&!segment.bridge){
        const edge=bounds(a,b,segment.radius+4.5);
        for(let x=Math.floor(edge.left/GRID_SIZE);x<=Math.floor(edge.right/GRID_SIZE);x++)
         for(let z=Math.floor(edge.top/GRID_SIZE);z<=Math.floor(edge.bottom/GRID_SIZE);z++){
          const key=x+','+z,roads=this.gardenRoadCells.get(key)??[];roads.push(segment);this.gardenRoadCells.set(key,roads);
         }
      }
      const box=bounds(a,b,segment.radius);
      for(let x=Math.floor(box.left/GRID_SIZE);x<=Math.floor(box.right/GRID_SIZE);x++)
        for(let z=Math.floor(box.top/GRID_SIZE);z<=Math.floor(box.bottom/GRID_SIZE);z++){
          const key=x+','+z;
          if(!this.cells.has(key))this.cells.set(key,[]);
          this.cells.get(key)!.push(segment);
        }
    }
    for(const site of this.plots){
      if(world.layoutVersion&&(site.kind==='court'||site.kind==='shore')){
        const gate=nodes.get(site.arrival)!;
        const front=groundCoordinates(site,0,site.halfDepth+site.apron);
        const span=length(front,gate);
        if(span>.05){
          const walk={center:mix(front,gate,.5),angle:Math.atan2(gate.x-front.x,gate.z-front.z),
            halfWidth:Math.min(1.75,site.halfWidth*.7),halfDepth:span/2+.08};
          this.entranceWalks.push(walk);this.courtyards.push(walk);
        }
        continue;
      }
      if(site.kind!=='court')continue;
      const dx=Math.sin(site.angle),dz=Math.cos(site.angle),outer=site.halfDepth+site.apron;
      const front={x:site.x+dx*outer,z:site.z+dz*outer};
      // A continuous entrance from the street to the forecourt. Its rectangle
      // is shared by the paving, pedestrian collision and the surrounding lots.
      if(['dong-xuan','lich-su','pho-duong-tau','ba-dinh','van-mieu'].includes(site.id)){
        const gate=nodes.get(site.arrival)!,distance=length(front,gate);
        const road=this.nearest(gate);
        const curbInset=site.arrival.startsWith('pavement/')?0:(road?.segment.radius??0)-.10;
        const span=distance-curbInset;
        if(span>.04&&distance>.01){
          const ux=(gate.x-front.x)/distance,uz=(gate.z-front.z)/distance;
          const walk={center:{x:front.x+ux*span/2,z:front.z+uz*span/2},
            angle:Math.atan2(ux,uz),halfWidth:site.halfWidth*(site.id==='lich-su'?.68:.78),halfDepth:span/2+.10};
          this.entranceWalks.push(walk);this.courtyards.push(walk);
        }
        continue;
      }
      // Both monuments face a public square. Pave up to its surveyed curb.
      if(site.id==='nha-hat-lon'||site.id==='nha-tho-lon'){
        const gate=nodes.get(site.arrival)!;
        const road=this.nearest(gate);
        if(road){
          const span=Math.hypot(gate.x-front.x,gate.z-front.z)-road.segment.radius;
          if(span>0){
            const walk={center:{x:front.x+dx*span/2,z:front.z+dz*span/2},angle:site.angle,halfWidth:site.halfWidth*.85,halfDepth:span/2+.10};
            this.entranceWalks.push(walk);this.courtyards.push(walk);
          }
        }
        continue;
      }
      let best=Infinity,towardX=0,towardZ=0;
      for(const road of this.segments){
        if(road.bridge)continue;
        const hit=project(front,road.a,road.b),len=hit.distance;
        if(len<.001)continue;
        const x=(hit.point.x-front.x)/len,z=(hit.point.z-front.z)/len;
        if(x*dx+z*dz<.42)continue;
        const gap=len-road.radius;
        if(gap<best){best=gap;towardX=x;towardZ=z;}
      }
      if(best<=0||best>2)continue;
      const walk={center:{x:front.x+towardX*best/2,z:front.z+towardZ*best/2},angle:Math.atan2(towardX,towardZ),halfWidth:Math.min(1.16,site.halfWidth*.48),halfDepth:best/2+.1};
      this.entranceWalks.push(walk);this.courtyards.push(walk);
    }
    for(const g of civicGrounds(world)){
      const walk=(u:number,v:number,U:number,V:number,halfWidth:number)=>{
        const a=groundPoint(g,u,v),b=groundPoint(g,U,V);
        this.courtyards.push({center:mix(a,b,.5),halfWidth,halfDepth:length(a,b)/2,angle:Math.atan2(b.x-a.x,b.z-a.z)});
      };
      if(g.id==='ba-dinh'){
        const flag=groundPoint(g,.30,g.axis);this.monuments.push({...flag,radius:.26});
        walk(0,g.axis,1,g.axis,.68);
        for(const u of [.11,.88])walk(u,.054,u,.947,.36);
        for(const v of [.054,.947])walk(0,v,1,v,.28);
      }else walk(.5,.14,.5,.88,.96);
    }
    if(world.landmarks.length&&!world.layoutVersion)this.planResidentialLanes(world);
    if(world.sites){
      this.placements=world.layoutVersion?playPlacements(world,this):districtPlacements(world,this);
      // Tree colliders follow the accepted planting position in solidLots.
      this.fixtures=this.fixtures.filter(f=>!f.key.startsWith('tree')&&this.placements.some(l=>l.key===f.key&&l.x===f.x&&l.z===f.z));
      this.gardenScenes=planGreenSpaces(world,this);
      this.gardenZones=this.plots.filter(s=>world.layoutVersion?s.district!=='long-bien':['ho-guom','pho-co','pho-phap','di-san'].includes(s.district))
        .map(s=>({center:s,radius:s.district==='di-san'?14:21}));
      this.outerBoundary=world.layoutVersion?undefined:this.plots.find(s=>s.id==='long-bien');
      for(const o of this.placements){
        // Planting envelopes separate meshes during layout. Only pots have a hard pedestrian edge.
        if(o.key.startsWith('garden')&&o.key!=='garden4')continue;
        if(!o.footprint&&!/^(house|tree|stall|guest-|sanitation)/.test(o.key))continue;
        const margin=o.footprint?Math.hypot(o.footprint.halfWidth,o.footprint.halfDepth):o.size*1.65;
        for(let x=Math.floor((o.x-margin)/8);x<=Math.floor((o.x+margin)/8);x++)
         for(let z=Math.floor((o.z-margin)/8);z<=Math.floor((o.z+margin)/8);z++){
          const key=x+','+z,items=this.solidLots.get(key)??[];items.push(o);this.solidLots.set(key,items);
         }
      }
      const land=world.nodes,water=world.waters.filter(w=>w.id==='ho-tay'||w.id==='hoan-kiem').flatMap(w=>w.points),ps=[...land,...water];
      this.playBounds={left:Math.min(...ps.map(p=>p.x))-5,right:Math.max(...ps.map(p=>p.x))+5,top:Math.min(...ps.map(p=>p.z))-5,bottom:Math.max(...ps.map(p=>p.z))+5};
    }
  }
  private planResidentialLanes(world:World){
    const gates=world.landmarks.flatMap(l=>[l,world.nodes.find(n=>n.id===l.arrival)??l]);
    const grounds=civicEstates(world);
    const reserved=(p:Point,space:number)=>grounds.some(g=>inCivicGround(g,p,space+1))||gates.some(g=>length(g,p)<8+space)||this.lakes.some(l=>boxesOverlap(bounds(p,p,space+.12),l.bounds)&&(inLake(p,l)||this.bank(p,l).distance<space+.12));
    const streetClear=(p:Point,buffer:number,skip?:WalkSegment)=>this.segments.every(s=>s===skip||
      !boxesOverlap(bounds(p,p,buffer),bounds(s.a,s.b,s.radius))||project(p,s.a,s.b).distance>s.radius+buffer);
    let seq=0;
    for(const parent of this.segments){
      const span=length(parent.a,parent.b);
      if(span<3.8||parent.bridge||parent.promenade)continue;
      const dx=(parent.b.x-parent.a.x)/span,dz=(parent.b.z-parent.a.z)/span;
      for(let at=span>10?3.2:span*.5;at<=span-1.5;at+=8.2)for(const side of [-1,1]){
        seq++;const mouth=mix(parent.a,parent.b,at/span),nx=-side*dz,nz=side*dx;
        const radius=.67+.055*(seq%3),reach=parent.radius+4.5+((seq*17)%7)*.49;
        const end={x:mouth.x+nx*reach,z:mouth.z+nz*reach};
        if(this.alleys.some(s=>project(end,s.a,s.b).distance<4.3||length(s.a,mouth)<5.9))continue;
        let available=true;
        for(let d=0;d<=reach+.4;d+=.4){
          const p={x:mouth.x+nx*d,z:mouth.z+nz*d};
          if(reserved(p,radius)||!streetClear(p,radius,parent)){available=false;break;}
        }
        if(!available)continue;
        const lots:LaneLot[]=[];
        for(let d=parent.radius+2.55;d<reach+.5;d+=2.36)for(const wall of [-1,1]){
          const size=.83+.08*((seq+lots.length)%3),offset=radius+1.12*size+.19;
          const p={x:mouth.x+nx*d+dx*wall*offset,z:mouth.z+nz*d+dz*wall*offset};
          if(!streetClear(p,1.20)||reserved(p,1.30)||this.laneLots.some(q=>length(p,q)<2.3)||
              this.alleys.some(a=>project(p,a.a,a.b).distance<a.radius+1.35))continue;
          lots.push({...p,angle:Math.atan2(-dx*wall,-dz*wall),size,variant:(seq+lots.length*2)%9});
        }
        if(lots.length<2)continue;
        if(this.laneLots.some(p=>project(p,mouth,end).distance<radius+1.35))continue;
        const lane={a:mouth,b:end,radius,parent};
        this.alleys.push(lane);this.laneLots.push(...lots);
        const box=bounds(mouth,end,radius);
        for(let x=Math.floor(box.left/GRID_SIZE);x<=Math.floor(box.right/GRID_SIZE);x++)
         for(let z=Math.floor(box.top/GRID_SIZE);z<=Math.floor(box.bottom/GRID_SIZE);z++){
          const key=x+','+z;
          if(!this.alleyCells.has(key))this.alleyCells.set(key,[]);
          this.alleyCells.get(key)!.push(lane);
         }
      }
    }
  }
  private localAlleys(p:Point){return this.alleyCells.get(Math.floor(p.x/GRID_SIZE)+','+Math.floor(p.z/GRID_SIZE))??[];}
  private nearby(p:Point){return this.cells.get(Math.floor(p.x/GRID_SIZE)+','+Math.floor(p.z/GRID_SIZE))??[];}
  private lakeAt(p:Point){return this.lakes.find(lake=>inLake(p,lake));}
  isWater(p:Point){return Boolean(this.lakeAt(p));}
  private courtContains(p:Point){
    return this.courtyards.some(c=>{
      const t=c.angle??0,x=p.x-c.center.x,z=p.z-c.center.z;
      return Math.abs(x*Math.cos(t)-z*Math.sin(t))<=c.halfWidth&&Math.abs(x*Math.sin(t)+z*Math.cos(t))<=c.halfDepth;
    });
  }
  private bank(p:Point,lake:Lake){
    let best=Infinity, tangent={x:0,z:0};
    for(let i=0;i<lake.points.length;i++){
      const a=lake.points[i],b=lake.points[(i+1)%lake.points.length];
      const d=project(p,a,b).distance;
      if(d<best){best=d;tangent=minus(b,a);}
    }
    return {distance:best,tangent};
  }
  private intersectsPlacement(o:Placement,p:Point){
    if(!o.footprint)return false;
    const x=p.x-o.x,z=p.z-o.z,c=Math.cos(o.rot),s=Math.sin(o.rot);
    return Math.abs(x*c-z*s)<o.footprint.halfWidth&&Math.abs(x*s+z*c)<o.footprint.halfDepth;
  }
  contains(p:Point){
    if(!Number.isFinite(p.x)||!Number.isFinite(p.z))return false;
    const cell=Math.floor(p.x/GRID_SIZE)+','+Math.floor(p.z/GRID_SIZE);
    if((this.solidLots.get(cell)??[]).some(l=>{
      if(l.key.startsWith('tree'))return length(l,p)<rootRadius(l.size);
      if(l.footprint)return this.intersectsPlacement(l,p);
      if(l.key.startsWith('guest-'))return length(l,p)<.28*l.size;
      if(l.key!=='sanitation'&&l.key!=='stall1'&&l.key!=='stall4')return false;
      const x=p.x-l.x,z=p.z-l.z,c=Math.cos(l.rot),sn=Math.sin(l.rot);
      return Math.abs(x*c-z*sn)<.57*l.size+.08&&Math.abs(x*sn+z*c)<.32*l.size+.08;
    }))return false;
    if(this.fixtures.some(q=>length(q,p)<q.radius)||this.monuments.some(q=>length(q,p)<q.radius))return false;
    for(const s of this.plots){
      if(!onParcel(s,p))continue;
      if(s.kind==='court'||s.kind==='shore')return false;
      if(s.id==='ngoc-son'){const q=localCoordinates(s,p);return q.x>.52*s.scale&&Math.abs(q.z)<.26*s.scale;}
      if(s.kind==='gate'){const q=localCoordinates(s,p);if(Math.abs(q.x)>.33*s.scale)return false;}
    }
    if(this.courtContains(p))return true;
    if(this.localAlleys(p).some(a=>project(p,a.a,a.b).distance<=a.radius+EPS))return true;
    const segments=this.nearby(p);
    const hits=segments.filter(s=>project(p,s.a,s.b).distance<=s.radius+EPS);
    if(!hits.length)return false;
    const lake=this.lakeAt(p);
    if(!lake)return true;
    if(hits.some(s=>s.bridge && project(p,s.a,s.b).distance<=Math.min(s.radius,0.7)))return true;
    // The OSM waterfront centerline and simplified Hoàn Kiếm / West Lake outlines disagree
    // by up to 0.117 world units. Preserve that surveyed curb while clipping its wider apron.
    if(lake.id!=='hoan-kiem' && lake.id!=='ho-tay')return false;
    return hits.some(s=>project(p,s.a,s.b).distance<0.13) && this.bank(p,lake).distance<0.14;
  }
  // A pocket lawn needs a dry connection to a public way. This prevents green
  // pixels behind a continuous courtyard wall becoming phantom walk targets.
  private clearGardenEntry(p:Point){
    const cell=Math.floor(p.x/GRID_SIZE)+','+Math.floor(p.z/GRID_SIZE);
    const solids=this.solidLots.get(cell)??[];
    if(solids.some(o=>o.key.startsWith('tree')?length(o,p)<rootRadius(o.size):this.intersectsPlacement(o,p)))return false;
    for(const street of this.gardenRoadCells.get(cell)??[]){
      if(street.district==='long-bien')continue;
      const hit=project(p,street.a,street.b);
      if(hit.distance>street.radius+4.5)continue;
      const to=hit.point;
      const curb=mix(to,p,Math.min(1,street.radius/(hit.distance||1)));
      if(!this.gardenZones.some(z=>length(p,z.center)<z.radius&&length(curb,z.center)<z.radius))continue;
      const steps=Math.max(1,Math.ceil(hit.distance/STEP));
      let clear=true;
      for(let i=0;i<=steps;i++){
        const q=mix(p,to,i/steps),key=Math.floor(q.x/GRID_SIZE)+','+Math.floor(q.z/GRID_SIZE);
        if(this.isWater(q)||this.plots.some(s=>s.kind!=='bridge'&&onParcel(s,q))||
           this.gardenScenes.some(s=>length(s,q)<s.radius+.12)||this.monuments.some(m=>length(m,q)<m.radius)||
           (this.solidLots.get(key)??[]).some(o=>o.key.startsWith('tree')?length(o,q)<rootRadius(o.size):this.intersectsPlacement(o,q))){
          clear=false;break;
        }
      }
      if(clear)return true;
    }
    return false;
  }
  travel(p:Point):'foot'|'boat'|null {
    if(this.contains(p))return 'foot';
    if(!this.playBounds||!Number.isFinite(p.x+p.z)||!boxesOverlap(this.playBounds,bounds(p,p)))return null;
    if(this.fixtures.some(f=>length(f,p)<f.radius)||this.monuments.some(q=>length(q,p)<q.radius)||this.plots.some(s=>onParcel(s,p,0)&&s.kind!=='bridge'))return null;
    const lake=this.lakeAt(p);
    if(lake)return ['hoan-kiem','ho-tay','truc-bach'].includes(lake.id)?'boat':null;
    if(this.gardenScenes.some(s=>length(s,p)<s.radius+.12))return null;
    if(this.outerBoundary&&length(p,this.outerBoundary)<29)return null;
    if(!this.gardenZones.some(zone=>length(zone.center,p)<zone.radius))return null;
    const cell=Math.floor(p.x/GRID_SIZE)+','+Math.floor(p.z/GRID_SIZE);
    const road=this.gardenRoadCells.get(cell)?.some(s=>project(p,s.a,s.b).distance<s.radius+4.5);
    if(!road)return null;
    if(this.designed)return this.clearGardenEntry(p)?'foot':null;
    const occupied=(this.solidLots.get(cell)??[]).some(o=>{
      const dx=p.x-o.x,dz=p.z-o.z,c=Math.cos(o.rot),s=Math.sin(o.rot);
      if(o.key.startsWith('tree'))return Math.hypot(dx,dz)<rootRadius(o.size);
      if(o.footprint)return this.intersectsPlacement(o,p);
      if(o.key.startsWith('guest-'))return Math.hypot(dx,dz)<.28*o.size;
      const house=o.key.startsWith('house');
      return Math.abs(dx*c-dz*s)<o.size*(house?.86:.55)+.12&&Math.abs(dx*s+dz*c)<o.size*(house?1.04:.35)+.12;
    });
    return occupied?null:'foot';
  }
  canTravel(a:Point,b:Point){
    if(!this.playBounds)return this.canWalkStraight(a,b);
    const n=Math.max(1,Math.ceil(length(a,b)/STEP));
    for(let i=0;i<=n;i++)if(!this.travel(mix(a,b,i/n)))return false;
    return true;
  }
  isSidewalk(p:Point){
    let sidewalk=false;
    for(const s of this.nearby(p)){
      // Access links route the final few metres across an existing street surface.
      if(s.crossing==='access')continue;
      const d=project(p,s.a,s.b).distance;
      if(d>=s.radius)continue;
      if(s.bridge||!s.carriageway||d<s.radius-s.sidewalkWidth+.035)return false;
      sidewalk=true;
    }
    return sidewalk&&!this.localAlleys(p).some(l=>project(p,l.a,l.b).distance<l.radius+.13);
  }
  nearest(p:Point):StreetProjection|null {
    for(const lane of this.localAlleys(p)){
      if(project(p,lane.a,lane.b).distance>lane.radius+EPS)continue;
      const q=project(p,lane.parent.a,lane.parent.b);
      return {segment:lane.parent,...q};
    }
    const nearby=this.nearby(p);
    const segments=nearby.length?nearby:this.segments;
    let best:StreetProjection|null=null;
    for(const segment of segments){
      const projected=project(p,segment.a,segment.b);
      if(best===null||projected.distance<best.distance)best={segment,...projected};
    }
    return best;
  }
  routingEntry(p:Point):StreetProjection|null{
    const nearest=this.nearest(p);
    if(!this.designed||!nearest||this.canTravel(p,nearest.point))return nearest;
    const candidates=this.gardenRoadCells.get(Math.floor(p.x/GRID_SIZE)+','+Math.floor(p.z/GRID_SIZE))??[];
    const exits=candidates.flatMap(segment=>{
      const hit=project(p,segment.a,segment.b);
      return [0,1.25,-1.25].map(offset=>{
        const t=Math.min(1,Math.max(0,hit.t+offset/length(segment.a,segment.b)));
        const point=mix(segment.a,segment.b,t);
        return {segment,t,point,distance:length(p,point)};
      });
    });
    return exits.sort((a,b)=>a.distance-b.distance).find(q=>this.canTravel(p,q.point))??nearest;
  }
  /** Also test midpoints between shoreline crossings, including small islands of water within a step. */
  private clearWater(a:Point,b:Point){
    const delta=minus(b,a),box=bounds(a,b);
    for(const lake of this.lakes){
      if(!boxesOverlap(box,lake.bounds))continue;
      const cuts=[0,1];
      for(let i=0;i<lake.points.length;i++){
        const c=lake.points[i],d=lake.points[(i+1)%lake.points.length];
        if(!boxesOverlap(box,bounds(c,d)))continue;
        const side=minus(d,c),den=cross(delta,side);
        if(Math.abs(den)<EPS)continue;
        const u=minus(c,a),t=cross(u,side)/den,v=cross(u,delta)/den;
        if(t>0&&t<1&&v>=0&&v<=1)cuts.push(t);
      }
      cuts.sort((x,y)=>x-y);
      for(let i=1;i<cuts.length;i++){
        if(cuts[i]-cuts[i-1]<EPS)continue;
        const middle=mix(a,b,(cuts[i]+cuts[i-1])/2);
        if(inLake(middle,lake) && !this.contains(middle))return false;
      }
    }
    return true;
  }
  canWalkStraight(a:Point,b:Point){
    if(!this.contains(a)||!this.contains(b)||!this.clearWater(a,b))return false;
    const count=Math.ceil(length(a,b)/STEP);
    for(let i=1;i<count;i++)if(!this.contains(mix(a,b,i/count)))return false;
    return true;
  }
  /** Small swept steps prevent crossing a gap at a low frame rate. Slide along the local curb. */
  move(from:Point,delta:Point){
    const amount=Math.hypot(delta.x,delta.z);
    if(amount<EPS)return from;
    const count=Math.ceil(amount/STEP),step={x:delta.x/count,z:delta.z/count};
    let current=from;
    for(let i=0;i<count;i++){
      const wish={x:current.x+step.x,z:current.z+step.z};
      if(this.canTravel(current,wish)){current=wish;continue;}
      let best=current,score=0;
      const tryStep=(next:Point)=>{
        const progress=dot(minus(next,current),step);
        if(progress>score+EPS && this.canTravel(current,next)){best=next;score=progress;}
      };
      tryStep({x:wish.x,z:current.z});tryStep({x:current.x,z:wish.z});
      // Retain the reachable fraction of the original diagonal instead of stopping before a curb.
      let low=0,high=1;
      for(let k=0;k<9;k++){
        const t=(low+high)/2;
        if(this.canTravel(current,mix(current,wish,t)))low=t;else high=t;
      }
      tryStep(mix(current,wish,low));
      for(const s of [...this.nearby(wish),...this.localAlleys(wish)]){
        const q=project(wish,s.a,s.b);
        if(q.distance>s.radius+STEP)continue;
        const t=Math.min(1,s.radius/(q.distance||1));
        tryStep(mix(q.point,wish,t));
      }
      for(const q of this.fixtures){
        const d=length(q,wish);if(d>=q.radius||d<EPS)continue;
        tryStep({x:q.x+(wish.x-q.x)*(q.radius+EPS)/d,z:q.z+(wish.z-q.z)*(q.radius+EPS)/d});
      }
      const lake=this.lakeAt(wish);
      if(lake){
        const {tangent}=this.bank(wish,lake),t=dot(step,tangent)/(dot(tangent,tangent)||1);
        tryStep({x:current.x+tangent.x*t,z:current.z+tangent.z*t});
      }
      if(length(best,current)<EPS)break;
      current=best;
    }
    return current;
  }
}
