import * as T from 'three';
import {Card, ink, shade, skin} from './paper';

type XYZ=[number,number,number];
const pi=Math.PI;
const lime='#e8d6af',gray='#aaa28c',wood='#80503d',red='#9c4e39',vermilion='#b7573c',dark='#403e35',gold='#d9ac6b',roofRed='#a7553c',jade='#4a7060';

function setPiece(m:Card,piece:Card,x:number,y:number,z:number,angle=0,scale=1){
 const cs=Math.cos(angle),sn=Math.sin(angle);
 for(let i=0;i<piece.positions.length;i+=3){
  const px=piece.positions[i],pz=piece.positions[i+2],nx=piece.normals[i],nz=piece.normals[i+2];
  m.positions.push(x+(px*cs+pz*sn)*scale,y+piece.positions[i+1]*scale,z+(pz*cs-px*sn)*scale);
  m.normals.push(nx*cs+nz*sn,piece.normals[i+1],nz*cs-nx*sn);
 }
 for(const v of piece.colors)m.colors.push(v);
 for(const v of piece.uvs)m.uvs.push(v);
}
function steps(m:Card,x:number,z:number,w:number,y:number,count:number){
 for(let i=0;i<count;i++)m.box(x,(i+1)*y/(2*count),z-i*.076,w-i*.019,y*(i+1)/count,.17,shade(lime,1-i*.018),skin.brick);
}
function ring(m:Card,x:number,y:number,z:number,r:number,thickness:number,color:string,angle=0){
 const g=new T.TorusGeometry(r,thickness,5,28);
 m.add(g,x,y,z,1,1,1,color,skin.wood,0,angle);g.dispose();
}
function lantern(m:Card,x:number,y:number,z:number,r:number){
 m.cyl(x,y+r*1.60,z,.007,.007,r*1.04,wood,5);
 m.cyl(x,y+r*.48,z,r*.62,r,r*.8,vermilion,10);
 m.cyl(x,y-r*.28,z,r,r*.64,r*.73,red,10);
 m.cyl(x,y+r*.89,z,r*.57,r*.68,r*.12,gold,9);
 m.cyl(x,y-r*.67,z,r*.55,r*.46,r*.13,gold,9);
 m.box(x,y-r*.99,z,r*.1,r*.58,r*.10,red);
}
function screen(m:Card,x:number,y:number,z:number,w:number,h:number){
 m.box(x,y,z,w,h,.032,dark,skin.wood);
 for(const side of [-1,1])m.box(x+side*w*.48,y,z+.024,.035,h+.045,.043,wood);
 for(const s of [-1,1])m.box(x,y+s*h*.48,z+.025,w,.035,.044,vermilion);
 m.box(x,y-.23*h,z+.027,w*.87,h*.39,.028,red,skin.wood);
 for(let j=-2;j<3;j++)m.box(x+j*w*.145,y+.18*h,z+.028,.012,h*.46,.014,'#c29059');
 m.box(x,y+.14*h,z+.032,w*.84,.014,.015,gold);
}
function incense(m:Card,x:number,y:number,z:number,r=.13){
 m.cyl(x,y+r*.3,z,r*.42,r*.54,r*.6,wood,9);
 m.cyl(x,y+r*.94,z,r*.94,r*.48,r*.80,'#876840',10);
 m.cyl(x,y+r*1.40,z,r,r*.93,r*.13,gold,10);
 for(const side of [-1,1])m.beam([x+side*r*.80,y+r,z],[x+side*r*1.24,y+r*1.57,z],.027,gold);
 for(let j=0;j<3;j++)m.beam([x+(j-1)*r*.25,y+r*1.4,z],[x+(j-1)*r*.42,y+r*(2.5+(j%2)*.33),z],.009,red);
}
function border(m:Card,x:number,z:number,length:number,direction:number,baseY:number){
 const c=Math.cos(direction),s=Math.sin(direction),n=Math.max(2,Math.ceil(length/.33));
 const at=(t:number):[number,number]=>[x+(t-.5)*length*c,z+(t-.5)*length*s];
 for(let j=0;j<=n;j++){const [px,pz]=at(j/n);
  m.box(px,baseY+.135,pz,.054,.27,.054,gray);m.cyl(px,baseY+.285,pz,.016,.048,.06,lime,6);}
 const [ax,az]=at(0),[bx,bz]=at(1);for(const h of [.10,.215])m.beam([ax,baseY+h,az],[bx,baseY+h,bz],.033,lime);
}

/** Four sloped facets, concave from ridge to tip, with rising diagonal hips and a shadowed underside. */
function tiledRoof(w:number,d:number,rise:number,color:string):Card{
 const m=new Card(),hw=w/2,hd=d/2,ridge=Math.max(w*.095,(w-d*.65)/2),eave=Math.min(.16,d*.12);
 const ridgeColor=shade(color,1.23),rim=shade(color,.72);
 const at=(face:number,u:number,v:number):XYZ=>{
  const cv=eave*Math.pow(Math.abs(u),4)*v*v;
  const y=rise*Math.pow(1-v,1.34)+cv;
  if(face<2)return [u*(ridge+(hw-ridge)*v),y,(face===0?1:-1)*hd*v];
  return [(face===2?1:-1)*(ridge+(hw-ridge)*v),y,u*hd*v];
 };
 const p:number[]=[],uv:number[]=[];
 const vertex=(face:number,u:number,v:number)=>{const xyz=at(face,u,v);p.push(...xyz);uv.push((u+1)/2,1-v);};
 for(let face=0;face<4;face++){
  const cols=10,rows=4;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=i*2/cols-1,b=(i+1)*2/cols-1,top=j/rows,bottom=(j+1)/rows;
   const tri=[[a,top],[a,bottom],[b,bottom],[a,top],[b,bottom],[b,top]];
   if(face===1||face===2)tri.reverse();
   for(const [u,v] of tri)vertex(face,u,v);
  }
  // Ribs stop short of the ridge so the crown remains legible from above.
  const lastRib=face<2?5:4; // The long pitches already own the shared hip ribs.
  for(let i=-lastRib;i<=lastRib;i++){const u=i/5;for(let j=1;j<4;j++){
   const a=at(face,u,j/4),b=at(face,u,(j+1)/4);
   if(Math.hypot(a[0]-b[0],a[2]-b[2])>.001)m.beam(a,b,i%5===0?.029:.012,i%5===0?ridgeColor:shade(color,1.07));}}
  for(let j=0;j<8;j++){const a=at(face,j/4-1,1),b=at(face,(j+1)/4-1,1);
   m.beam(a,b,.040,rim);m.beam([a[0],a[1]-.045,a[2]],[b[0],b[1]-.045,b[2]],.033,wood);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 m.add(g,0,0,0,1,1,1,color,skin.tile);g.dispose();m.box(0,-.037,0,w*.96,.062,d*.96,wood,skin.wood);
 m.beam([-ridge,rise+.013,0],[ridge,rise+.013,0],.065,ridgeColor);
 for(const side of [-1,1]){
  m.beam([side*ridge,rise+.015,0],[side*(ridge+.075),rise+.083,0],.047,lime);
  for(const end of [-1,1]){
   const x=hw*side,z=hd*end;
   m.beam([x*.963,eave*.87,z*.963],[x,eave+.067,z],.042,ridgeColor);
   m.beam([x,eave+.067,z],[x*1.018,eave+.122,z*.990],.026,ridgeColor);
  }
 }
 return m;
}
function column(m:Card,x:number,z:number,baseY:number,h:number,r:number){
 m.box(x,baseY+.047,z,r*2.4,.094,r*2.4,gray,skin.brick);
 m.cyl(x,baseY+h/2,z,r*.83,r,h,red,10);
 m.cyl(x,baseY+h*.93,z,r*1.32,r*1.06,h*.09,gold,8);
 m.box(x,baseY+h,z,r*2.94,.07,r*2.72,wood);
}
function hall(w:number,d:number,h:number,open=false){
 const m=new Card(),cols=w>1.1?4:2;
 m.box(0,.068,0,w*.97,.135,d*.95,gray,skin.brick);m.box(0,.153,0,w,.045,d, lime);
 if(!open){
  m.box(0,h*.59,-d*.11,w*.81,h*.8,d*.64,'#d0ac74',skin.plaster);
  for(let j=0;j<3;j++)screen(m,(j-1)*w*.264,h*.58,d*.22,w*.232,h*.62);
 }
 for(const s of [-1,1])for(let i=0;i<cols;i++)column(m,w*.42*(2*i/(cols-1)-1),s*d*.37,.175,h-.18,.043);
 m.box(0,h-.045,0,w*.90,.099,d*.79,wood,skin.wood);
 m.box(0,h+.017,0,w*.96,.044,d*.85,gold);
 setPiece(m,tiledRoof(w*1.1,d*1.10,w*.15,roofRed),0,h+.05,0);
 if(!open){m.box(0,h*.83,d*.248,w*.30,.093,.035,wood);m.box(0,h*.83,d*.273,w*.21,.022,.015,gold);}
 return m;
}
function ngocSon(){
 const m=new Card();
 // The causeway and island are shared world geometry. This model begins at the eastern gate.
 m.box(-.02,.062,-.05,3.78,.124,2.71,'#a9a281',skin.brick);m.box(-.02,.135,-.05,3.74,.023,2.68,'#caae80',skin.brick);
 setPiece(m,hall(1.68,1.03,1.11),-.97,.141,-.34,pi/2);
 setPiece(m,hall(1.64,.86,.93),-.11,.141,-.38,pi/2);
 const gate=new Card();
 for(const s of [-1,1]){gate.box(s*.30,.44,0,.21,.86,.6,lime,skin.brick);gate.box(s*.30,.055,0,.29,.11,.69,gray);}
 gate.box(0,.78,0,.76,.14,.59,lime);gate.box(0,.98,0,.54,.30,.43,'#b77954',skin.plaster);
 screen(gate,0,.98,.234,.24,.22);setPiece(gate,tiledRoof(.87,.68,.25,roofRed),0,1.145,0);
 for(const s of [-1,1])lantern(gate,s*.29,.64,.325,.071);
 setPiece(m,gate,1.54,.15,-.045,pi/2);
 const pav=hall(1.05,.91,.95,true);pav.box(0,1.16,0,.55,.19,.44,red,skin.wood);
 setPiece(pav,tiledRoof(.81,.71,.23,'#965139'),0,1.29,0);setPiece(m,pav,.32,.145,.84);
 for(const s of [-1,1])lantern(m,-.19,.98,s*.53-.38,.063);
 border(m,.03,-1.36,3.42,0,.15);border(m,-.32,1.29,2.7,0,.15);
 for(const z of [-.88,.69])border(m,1.78,z,.75,pi/2,.15);
 incense(m,.88,.15,.21,.124);return m;
}
function vanMieu(){
 const m=new Card(),floor=1.38;
 m.box(0,.065,0,2.57,.13,2.11,gray,skin.brick);m.box(0,.16,0,2.37,.11,1.94,lime,skin.brick);
 for(const x of [-.81,.81])for(const z of [-.61,.61]){
  m.box(x,.32,z,.36,.22,.38,gray,skin.brick);m.box(x,.83,z,.25,1.06,.26,'#b3ad99',skin.brick);
  for(const y of [.43,1.19,1.30])m.box(x,y,z,.33,.058,.35,lime);
 }
 m.box(0,floor,0,2.12,.15,1.67,wood,skin.wood);m.box(0,floor+.105,0,2.2,.054,1.74,red);
 const wall=new Card(),h=.81;
 // A square frame around a circular void replaces the old square window decal.
 const geom=new T.Shape();geom.moveTo(-.65,0);geom.lineTo(.65,0);geom.lineTo(.65,h);geom.lineTo(-.65,h);geom.closePath();
 const hole=new T.Path();hole.absarc(0,h*.52,.315,0,2*pi,true);geom.holes.push(hole);
 const profile=new T.ExtrudeGeometry(geom,{depth:.045,bevelEnabled:false,curveSegments:16});
 wall.box(0,h*.52,-.085,.73,.71,.019,'#4c4132',skin.wood);
 wall.add(profile,0,0,0,1,1,1,red,skin.wood);profile.dispose();ring(wall,0,h*.52,.061,.321,.026,gold);
 for(let i=0;i<16;i++){const a=2*pi*i/16,dx=Math.cos(a),dy=Math.sin(a);
  const end=Math.min(.60/Math.max(.001,Math.abs(dx)),.36/Math.max(.001,Math.abs(dy)));
  wall.beam([dx*.349,h*.52+dy*.349,.061],[dx*end,h*.52+dy*end,.061],.025,gold);}
 for(const s of [-1,1]){setPiece(m,wall,0,1.51,s*.655,s===1?0:pi);
  setPiece(m,wall,s*.655,1.51,0,s*pi/2);}
 for(const [x,z,a] of [[0,.83,0],[0,-.83,0],[-1.06,0,pi/2],[1.06,0,pi/2]])border(m,x,z,a===0?2.10:1.60,a,1.51);
 setPiece(m,tiledRoof(2.53,2.1,.35,roofRed),0,2.34,0);m.box(0,2.67,0,1.21,.28,1.02,red,skin.wood);
 setPiece(m,tiledRoof(1.83,1.59,.35,'#a45a42'),0,2.84,0);
 steps(m,0,1.12,1.40,.20,3);return m;
}
function lotusPond(m:Card,w:number,d:number){
 m.box(0,.060,0,w,.12,d,gray,skin.brick);m.box(0,.13,0,w-.10,.022,d-.10,'#548679',skin.water);
 const rim=.079;
 for(const s of [-1,1]){m.box(s*(w-rim)/2,.152,0,rim,.057,d,lime);m.box(0,.152,s*(d-rim)/2,w-2*rim,.057,rim,lime);}
 for(let i=0;i<26;i++){const x=Math.sin(i*7.71)*w*.42,z=Math.cos(i*4.24)*d*.41;
  if(Math.abs(x)<.60&&z>.22)continue;
  m.cyl(x,.157,z,.062,.064,.014,i%3===0?'#7f9d6c':'#71916a',10,.79,i*.9);
  if(i%4===0){for(let k=0;k<6;k++){const a=k*pi/3;m.leaf(x+.027*Math.cos(a),.167,z+.027*Math.sin(a),.036,.066,'#cb8e96',a,.8);}
   m.cyl(x,.19,z,.017,.014,.023,'#d7ba6c',7);}
 }
}
function onePillar(){
 const m=new Card();lotusPond(m,3.32,3.22);
 m.cyl(0,.77,0,.21,.245,1.26,gray,12);m.cyl(0,.22,0,.30,.37,.15,'#8b8a77',12);
 for(const a of [0,pi/2,pi,3*pi/2]){
  const dx=Math.cos(a),dz=Math.sin(a);
  m.beam([dx*.16,.95,dz*.16],[dx*.63,1.48,dz*.63],.105,wood);
 }
 const house=hall(1.67,1.42,1.0);setPiece(m,house,0,1.38,0);
 for(const side of [-1,1])border(m,side*.76,0,1.26,pi/2,1.55);
 for(let i=0;i<11;i++){const dz=1.84-i*.118,top=.17+i*.122;
  m.box(0,top-.042,dz,.51,.084,.16,gray,skin.brick);
  if(i%2===0)for(const s of [-1,1])m.box(s*.26,top+.09,dz,.031,.18,.031,lime);
 }
 for(const s of [-1,1])m.beam([s*.26,.34,1.84],[s*.26,1.58,.60],.044,lime);
 incense(m,0,1.55,.56,.076);return m;
}
function tranQuoc(){
 const m=new Card();m.box(0,.10,-.05,2.82,.20,2.08,'#b8a183',skin.brick);
 const tx=.46,tz=.10;
 for(let j=0;j<3;j++)m.cyl(tx,.22+j*.125,tz,.87-j*.08,.90-j*.08,.15,shade(gray,1+j*.035),6,1,pi/6);
 for(let i=0;i<11;i++){
  const r=.62-i*.037,y=.56+i*.279;
  m.cyl(tx,y+.103,tz,r*.95,r,.208,i%2?'#ad6047':'#b36a4a',6,1,pi/6);
  m.cyl(tx,y+.219,tz,r*1.08,r*1.17,.075,'#c47d57',6,1,pi/6);
  m.cyl(tx,y+.265,tz,r*.96,r*1.08,.040,'#e2b285',6,1,pi/6);
  for(let face=0;face<6;face++){const a=face*pi/3,nx=Math.sin(a),nz=Math.cos(a),rad=r*.861;
   const x=tx+nx*rad,z=tz+nz*rad;
   m.box(x,y+.113,z,r*.28,.147,.024,'#784a3d',skin.brick,0,a);
   m.cyl(x+.016*nx,y+.102,z+.016*nz,.026,.042,.068,lime,7);
   m.cyl(x+.016*nx,y+.149,z+.016*nz,.023,.024,.034,lime,7);
  }
 }
 for(let i=0;i<5;i++)m.cyl(tx,3.68+i*.078,tz,.17-i*.028,.215-i*.029,.088,lime,8);
 setPiece(m,hall(1.32,.97,.74),-.69,.20,-.35,pi/2);
 for(let i=0;i<3;i++){const x=-1.08+i*.31;m.cyl(x,.36,.63,.084,.145,.28,'#af8b68',6);m.cyl(x,.55,.63,.014,.111,.17,lime,6);}
 border(m,0,1.02,2.58,0,.2);return m;
}
function tayHo(){
 const m=new Card();
 m.box(0,.09,0,3.45,.18,2.30,'#bca581',skin.brick);
 setPiece(m,hall(2.72,1.11,1.32),-.12,.18,-.42);
 setPiece(m,hall(1.55,.71,.95),-.13,.18,.47);
 for(const side of [-1,1]){
  const x=side*1.35;m.box(x,.61,.70,.13,.87,.14,lime,skin.brick);
  m.cyl(x,1.10,.70,.015,.128,.22,gray,4,1,pi/4);
  lantern(m,x-side*.16,.88,.65,.059);
 }
 incense(m,.48,.20,.90,.12);return m;
}
export function templeComplex(id:string):Card|null{
 switch(id){
  case 'ngoc-son':return ngocSon();
  case 'van-mieu':return vanMieu();
  case 'chua-mot-cot':return onePillar();
  case 'tran-quoc':return tranQuoc();
  case 'phu-tay-ho':return tayHo();
  default:return null;
 }
}
function shutter(m:Card,x:number,y:number,z:number,w:number,h:number){
 m.box(x,y,z,w+.07,h+.065,.043,lime);
 m.box(x,y,z+.027,w,h,.024,jade,skin.wood);
 for(let j=0;j<5;j++)m.box(x,y+h*(j-2)*.16,z+.047,w*.87,.014,.024,shade(jade,1.32),0,.24);
 m.box(x,y,z+.048,.018,h,.024,'#a9aa86');
}
function museumWing(m:Card,x:number,z:number,w:number,upper:boolean){
 const h=upper?1.52:1.17;
 m.box(x,h*.5+.12,z,w,h,1.13,'#d8ad62',skin.plaster);
 m.box(x,h+.12,z,w+.13,.09,1.24,lime);m.box(x,.17,z,w+.12,.15,1.23,gray,skin.brick);
 for(let i=0;i<3;i++){const wx=x+w*(i-1)*.31;shutter(m,wx,h*.61+.08,z+.588,w*.19,h*.39);if(upper)shutter(m,wx,h*.22+.04,z+.588,w*.17,h*.22);}
 setPiece(m,tiledRoof(w+.20,1.32,.34,'#9c5941'),x,h+.22,z);
}
function flag(m:Card){
 const shape=new T.Shape();
 for(let i=0;i<10;i++){const a=pi*.5+pi*i/5,r=i%2?.035:.077,x=Math.cos(a)*r,y=Math.sin(a)*r;if(i)shape.lineTo(x,y);else shape.moveTo(x,y);}shape.closePath();
 const star=new T.ShapeGeometry(shape);m.add(star,.20,3.20,.016,1,1,1,'#e6bd56');m.add(star,.20,3.20,-.016,1,1,1,'#e6bd56',0,0,pi);star.dispose();
 for(let i=0;i<5;i++){const h=.79+i*.29,r=.31-i*.022;for(let face=0;face<4;face++){
  const a=pi*face/2+pi*.125,x=Math.sin(a)*r,z=Math.cos(a)*r;
  m.box(x,h,z,.069,.105,.026,'#594a3a',skin.brick,0,a);}}
 for(const s of [-1,1]){steps(m,s*.45,.94,.42,.28,4);
  m.box(s*.45,.28,.842,.36,.36,.029,wood,skin.brick);m.box(s*.45,.49,.848,.43,.062,.065,lime);}
}
/** Characteristic details that sit on the building rather than floating scene dressing. */
export function finishMonument(id:string,m:Card){
 switch(id){
 case 'thap-rua':
  for(const s of [-1,1])for(let j=0;j<16;j++){const x=(j-7.5)*.147;
   m.box(x,1.216,s*.775,.045,.064,.036,lime);}
  for(const s of [-1,1])for(const j of [-1,0,1]){const x=j*.75;
   m.box(x,.392,s*.767,.32,.055,.045,'#aaa68e');}
  break;
 case 'cot-co': flag(m);break;
 case 'o-quan-chuong':
 case 'doan-mon':{
  const w=id==='doan-mon'?3.6:2.5;
  for(const s of [-1,1]){m.box(s*(w*.5-.15),.52,.18,.328,.98,.944,gray,skin.brick);
   for(let j=0;j<4;j++)m.box(s*(w*.5-.15),.19+j*.23,.657,.35,.033,.045,'#b1aa91');
   steps(m,s*(w*.47-.09),.82,.38,.38,4);}
  for(let j=0;j<Math.round(w*5);j++)m.box(-w*.49+j*.205,1.32,.77,.11,.14,.115,gray,skin.brick);
  if(id==='doan-mon'){
   m.box(0,1.43,.77,w,.045,.144,'#c1a267');
   for(let i=0;i<8;i++)for(const sign of [-1,1])m.box(sign*(w*.48-i*.17),.09+(i%4)*.22,.654,.13+(i%3)*.042,.042,.028,i%2?'#908570':'#777a6c',skin.brick);
  }
  m.box(0,1.12,.833,.59,.13,.035,wood);m.box(0,1.12,.858,.39,.03,.012,gold);
  break;}
 case 'lich-su':
  for(const sign of [-1,1])for(let k=0;k<4;k++){
   const x=sign*(.81+k*.25);m.box(x,1.21,.46,.052,.20,.135,'#886e49',skin.wood, -.20);
  }

  for(const side of [-1,1])museumWing(m,side*1.34,-.23,1.19,false);
  for(let j=0;j<5;j++)m.box((j-2)*.21,1.64,.61,.12,.22,.035,'#64543f');
  break;
 case 'hang-dao':
  for(const s of [-1,0,1]){const x=s*.80;shutter(m,x,.98,.555,.36,.28);
   for(let j=0;j<5;j++)m.box(x+(j-2)*.12,.77,.668,.024,.18,.035,wood);
   m.box(x,.867,.668,.61,.024,.034,wood);lantern(m,x+.24,.48,.71,.055);
   for(const side of [-1,1])m.box(x+side*.30,.89,.56,.037,1.10,.05,lime);}
  break;
 case 'long-bien':
  for(const side of [-1,1]){for(let j=-8;j<9;j++)m.box(j*.268,.978,side*.53,.037,.29,.038,'#776345');
   m.box(0,1.121,side*.53,4.60,.028,.034,ink.umber);
   for(let j=0;j<4;j++){const x=-1.72+j*1.14;m.beam([x,.96,side*.469],[x+.57,1.36,side*.469],.023,'#af7850');}}
  break;
 }
 return m;
}
