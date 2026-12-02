// Bake the playable diorama from authored walking routes and public entrances.
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';

const config = JSON.parse(readFileSync(new URL('../data/play-layout.json', import.meta.url), 'utf8'));
const grammar = JSON.parse(readFileSync(new URL('../data/district-grammar.json', import.meta.url), 'utf8'));
const rounded = n => Number(n.toFixed(5));
const position = ([x,z]) => ({x,z});
const nodes = Object.entries(config.nodes).map(([id,coords]) => ({id,...position(coords)}));
const byId = new Map(nodes.map(n => [n.id,n]));
const node = id => {
  const p=byId.get(id);
  if(!p) throw Error('Unknown walking node '+id);
  return p;
};
const edges=[];
const pairs=new Set();
for(const way of config.ways){
  if(!grammar.districts[way.district]) throw Error('Unknown district '+way.district);
  const [surface,radius,sidewalkWidth]=config.profiles[way.profile];
  for(let i=1;i<way.via.length;i++){
    const a=node(way.via[i-1]), b=node(way.via[i]);
    const meters=rounded(Math.hypot(a.x-b.x,a.z-b.z)*config.metersPerUnit);
    const key=[a.id,b.id].sort().join('/');
    if(!meters || pairs.has(key)) throw Error('Ambiguous edge '+key);
    pairs.add(key);
    edges.push({a:a.id,b:b.id,meters,surface,radius,sidewalkWidth,district:way.district,name:way.name,...(way.crossing?{crossing:way.crossing}:{})});
  }
}
const sites=Object.entries(config.sites).map(([id,plan])=>{
  const {scale,apron,kind,district,arrival}=plan;
  const gate=node(arrival);
  let angle=plan.facing*Math.PI/180;
  const halfWidth=rounded(plan.width*scale), halfDepth=rounded(plan.depth*scale);
  const distance=plan.setback??halfDepth+apron+1.45;
  let x=gate.x-Math.sin(angle)*distance, z=gate.z-Math.cos(angle)*distance;
  if(plan.center) ({x,z}=position(plan.center));
  if(id==='ngoc-son'){
    const bridge=edges.find(e=>e.crossing==='jade'), bank=node(bridge.a), entry=node(bridge.b);
    const length=Math.hypot(bank.x-entry.x,bank.z-entry.z);
    const dx=(bank.x-entry.x)/length,dz=(bank.z-entry.z)/length;
    angle=-Math.atan2(dz,dx); x=entry.x-halfWidth*dx; z=entry.z-halfWidth*dz;
  }
  if(kind==='bridge'){
    const bridge=edges.find(e=>e.crossing==='iron'), a=node(bridge.a), b=node(bridge.b);
    angle=-Math.atan2(b.z-a.z,b.x-a.x);
  }
  const context=grammar.contexts[id];
  if(!grammar.rims[context]) throw Error('Missing precinct rules for '+id);
  return {id,arrival,district,x:rounded(x),z:rounded(z),kind,scale,angle:rounded(angle),halfWidth,halfDepth,apron,context};
});
const facts=readdirSync(new URL('../data/facts/',import.meta.url)).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5));
if(sites.length!==facts.length || facts.some(id=>!sites.some(s=>s.id===id))) throw Error('Passport and level inventory disagree');
for(const p of nodes){
  const degree=edges.filter(e=>e.a===p.id||e.b===p.id).length;
  if(!degree) throw Error('Unused node '+p.id);
  p.role=sites.some(s=>s.arrival===p.id)?'gate':degree>2?'junction':'bend';
  p.cues=(config.cues?.[p.id]??[...sites].sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)).slice(0,2).map(s=>s.id));
}
const waters=config.waters.map(w=>({id:w.id,points:w.outline.map(position),...(w.holes?{holes:w.holes.map(loop=>loop.map(position))}:{})}));
const openSpaces=config.openSpaces.map(s=>({id:s.id,kind:s.kind,points:s.outline.map(v=>{
  const {x,z}=typeof v==='string'?node(v):position(v);
  return {x,z};
})}));
const landmarks=sites.map(({id,arrival,district,x,z})=>({id,arrival,district,x,z}));
const directions=Object.entries(config.directions??{}).map(([origin,sign])=>{
  if(!pairs.has([origin,sign.via].sort().join('/'))||!facts.includes(sign.destination))throw Error('Invalid sign at '+origin);
  return {origin,...sign};
});
const world={directions,layoutVersion:config.revision,spawn:node(config.spawn).id,nodes,edges,sites,landmarks,waters,openSpaces};
writeFileSync(process.argv[2]??new URL('../data/play-world.json',import.meta.url),JSON.stringify(world)+'\n');
console.log(nodes.length+' walking nodes, '+edges.length+' connections, '+sites.length+' passport stops.');

