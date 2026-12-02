import {portrait,jacketPrint} from './figure-print';
import * as THREE from 'three';
import {civicEstates,inCivicGround} from '../../render/civic-grounds';
import type {Point, StreetSurface, World} from '../../render/contract';
import {Card, ink, rng, skin} from './paper';
import {bicycle} from './pieces';

type SceneKind='tickets'|'baskets'|'shuttle'|'tea'|'flowers';
type Address=Point & {kind:SceneKind;rotation:number;phase:number;stride:number};
type Activity={kind:SceneKind;group:THREE.Group;head:THREE.Object3D;animate:(t:number,gait?:number)=>void};
const PI=Math.PI, TAU=2*PI;
const dress={tickets:'#8e5260',baskets:'#496c5f',tea:'#5d7284',first:'#c7883e',second:'#528690',flowers:'#ac6d4e'};
const hair='#443428',face='#cc9875',trouser='#424c52',bamboo='#b08b51';
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
const distanceToSegment=(p:Point,a:Point,b:Point)=>{
 const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);
};

function hat(card:Card){
 card.cyl(0,.953,0,.006,.214,.150,'#e8cc92',24);
 card.cyl(0,.879,0,.217,.205,.014,'#9d784d',24);
 for(let i=0;i<9;i++){
  const a=i*TAU/9;
  card.beam([.181*Math.cos(a),.899,.181*Math.sin(a)],[.025*Math.cos(a),1.015,.025*Math.sin(a)],.004,'#c1a06c');
 }
 for(const s of [-1,1])card.beam([s*.12,.884,.03],[s*.026,.735,.052],.010,'#a95c61');
}
function shoe(m:Card,x:number,z:number){
 m.cyl(x,.036,z+.024,.058,.062,.053,'#403b36',8,1.46);
 m.box(x,.055,z+.040,.088,.026,.058,'#74583e',0,-.18);
}
function adult(coat:string,mode:'seller'|'carrier'|'seated'|'florist'){
 const m=new Card(),sitting=mode==='seated',hip=sitting?.274:.437;
 if(mode!=='seller'&&mode!=='carrier')for(const side of [-1,1]){
  const x=side*.073, knee=sitting?.13:side*.024;
  m.beam([x,hip+.015,-.012],[x,hip*.52,knee],.097,trouser,.101);
  m.beam([x,hip*.52,knee],[x,.067,knee+.022],.079,trouser,.082);
  shoe(m,x,knee+.019);
 }
 const dy=hip-.437;
 m.cyl(0,.483+dy,0,.114,.153,.188,coat,12,.74);
 m.cyl(0,.622+dy,-.003,.137,.125,.165,coat,12,.78);
 m.cyl(0,.721+dy,.012,.048,.055,.089,face,9,.87);
 const haircut=mode==='seller'?'bun':mode==='seated'?'elder':mode==='carrier'?'crop':'bob';
 portrait(m,0,.804+dy,.009,.084,.096,.071,face,haircut,mode==='seated');
 jacketPrint(m,.625+dy,.106,.104,coat,mode==='florist'?'scarf':mode==='seller'?'pocket':'lapel');
 for(let i=0;i<3;i++)m.box(-.013,.585+dy-i*.050,.107,.015,.015,.009,'#e2cdaa');
 if(mode==='carrier'||mode==='florist')hat(m);
 else{
  m.cyl(0,.844+dy,-.101,.044,.059,.094,mode==='seller'?'#60514a':hair,10,.97);
  if(mode==='seller'){
   m.box(0,.872,0,.156,.019,.090,'#b87969',0,.04);
   m.beam([-.106,.688,-.022],[.109,.462,.075],.027,'#5e4838',.015);
   m.box(.133,.412,.002,.151,.175,.109,'#3e6760',skin.wood,0,-.18,-.07);
   m.box(.135,.440,.059,.146,.070,.017,'#69857b',0,0,-.18,-.07);
   m.box(.135,.418,.073,.027,.021,.010,'#c0a86c');
  }
 }
 // The far hand keeps an elbow crease and a visible cuff, even front-on.
 m.beam([-.110,.664+dy,.005],[-.156,.522+dy,.029],.078,coat);
 m.beam([-.156,.522+dy,.029],[-.118,.453+dy,.116],.056,coat);
 m.cyl(-.116,.437+dy,.125,.031,.022,.055,face,7);
 return m;
}
function offeringArm(type:'tickets'|'tea'|'flowers'){
 const m=new Card(),coat=dress[type];
 m.beam([0,0,0],[.052,-.142,.024],.077,coat);
 m.beam([.052,-.142,.024],[.037,-.073,.174],.057,coat);
 m.cyl(.036,-.063,.179,.031,.025,.059,face,8);
 if(type==='tickets'){
  // Four overlapping printed slips fan out from a single pinched corner.
  for(let i=0;i<4;i++){
   const a=(i-1.5)*.135,x=.032+.062*Math.sin(a),y=.003+.068*Math.cos(a),z=.185+i*.004;
   m.box(x,y,z,.097,.155,.006,'#f6dfac',0,0,0,-a);
   m.box(x+.048*Math.sin(a),y+.048*Math.cos(a),z+.005,.089,.033,.004,'#ba4f48',0,0,0,-a);
   m.box(x-.024*Math.sin(a),y-.024*Math.cos(a),z+.006,.072,.010,.003,'#477878',0,0,0,-a);
   for(let digit=0;digit<4;digit++){const dx=(digit-1.5)*.014;
    m.box(x+dx*Math.cos(a),y-dx*Math.sin(a),z+.006,.008,.018,.003,'#644c46',0,0,0,-a);}
  }
 }else if(type==='tea'){
  m.cyl(.039,-.026,.184,.044,.030,.065,'#f4dfb8',10);m.cyl(.039,.006,.184,.029,.030,.005,'#9f7050',10);
 }else m.leaf(.04,-.04,.175,.042,.121,'#83984d',.44,-.14);
 return m;
}
function lotus(m:Card,x:number,y:number,z:number,pink:string,size=.075){
 m.beam([x,y-.155,z],[x+.002,y,z],.008,'#657a40');
 for(let j=0;j<5;j++){const a=j*TAU/5;m.leaf(x+.009*Math.cos(a),y,z+.009*Math.sin(a),size*.68,size,pink,a,.51);}
 m.cyl(x,y+.033,z,.021,.015,.028,'#d9ae59',7);
}
function produce(m:Card,x:number,y:number,z:number,flowers:boolean){
 m.cyl(x,y,z,.218,.164,.112,'#ab8050',15,.75);
 m.cyl(x,y+.051,z,.224,.222,.018,'#d3b582',15,.75);
 m.cyl(x,y-.020,z,.198,.195,.012,'#dbbd82',15,.75);
 const r=rng(flowers?597:319);
 for(let j=0;j<19;j++){
  const a=j*2.399,rad=Math.sqrt(j/19)*.183,xx=x+rad*Math.cos(a),zz=z+rad*.69*Math.sin(a);
  if(flowers){
   if(j%3===0)lotus(m,xx,y+.154+r()*.07,zz,['#b9667e','#d8929b','#c47388'][j%3],.058+r()*.024);
   else m.leaf(xx,y+.049,zz,.052,.10+r()*.056,['#728544','#91a359'][j%2],a,(r()-.5)*1.2);
  }else{
   m.cyl(xx,y+.065+(1-rad/.20)*.023,zz,.039,.041,.053,['#d88438','#dba149','#cb7739','#a2a05b'][j%4],9);
   if(j%4===0)m.leaf(xx,y+.091,zz,.025,.049,'#708347',a,.85);
  }
 }
}
function shoulderBaskets(){
 const m=new Card();m.beam([-.61,-.048,0],[0,0,0],.026,bamboo,.033);m.beam([0,0,0],[.61,-.048,0],.026,bamboo,.033);
 for(const side of [-1,1]){
  const x=side*.579;
  for(const sign of [-1,1]){
   m.beam([x,-.049,0],[x+sign*.165,-.416,.064],.011,'#8d724d');
   m.beam([x,-.049,0],[x+sign*.165,-.416,-.063],.011,'#a48b63');
  }
  produce(m,x,-.432,0,side===1);
 }
 m.beam([.09,-.058,.035],[.143,-.178,.039],.072,dress.baskets);
 m.beam([.143,-.178,.039],[.195,-.027,.046],.052,dress.baskets);
 m.cyl(.198,-.020,.040,.030,.024,.050,face,8);
 return m;
}
function stool(m:Card,x:number,z:number,color:string){
 m.box(x,.179,z,.218,.042,.204,color);
 for(const a of [-1,1])for(const b of [-1,1]){
  m.beam([x+.068*a,.160,z+.067*b],[x+.091*a,.012,z+.084*b],.028,color);
 }
}
function teashop(){
 const m=new Card();
 for(const [x,z] of [[-.38,.04],[.47,.08],[.35,-.31]])stool(m,x,z,ink.teal);
 const tx=.085,tz=.03;
 for(const x of [-.17,.17])for(const z of [-.12,.12])m.box(tx+x,.122,tz+z,.038,.244,.038,'#6a704e');
 m.box(tx,.257,tz,.464,.052,.348,'#957748',skin.wood);
 m.cyl(tx-.07,.295,tz,.099,.097,.015,'#bfa87a',12);
 m.cyl(tx-.07,.349,tz,.065,.078,.101,'#cabfa4',12);
 m.cyl(tx-.07,.412,tz,.039,.061,.019,'#586f70',10);
 m.cyl(tx-.07,.435,tz,.014,.017,.029,'#9e8060',7);
 m.beam([tx-.119,.352,tz],[tx-.175,.398,tz],.026,'#c2b89e');
 for(const [xx,zz] of [[.08,.08],[.14,-.045],[.04,-.082]]){
  m.cyl(tx+xx,.314,tz+zz,.030,.023,.048,'#f0dbaf',9);m.cyl(tx+xx,.339,tz+zz,.024,.024,.004,'#9e7543',9);
 }
 return m;
}
function schoolchild(second:boolean){
 const m=new Card(),top=second?dress.second:dress.first;
 m.cyl(0,.375,0,.091,.112,.185,top,10,.77);
 m.box(0,.435,.061,.116,.054,.02,'#ecddbd',0,.04);
 m.cyl(0,.482,0,.036,.043,.063,face,8,.84);portrait(m,0,.550,.006,.070,.076,.053,face,second?'bob':'fringe');
 jacketPrint(m,.407,.080,.072,top,second?'scarf':'pocket');
 if(second)for(const sign of [-1,1]){
  m.cyl(sign*.080,.561,-.025,.031,.024,.073,hair,8);m.cyl(sign*.077,.580,-.026,.028,.028,.012,'#b34f43',7);
 }else{m.box(0,.597,.047,.127,.020,.071,'#bb6743',0,.10);m.cyl(0,.622,0,.040,.073,.053,'#b8633e',9);}
 for(const side of [-1,1]){
  m.box(side*.102,.383,.007,.038,.022,.056,'#ded4ae',0,0,0,-side*.55);
  m.beam([side*.088,.428,0],[side*.162,.337,.018],.046,top);
  m.beam([side*.162,.337,.018],[side*.184,.37,.077],.032,face);
 }
 m.cyl(0,.279,0,.098,.101,.085,second?'#394e5a':'#555a4a',8,.79);
 m.beam([-.046,.248,0],[-.055,.06,.016],.042,face);m.box(-.057,.039,.032,.072,.048,.104,'#e0c6a5');
 return m;
}
function kickingLeg(){
 const m=new Card();m.beam([0,0,0],[.012,-.091,.007],.049,'#b98a65');
 m.beam([.012,-.091,.007],[.019,-.190,.018],.041,face);
 m.box(.019,-.204,.031,.066,.048,.107,'#e1c5a2');return m;
}
function shuttlecock(){
 const m=new Card();m.cyl(0,0,0,.033,.042,.035,'#ab5240',9);
 for(let i=0;i<3;i++){const a=i*TAU/3;
  m.leaf(.011*Math.cos(a),.013,.011*Math.sin(a),.034,.110,['#e6ca85','#e2b16a','#e9d1a2'][i],a,.30);}
 return m;
}
function flowerBicycle(){
 const m=bicycle();m.box(-.275,.513,0,.360,.057,.404,'#99794d',skin.wood);
 for(const side of [-1,1]){const z=side*.139;m.cyl(-.278,.586,z,.130,.091,.155,'#aa966c',12,.82);
  for(let j=0;j<9;j++){const a=j*2.399,r=Math.sqrt(j/9)*.12,xx=-.278+Math.cos(a)*r,zz=z+Math.sin(a)*r*.8;
   lotus(m,xx,.77+.085*Math.sin(j*1.83),zz,j%4===0?'#f0d9ac':side>0?'#bf6b83':'#d48d91',.080);}}
 return m;
}

/** Addresses occupy the curb band; keeping this selection independent of the camera avoids changing actors on a return visit. */
function addresses(world:World,surface:StreetSurface,nearLandmark:(p:Point)=>boolean){
 const spawn=world.nodes.find(n=>n.id===world.spawn)!;
 const result:Address[]=[],random=rng(42619);
 const kinds:SceneKind[]=['tickets','baskets','shuttle','tea','flowers'];
 const distanceFromRoad=(p:Point)=>surface.segments.reduce((nearest,s)=>Math.min(nearest,distanceToSegment(p,s.a,s.b)),Infinity);
 function fit(kind:SceneKind,p:Point,rotation:number,separation:number){
  const span=kind==='shuttle'?.88:kind==='baskets'?.82:kind==='tickets'?.26:.68;
  const padding=kind==='tea'?.37:.25;
  const tangent={x:Math.cos(rotation),z:-Math.sin(rotation)},front={x:-tangent.z,z:tangent.x};
  if(civicEstates(world).some(g=>inCivicGround(g,p,span+.5))||nearLandmark(p)||result.some(a=>distance(a,p)<separation))return;
  for(const u of [-span,0,span])for(const v of [-padding,padding]){
   const q={x:p.x+tangent.x*u+front.x*v,z:p.z+tangent.z*u+front.z*v};
   if(!surface.contains(q)||surface.isWater(q)||distanceFromRoad(q)<.83)return;
   if(surface.fixtures.some(f=>distance(q,f)<f.radius+.35))return;
   if(surface.placements.some(l=>(l.key.startsWith('tree')||l.key.startsWith('stall')||l.key.startsWith('guest-')||l.key==='bench'||l.key==='cart')&&distance(l,q)<.64*l.size))return;
  }
  let stride=0;
  if(kind==='tickets'||kind==='baskets'){
   for(const reach of [1.05,.64,.34]){
    const safe=[-1,-.5,.5,1].every(d=>{
     const q={x:p.x+Math.cos(rotation)*reach*d,z:p.z-Math.sin(rotation)*reach*d};
     return surface.contains(q)&&!surface.isWater(q)&&!nearLandmark(q)&&distanceFromRoad(q)>.8;
    });
    if(safe){stride=reach;break;}
   }
  }
  result.push({...p,kind,rotation,phase:random()*TAU,stride});
 }
 // A lottery seller and a flower yoke occupy different shop bays on the opening promenade.
 for(const [kind,z] of [['tickets',3.64],['baskets',.05],['shuttle',-3.95]] as const){
  let candidate:typeof surface.segments[number]|undefined,best=Infinity;
  for(const s of surface.segments){
   const distanceGuess=distanceToSegment({x:spawn.x,z},s.a,s.b);
   if(!s.bridge&&distanceGuess<best){best=distanceGuess;candidate=s;}
  }
  if(!candidate)continue;
  const {a,b,radius}=candidate,dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);
  if(!L)continue;
  const fraction=Math.min(1,Math.max(0,((spawn.x-a.x)*dx+(z-a.z)*dz)/(L*L)));
  const sign=dz>=0?1:-1;
  const p={x:a.x+dx*fraction-sign*dz/L*(radius-.56),z:a.z+dz*fraction+sign*dx/L*(radius-.56)};
  const rotation=Math.atan2(-dz*sign,dx*sign)+PI;
  // Try neighbouring bays on this pavement if a fixture occupies the first one.
  for(const offset of [0,.85,-.85,1.7,-1.7,2.55,-2.55]){
   const before=result.length;
   fit(kind,{x:p.x+dx/L*offset,z:p.z+dz/L*offset},rotation,2.2);
   if(result.length>before)break;
  }
 }
 // The shop threshold between the ticket seller and the flower yoke has room for a game of đá cầu.
 if(!result.some(a=>a.kind==='shuttle'))fit('shuttle',{x:spawn.x-2.70,z:spawn.z-1.65},1.8238,2.15);
 for(const [i,segment] of surface.segments.entries()){
  if(segment.bridge)continue;
  const {a,b,radius}=segment,dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);
  if(L<.78)continue;
  const count=Math.max(1,Math.floor(L/6.9));
  for(let j=0;j<count;j++){
   const along=(j+.37+random()*.22)/count,side=(i+j)%2?-1:1,offset=radius-.53;
   const p={x:a.x+dx*along-side*dz/L*offset,z:a.z+dz*along+side*dx/L*offset};
   if(distance(p,spawn)<3.9)continue;
   const type=kinds[(i*7+j*3)%kinds.length],rotation=Math.atan2(-dz,dx)+(side===1?PI:0);
   fit(type,p,rotation,4.9);
  }
 }
 return result;
}
export function createStreetLife(world:World,surface:StreetSurface,material:THREE.Material,nearLandmark:(p:Point)=>boolean){
 const group=new THREE.Group();group.name='Hanoi street life';
 const places=addresses(world,surface,nearLandmark);
 const cache=new Map<string,THREE.BufferGeometry>();
 function piece(parent:THREE.Object3D,key:string,make:()=>Card,x=0,y=0,z=0){
  let geometry=cache.get(key);
  if(!geometry){geometry=make().geometry();cache.set(key,geometry);}
  const mesh=new THREE.Mesh(geometry,material);
  mesh.castShadow=true;mesh.receiveShadow=true;mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 }
 function make(kind:SceneKind):Activity{
  const location=new THREE.Group();location.name=kind;group.add(location);
  const head=new THREE.Object3D();
  function above(person:THREE.Mesh){
   person.geometry.computeBoundingBox();head.position.y=person.geometry.boundingBox!.max.y+.09;person.add(head);
  }
  let animate:(t:number,gait?:number)=>void;
  if(kind==='shuttle'){
   const left=new THREE.Group(),right=new THREE.Group();location.add(left,right);
   left.position.x=-.56;right.position.x=.56;left.rotation.y=PI/2-.14;right.rotation.y=-PI/2+.14;
   above(piece(left,'child-gold',()=>schoolchild(false)));piece(right,'child-blue',()=>schoolchild(true));
   const legL=piece(left,'play-leg',kickingLeg,.049,.257,.005);
   const legR=piece(right,'play-leg',kickingLeg,.049,.257,.005);
   const feather=piece(location,'feather',shuttlecock);
   animate=t=>{
    const cycle=t/1.02,half=Math.floor(cycle),progress=cycle-half,forward=half%2===0;
    const arch=4*progress*(1-progress),turn=forward?1:-1;
    feather.position.set(turn*(-.34+.68*progress),.16+.65*arch,.063+.043*Math.sin(PI*progress));
    feather.rotation.z=turn*(.34-progress*.67);feather.rotation.y=t*5;
    const pulse=(v:number)=>Math.max(0,1-Math.min(1,v/.23));
    const contactL=forward?pulse(progress):pulse(1-progress);
    const contactR=forward?pulse(1-progress):pulse(progress);
    legL.rotation.x=-.18-1.07*contactL;legR.rotation.x=-.18-1.07*contactR;
    left.rotation.z=.085*contactL;right.rotation.z=-.085*contactR;
    left.position.y=.025*contactL;right.position.y=.025*contactR;
   };
  }else if(kind==='baskets'){
   const person=new THREE.Group();location.add(person);
   above(piece(person,'basket-carrier',()=>adult(dress.baskets,'carrier')));
   const yoke=piece(person,'yoke',shoulderBaskets,0,.709,-.031);
   animate=t=>{person.rotation.y=.13*Math.sin(t*.49);yoke.rotation.z=.048*Math.sin(t*1.02);yoke.position.y=.709+.009*Math.sin(t*1.54);};
  }else if(kind==='tickets'){
   above(piece(location,'ticket-seller',()=>adult(dress.tickets,'seller')));
   const arm=piece(location,'ticket-hand',()=>offeringArm('tickets'),.11,.651,0);
   animate=t=>{const reach=.5+.5*Math.sin(t*1.05);arm.rotation.x=-.05-reach*.46;arm.rotation.z=-.09+.15*reach;};
  }else if(kind==='tea'){
   piece(location,'tea-table',teashop);const seller=new THREE.Group();location.add(seller);
   seller.position.set(-.37,0,.03);seller.rotation.y=PI*.42;
   above(piece(seller,'tea-seller',()=>adult(dress.tea,'seated')));
   const arm=piece(seller,'tea-cup',()=>offeringArm('tea'),.11,.49,.004);
   animate=t=>{arm.rotation.x=-.25-.37*(1+Math.sin(t*.73));};
  }else{
   const bike=piece(location,'bicycle-with-flowers',flowerBicycle,.14,0,-.06);
   bike.rotation.y=-.10;bike.rotation.z=.038;
   const seller=new THREE.Group();location.add(seller);seller.position.set(-.42,0,.12);seller.rotation.y=.64;
   above(piece(seller,'florist',()=>adult(dress.flowers,'florist')));
   const arm=piece(seller,'flower-hand',()=>offeringArm('flowers'),.11,.65,0);
   animate=t=>{arm.rotation.x=-.14-.23*(1+Math.cos(t*.82));seller.rotation.y=.66+.079*Math.sin(t*.67);};
  }
  if(kind==='tickets'||kind==='baskets'){
   const legs=[-1,1].map(side=>{
    const joint=new THREE.Group();joint.position.set(side*.073,.437,0);location.add(joint);
    const leg=piece(joint,'step-leg',()=>{const m=new Card();m.beam([0,.437,0],[0,.23,.009],.097,trouser);m.beam([0,.23,.009],[0,.066,.022],.079,trouser);shoe(m,0,.025);return m;},0,-.437,0);
    leg.castShadow=true;return joint;
   });
   const gesture=animate;
   animate=(t,gait=0)=>{gesture(t);for(const [i,leg] of legs.entries())leg.rotation.x=(i?1:-1)*gait*.41;};
  }
  return {kind,group:location,head,animate};
 }
 const active=new Map<Address,Activity>(),pools=new Map<SceneKind,Activity[]>();
 const tea:Point[]=[];
 function speakers(){
  return Array.from(active,([place,person])=>({head:person.head,kind:place.kind,atAddress:()=>active.get(place)===person}));
 }
 return {group,tea,speakers,update(time:number,reduced:boolean,inView:(p:Point,r:number)=>boolean){
  tea.length=0;
  for(const place of places){
   // Keep the same person until the full walking envelope is outside the shot.
   let activity=active.get(place);
   if(!inView(place,place.stride+(activity?2.3:1.85))){
    if(activity){activity.group.visible=false;active.delete(place);pools.get(place.kind)!.push(activity);}
    continue;
   }
   if(!activity){
    let pool=pools.get(place.kind);if(!pool){pool=[];pools.set(place.kind,pool);}
    activity=pool.pop()??make(place.kind);active.set(place,activity);
    activity.group.position.set(place.x,.070,place.z);activity.group.rotation.y=place.rotation;activity.group.visible=true;
   }
   if(place.kind==='tea')tea.push(place);
   const t=(reduced?.43:time)+place.phase;
   if(place.stride){
     const beat=t*(.34+.06*Math.sin(place.phase))+.35*Math.sin(t*.19+place.phase),offset=Math.sin(beat)*place.stride,speed=Math.cos(beat);
     activity.group.position.set(place.x+Math.cos(place.rotation)*offset,.092+.008*Math.abs(speed)*Math.cos(t*6)**2,place.z-Math.sin(place.rotation)*offset);
     activity.group.rotation.y=place.rotation+Math.PI*.5*Math.tanh(speed*3.4);
     activity.animate(t,reduced?0:Math.sin(offset*9)*Math.min(1,Math.abs(speed)*1.7));
    }else activity.animate(t);
  }
 },dispose(){group.removeFromParent();group.clear();for(const g of cache.values())g.dispose();cache.clear();active.clear();pools.clear();}};
}
