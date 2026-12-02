import {portrait,jacketPrint} from './figure-print';
import {civicModels} from './civic-models';
import {railway} from './almanac';
import * as THREE from 'three';
import {Card,ink,pitchedRoof,skin,shade} from './paper';
import {finishMonument,templeComplex} from './heritage-detail';
const PI=Math.PI;
function arcade(m:Card,w:number,h:number,n:number,x:number,y:number,z:number,col:string,rot=0,dep=.11) {
  const unit=w/n,rad=unit*.33,leg=h*.46,p:[number,number][]=[[-w/2,0]];
  for(let i=0;i<n;i++){const center=-w/2+(i+.5)*unit;p.push([center-rad,0],[center-rad,leg]);
    for(let j=0;j<=10;j++){const a=PI-PI*j/10;p.push([center+rad*Math.cos(a),leg+h*.33*Math.sin(a)]);}
    p.push([center+rad,0]);}
  p.push([w/2,0],[w/2,h],[-w/2,h]);m.cut(p,x,y,z,dep,col,rot,skin.plaster);
}
function roof(m:Card,y:number,w:number,d:number,c:string,rise=.38,ornate=true) {
  pitchedRoof(m,y+.056,w,d/2,rise,.112,c);
  for(const s of [-1,1]){
    m.box(0,y-.015,s*d/2,w+.10,.07,.10,shade(c,.74));
    if(ornate)for(const v of [-1,1]){
      m.beam([v*(w/2-.15),y,s*d*.49],[v*(w/2+.15),y+.19,s*d*.55],.07,ink.wood);
      m.beam([v*(w/2+.12),y+.16,s*d*.55],[v*(w/2+.21),y+.28,s*d*.57],.045,c);}}
  m.box(0,y+rise+.02,0,w+.11,.10,.10,shade(c,1.22));
}
function base(m:Card,w:number,d:number,y:number,h:number,c:string) {m.box(0,y+h*.5,0,w,h,d,c,skin.brick);}
function bowl(m:Card,x:number,y:number,z:number,r:number,c:string) {m.cyl(x,y,z,r,r*.65,r*.78,c,10);}
function turtle() {
  const m=new Card();
  m.cyl(0,.075,0,1.87,2.12,.15,'#ae9970',22,.71);
  m.cyl(0,.17,0,1.83,1.93,.10,'#9b9e61',20,.69);
  for(let band=0;band<3;band++)for(let i=0;i<40;i++){if((i+2*band)%8<4)continue;const a=i*Math.PI/20,b=(i+1)*Math.PI/20,rx=2.22+band*.24,rz=1.54+band*.17;m.beam([rx*Math.cos(a),.032,rz*Math.sin(a)],[rx*Math.cos(b),.032,rz*Math.sin(b)],.016,band%2?'#96baae':'#c5d3b3');}
  base(m,2.68,1.64,.19,.15,'#a3a28a');
  for(let i=0;i<23;i++){const row=i%3,x=(Math.floor(i/3)-3.5)*.294+row*.071; m.box(x,.267+row*.035,.831,.11+(i%4)*.022,.02+(i%2)*.01,.016,['#9f9b76','#898c70','#a6a788'][i%3]);}
  const decks=[[2.43,1.48,.34,.86],[1.87,1.13,1.33,.72],[.93,.67,2.17,.64]];
  for(const [w,d,y,h] of decks){const col=y>2?'#cac8b7':'#cecec0';
    arcade(m,w,h,y>2?1:3,0,y,d/2-.065,col);
    if(y<2){m.box(0,y+.034,0,w*.91,.045,d*.90,'#776e56',skin.brick);
      for(const axis of [-1,1])m.box(axis*w*.22,y+h*.40,0,.13,h*.76,d*.42,'#746f56',skin.brick);}
    else{m.box(0,y+.47,0,w*.43,.115,d*.82,'#989275',skin.brick);}
    arcade(m,w,h,y>2?1:3,0,y,-d/2-.04,shade(col,.94));
    arcade(m,d,h,y>2?1:2,-w/2+.07,y,0,shade(col,.86),-PI/2);
    arcade(m,d,h,y>2?1:2,w/2-.07,y,0,col,PI/2);
    for(const side of [-1,1])for(const end of [-1,1]){m.box(side*(w/2-.05),y+h*.5,end*(d/2-.05),.13,h,.14,'#b2aa8d',skin.brick);
      m.box(side*(w/2-.05),y+h*.15,end*(d/2-.05),.20,.22,.22,'#b9a98a');}
    base(m,w+.14,d+.14,y+h-.04,.11,'#a89c80');base(m,w+.24,d+.24,y+h+.045,.075,'#deddd0');
    for(const s of [-1,1])for(let i=-2;i<3;i++)m.box(i*w*.19,y+h-.16,s*(d/2+.032),w*.1,.06,.035,'#afaa8b');}
  roof(m,2.92,1.05,.85,'#827b66',.21);
  for(const [w,d,y] of [[2.45,1.48,1.29],[1.9,1.15,2.13]])for(const f of [-1,1]){m.box(0,y+.055,f*d*.51,w,.055,.058,'#a08b6e');for(let k=-3;k<=3;k++)m.box(w*k*.153,y+.115,f*d*.51,.07,.15,.07,ink.bone);m.box(0,y+.165,f*d*.51,w,.036,.046,'#baab89');}
  for(const s of [-1,1])for(const t of [-1,1])m.cyl(.49*s,3.045,.38*t,.012,.065,.28,'#a08e65',5);
  m.cyl(0,3.20,0,.032,.15,.21,'#978461',8);m.cyl(0,3.33,0,0,.046,.12,ink.wood,6);
  for(let i=0;i<18;i++){const a=i*2.40,px=Math.cos(a)*1.60,pz=Math.sin(a)*.97;for(let j=0;j<3;j++)m.leaf(px+(j-1)*.047,.22,pz,.081,.12+(i%4)*.051,i%4===0?ink.gold:i%3===0?ink.sage:ink.moss,a+j*.44,(j-1)*.52);}
  for(let i=0;i<8;i++){const t=i*2.4;m.cyl(Math.cos(t)*1.58,.23,Math.sin(t)*.88,.12,.23,.14,['#92965b','#a7a962','#7d875b'][i%3],8);}
  return m;
}
function cathedral(){
 const m=new Card(),wall='#91958f',limestone='#cdcfc4',recess='#394441',sill='#aba995';
 const arch=(x:number,y:number,z:number,w:number,h:number,c:string)=>{
  m.cut([[-w/2,0],[-w/2,h*.56],[-w*.43,h*.73],[-w*.26,h*.87],[0,h],[w*.26,h*.87],[w*.43,h*.73],[w/2,h*.56],[w/2,0]],x,y,z,.028,c);
 };
 const opening=(x:number,y:number,z:number,w:number,h:number,door=false)=>{
  arch(x,y,z,w,h,limestone);arch(x,y+.025,z+.035,w*.80,h*.90,recess);
  m.box(x,y+h*.36,z+.071,.021,h*.63,.015,door?'#826448':sill);
  if(!door)for(let k=0;k<4;k++)m.box(x,y+h*(.12+.13*k),z+.065,w*.63,.013,.011,'#6a7169');
 };
 base(m,2.72,2.02,.025,.15,sill);base(m,2.47,1.76,.17,1.51,wall);
 m.cut([[-.83,0],[0,.9],[.83,0]],0,1.65,.815,.13,wall);
 m.box(0,1.0,-.92,1.5,1.70,2.58,wall,skin.plaster);
 for(const side of [-1,1]){
  m.box(side*.415,2.08,-.87,1.01,.055,3.18,'#737b70',skin.tile,0,0,-side*.58);
  for(let j=0;j<4;j++){const z=-.33-j*.46;
   m.box(side*.752,1.13,z,.03,.68,.21,recess);
   m.box(side*.774,.93,z,.022,.62,.025,sill);m.box(side*.79,.79,z-.19,.09,1.20,.09,sill);
  }
 }
 for(const side of [-1,1])m.beam([0,2.57,1.00],[side*.86,1.68,1.00],.064,limestone,.043);
 for(const side of [-1,1]){
  const x=side*1.05;m.box(x,1.48,.62,.68,2.82,.73,wall,skin.plaster);
  for(const k of [-1,1]){const bx=x+k*.309;m.box(bx,1.44,1,.075,2.78,.09,sill);
   for(const j of [0,.76,1.56,2.43])m.box(bx,j+.21,1.055,.10,.05,.07,limestone);
   m.cyl(bx,2.99,1,.012,.075,.31,limestone,4);}
  opening(x,.21,1.018,.38,.60);opening(x,1.01,1.018,.36,.63);
  for(const k of [-1,1])opening(x+k*.116,1.83,1.018,.205,.65);
  for(const level of [.86,1.69,2.56,2.84])m.box(x,level,.64,.76,.07,.84,limestone);
  for(let j=0;j<5;j++)m.box(x+(j-2)*.13,2.73,1.035,.083,.11,.025,'#646960',skin.brick);
  for(const k of [-1,1]){m.box(x+side*.345,1.8,.60+k*.15,.026,.56,.17,recess);m.box(x+side*.361,1.80,.60+k*.15,.012,.58,.018,sill);}
 }
 for(const x of [-.53,0,.53])opening(x,.18,.96,x===0?.53:.41,x===0?.91:.73,true);
 m.box(0,1.15,.945,1.55,.056,.13,limestone);
 const disk=(radius:number,z:number,col:string)=>{const geo=new THREE.CircleGeometry(radius,24);m.add(geo,0,1.67,z,1,1,1,col);geo.dispose();};
 disk(.299,.972,limestone);disk(.253,.979,recess);
 for(let j=0;j<8;j++){const a=j*Math.PI/4;m.beam([0,1.67,.995],[Math.cos(a)*.249,1.67+Math.sin(a)*.249,.995],.017,limestone);}
 disk(.078,1.007,limestone);
 for(const x of [-.48,.48])opening(x,1.41,.960,.16,.40);
 m.box(0,2.68,.996,.033,.33,.033,'#615b4c');m.box(0,2.73,.996,.165,.034,.036,'#615b4c');
 for(let j=0;j<3;j++)m.box(0,.033+j*.042,1.12-j*.075,1.78-j*.07,.052,.36,limestone,skin.brick);
 return m;
}
function temple(id:string){
  const m=new Card(), gate=id==='o-quan-chuong'||id==='doan-mon';
  if(gate){const imperial=id==='doan-mon',w=imperial?3.6:2.5;
    if(imperial){const bays=[.74,.54,1.04,.54,.74];let left=-w/2;for(const width of bays){arcade(m,width,1.04,1,left+width/2,.04,.19,'#898879',0,.45);left+=width;}}
    else arcade(m,w,1.08,3,0,.04,.19,ink.stone,0,.45);m.box(0,1.17,.35,w+.12,.13,.95,ink.stone,skin.brick);for(const s of [-1,1])m.box(s*w*.41,1.32,.35,.45,.3,.7,ink.bone);
    m.box(0,1.55,.35,1.20,.62,.67,ink.mustard,skin.brick);arcade(m,1.14,.49,3,0,1.28,.70,ink.cream);roof(m,1.87,1.66,1.17,imperial?'#8f6549':ink.rust,.32);
    if(imperial){m.box(0,2.20,.34,.81,.24,.51,'#d6b26b',skin.plaster);roof(m,2.32,1.18,.85,'#875d44',.19);}
    return m;}
  base(m,2.05,1.40,.13,.14,ink.bone);m.box(0,.66,0,1.63,.77,1.03,ink.ochre,skin.plaster);
  for(const s of [-1,0,1])m.box(s*.47,.62,.55,.22,.49,.05,ink.deep);
  roof(m,1.07,2.08,1.55,ink.rust,.48);return m;
}
function bridge(){const m=new Card();for(const x of [-2.1,0,2.1])m.box(x,.42,0,.27,.85,.75,ink.stone,skin.brick);
 m.box(0,.82,0,4.72,.16,1,ink.wood);for(const s of [-1,1])m.box(0,.93,s*.23,4.72,.028,.038,ink.deep);for(let i=-9;i<=9;i++)m.box(i*.247,.907,0,.067,.025,.65,ink.umber);for(const s of [-1,1]){for(let i=0;i<9;i++){const x=-2.31+i*.57,y=.97+.80*Math.abs(Math.sin(i*PI/4));
  if(i<8){const y2=.97+.80*Math.abs(Math.sin((i+1)*PI/4));m.beam([x,y,.47*s],[x+.57,y2,.47*s],.072,ink.umber);m.beam([x,.89,.47*s],[x+.57,y2,.47*s],.047,ink.rust);}m.beam([x,.88,.47*s],[x,y,.47*s],.051,ink.umber);}}return m;}
function civic(id:string){
  const m=new Card();
  if(id==='cot-co'){for(let i=0;i<3;i++)base(m,1.84-i*.35,1.82-i*.35,i*.22,.24,['#888571','#928473','#96877a'][i]);m.cyl(0,1.55,0,.21,.35,1.85,'#958170',8);m.cyl(0,2.6,0,.32,.34,.4,ink.bone,8);m.cyl(0,3.07,0,.025,.03,.55,ink.wood);m.box(.21,3.2,0,.44,.26,.026,ink.red);return m;}
  if(id==='hang-dao'){const h=houseForStreet();return h;}
  if(id==='lich-su'){
   const m=new Card();base(m,2.07,1.62,.02,.20,'#bba780');base(m,1.92,1.45,.22,1.01,ink.ochre);
   for(let i=0;i<3;i++){const x=(i-1)*.46;m.box(x,.68,.747,.29,.72,.04,ink.deep);m.box(x,1.02,.774,.34,.047,.055,ink.bone);}
   m.cyl(0,1.34,0,.79,.89,.49,'#dbaf68',8,1,PI/8);
   for(let j=0;j<8;j++){const a=j*PI/4,x=Math.sin(a)*.77,z=Math.cos(a)*.77;m.box(x,1.42,z,.25,.24,.025,ink.teal,skin.wood,0,a);}
   for(const [y,r,h] of [[1.57,1.12,.32],[1.99,.91,.31],[2.32,.66,.27]]){
    m.cyl(0,y,0,r,r+.02,.073,'#694e3c',8,1,PI/8);
    m.cyl(0,y+h*.5,0,r*.54,r,h,'#a85e3b',8,1,PI/8);
    m.cyl(0,y+h+.05,0,r*.51,r*.53,.13,ink.ochre,8,1,PI/8);
    for(let j=0;j<8;j++){const a=PI/8+j*PI/4;m.beam([Math.sin(a)*r,y+.026,Math.cos(a)*r],[Math.sin(a)*r*.54,y+h,Math.cos(a)*r*.54],.027,'#c28251');}
   }
   m.cyl(0,2.70,0,.02,.08,.21,ink.umber,8);return m;
  }
  base(m,2.8,1.25,.07,1.43,ink.ochre);for(let i=0;i<5;i++)m.box((i-2)*.46,.72,.65,.26,.52,.04,ink.teal);roof(m,1.55,3.05,1.52,ink.tile,.52,false);return m;
}
function houseForStreet(){const m=new Card();for(let j=0;j<3;j++){const x=(j-1)*.8,h=1.37+.18*j;m.box(x,h*.5,0,.76,h,1.05,[ink.mustard,ink.sand,ink.rose][j],skin.plaster);
  m.box(x,h+.04,0,.84,.13,1.18,ink.tile,skin.tile);m.box(x,.85,.55,.45,.42,.06,ink.teal);m.box(x,.25,.54,.47,.47,.05,ink.deep);m.box(x,.55,.66,.71,.057,.44,ink.ochre);}return m;}
export function landmark(id:string){
 if(id==='pho-duong-tau')return railway();
 if(civicModels[id])return civicModels[id]();
 const complex=templeComplex(id);
 if(complex)return complex;
 const models:Record<string,()=>Card>={'thap-rua':turtle,'nha-tho-lon':cathedral,'long-bien':bridge,'doan-mon':()=>temple(id),'o-quan-chuong':()=>temple(id)};
 return finishMonument(id,models[id]?.()??civic(id));
}
type Limb = 'thigh'|'shin'|'upperArm'|'forearm';
type FigurePalette = {coat:string;pants:string;skin:string;shoe:string};
function clothes(role:number):FigurePalette{
 return {coat:['#b06043','#406858','#c19548','#976647','#6d8051','#718390','#9a6b50','#346978'][role%8],
   pants:['#514e43','#514b40','#514934'][role%3],skin:['#c58e60','#d3a175','#b78560'][role%3],shoe:'#58422f'};
}
// Adjacent rings share a boundary. Broad, printed facets stay legible as the hat turns.
const hatTop=new THREE.LatheGeometry([new THREE.Vector2(.204,.842),new THREE.Vector2(.008,.979),new THREE.Vector2(0,.980)],32);
const hatRim=new THREE.LatheGeometry([new THREE.Vector2(0,.836),new THREE.Vector2(.196,.835),new THREE.Vector2(.204,.842)],32);
function coatAndHead(role:number,loose=true) {
 const m=new Card(),p=clothes(role);
 // A narrow neck, overlapping jacket fronts, separate hair and face define a profile from both directions.
 m.cyl(0,.460,0,.120,.151,.16,p.coat,10,.70);
 m.cyl(0,.590,-.004,.145,.128,.23,p.coat,10,.72);
 m.cyl(0,.701,.008,.048,.059,.085,p.skin,9,.90);
 const haircuts=['bun','crop','bob','crop','elder','fringe','bun','crop'] as const;
 portrait(m,0,.782,.007,.084,.097,.069,p.skin,haircuts[role%8],role===4);
 if(role!==7)jacketPrint(m,.623,.099,.105,p.coat,role===2?'scarf':role%2?'pocket':'lapel');
 const hat=role===0||role===2||role===7;
 if(hat){
   const start=m.colors.length;
   m.add(hatTop,0,0,.002,1,1,.98,'#e8c78a');
   for(let i=start;i<m.colors.length;i+=3){
     const azimuth=Math.atan2(m.positions[i],(m.positions[i+2]-.002)/.98);
     const tint=.98+.025*Math.cos(azimuth*8);
     for(let channel=0;channel<3;channel++)m.colors[i+channel]*=tint;
   }
   m.add(hatRim,0,0,.002,1,1,.98,'#aa844e');
 }
 else if(role===3){ // Motorcyclist with a two-tone half helmet and a pale centre stripe.
   m.cyl(0,.858,-.009,.065,.093,.085,'#526d70',12,1.03);
   m.box(0,.903,-.004,.022,.012,.101,'#dfca99');m.box(0,.846,.081,.15,.015,.078,'#485e60');
   for(const s of [-1,1])m.beam([s*.079,.845,.004],[s*.051,.744,.026],.012,'#5b5345');
 }
 else if(role===1){m.cyl(0,.866,.001,.064,.088,.052,shade(p.coat,.72),9,.94);m.box(0,.84,.075,.151,.018,.097,p.coat);}
 if(role===5){m.box(0,.555,-.102,.186,.20,.076,'#a05d48',skin.plain,0,0,-.025);m.box(0,.612,-.145,.169,.064,.018,'#c18c66');m.box(0,.584,-.156,.026,.022,.008,'#dbc588');}
 if(role===7){m.cyl(0,.70,0,.071,.082,.055,'#b84e2e',11,.98);
   if(loose)m.cut([[-.032,.09],[.036,.083],[.116,-.023],[.241,-.04],[.218,-.070],[.256,-.092],[.108,-.073],[.026,-.027]],.025,.658,-.111,.024,'#be512b',0);
   m.beam([-.113,.40,-.086],[.087,.702,-.091],.023,'#a58252',.011);
   if(loose){m.box(-.122,.405,-.078,.144,.165,.084,'#946b43',skin.wood,-.035,-.11,-.12);
   m.box(-.122,.457,-.128,.142,.056,.019,'#ab8052',skin.wood,-.035,-.11,-.12);
   m.box(-.124,.431,-.143,.016,.028,.009,'#c6a071');}
 }
 if(role===0){m.beam([-.48,.71,-.018],[0,.744,-.038],.025,ink.wood);m.beam([0,.744,-.038],[.48,.71,-.018],.025,ink.wood);
   for(const s of [-1,1]){for(const o of [-1,1])m.beam([s*.45,.71,-.018],[s*.46+o*.135,.255,0],.010,ink.umber);
     bowl(m,s*.46,.217,0,.17,ink.mustard);for(let i=0;i<4;i++)m.cyl(s*.46+(i-1.5)*.057,.282,(i%2-.5)*.080,.041,.044,.059,i%2?ink.gold:ink.orange,8);}}
 return m;
}
function limb(kind:Limb,role:number){
 const m=new Card(),p=clothes(role);
 if(kind==='thigh'){m.cyl(0,-.100,0,.061,.048,.204,p.pants,8,.93);}
 if(kind==='shin'){m.cyl(0,-.089,0,.049,.036,.180,p.pants,8,.93);m.cyl(0,-.179,.019,.044,.046,.046,p.shoe,8,1.58);m.box(0,-.201,.028,.068,.019,.104,shade(p.shoe,.72));}
 if(kind==='upperArm'){m.cyl(0,-.074,0,.044,.035,.155,p.coat,8,.95);}
 if(kind==='forearm'){m.cyl(0,-.049,0,.035,.030,.109,p.coat,8,.94);m.cyl(0,-.123,.002,.029,.021,.060,p.skin,8,.84);}
 return m;
}
const pivot={hip:.416,knee:-.204,shoulder:.645,elbow:-.147};
function append(m:Card,src:Card,x:number,y:number,z:number,rx=0,rz=0){
 const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,0,rz));
 const v=new THREE.Vector3(),n=new THREE.Vector3();
 for(let i=0;i<src.positions.length;i+=3){v.fromArray(src.positions,i).applyQuaternion(q);n.fromArray(src.normals,i).applyQuaternion(q);
   m.positions.push(v.x+x,v.y+y,v.z+z);m.normals.push(n.x,n.y,n.z);}
 for(const c of src.colors)m.colors.push(c);for(const uv of src.uvs)m.uvs.push(uv);
}
// The right forearm and the food share a small rotation about the elbow.
// The printed sleeve stays attached in both seated and standing poses.
export function streetCustomer(activity:string){
 const drinking=activity==='tea'||activity==='tea-guest';
 const seated=drinking||activity==='rice'||activity==='roll',ordering=activity==='order';
 const role=activity==='tea-seller'?6:activity==='bread'?5:activity==='rice'?4:activity==='skewer'?2:ordering?6:activity==='tea'?3:1;
 const m=new Card(),drop=seated?-.178:0;
 append(m,coatAndHead(role),0,drop,0);
 for(const side of [-1,1]){
  const thigh=seated?-1.48:side*.085;
  const hip=pivot.hip+drop;
  append(m,limb('thigh',role),side*.066,hip,0,thigh);
  append(m,limb('shin',role),side*.066,hip+pivot.knee*Math.cos(thigh),pivot.knee*Math.sin(thigh),seated?.22:0);
 }
 if(seated){
  const plastic=activity==='rice'?'#a3463c':'#427969';
  m.box(0,.224,-.008,.29,.04,.265,plastic);
  for(const side of [-1,1])for(const end of [-1,1]){
   m.beam([side*.108,.212,end*.097],[side*.139,.012,end*.122],.030,plastic);
  }
  for(const side of [-1,1])m.box(side*.125,.112,0,.015,.025,.21,plastic);
 }
 const sy=pivot.shoulder+drop;
 append(m,limb('upperArm',role),-.124,sy,0,-.53);
 append(m,limb('forearm',role),-.124,sy+pivot.elbow*Math.cos(.53),-pivot.elbow*Math.sin(.53),-1.42);
 const handY=sy-.142,handZ=.205;
 if(activity==='rice'){
  m.cyl(-.091,handY+.018,handZ,.067,.039,.045,'#56815a',6,1.13);
  m.cyl(-.091,handY+.044,handZ,.049,.058,.022,'#e4bb59',9);
 }else if(ordering){
  m.box(-.11,handY+.012,handZ,.096,.015,.064,'#97aa85',0,-.22,.2);
 }
 const reach=ordering?-1.02:-.72;
 const elbowY=sy+pivot.elbow*Math.cos(reach), elbowZ=pivot.elbow*Math.sin(reach);
 append(m,limb('upperArm',role),.124,sy,0,reach);
 const start=m.positions.length/3;
 const bend=ordering?-1.90:-2.47;
 append(m,limb('forearm',role),.124,elbowY,elbowZ,bend);
 const y=elbowY-.128*Math.cos(bend),z=elbowZ-.128*Math.sin(bend);
 if(activity==='rice'){
  m.beam([.124,y,z],[.099,y+.075,z-.046],.012,'#b89d69');
  m.cyl(.099,y+.078,z-.045,.021,.019,.012,'#e4c170',7);
 }else if(drinking||activity==='tea-seller'){
  m.cyl(.12,y+.036,z,.034,.029,.079,'#b88a4d',9);
  m.cyl(.12,y+.077,z,.034,.033,.008,'#e5d7ad',9);
 }else if(activity==='skewer'){
  m.beam([.124,y-.052,z+.02],[.079,y+.098,z-.025],.013,'#ccac77');
  for(let i=0;i<3;i++)m.box(.110-i*.010,y+.011+i*.029,z+.004-i*.009,.043,.033,.040,i%2?'#a75b35':'#bc7948',0,.08,.16);
 }else if(ordering){
  m.box(.122,y+.041,z+.005,.096,.10,.059,'#b99869',skin.plain,-.13);
  m.box(.122,y+.096,z-.001,.094,.018,.057,'#dbc19a',skin.plain,-.13);
 }else{
  const bread=activity==='bread';
  const loaf=new THREE.SphereGeometry(1,9,5);
  m.add(loaf,.112,y+.045,z-.010,bread?.041:.027,bread?.116:.088,.034,bread?'#d9a259':'#ddbc84',0,-.20,0,.24);
  loaf.dispose();
  m.box(.122,y+.007,z,.074,.077,.064,bread?'#e7dac0':'#b5c490',skin.plain,-.2,0,.24);
 }
 const model=m.geometry(),count=model.getAttribute('position').count,moving=new Float32Array(count*3);
 for(let i=start;i<count;i++)moving.set([1,elbowY,elbowZ],i*3);
 model.setAttribute('mealHand',new THREE.BufferAttribute(moving,3));
 return model;
}

export function figure(role:number){
 const m=coatAndHead(role),seated=role===1||role===3||role===4;
 for(const s of [-1,1]){
   const hipX=s*.069,hipY=pivot.hip,upper=seated?-.49:s*.10,kneeY=hipY+Math.cos(upper)*pivot.knee,kneeZ=Math.sin(upper)*pivot.knee;
   append(m,limb('thigh',role),hipX,hipY,0,upper);append(m,limb('shin',role),hipX,kneeY,kneeZ,seated?.34:upper*.60);
   const swing=role===1||role===3?-.60:s*.13,armX=s*.13;
   append(m,limb('upperArm',role),armX,pivot.shoulder,0,swing,s*.12);
   append(m,limb('forearm',role),armX+s*.017,pivot.shoulder+Math.cos(swing)*pivot.elbow,Math.sin(swing)*pivot.elbow,swing-.16,s*.06);
 }return m;
}
/** Traveller faces local +Z. The caller supplies a continuous step phase and a gait strength in [0,1]. */
export function createWalker(material:THREE.Material){
 const role=7,group=new THREE.Group(),body=new THREE.Group();
 const mesh=(card:Card)=>{const part=new THREE.Mesh(card.geometry(),material);part.castShadow=true;part.receiveShadow=true;return part;};
 group.add(body);body.add(mesh(coatAndHead(role,false)));
 const cloth=new Card();cloth.cut([[-.015,.04],[.04,.025],[.14,-.025],[.23,-.034],[.207,-.062],[.25,-.082],[.106,-.076],[.016,-.031]],0,0,0,.017,'#be512b');
 const scarf=mesh(cloth);scarf.position.set(.025,.676,-.110);body.add(scarf);
 const leather=new Card();leather.box(0,-.068,0,.144,.165,.084,'#946b43',skin.wood);leather.box(0,-.012,-.046,.142,.056,.019,'#ac8156',skin.wood);leather.box(0,-.042,-.058,.016,.028,.009,'#d1a66b');
 const satchel=mesh(leather);satchel.position.set(-.123,.479,-.080);body.add(satchel);
 const legs:{thigh:THREE.Group;shin:THREE.Group;s:number}[]=[],arms:{upper:THREE.Group;lower:THREE.Group;s:number}[]=[];
 for(const s of [-1,1]){
   const thigh=new THREE.Group(),shin=new THREE.Group();thigh.position.set(s*.069,pivot.hip,0);shin.position.set(0,pivot.knee,0);
   thigh.add(mesh(limb('thigh',role)),shin);shin.add(mesh(limb('shin',role)));body.add(thigh);legs.push({thigh,shin,s});
   const upper=new THREE.Group(),lower=new THREE.Group();upper.position.set(s*.13,pivot.shoulder,0);lower.position.set(0,pivot.elbow,0);
   upper.add(mesh(limb('upperArm',role)),lower);lower.add(mesh(limb('forearm',role)));body.add(upper);arms.push({upper,lower,s});
 }
 function pose(phase:number,amount:number,elapsed=0,cycling=false){
   const stride=Math.sin(phase)*amount;
   body.position.y=.022*(1-Math.cos(2*phase))*amount+.003*Math.sin(elapsed*2.3)*(1-amount);body.rotation.x=.046*amount;body.rotation.z=.042*stride;body.rotation.y=.065*stride;
   satchel.rotation.x=-.09+Math.sin(phase-.52)*amount*.26;satchel.rotation.z=-.10+.066*stride;
   scarf.rotation.y=.22+.13*Math.sin(elapsed*2.7)+.21*amount*Math.sin(phase-.63);scarf.rotation.z=.12*amount*Math.cos(phase);
   for(const {thigh,shin,s} of legs){thigh.rotation.x=cycling?-1.04+.25*s*stride:.70*s*stride;shin.rotation.x=cycling?1.19-.38*s*stride:.74*Math.max(0,-s*Math.cos(phase))*amount;}
   for(const {upper,lower,s} of arms){upper.rotation.x=cycling?-.49:-s*stride*.53;upper.rotation.z=s*(.112+.024*amount);lower.rotation.x=-.16-.19*Math.max(0,s*stride);}
 }
 pose(0,0);return {group,pose};
}

export function bicycle(){const m=new Card(),tyre=new THREE.TorusGeometry(.22,.017,5,16);
 for(const x of [-.33,.33]){
  m.add(tyre,x,.25,0,1,1,1,ink.deep);
  for(let i=0;i<6;i++){const a=i*PI/3;m.branch(new THREE.Vector3(x,.25,.014),new THREE.Vector3(x+Math.cos(a)*.209,.25+Math.sin(a)*.209,0),.007,.006,ink.stone);}
 }
 tyre.dispose();
 for(const [a,b] of [[[-.33,.25,0],[-.11,.52,0]],[[-.11,.52,0],[.02,.23,0]],[[.02,.23,0],[.23,.52,0]],[[.23,.52,0],[.33,.25,0]],[[-.11,.52,0],[.23,.52,0]],[[-.33,.25,0],[.02,.23,0]]] as const)m.branch(new THREE.Vector3(...a),new THREE.Vector3(...b),.021,.019,ink.teal);
 m.box(-.11,.56,0,.19,.06,.10,ink.wood);m.box(.23,.58,0,.08,.14,.038,ink.wood);m.box(.22,.66,0,.068,.035,.19,ink.wood);return m;}
export function prop(kind:string){const m=new Card();
 if(kind==='lamp'){m.cyl(0,.69,0,.029,.052,1.38,ink.teal,7);m.cyl(0,.13,0,.081,.13,.25,ink.teal,7);m.cyl(0,1.46,0,.165,.09,.24,ink.cream,6);m.cyl(0,1.62,0,.02,.185,.13,ink.teal,6);m.cyl(0,1.70,0,0,.038,.09,ink.wood,5);}
 else if(kind==='motorbike'||kind==='cyclo'){const b=bicycle();if(kind==='motorbike'){b.box(0,.38,0,.41,.20,.22,ink.teal);b.box(-.055,.516,0,.32,.08,.15,ink.wood);b.box(.23,.56,0,.16,.20,.13,ink.rust);}else{b.box(.30,.44,0,.4,.12,.39,ink.rust);b.box(.13,.637,0,.064,.274,.37,ink.rust);b.box(.27,.84,0,.49,.062,.49,ink.ochre);for(const side of [-1,1])b.beam([.1,.47,side*.19],[.1,.83,side*.19],.028,ink.wood);}return b;}
 else if(kind==='cart'){m.box(0,.26,0,.48,.32,.32,ink.ochre);for(const s of [-1,1])m.box(s*.21,.48,0,.035,.52,.035,ink.wood);m.box(0,.78,0,.69,.045,.48,ink.rust);for(let i=0;i<4;i++)bowl(m,(i-1.5)*.098,.44,(i%2-.5)*.104,.063,i%2?ink.gold:ink.orange);}
 else if(kind==='lotus'){m.cyl(0,.02,0,.14,.15,.026,ink.moss,9,.75);for(let i=0;i<4;i++)m.leaf(0,.023,0,.055,.085,'#d1af99',i*1.57,.6);}
 else if(kind==='lantern'){m.cyl(0,.59,0,.028,.043,1.18,ink.wood,6);m.beam([0,1.18,0],[.29,1.18,0],.033,ink.wood);m.cyl(.26,.99,0,.11,.12,.22,ink.red,8);m.cyl(.26,.855,0,.032,.02,.09,ink.ochre,6);}
 else if(kind==='bench'){for(const x of [-.29,.29])for(const z of [-.11,.11])m.box(x,.14,z,.045,.28,.045,ink.teal);m.box(0,.29,0,.75,.075,.30,ink.wood);m.box(0,.44,-.13,.77,.17,.055,ink.mustard);}
 else if(kind==='stool'){for(const x of [-.1,.1])for(const z of [-.1,.1])m.box(x,.105,z,.045,.21,.045,ink.red);m.box(0,.22,0,.29,.05,.29,ink.red);}
 else {m.cyl(0,.08,0,.6,.55,.16,ink.moss,10,.58);}
 return m;}
