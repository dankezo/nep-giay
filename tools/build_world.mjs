import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const readJson = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const round = n => Math.round(n * 1000) / 1000;
const data = await readJson('data/raw/osm.geojson');
const settings = await readJson('data/world.overrides.json');
const rad = Math.PI / 180;
const latitudeScale = 6371008.8 * rad;
const longitudeScale = latitudeScale * Math.cos(settings.origin.lat * rad);
function project([lon, lat]) {
  return {x:(lon - settings.origin.lon) * longitudeScale / settings.metersPerUnit,
          z:(settings.origin.lat - lat) * latitudeScale / settings.metersPerUnit};
}
const euclidean = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
function meters(a,b) {
  const middleLat = ((a[1]+b[1])/2)*rad;
  return latitudeScale * Math.hypot((a[0]-b[0])*Math.cos(middleLat),a[1]-b[1]);
}

const coords = new Map();
const graph = new Map();
function insert(from,to,link) {
  if(!graph.has(from)) graph.set(from,new Map());
  if(!graph.get(from).has(to)) graph.get(from).set(to,link);
}
for(const f of data.features.filter(f => f.properties.kind === 'road')){
  const {nodes, name, osm, highway} = f.properties;
  const points = f.geometry.coordinates;
  if(points.length !== nodes.length) throw new Error('OSM node references and geometry disagree: '+osm);
  for(let i=0;i<nodes.length;i++){
    const id=nodes[i];
    if(!coords.has(id)) coords.set(id,project(points[i]));
    if(i===0 || id===nodes[i-1]) continue;
    const previous=nodes[i-1];
    const dist=meters(points[i-1],points[i]);
    if(dist<0.05)continue;
    const link={meters:dist,name,osm,highway};
    insert(id,previous,link);insert(previous,id,link);
  }
}

// Restrict snapping to the largest connected walkable component, excluding isolated courtyards.
const unseen = new Set(graph.keys());
let connected = [];
while(unseen.size){
  const first=unseen.values().next().value, queue=[first]; unseen.delete(first);
  for(let i=0;i<queue.length;i++){
    for(const id of graph.get(queue[i]).keys()) if(unseen.delete(id)) queue.push(id);
  }
  if(queue.length>connected.length)connected=queue;
}
function snap(input){
  const p=project(input);
  let best=null, distance=Infinity;
  for(const id of connected){
    const d=euclidean(p,coords.get(id));
    if(d<distance){best=id;distance=d;}
  }
  if(best===null || distance*settings.metersPerUnit>150)throw Error('No walkable street close to '+input);
  return best;
}
class MinHeap {
  entries=[];
  push(id,distance){
    const item={id,distance}; let at=this.entries.length;
    this.entries.push(item);
    while(at>0){
      const parent=(at-1)>>1;
      if(this.entries[parent].distance<=distance)break;
      this.entries[at]=this.entries[parent]; at=parent;
    }
    this.entries[at]=item;
  }
  pop(){
    const head=this.entries[0];const tail=this.entries.pop();
    if(!this.entries.length)return head;
    let at=0;
    while(at*2+1<this.entries.length){
      let child=at*2+1;
      if(child+1<this.entries.length && this.entries[child+1].distance<this.entries[child].distance)child++;
      if(this.entries[child].distance>=tail.distance)break;
      this.entries[at]=this.entries[child];at=child;
    }
    this.entries[at]=tail;return head;
  }
}
const used=new Map();
function retain(a,b){if(!used.has(a))used.set(a,new Set());used.get(a).add(b);}
function keepRoute(start,end,street){
  const cost=new Map([[start,0]]), prev=new Map(), q=new MinHeap();
  q.push(start,0);
  while(q.entries.length){
    const {id,distance}=q.pop();
    if(distance!==cost.get(id))continue;
    if(id===end)break;
    for(const [next,edge] of graph.get(id)){
      if(street && edge.name!==street)continue;
      const newDistance=distance+edge.meters;
      if(newDistance >= (cost.get(next)??Infinity))continue;
      cost.set(next,newDistance);prev.set(next,id);q.push(next,newDistance);
    }
  }
  if(!cost.has(end))throw Error('Disconnected path '+start+' to '+end+' '+(street??''));
  for(let n=end;n!==start;){
    const p=prev.get(n); retain(n,p);retain(p,n);n=p;
  }
}

const landmarks=[], keyNodes=new Map();
for(const site of settings.sites){
  const fact=await readJson('data/facts/'+site.id+'.json');
  const ll=site.object ?? [fact.coords.lon,fact.coords.lat];
  const p=project(ll), arrival=snap(site.routingAnchor??site.approach??ll);
  landmarks.push({id:site.id,x:round(p.x),z:round(p.z),arrival:String(arrival),district:site.district});
  keyNodes.set(site.id,arrival);
}
keyNodes.set('spawn',snap(settings.spawn));
for(const [key,location] of Object.entries(settings.waypoints)) keyNodes.set(key,snap(location));
for(const route of settings.links){
  for(let i=1;i<route.length;i++){
    const start=keyNodes.get(route[i-1]),end=keyNodes.get(route[i]);
    if(start===undefined||end===undefined) throw Error('Unknown route endpoint in '+route.join(' / '));
    keepRoute(start,end);
  }
}

// Preserve both ends of each civic boulevard. The shortest tourist itinerary
// alone only includes the few metres leading to a gate.
for(const [street,start,end] of settings.civicStreets)keepRoute(start,end,street);

// Keep the streets enclosing the market and both sides of the two through streets.
// Shortest paths alone terminate at the sight and discard these adjoining frontages.
for(const way of settings.frontageWays){
  const feature=data.features.find(f=>f.properties.osm===way);
  if(!feature)throw Error('Missing frontage in OSM extract: '+way);
  const ids=feature.properties.nodes;
  for(let i=1;i<ids.length;i++){
    if(!graph.get(ids[i-1])?.has(ids[i]))continue;
    retain(ids[i-1],ids[i]);retain(ids[i],ids[i-1]);
  }
}
// Preserve all retained junctions and entry points. Between them, replace gently curved chains
// with straight segments. Distance labels sum original OSM measurements along each chain.
function deviation(p,a,b) {
  const dx=b.x-a.x,dz=b.z-a.z,span=dx*dx+dz*dz;
  const t=span?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/span)):0;
  return Math.hypot(a.x+t*dx-p.x,a.z+t*dz-p.z);
}
function simplified(points,tolerance){
  const keep=new Set([0,points.length-1]);
  const stack=[[0,points.length-1]];
  while(stack.length){
    const [a,b]=stack.pop();let largest=tolerance,best=-1;
    for(let i=a+1;i<b;i++){
      const d=deviation(points[i],points[a],points[b]);
      if(d>largest){largest=d;best=i;}
    }
    if(best>=0){keep.add(best);stack.push([a,best],[best,b]);}
  }
  return [...keep].sort((a,b)=>a-b);
}
const terminals = new Set(keyNodes.values());
for(const [,a,b] of settings.civicStreets){terminals.add(a);terminals.add(b);}
// A change from a street to a footpath remains visible even on a straight chain.
const roadClass=e=>['path','footway','steps','pedestrian','cycleway'].includes(e.highway)?'walk':'road';
for(const [id,neighbours] of used){
 if(neighbours.size!==2)continue;
 const [a,b]=[...neighbours].map(n=>graph.get(id).get(n));
 if(roadClass(a)!==roadClass(b))terminals.add(id);
}
// Keep both surveyed ends of the red footbridge as distinct route nodes and preserve its name.
const redBridge=data.features.find(f=>f.properties.osm==='way/9566542');
if(!redBridge)throw Error('Missing Thê Húc bridge in the saved OSM extract');
for(const id of redBridge.properties.nodes)terminals.add(id);
for(const f of data.features.filter(f=>f.properties.name==='Cầu Long Biên'))for(const n of f.properties.nodes)if(used.has(n))terminals.add(n);
for(const [id,neighbors] of used)if(neighbors.size!==2)terminals.add(id);
const traversed=new Set(), edges=[], rendered=new Set();
const key=(a,b)=>a<b?a+'-'+b:b+'-'+a;
for(const start of [...terminals].sort((a,b)=>a-b)){
  for(const neighbor of used.get(start)??[]){
    if(traversed.has(key(start,neighbor)))continue;
    const chain=[start];let prev=start,now=neighbor;
    while(!traversed.has(key(prev,now))){
      traversed.add(key(prev,now));chain.push(now);
      if(terminals.has(now))break;
      const next=[...used.get(now)].find(n=>n!==prev);prev=now;now=next;
    }
    const cuts=simplified(chain.map(i=>coords.get(i)),settings.roadToleranceMeters/settings.metersPerUnit);
    for(let i=1;i<cuts.length;i++){
      const from=cuts[i-1],to=cuts[i],a=chain[from],b=chain[to];if(a===b)continue;
      let length=0;const labels=new Map();
      for(let j=from;j<to;j++){
        const e=graph.get(chain[j]).get(chain[j+1]);length+=e.meters;
        if(e.name)labels.set(e.name,(labels.get(e.name)??0)+e.meters);
      }
      const name=[...labels.keys()].sort((x,y)=>labels.get(y)-labels.get(x))[0]??'';
      edges.push({a:String(a),b:String(b),meters:round(length),surface:roadClass(graph.get(chain[from]).get(chain[from+1])),...(name?{name}:{})});
      rendered.add(a);rendered.add(b);
    }
  }
}
const nodes=[...rendered].sort((a,b)=>a-b).map(id=>({id:String(id),x:round(coords.get(id).x),z:round(coords.get(id).z)}));
// Short modeled pedestrian links, in metres from the surveyed road centre to the curb.
for(const site of settings.sites.filter(s=>s.pavementOffsetMeters)){
 const model=landmarks.find(l=>l.id===site.id),road=nodes.find(n=>n.id===model.arrival);
 const [east,south]=site.pavementOffsetMeters,id='pavement/'+site.id;
 nodes.push({id,x:round(road.x+east/settings.metersPerUnit),z:round(road.z+south/settings.metersPerUnit)});
 edges.push({a:road.id,b:id,meters:round(Math.hypot(east,south)),crossing:'access'});
 model.arrival=id;
}
// The viewpoint on Long Biên lies between surveyed nodes of the iron span.
// Split at the projection onto that way; lengths continue to sum to the measured edge.
for(const site of settings.sites.filter(s=>s.approachOnWay)){
 const model=landmarks.find(l=>l.id===site.id),target=project(site.approach);
 const way=data.features.find(f=>f.properties.osm===site.approachOnWay);
 const ids=new Set(way.properties.nodes.map(String)),byId=new Map(nodes.map(n=>[n.id,n]));
 let best=null;
 for(const [i,e] of edges.entries()){
  if(!ids.has(e.a)||!ids.has(e.b))continue;
  e.crossing='iron';
  const a=byId.get(e.a),b=byId.get(e.b),dx=b.x-a.x,dz=b.z-a.z;
  const t=Math.min(1,Math.max(0,((target.x-a.x)*dx+(target.z-a.z)*dz)/(dx*dx+dz*dz)));
  const p={x:round(a.x+dx*t),z:round(a.z+dz*t)},delta=euclidean(p,target);
  if(!best||delta<best.delta)best={i,e,p,t,delta};
 }
 if(!best)throw Error('No measured span for '+site.id);
 const {i,e,p,t}=best;
 if(t===0||t===1){model.arrival=t===0?e.a:e.b;continue;}
 const id='approach/'+site.id,meters=round(e.meters*t);
 nodes.push({...p,id});edges.splice(i,1,{...e,b:id,meters},{...e,a:id,meters:round(e.meters-meters)});model.arrival=id;
}
const waterNames={'Hồ Hoàn Kiếm':'hoan-kiem','Hồ Gươm':'hoan-kiem','Hoan Kiem Lake':'hoan-kiem','Hồ Tây':'ho-tay','West Lake':'ho-tay','Hồ Trúc Bạch':'truc-bach','Truc Bach Lake':'truc-bach'};
const lakes=new Map();
for(const f of data.features.filter(f=>f.properties.kind==='water')){
  const id=waterNames[f.properties.name];
  if(!id)continue;
  const points=f.geometry.coordinates[0].map(project);
  if((lakes.get(id)?.length??0)<points.length)lakes.set(id,points);
}
const waters=[...lakes].map(([id,points])=>{
  const unique=points.slice(0,-1);
  // Split the closed ring at its most distant point before applying line simplification.
  let pivot=0;for(let i=1;i<unique.length;i++)if(euclidean(unique[i],unique[0])>euclidean(unique[pivot],unique[0]))pivot=i;
  const half1=unique.slice(0,pivot+1),half2=[...unique.slice(pivot),unique[0]];
  const tolerance=(id==='hoan-kiem'?2:8)/settings.metersPerUnit;
  const ring=[...simplified(half1,tolerance).slice(0,-1).map(i=>half1[i]), ...simplified(half2,tolerance).slice(0,-1).map(i=>half2[i])];
  return {id,points:ring.map(p=>({x:round(p.x),z:round(p.z)}))};
});
if(!lakes.has('hoan-kiem')||!lakes.has('ho-tay'))throw Error('Missing one of the two principal lakes');
const river=await readJson('data/raw/song-hong.json');
for(const [i,polygon] of river.entries()){
 const points=polygon.outer.slice(0,-1).map(project).map(p=>({x:round(p.x),z:round(p.z)}));
 const holes=polygon.holes.map(h=>h.slice(0,-1).map(project).map(p=>({x:round(p.x),z:round(p.z)})));
 waters.push({id:'song-hong-'+i,points,...(holes.length?{holes}:{})});
}
const world={nodes,edges,landmarks,spawn:String(keyNodes.get('spawn')),waters};
const reachable=new Set([world.spawn]), adjacent=new Map(nodes.map(n=>[n.id,[]]));
for(const edge of edges){adjacent.get(edge.a).push(edge.b);adjacent.get(edge.b).push(edge.a);}
for(const id of reachable)for(const next of adjacent.get(id))reachable.add(next);
if(reachable.size!==nodes.length||landmarks.some(l=>!reachable.has(l.arrival)))throw Error('Disconnected compressed world');
const contents=JSON.stringify(world)+'\n';
if(process.argv[2])await writeFile(process.argv[2],contents);
else{
  await writeFile(fileURLToPath(new URL('data/world.json',root)),contents);
  await writeFile(fileURLToPath(new URL('public/licenses/world.json',root)),contents);
}
console.log(`${nodes.length} nodes, ${edges.length} edges, ${landmarks.length} reachable landmarks, ${waters.length} water polygons.`);
