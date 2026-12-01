import * as T from 'three';
import {Card,ink,skin} from './paper';
import {portrait,jacketPrint} from './figure-print';

type Pose='read'|'chess'|'picnic';
const face='#d6a17c',trousers='#47565a';
const ellipsoid=new T.SphereGeometry(1,10,8);
function round(m:Card,x:number,y:number,z:number,w:number,h:number,d:number,col:string){
 m.add(ellipsoid,x,y,z,w,h,d,col);
}
// The seat is the origin. Bent knees extend towards local +Z.
export function seatedVisitor(pose:Pose,coat:string,variant=0){
 const m=new Card(),head=new Card(),arm=new Card(),crossed=pose==='picnic',height=crossed?.060:.25;
 m.box(0,.065,0,.232,.115,.175,trousers,skin.plain);
 m.cyl(0,.24,-.018,.143,.115,.28,coat,10,.72);
 m.box(0,.354,.054,.042,.064,.015,'#e2c7a4',0,.12);
 m.cyl(0,.408,.005,.040,.044,.08,face,9);
 const style=pose==='chess'?(variant?'elder':'crop'):pose==='read'?'bob':variant?'bun':'fringe';
 portrait(head,0,.515,.008,.105,.118,.085,face,style,pose==='chess'&&variant===1||pose==='read');
 jacketPrint(m,.292,.095,.103,coat,pose==='picnic'&&variant?'scarf':pose==='chess'?'pocket':'lapel');
 if(pose==='chess'&&!variant){
  head.cyl(0,.605,-.010,.078,.111,.053,'#64695a',10,.94);
  head.box(0,.591,.082,.163,.019,.100,'#586051',0,-.045);
 }
 if(pose==='read'||pose==='picnic'&&variant){
  // Broad checks on the back remain visible from the overhead camera.
  for(const s of [-1,1])m.box(s*.071,.267,-.107,.027,.14,.012,'#d3b396',0,0,s*.12);
  m.box(0,.325,-.113,.163,.025,.012,'#d9bba0');
  for(let i=-2;i<=2;i++)m.box(i*.024,.28+(i%2===0?.014:0),-.121,.018,.018,.012,'#e8c394');

 }
 for(const s of [-1,1]){
  const kneeX=s*(crossed?.195:.094);
  m.beam([s*.065,.060,0],[kneeX,.024,.151],.089,trousers);
  const shoeX=crossed?-s*.03:kneeX,shoeZ=crossed?.21:.18;
  m.beam([kneeX,.023,.151],[shoeX,-height+.045,shoeZ],.071,trousers);
  round(m,shoeX,-height+.035,shoeZ+.036,.050,.033,.077,'#544638');
  const handZ=pose==='read'?.196:pose==='chess'&&s>0?.28:.139,handY=pose==='read'?.292:.200;
  const sleeve=s===1&&pose!=='read'?arm:m;
  sleeve.beam([s*.124,.337,.006],[s*.155,.203,.061],.066,coat);
  sleeve.beam([s*.155,.203,.061],[s*.114,handY,handZ],.052,coat);
  round(sleeve,s*.114,handY,handZ,.032,.029,.037,face);
 }
 if(pose==='read'){
  for(const s of [-1,1]){
   m.box(s*.066,.295,.185,.136,.020,.164,'#853e34',0,.53,0,s*.18);
   m.box(s*.064,.308,.182,.124,.014,.151,'#f1dfb9',0,.53,0,s*.18);
   for(let i=0;i<3;i++)m.box(s*.065,.316+.017*i,.217-.027*i,.083,.006,.006,'#ac9671',0,0,0,s*.18);
  }
 }
 return {body:m,head,arm};
}
export function readingBench(){
 const m=new Card();
 for(const x of [-.38,.38])for(const z of [-.105,.105])m.box(x,.13,z,.054,.26,.055,ink.teal);
 for(const z of [-.11,0,.11])m.box(0,.265,z,.99,.046,.095,'#a77c53',skin.wood);
 for(const x of [-.38,.38])m.beam([x,.22,-.15],[x,.56,-.19],.044,ink.teal);
 for(const h of [.413,.511])m.box(0,h,-.17,.96,.070,.035,'#aa8057',skin.wood,-.11);
 return m;
}
export function picnicCloth(){
 const m=new Card();
 // A single printed surface: the checks share edges and never overlay the cloth.
 const cols=14,rows=10,tile=.137;
 for(let iz=0;iz<rows;iz++)for(let ix=0;ix<cols;ix++){
  const tone=['#d49678','#dba48b','#ecd3b1','#e3bfa0'][(ix%2)*2+iz%2];
  m.box((ix-(cols-1)/2)*tile,.008,(iz-(rows-1)/2)*tile,tile,.014,tile,tone);
 }
 for(const side of [-1,1])for(let i=0;i<16;i++)m.box(side*.982,.007,(i-7.5)*.074,.052,.009,.013,'#e9d5b3');
 const bx=.50,bz=-.37;
 m.box(bx,.133,bz,.35,.225,.233,'#b88a50',skin.wood);
 for(let i=0;i<4;i++)m.box(bx,.065+.049*i,bz,.36,.016,.244,'#d1a76e');
 for(let i=0;i<9;i++){const a=i*Math.PI/9,b=(i+1)*Math.PI/9;
  m.beam([bx+.128*Math.cos(a),.225+.146*Math.sin(a),bz],[bx+.128*Math.cos(b),.225+.146*Math.sin(b),bz],.022,'#91643b');}
 m.cyl(0,.026,.15,.16,.145,.027,'#ece1bd',14);
 for(const [i,x] of [-.085,0,.075].entries())round(m,x,.079,.15+(i===1?.032:0),.05,.048,.046,['#ce7b40','#b69b53','#da9350'][i]);
 for(const s of [-1,1])m.cyl(s*.154,.061,-.040,.045,.036,.084,'#527c76',9);
 return m;
}
export function paperHeart(){
 const m=new Card();
 m.cut([[0,-.11],[-.119,.015],[-.110,.077],[-.068,.10],[-.032,.091],[0,.058],[.036,.093],[.076,.10],[.112,.076],[.119,.015]],0,0,0,.013,'#c55e64');
 return m;
}
