import type {Point,Site,World} from './contract';
export type {Site} from './contract';

// Half extents in unscaled model space. +z is the public face of the building.
// Azimuth is clockwise from map south towards east. Aprons are playable display units.
type Plan = [Site['kind'],number,number,number,number,number];
const plans:Record<string,Plan>={
 'pho-duong-tau':['court',1,7.0,1.85,142,2.95],
 'thap-rua':['island',.98,2.30,1.53,-16,0], 'ngoc-son':['island',1.42,1.95,1.42,0,0],
 'nha-tho-lon':['court',2.01,1.72,2.42,110,2.45], 'nha-hat-lon':['court',1.90,2.08,1.30,-111,2.20],
 'hang-dao':['street',1.52,1.42,.70,103,0], 'dong-xuan':['court',1.94,1.80,1.0,-81,3.1],
 'o-quan-chuong':['gate',1.73,1.40,.80,100,0], 'long-bien':['bridge',1.45,2.36,.56,0,0],
 'doan-mon':['court',1.86,1.89,.94,-11,3.6], 'van-mieu':['court',1.58,1.33,1.17,-12,5.45],
 'chua-mot-cot':['court',1.52,1.69,1.80,80,2.85], 'ba-dinh':['court',2.12,2.90,1.17,80,3.65],
 'hoa-lo':['court',1.93,2.44,1.56,23,1.0], 'tran-quoc':['shore',1.48,1.46,1.15,92,2.7],
 'phu-tay-ho':['shore',1.57,1.78,1.20,140,3.1], 'my-thuat':['court',1.66,2.02,1.12,-12,3.1],
 'lich-su':['court',1.77,2.12,1.12,-84,4.1], 'cot-co':['court',1.69,1.16,1.18,24,3.1]
};
// Surveyed arrival nodes stay on the walking graph. Each offset seats the facade
// inside its block, with the public face toward the adjoining street.
const streetFronts:Record<string,readonly [number,number,number]>={
 'pho-duong-tau':[-8.398,-1.853,77.554],
 'dong-xuan':[6.885,-3.195,-65.106],
 'doan-mon':[1.316,-6.772,-11.0],
 'van-mieu':[-2.12,-10.6,11.31],
 'chua-mot-cot':[-7.028,-1.239,80.0],
 'hoa-lo':[-6.044,4.556,132.031],
 'my-thuat':[1.827,-8.819,-0.056],
 'lich-su':[8.585,-0.902,-84.0],
 'cot-co':[4.805,-10.161,-8.585],
};
export function groundCoordinates(s:Site,x:number,z:number):Point{
 const c=Math.cos(s.angle),t=Math.sin(s.angle);return {x:s.x+x*c+z*t,z:s.z-x*t+z*c};
}
export function cathedralStatue(s:Site){return {z:s.halfDepth+s.apron*.79,radius:.46};}
export function localCoordinates(s:Site,p:Point):Point{
 const c=Math.cos(s.angle),t=Math.sin(s.angle),x=p.x-s.x,z=p.z-s.z;return {x:x*c-z*t,z:x*t+z*c};
}
export function onParcel(s:Site,p:Point,pad=0,includeApron=false){
 const q=localCoordinates(s,p);return Math.abs(q.x)<s.halfWidth+pad && q.z> -s.halfDepth-pad && q.z<s.halfDepth+pad+(includeApron?s.apron:0);
}
// Give the closely spaced French Quarter blocks room for two sidewalks and real
// frontages. The southern end of the lake stays fixed. In the Tràng Tiền blocks
// the same enlargement applies on both axes, preserving bearings.
function frenchQuarter(p:Point):Point{
 const east=Math.max(0,p.x-5),south=Math.max(0,p.z-10.9);
 const t=Math.min(1,south/2.4),u=Math.min(1,east/2.4);
 return {x:p.x+2.5*Math.min(east,41)*t,z:p.z+2.5*Math.min(south,23)*u};
}
// Open the blocks inland of Lê Thái Tổ. Both coordinates stay fixed on the
// promenade. Around Nhà Thờ use the same scale in both directions, so the
// church, its square and the adjoining streets keep their surveyed bearings.
function cathedralQuarter(p:Point):Point{
 const along=p.z+5.3;
 const fade=(v:number,inner:number,outer:number)=>Math.min(1,Math.max(0,(outer-v)/(outer-inner)));
 const west=-6.6-p.x;
 const inset=17*(1-fade(Math.abs(along),15,32))*fade(west,4,17);
 const inland=west-inset;
 if(inland<=0)return p;
 const spread=2.85;
 // Beyond the last block apply a rigid translation. Tapering this offset
 // back to zero would squeeze streets against monuments farther west.
 const x=p.x-spread*Math.min(inland,17);
 const stretch=Math.min(1,(-6.6-x)/12);
 const z=p.z+spread*Math.max(-7,Math.min(7,along))*stretch*fade(-6.6-x,66,87);
 return {x,z};
}
export function jadeAxis(world:World){
 const edge=world.edges.find(e=>world.layoutVersion?e.crossing==='jade':e.name==='Cầu Thê Húc');if(!edge)return null;
 const a=world.nodes.find(n=>n.id===edge.a)!,b=world.nodes.find(n=>n.id===edge.b)!;
 const bank=a.x>b.x?a:b,gate=a.x>b.x?b:a,L=Math.hypot(bank.x-gate.x,bank.z-gate.z);
 const dx=(bank.x-gate.x)/L,dz=(bank.z-gate.z)/L,scale=plans['ngoc-son'][1];
 // The graph continues to the junction. Only the part over the lake is timber.
 const rim=world.waters.find(w=>w.id==='hoan-kiem')?.points??[];
 let shore=L;
 for(let i=0;i<rim.length;i++){
  const p=rim[i],q=rim[(i+1)%rim.length],ex=q.x-p.x,ez=q.z-p.z,det=dx*ez-dz*ex;
  if(Math.abs(det)<1e-7)continue;
  const px=p.x-gate.x,pz=p.z-gate.z,u=(px*ez-pz*ex)/det,v=(px*dz-pz*dx)/det;
  if(u>.05&&u<=L&&v>=0&&v<=1)shore=Math.min(shore,u);
 }
 const mound=(u:number,side:number)=>({x:gate.x+dx*(shore+u)-dz*side,z:gate.z+dz*(shore+u)+dx*side,radius:.76});
 let tower=mound(.97,-1.60);
 if(!world.layoutVersion){
  const nodes=new Map(world.nodes.map(n=>[n.id,n]));
  const roads=world.edges.filter(e=>e!==edge).map(e=>[nodes.get(e.a)!,nodes.get(e.b)!]);
  const pockets=[1,1.8,2.7,3.6,4.5].flatMap(u=>[-1.6,1.6,-2.5,2.5,-3.4,3.4].map(side=>mound(u,side)));
  tower=pockets.find(p=>roads.every(([n,q])=>{
   const x=q.x-n.x,z=q.z-n.z,t=Math.max(0,Math.min(1,((p.x-n.x)*x+(p.z-n.z)*z)/(x*x+z*z||1)));
   return Math.hypot(p.x-n.x-t*x,p.z-n.z-t*z)>p.radius+.46;
  }))??tower;
 }
 const arch=world.layoutVersion&&L-shore>2?[-1,1].map(sign=>({
   x:gate.x+dx*(shore+.58)-dz*sign*.79,z:gate.z+dz*(shore+.58)+dx*sign*.79,radius:.17
 })): [];
 const adjacent=world.edges.filter(e=>e!==edge&&e.radius&&(e.a===bank.id||e.b===bank.id)).map(e=>({
  end:world.nodes.find(n=>n.id===(e.a===bank.id?e.b:e.a))!,radius:e.radius!
 }));
 // Meet the near edge of the public paving. The route node itself is in the middle of that walk.
 let paving=L;
 if(adjacent.length){
  let lo=shore,hi=L;
  for(let i=0;i<16;i++){
   const mid=(lo+hi)/2,x=gate.x+dx*mid-bank.x,z=gate.z+dz*mid-bank.z;
   const tiled=adjacent.some(({end,radius})=>{
    const ex=end.x-bank.x,ez=end.z-bank.z,t=Math.max(0,Math.min(1,(x*ex+z*ez)/(ex*ex+ez*ez||1)));
    return Math.hypot(x-t*ex,z-t*ez)<=radius;
   });
   if(tiled)hi=mid;else lo=mid;
  }
  paving=Math.min(L,hi+.12);
 }
 return {bank,gate,L,shore,paving,tower,arch,dx,dz,scale,center:{x:gate.x-1.95*scale*dx,z:gate.z-1.95*scale*dz},angle:-Math.atan2(dz,dx)};
}
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
// Test the open interior; travel along the boundary is allowed.
function clips(a:Point,b:Point,w:number,d:number){
 let lo=0,hi=1;
 for(const [start,delta,lim] of [[a.x,b.x-a.x,w-.0001],[a.z,b.z-a.z,d-.0001]]){
  if(Math.abs(delta)<1e-8){if(Math.abs(start)>=lim)return false;continue;}
  const u=(-lim-start)/delta,v=(lim-start)/delta;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
  if(lo>=hi)return false;
 }return true;
}
function outside(q:Point,w:number,d:number){
 if(Math.abs(q.x)>=w||Math.abs(q.z)>=d)return q;
 return w-Math.abs(q.x)<d-Math.abs(q.z)?{x:(Math.sign(q.x)||1)*w,z:q.z}:{x:q.x,z:(Math.sign(q.z)||1)*d};
}
function bypass(a:Point,b:Point,s:Site,margin:number):Point[]{
 const p=localCoordinates(s,a),q=localCoordinates(s,b),w=s.halfWidth+margin,d=s.halfDepth+margin;
 if(!clips(p,q,w,d))return [];
 const corners=[{x:-w,z:-d},{x:w,z:-d},{x:w,z:d},{x:-w,z:d}];
 let best=Infinity,result:Point[]=[];
 for(const [i,c] of corners.entries()){
  if(clips(p,c,w,d))continue;
  for(const step of [-1,1]){const chain=[c];let sum=distance(p,c);
   for(let k=0;k<4;k++){const tail=chain[chain.length-1],len=sum+distance(tail,q);
    if(len<best&&!clips(tail,q,w,d)){best=len;result=chain.slice();}
    const next=corners[(i+(k+1)*step+8)%4];sum+=distance(tail,next);chain.push(next);
   }
  }
 }return result.map(v=>groundCoordinates(s,v.x,v.z));
}
export function composeDistricts(source:World):World{
 if(source.sites)return source;
 const world:World={...source,nodes:source.nodes.map(n=>({...n,survey:{x:n.x,z:n.z}})),edges:source.edges.map(e=>({...e})),landmarks:source.landmarks.map(l=>({...l}))};
 const nodes=new Map(world.nodes.map(n=>[n.id,n]));
 // Open the block between Hàng Đào and Đinh Liệt for two facing rows of real shop lots.
 // The cross street and its junctions move continuously with the block.
 const expandQuarter=(p:Point)=>{
  const east=p.x-(-5.96+(p.z+28.57)*.34),fadeZ=Math.max(0,Math.min(1,(-22.3-p.z)/4.5,(p.z+44)/7));
  const local=Math.max(0,Math.min(1,(east-.45)/3.1,(20-east)/9));
  const base=cathedralQuarter(frenchQuarter({x:p.x+5.2*fadeZ*local,z:p.z}));
  // One scale for the entire market block, including Hàng Chiếu and the east gate.
  // Blend out over adjoining streets before the lake and the Long Biên ramp.
  const falloff=(distance:number,inner:number,outer:number)=>Math.max(0,Math.min(1,(outer-distance)/(outer-inner)));
  const weight=falloff(Math.abs(p.x+11),12,42)*falloff(Math.abs(p.z+56),7,22);
  // Stretch the western blocks monotonically. Tapering an offset back to zero
  // here reverses the order of short streets between the citadel and Ba Đình.
  const west=Math.max(0,Math.min(48,-p.x-53));
  const civicZ=Math.min(1,west/11)*Math.max(-23,Math.min(22,p.z+42));
  return {x:base.x+(2*(p.x+11)-15-base.x)*weight-1.55*west,
          z:base.z+(2*(p.z+56)-57-base.z)*weight+.76*civicZ};
 };
 for(const n of world.nodes)Object.assign(n,expandQuarter(n));
 // Keep the real road node on the continuous carriageway. Only the short walk to
 // the entrance is widened to the visible pavement of the scale model.
 for(const link of world.edges.filter(e=>e.crossing==='access')){
  const road=nodes.get(link.a)!,entry=nodes.get(link.b)!;
  const before=nodes.get(world.edges.find(e=>e.b===road.id&&e.crossing!=='access')?.a??'');
  const next=nodes.get(world.edges.find(e=>e.a===road.id&&e.crossing!=='access')?.b??'');
  const neighbor=before??next;
  if(!neighbor)continue;
  const len=distance(road,neighbor),nx=(neighbor.z-road.z)/len,nz=(road.x-neighbor.x)/len;
  const side=Math.sign(nx*(entry.survey!.x-road.survey!.x)+nz*(entry.survey!.z-road.survey!.z));
  Object.assign(entry,{x:road.x+nx*side*2.46,z:road.z+nz*side*2.46});
 }
 world.waters=world.waters.map(w=>({...w,points:w.points.map(expandQuarter),holes:w.holes?.map(h=>h.map(expandQuarter))}));
 const first=jadeAxis(world);
 if(first){
  first.gate.x-=first.dx*.93;first.gate.z-=first.dz*.93;
  const inside=nodes.get(world.landmarks.find(l=>l.id==='ngoc-son')!.arrival)!;
  // The last surveyed edge ends inside the courtyard, beyond the eastern gate.
  if(inside!==first.gate){inside.x=first.gate.x-first.dx*1.44-first.dz*.10;inside.z=first.gate.z-first.dz*1.44+first.dx*.10;}
 }
 const island=jadeAxis(world);
 const plots:Site[]=[];
 for(const l of world.landmarks){
  const spec=plans[l.id];if(!spec)continue;
  const [kind,scale,w,d,degrees,apron]=spec,angle=degrees*Math.PI/180,gate=nodes.get(l.arrival)!;
  const s:Site={...l,kind,angle,scale,halfWidth:w*scale,halfDepth:d*scale,apron};
  if(l.id==='nha-hat-lon'||l.id==='nha-tho-lon'||l.id==='dong-xuan'){
   const center=expandQuarter(l);
   Object.assign(s,center,{angle:Math.atan2(gate.x-center.x,gate.z-center.z)});
  }else if(l.id==='ba-dinh'){
   const edge=world.edges.find(e=>e.name==='Đường Hùng Vương'&&(e.a===gate.id||e.b===gate.id));
   const tangent=edge&&nodes.get(edge.a===gate.id?edge.b:edge.a);
   const bearing=tangent?Math.atan2(tangent.z-gate.z,gate.x-tangent.x):angle;
   s.angle=Math.sin(bearing)>0?bearing:bearing+Math.PI;
   const setback=s.halfDepth+s.apron+2.8;
   Object.assign(s,groundCoordinates({...s,x:gate.x,z:gate.z},0,-setback));
  }else if(l.id==='pho-duong-tau'){
   const link=world.edges.find(e=>e.crossing==='access'&&e.b===l.arrival)!;
   const road=nodes.get(link.a)!;
   const angle=Math.atan2(road.x-gate.x,road.z-gate.z);
   Object.assign(s,{x:gate.x-Math.sin(angle)*(s.halfDepth+s.apron+.45),z:gate.z-Math.cos(angle)*(s.halfDepth+s.apron+.45),angle});
  }else if(l.id==='ngoc-son'&&island)Object.assign(s,island.center,{angle:island.angle});
  else if(kind==='court'&&streetFronts[l.id]){
   const [x,z,bearing]=streetFronts[l.id];s.x=gate.x+x;s.z=gate.z+z;s.angle=bearing*Math.PI/180;
  }else if(kind==='court'||kind==='shore'){
   const depth=s.halfDepth+apron;
   s.x=gate.x-Math.sin(angle)*depth;s.z=gate.z-Math.cos(angle)*depth;
  }else if(kind==='gate')Object.assign(s,{x:gate.x,z:gate.z});
  else if(kind==='street'){s.x=gate.x-4.5;s.z=gate.z+.8;}
  plots.push(s);l.x=s.x;l.z=s.z;
 }
 world.sites=plots;
 // Reserve the full square and its border at the great public forecourts.
 const solid=plots.filter(s=>s.kind==='court').map(s=>{
  if(!['van-mieu','ba-dinh','pho-duong-tau'].includes(s.id))return s;
  const mid=groundCoordinates(s,0,s.apron/2);
  return {...s,...mid,halfDepth:s.halfDepth+s.apron/2};
 }),margin=2.25;
 for(const n of world.nodes)for(const s of solid){
  if(n.id===s.arrival||world.edges.some(e=>e.crossing==='access'&&e.b===s.arrival&&e.a===n.id))continue;
  const p=localCoordinates(s,n),q=outside(p,s.halfWidth+margin,s.halfDepth+margin);
  if(q!==p)Object.assign(n,groundCoordinates(s,q.x,q.z));
 }
 const streets:World['edges']=[];
 for(const edge of world.edges){
  const a=nodes.get(edge.a)!,b=nodes.get(edge.b)!;let points:Point[]=[a,b];
  const arch=plots.find(s=>s.kind==='gate'&&(s.arrival===a.id||s.arrival===b.id));
  if(arch){
   const start=a.id===arch.arrival,other=start?b:a,local=localCoordinates(arch,other);
   const mouth=groundCoordinates(arch,0,Math.sign(local.z||1)*(arch.halfDepth+.56));
   if(Math.abs(local.x)>.26&&distance(mouth,other)>.08)points=[a,mouth,b];
  }
  for(const s of solid){
   const path:Point[]=[points[0]];
   for(let i=1;i<points.length;i++)path.push(...bypass(points[i-1],points[i],s,margin),points[i]);
   points=path;
  }
  const chain=points.filter((p,i)=>i===0||distance(p,points[i-1])>.0001||i===points.length-1);
  if(chain.length===2){streets.push(edge);continue;}
  const spans=chain.slice(1).map((p,i)=>distance(p,chain[i])),length=spans.reduce((a,b)=>a+b,0);
  let prev=a.id,walked=0;
  for(let i=1;i<chain.length;i++){
   const id=i===chain.length-1?b.id:'bend/'+a.id+'/'+b.id+'/'+i;
   walked+=spans[i-1];
   if(id!==b.id){
    const t=walked/length,start=a.survey!,end=b.survey!;
    world.nodes.push({...chain[i],id,survey:{x:start.x+(end.x-start.x)*t,z:start.z+(end.z-start.z)*t}});
   }
   streets.push({...edge,a:prev,b:id,meters:edge.meters*spans[i-1]/length});prev=id;
  }
 }world.edges=streets;return world;
}
