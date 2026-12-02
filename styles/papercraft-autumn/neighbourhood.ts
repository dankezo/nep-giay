import {portrait,jacketPrint} from './figure-print';
import * as T from 'three';
import type {Point,SpeakerKind,StreetSurface,World} from '../../render/contract';
import {landmarkVisitors} from '../../render/landmark-visitors';
import {acousticGuitar,flashSocket,visitingFigure,type VisitorRole} from './visitors';
import {Card,ink,skin} from './paper';
import {readingBench,seatedVisitor,picnicCloth,paperHeart} from './garden-life';
import {figure} from './pieces';

const pebble=new T.SphereGeometry(1,12,8);
function bead(m:Card,x:number,y:number,z:number,w:number,h:number,d:number,col:string){
 m.add(pebble,x,y,z,w,h,d,col);
}
export function pet(species:number,rigged=false){
 const m=new Card(),cat=species===2,fat=species===1,fur=cat?'#777266':fat?'#b8834b':'#ce9b56';
 bead(m,0,.24,0,fat?.24:.16,fat?.22:.165,cat?.23:.31,fur);
 bead(m,0,.44,.22,.145,.145,.14,fur);bead(m,0,.405,.34,.098,.062,.08,cat?'#c8b7a1':'#e9bf83');
 bead(m,0,.43,.41,cat?.023:.035,.024,.024,cat?'#a46d68':'#4b4137');
 bead(m,0,.315,.225,cat?.09:.102,.095,.089,cat?'#d9cbb6':'#e7c995');
 if(!cat){
  m.cyl(0,.348,.178,.106,.113,.039,fat?'#567568':'#9f5040',11,.83);
  bead(m,.025,.318,.278,.017,.025,.010,'#c9a154');
  if(fat)bead(m,0,.377,.379,.036,.028,.019,'#bf8375');
 }
 for(const s of [-1,1]){
  m.cyl(.095*s,.565,.22,.009,.068,cat?.14:.17,fur,3,.75);
  m.cut([[-.031,0],[.030,0],[0,.061]],.095*s,.549,.249,.008,cat?'#c79187':'#9e7050');
  bead(m,.086*s,.474,.318,.019,.019,.013,'#393a33');
  bead(m,.086*s-.005,.480,.330,.006,.006,.004,'#f3e5cb');
  if(cat){
   for(const h of [-.012,.016])m.beam([s*.067,.416+h,.405],[s*.145,.409+2*h,.392],.005,'#e0ceae');
   for(let k=0;k<3;k++)m.beam([s*.136,.32,-.12+.074*k],[s*.15,.261,-.092+.074*k],.022,'#574f48');
  }else bead(m,s*.068,.314,.25,.068,.068,.073,'#dfbb84');
  if(!rigged)for(const z of [-.16,.15])m.cyl(s*(fat?.145:.105),.095,z,.057,.048,.16,fur,8);
 }
 if(!rigged)m.beam([0,.25,-.18],[.072,.46,-.35],.065,fur);
 if(cat&&!rigged)m.beam([.072,.46,-.35],[.095,.60,-.32],.042,fur);
 return m;
}
export function flowerCart(){
 const m=new Card();
 m.box(0,.49,0,1.18,.08,.64,'#926b4b',skin.wood);
 for(const x of [-.48,.48])for(const z of [-.23,.23])m.box(x,.25,z,.064,.48,.060,ink.wood);
 for(let i=0;i<5;i++){const x=(i-2)*.205,z=i%2?.10:-.11;
  m.cyl(x,.66,z,.112,.07,.26,'#668780',11);
  for(let k=0;k<5;k++){const a=k*2.4,xx=x+.091*Math.cos(a),zz=z+.09*Math.sin(a),y=.94+.09*Math.cos(k*2+i);
   m.beam([x,.72,z],[xx,y,zz],.018,'#61774a');
   for(let j=0;j<5;j++)bead(m,xx+.036*Math.cos(j*1.257),y+.013,zz+.036*Math.sin(j*1.257),.039,.031,.035,['#ecd4be','#f3dd8d','#ce8394','#f0ebd5','#df9768'][i]);
   bead(m,xx,y+.025,zz,.028,.035,.026,'#bc8e44');
  }
 }return m;
}
export function chessTable(){
 const m=new Card();m.box(0,.42,0,.75,.09,.77,'#9b6e49',skin.wood);
 for(const s of [-1,1])for(const t of [-1,1])m.box(s*.28,.21,t*.28,.075,.41,.075,ink.wood);
 m.box(0,.476,0,.58,.024,.62,'#dbc39b');
 for(let j=0;j<10;j++){m.box(0,.494,(j-4.5)*.055,.49,.006,.009,'#875b46');}
 for(let i=0;i<9;i++)for(const sign of [-1,1])m.box((i-4)*.060,.496,sign*.139,.008,.006,.222,'#875b46');
 for(const [i,j] of [[0,1],[3,0],[5,2],[2,4],[7,3],[8,8],[1,6],[4,9],[6,7],[3,6]])m.cyl((i-4)*.060,.512,(j-4.5)*.055,.025,.026,.025,j<5?'#ac5744':'#514a40',9);
 for(const side of [-1,1]){m.box(0,.24,.68*side,.38,.08,.33,'#917251',skin.wood);for(const x of [-.12,.12])m.box(x,.12,.68*side,.06,.23,.23,'#795f46');}
 return m;
}
export function taxi(){
 const m=new Card();m.box(0,.38,0,.82,.34,1.55,'#cfa050');m.box(0,.61,-.07,.72,.27,.91,'#537a77');m.box(0,.77,-.07,.76,.058,.94,'#e2b76a');
 for(const s of [-1,1]){m.box(s*.365,.62,-.09,.024,.24,.042,'#d5aa66');for(const z of [-.48,.48])bead(m,s*.405,.223,z,.077,.146,.146,'#424743');m.box(s*.27,.38,.785,.15,.08,.025,'#f8df97');}
 for(const side of [-1,1]){
  for(let i=0;i<9;i++)m.box(side*.414,.405,(i-4)*.13,.014,.069,.129,i%2?'#fae0a1':'#665544');
  m.box(side*.29,.376,-.784,.153,.075,.029,'#ad493b');
  m.box(side*.414,.62,.245,.084,.065,.102,'#b58143');
 }
 m.box(0,.305,-.785,.20,.077,.018,'#f8e6b5');m.box(0,.84,-.03,.34,.096,.181,'#ffecbd');
 // The four dark ink letters face both ends of the cab's roof sign.
 const letters=['111010010010010','010101111101101','101101010101101','111010010010111'];
 for(const side of [-1,1])for(let j=0;j<4;j++)for(let k=0;k<15;k++)if(letters[j][k]==='1'){
  m.box(side*((j-1.5)*.073+(k%3-1)*.018),.843+(2-Math.floor(k/3))*.014,-.03+side*.093,.017,.014,.004,'#554330');}
 return m;
}
/** Both vehicles face local +Z, like the traveller. */
export function hiredVehicle(kind:'motorbike'|'cyclo',traffic?:{paint:string;coat:string}){
 const m=new Card(),green=traffic?.paint??'#39885a',steel='#566663';
 const wheel=(x:number,z:number,r:number)=>{
  const rim=new T.TorusGeometry(r,.021,5,20);
  m.add(rim,x,r,z,1,1,1,'#393c37',skin.plain,0,Math.PI/2);rim.dispose();
  for(let i=0;i<5;i++){const a=i*Math.PI/5,dy=r*.88*Math.cos(a),dz=r*.88*Math.sin(a);
   m.beam([x,r-dy,z-dz],[x,r+dy,z+dz],.011,'#b4b4a0');}
 };
 const seated=(z:number,y:number,driver:boolean)=>{
  const coat=driver?(traffic?.coat??(kind==='motorbike'?green:'#bd965c')):'#34777b';
  m.cyl(0,y+.205,z,.145,.116,.26,coat,10,.73);
  m.cyl(0,y+.355,z,.044,.052,.065,'#c6926a',9);
  if(traffic){m.box(0,y+.217,z-.099,.133,.133,.043,'#997451',skin.wood,0,0,.11);
   m.beam([-.104,y+.33,z-.044],[.056,y+.17,z-.119],.020,'#b3966b');}
  portrait(m,0,y+.430,z+.013,.091,.102,.074,'#ce9c79',driver?'crop':'bun');
  // These passengers face +Z on a single merged vehicle mesh.
  if(Math.abs(z)<.12)jacketPrint(m,y+.225,z+.077,.105,coat,'pocket');
  if(kind==='motorbike'){m.cyl(0,y+.529,z,.073,.109,.107,driver?green:'#e5bd79',12);
   m.box(0,y+.503,z+.077,.16,.021,.075,driver?'#47615a':'#b68b50');
   m.box(0,y+.585,z,.022,.011,.117,'#ead9ad');
   for(const s of [-1,1])m.beam([s*.085,y+.51,z+.008],[s*.062,y+.375,z+.038],.012,'#62523f');
  }
  else if(driver)m.cyl(0,y+.54,z,.014,.14,.105,'#caa766',12);
  else m.cyl(0,y+.54,z,.009,.19,.123,'#e6c58e',16);
  for(const s of [-1,1]){
   m.beam([s*.082,y+.07,z],[s*.117,y-.005,z+.143],.074,'#4a4b43');
   m.beam([s*.117,y-.005,z+.143],[s*.113,y-.175,z+.104],.059,'#55574f');
   m.box(s*.11,y-.183,z+.13,.077,.043,.106,'#5b493a');
   m.beam([s*.127,y+.286,z],[s*.143,y+.151,z+.095],.066,coat);
   m.beam([s*.143,y+.151,z+.095],[s*.123,y+.142,z+(driver?.237:.125)],.045,'#c6926a');
  }
 };
 if(kind==='motorbike'){
  wheel(0,.48,.20);wheel(0,-.44,.20);
  m.box(0,.32,-.10,.31,.20,.82,green);m.box(0,.465,-.13,.27,.084,.62,'#424c43');
  m.beam([0,.22,.46],[0,.67,.31],.102,green);m.box(0,.66,.31,.35,.055,.085,steel);
  m.box(0,.606,.395,.127,.083,.038,'#ffe2a6');m.box(0,.382,-.518,.121,.047,.035,'#ba4c41');
  // Wheel guards follow the tyres; the faceted front fairing and pillion seat define a step-through scooter.
  for(const [z,r] of [[.48,.246],[-.44,.247]]){
   const profile:[number,number][]=[];
   for(const radius of [r+.015,r-.015])for(let i=0;i<=6;i++){
    const a=.16+(radius>r?i:6-i)*.46;
    profile.push([-radius*Math.cos(a),radius*Math.sin(a)]);
   }
   m.cut(profile,-.057,.20,z,.114,green,Math.PI/2);
   m.cyl(0,.20,z,.058,.058,.092,steel,10);
  }
  m.box(0,.464,.31,.259,.25,.139,green,0,-.24);
  m.box(0,.636,.39,.184,.079,.037,'#fae3a5',0,-.14);
  for(const side of [-1,1]){
   m.box(.155*side,.349,-.185,.025,.081,.38,'#cfbc93',0,-.08);
   m.beam([side*.139,.673,.309],[side*.206,.795,.319],.012,steel);
   bead(m,side*.21,.810,.315,.049,.035,.022,'#b2bdb1');
   m.box(side*.126,.612,.369,.039,.040,.043,'#d89049');
  }
  m.box(0,.295,-.529,.138,.076,.019,'#e9debf',0,-.14);
  seated(.09,.457,true);if(!traffic)seated(-.252,.472,false);
 }else{
  wheel(0,-.51,.25);for(const x of [-.39,.39])wheel(x,.49,.27);
  m.beam([0,.24,-.50],[0,.53,-.09],.05,steel);m.beam([0,.53,-.09],[0,.28,.51],.05,steel);
  m.box(0,.34,.42,.67,.09,.50,'#774f38');m.box(0,.545,.234,.64,.32,.075,'#a84d42');
  m.box(0,.40,.48,.61,.069,.36,'#aa5947');m.box(0,.19,.77,.60,.05,.25,steel);
  for(const s of [-1,1]){m.beam([s*.317,.38,.23],[s*.317,1.14,.14],.028,steel);
   m.beam([s*.317,1.14,.14],[s*.317,1.14,.67],.025,steel);}
  m.box(0,1.16,.394,.76,.067,.67,'#aa5747',skin.plain,-.06);
  m.box(0,.59,-.39,.18,.046,.18,'#58483c');
  seated(-.40,.60,true);seated(.445,.411,false);
 }
 return m;
}
export function saucer(){
 const m=new Card();m.cyl(0,.04,0,.74,.51,.15,'#708e83',24);m.cyl(0,.135,0,.35,.74,.115,'#b2b098',24);bead(m,0,.18,0,.34,.21,.34,'#82afae');
 for(let j=0;j<10;j++)bead(m,Math.cos(j*.628)*.64,.095,Math.sin(j*.628)*.64,.042,.04,.041,'#f2d17e');
 return m;
}
export function streetScenes(surface:StreetSurface,material:T.Material,world:World){
 const root=new T.Group(),sites=surface.gardenScenes??[];
 const hearts:{mesh:T.Mesh;phase:number}[]=[];
 const add=(c:Card,g:T.Object3D)=>{const m=new T.Mesh(c.geometry(),material);m.castShadow=true;g.add(m);return m;};
 const scenes:T.Group[]=[];
 const voices:{head:T.Object3D;kind:SpeakerKind;atAddress?:()=>boolean}[]=[];
 function voice(parent:T.Object3D,y:number,kind:typeof voices[number]['kind']){
  const head=new T.Object3D();parent.add(head);head.position.y=y;voices.push({head,kind});
 }
 const sitters:{head:T.Mesh;arm:T.Mesh|null;kind:'read'|'chess'|'picnic'|'guitar';phase:number;scene:T.Object3D}[]=[];
 function sit(kind:'read'|'chess'|'picnic'|'guitar',coat:string,variant:number,scene:T.Object3D,phase:number){
  const cards=seatedVisitor(kind==='guitar'?'picnic':kind,coat,variant),body=add(cards.body,scene);
  const head=add(cards.head,body);head.geometry.translate(0,-.412,0);head.position.y=.412;
  let arm:T.Mesh|null=null;
  if(cards.arm.positions.length){
   arm=add(cards.arm,body);arm.geometry.translate(-.124,-.337,-.006);arm.position.set(.124,.337,.006);
  }
  voice(head,.28,kind==='read'?'reading':kind);sitters.push({head,arm,kind,phase,scene});return body;
 }
 const animals:{rig:T.Group;body:T.Mesh;feet:T.Group[];tail:T.Mesh;i:number}[]=[];
 const flashMaterial=new T.MeshBasicMaterial({color:0xfff5d4,side:T.DoubleSide,toneMapped:false});
 const glint=new Card();
 glint.cut([[0,.13],[.023,.027],[.091,0],[.022,-.018],[0,-.105],[-.021,-.021],[-.094,0],[-.022,.022]],0,0,0,.002,'#fffbea');
 const flashShape=glint.geometry(),flashes:{star:T.Mesh;parent:T.Mesh;scene:T.Group;phase:number}[]=[];
 const localFacing=new T.Quaternion();
 function visitor(role:VisitorRole,g:T.Group,x:number,z:number,angle:number){
  const person=add(visitingFigure(role),g);person.position.set(x,0,z);person.rotation.y=angle;
  voice(person,.99,role==='guard'?'guard':role==='visitor'?'visitor':'photo');
  if(role==='photographer'){
   const star=new T.Mesh(flashShape,flashMaterial);star.name='camera-flash';person.add(star);
   star.position.set(flashSocket.x,flashSocket.y,flashSocket.z);star.visible=false;
   flashes.push({star,parent:person,scene:g,phase:flashes.length*2.93+1.38});
  }
 }
 for(const spot of landmarkVisitors(world)){
  const g=new T.Group();g.name=spot.role+'-'+spot.site;g.position.set(spot.x,.072,spot.z);root.add(g);scenes.push(g);
  visitor(spot.role,g,0,0,spot.angle);
 }
 let petNumber=0;
 for(const [i,site] of sites.entries()){
  const g=new T.Group();g.name='garden-'+site.kind+'-'+site.near;g.position.set(site.x,.001,site.z);g.rotation.y=site.angle;root.add(g);scenes.push(g);
  const kind=site.kind;
  if(kind==='guitar'){
   add(readingBench(),g);
   const player=sit('guitar','#687784',0,g,i*.82);player.position.set(0,.29,0);
   const guitar=add(acousticGuitar(),player);guitar.position.set(.02,.223,.145);guitar.rotation.z=.28;
  }
  if(kind==='photo'){visitor('photographer',g,-.80,-.10,1.45);visitor('companion',g,.78,.10,-1.69);}
  if(kind==='chess'){
   add(chessTable(),g);
   for(const side of [-1,1]){
    const man=sit('chess',side>0?'#567262':'#566d83',side>0?1:0,g,i*.9+(side>0?0:4.6));
    man.position.set(0,.28,side*.68);man.rotation.y=side>0?Math.PI:0;
   }
  }
  if(kind==='flowers'){add(flowerCart(),g);const vendor=add(figure(0),g);vendor.position.set(-.62,0,-.38);vendor.scale.setScalar(.85);voice(vendor,1.02,'flowers');}
  if(kind==='reading'){add(readingBench(),g);const reader=sit('read','#887066',1,g,i*.81);reader.position.set(-.08,.287,0);}
  if(kind==='picnic'){
   add(picnicCloth(),g);
   for(const side of [-1,1]){
    const visitor=sit('picnic',side<0?'#a66352':'#4c7474',side<0?1:0,g,i*.9+(side>0?3.2:0));
    visitor.position.set(side*.50,.069,.095);visitor.rotation.y=-side*1.31;
   }
   const heart=add(paperHeart(),g);heart.castShadow=false;heart.visible=false;hearts.push({mesh:heart,phase:i*.91});
  }
  if(kind!=='pets')continue;
 const neighbour=add(visitingFigure('owner'),g);neighbour.position.set(-.87,0,-.39);neighbour.rotation.y=1.04;voice(neighbour,1.02,'pets');
  const rig=new T.Group();rig.scale.setScalar(.88);g.add(rig);
  const species=petNumber++%3,fur=['#ce9b56','#b8834b','#777266'][species],body=add(pet(species,true),rig);
  const feet:T.Group[]=[];for(const s of [-1,1])for(const end of [-1,1]){
   const joint=new T.Group();joint.position.set(s*(species===1?.146:.105),.18,end*.16);rig.add(joint);
   const limb=new Card();limb.beam([0,0,0],[0,-.088,-end*.025],.073,fur);limb.beam([0,-.088,-end*.025],[0,-.143,.012],.057,fur);bead(limb,0,-.154,.029,.046,.03,.065,species===2?'#d0bfaa':'#ddbc88');
   add(limb,joint);feet.push(joint);
  }
  const plume=new Card();plume.beam([0,0,0],[.038,.10,-.13],.054,fur);plume.beam([.038,.10,-.13],[.06,species===2?.27:.17,-.17],.037,fur);
  const tail=add(plume,rig);tail.position.set(0,.26,-.21);animals.push({rig,body,feet,tail,i});
 }
 function update(time:number,camera:T.Camera,inView:(p:Point,r:number)=>boolean,reduced:boolean,hero:Point){
  for(const g of scenes){
   const distance=Math.hypot(g.position.x-hero.x,g.position.z-hero.z);
   const open=reduced?1:T.MathUtils.smoothstep(18-distance,0,3.6);
   g.visible=open>.002&&inView(g.position,2.2);g.scale.y=Math.max(.001,open);
  }
  for(const shot of flashes){
   const t=(time+shot.phase)%11.7;shot.star.visible=!reduced&&shot.scene.visible&&t<.23;
   if(shot.star.visible){
    shot.star.scale.setScalar(.77*Math.sin(Math.PI*t/.23)**.8);
    shot.parent.getWorldQuaternion(localFacing);shot.star.quaternion.copy(localFacing.invert()).multiply(camera.quaternion);
   }
  }
  for(const {head,arm,kind,phase,scene} of sitters){
   if(!scene.visible)continue;
   const t=reduced?0:time+phase;
   const nod=reduced?0:Math.sin(t*1.6),listen=reduced?0:Math.max(0,Math.sin(t*.68))**4;
   if(kind==='read'){
    head.rotation.x=.19+.035*nod;head.rotation.y=.12*Math.sin(t*.63);
   }else if(kind==='guitar'){
    head.rotation.x=.14+.05*nod;head.rotation.z=.04*nod;
    if(arm)arm.rotation.z=.20*Math.sin(t*6.1);
   }else if(kind==='chess'){
    head.rotation.x=.11+.17*listen;head.rotation.y=.12*Math.sin(t*.69);
    if(arm){arm.rotation.x=-.20*listen;arm.rotation.y=.10*listen;}
   }else{
    head.rotation.y=.17*Math.sin(t*.74);head.rotation.z=.048*nod;
    if(arm){arm.rotation.x=-.31*listen;arm.rotation.z=-.10*listen;}
   }
  }
  for(const {mesh,phase} of hearts){const cycle=(time+phase)%9.5;mesh.visible=!reduced&&cycle<1.9&&!!mesh.parent?.visible;
   if(mesh.visible){const u=cycle/1.9;mesh.position.set(.07*Math.sin(u*3),.66+u*.49,.03);mesh.scale.setScalar(.90*Math.sin(Math.PI*u));mesh.quaternion.copy(mesh.parent!.quaternion).invert().multiply(camera.quaternion);}
  }
  for(const a of animals){
   if(!a.rig.parent?.visible)continue;
   const t=(reduced?0:time)*.57+a.i*1.37,phase=t+.77*Math.sin(t),speed=.57*(1+.77*Math.cos(t)),stride=phase*9;
   a.rig.position.set(.62*Math.sin(phase),.012,.43*Math.cos(phase));
   a.rig.rotation.y=Math.atan2(.62*Math.cos(phase),-.43*Math.sin(phase));
   a.body.position.y=.011*Math.cos(stride*2)*speed;a.body.rotation.x=(1-Math.min(1,speed*2))*.095;
   a.feet.forEach((foot,i)=>{const beat=stride+([0,Math.PI,Math.PI,0][i]);foot.rotation.x=Math.sin(beat)*.51*Math.min(1,speed*2);foot.position.y=.18+.018*Math.max(0,Math.cos(beat))*speed;});
   a.tail.rotation.z=.27*Math.sin(t*6.1);a.tail.rotation.x=.10*Math.sin(t*3.3);
  }}
 function occupiesGarden(p:Point & {key:string;size:number}){
  return p.key.startsWith('garden')&&sites.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<q.radius+1.03*p.size);
 }
 return {root,voices,update,occupiesGarden,dispose(){flashMaterial.dispose();}};
}
