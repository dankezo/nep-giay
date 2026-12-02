import {townhouse as id} from '../../render/house-frontages';
import {Card,house,skin} from './paper';

type Front='timber'|'curve'|'recess'|'screen'|'cage'|'glass'|'slats'|'deco';
type Roof='tiles'|'tank'|'pergola'|'court'|'tumble'|'drying';
type Shop='silk'|'cafe'|'home'|'books'|'repair'|'glass';
type HousePlan={width:number;depth:number;floors:number;wall:string;joinery:string;front:Front;roof:Roof;shop:Shop};
const plans:Record<number,HousePlan>={
 [id.timber]:   {width:1.30,depth:1.89,floors:2,wall:'#d5b888',joinery:'#604432',front:'timber',roof:'tiles',shop:'silk'},
 [id.corner]:   {width:1.51,depth:1.77,floors:3,wall:'#dcc28b',joinery:'#47665a',front:'curve', roof:'pergola',shop:'cafe'},
 [id.loggia]:   {width:1.30,depth:1.85,floors:3,wall:'#c7d4c2',joinery:'#52746e',front:'recess',roof:'tank',shop:'glass'},
 [id.screen]:   {width:1.35,depth:1.81,floors:3,wall:'#bc7858',joinery:'#66564b',front:'screen',roof:'court',shop:'home'},
 [id.enclosed]: {width:1.42,depth:1.78,floors:3,wall:'#bfbba4',joinery:'#50665e',front:'cage',roof:'tank',shop:'repair'},
 [id.glass]:    {width:1.38,depth:1.83,floors:4,wall:'#dad9ce',joinery:'#495d60',front:'glass',roof:'tumble',shop:'glass'},
 [id.courtyard]:{width:1.26,depth:1.89,floors:2,wall:'#dec9a8',joinery:'#705145',front:'timber',roof:'court',shop:'books'},
 [id.stepped]:  {width:1.48,depth:1.79,floors:2,wall:'#deb785',joinery:'#4b7261',front:'deco',roof:'tumble',shop:'cafe'},
 [id.workshop]: {width:1.31,depth:1.84,floors:2,wall:'#d0b399',joinery:'#49666c',front:'cage',roof:'drying',shop:'repair'},
 [id.gallery]:  {width:1.46,depth:1.78,floors:3,wall:'#c8ad9c',joinery:'#795950',front:'recess',roof:'drying',shop:'home'},
 [id.fins]:     {width:1.36,depth:1.83,floors:3,wall:'#d3c9aa',joinery:'#9f7152',front:'slats',roof:'pergola',shop:'books'},
 [id.terrace]:  {width:1.27,depth:1.82,floors:3,wall:'#d2c3af',joinery:'#607266',front:'recess',roof:'pergola',shop:'home'},
};
const iron='#4e5a55',concrete='#d6ccba',glass='#6d8787',dark='#3f443c';
const storey=.75,firstSlab=.97;

export function houseSign(type:number){
 const plan=plans[type];
 if(!plan)return {shop:type%9,depth:1.04,y:1.03};
 if(plan.shop==='home')return null;
 const labels={silk:0,cafe:13,books:7,repair:14,glass:15};
 return {shop:labels[plan.shop],depth:plan.depth/2+.041,y:.95};
}

function glazing(m:Card,x:number,y:number,z:number,w:number,h:number,frame:string,panes:number){
 m.box(x,y,z,w,h,.032,frame);
 const cell=(w-.045)/panes;
 for(let j=0;j<panes;j++){
  const mid=x+(j-(panes-1)/2)*cell;
  m.box(mid,y,z+.021,cell-.022,h-.05,.013,j%2?glass:'#839893');
  m.box(mid,y+h*.30,z+.034,cell-.028,.015,.015,frame);
 }
}

function planter(m:Card,x:number,y:number,z:number,w:number){
 m.box(x,y+.047,z,w,.094,.11,'#9a7458',skin.brick);
 for(let j=0;j<6;j++)m.leaf(x+(j/5-.5)*w*.88,y+.09,z,.065,.10+j%3*.038,j%2?'#63794d':'#8e965e',j*.71,(j%3-1)*.53);
}

function shopFloor(m:Card,p:HousePlan){
 const w=p.width,z=p.depth/2;
 // A recessed entrance, room for the family stairs and actual side reveals.
 m.box(0,.44,z-.20,w-.095,.81,.05,dark,skin.wood);
 for(const side of [-1,1])m.box(side*(w/2-.052),.455,0,.10,.91,p.depth,p.wall,skin.plaster);
 m.box(0,.065,z-.055,w-.13,.065,.38,'#bfb29a',skin.brick);
 const doorX=-w*.32;
 m.box(doorX,.427,z-.055,.24,.69,.035,p.joinery,skin.wood);
 for(let j=0;j<4;j++)m.box(doorX-.085+j*.057,.43,z-.032,.012,.59,.012,'#a79576');
 m.box(doorX+.075,.42,z-.020,.014,.054,.015,'#c1ab79');
 const x=w*.12,bay=w*.55;
 if(p.shop==='home'||p.shop==='repair'){
  const h=p.shop==='home'?.67:.30;
  m.box(x,.80-h/2,z-.035,bay,h,.034,'#8b9993');
  for(let k=0;k<Math.floor(h/.06);k++)m.box(x,.78-k*.06,z-.009,bay-.018,.014,.016,'#647771');
  if(p.shop==='repair'){
   m.box(x,.29,z-.045,bay*.85,.036,.17,'#8c745b',skin.wood);
   for(const side of [-1,1])m.box(x+side*bay*.33,.17,z-.08,.032,.22,.04,iron);
   for(let k=0;k<4;k++)m.box(x+(k-1.5)*.096,.34,z-.052,.058,.07+k%2*.04,.06,k%2?'#ad8b62':iron);
  }
 }else if(p.shop==='glass'||p.shop==='cafe'){
  glazing(m,x,.46,z-.07,bay,.69,p.joinery,3);
  if(p.shop==='cafe'){m.box(x,.42,z+.045,bay,.04,.17,'#927354',skin.wood);
   for(let k=0;k<3;k++)m.cyl(x+(k-1)*.15,.466,z+.074,.026,.021,.055,'#cfbea0',7);}
 }else{
  for(let k=0;k<2;k++){
   const y=.19+k*.27;m.box(x,y,z-.045,bay,.027,.18,'#a08764',skin.wood);
   for(let j=0;j<6;j++){
    const xx=x+bay*(j-2.5)*.145,col=['#ae6957','#bba86f','#799b91','#8595a3'][(j+k)%4];
    if(p.shop==='books')m.box(xx,y+.083,z-.038,bay*.108,.14+(j%2)*.036,.104,col,skin.plain,0,0,j===5?-.13:0);
    else m.cyl(xx,y+.088,z-.034,.035,.036,.14+(j%3)*.035,col,8);
   }
  }
 }
 m.box(0,.88,z+.008,w*.94,.165,.046,p.shop==='home'?p.wall:p.joinery);
}

function guardrail(m:Card,w:number,y:number,z:number,color:string){
 m.box(0,y+.215,z,w,.023,.026,color);
 for(let i=0;i<7;i++)m.box((i-3)*w/6,y+.116,z,.018,.198,.020,color);
}

function upperFloor(m:Card,p:HousePlan,level:number){
 const w=p.width,z=p.depth/2,y=firstSlab+storey*level;
 const setback=(p.roof==='tumble'||p===plans[id.terrace])&&level===p.floors-2?.21:0;
 const face=z-setback;
 // A deep sill creates real shadow under a balcony when the sun changes direction.
 m.box(0,y+.333,-.14-setback/2,w,.666,p.depth-.28-setback,p.wall,skin.plaster);
 for(const s of [-1,1])m.box(s*(w/2-.04),y+.33,face-.13,.08,.66,.26,p.wall,skin.plaster);
 m.box(0,y-.01,-.005,w+.024,.075,p.depth+.01,concrete,skin.plaster);
 const glazingZ=face-.244;
 glazing(m,0,y+.34,glazingZ,w*.82,.585,p.joinery,p.front==='glass'?4:3);
 if(p.front==='timber'){
  for(let j=0;j<4;j++){
   const x=w*(j-1.5)*.224;
   m.box(x,y+.33,face-.072,w*.19,.52,.046,p.joinery,skin.wood);
   for(let k=0;k<6;k++)m.box(x,y+.142+k*.069,face-.042,w*.152,.021,.017,'#96795a',skin.wood,.23);
  }
  m.box(0,y+.627,face-.04,w-.08,.058,.10,p.joinery,skin.wood);
 }else if(p.front==='curve'){
  // Build the rounded balcony edge from contiguous segments along one drawn arc.
  const outline=[[-.46,0],[-.445,.058],[-.38,.118],[-.26,.15],[.26,.15],[.38,.118],[.445,.058],[.46,0]];
  m.box(0,y+.045,face,w*.91,.07,.12,concrete);
  for(let k=1;k<outline.length;k++){
   const [ax,az]=outline[k-1],[bx,bz]=outline[k],dx=(bx-ax)*w,dz=bz-az;
   for(const [h,thick,col] of [[.13,.145,p.wall],[.218,.034,concrete]] as const)
    m.box((ax+bx)*w/2,y+h,face+(az+bz)/2,Math.hypot(dx,dz)+.008,thick,.052,col,skin.plaster,0,-Math.atan2(dz,dx));
  }
  // The café has a second elevation. The balcony turns the corner at the
  // return wall, where tall shuttered doors open onto the same landing.
  const side=w/2,run=p.depth*.50;
  m.box(side+.035,y+.011,z-run/2,.16,.071,run+.04,concrete,skin.plaster);
  m.box(side+.103,y+.135,z-run/2,.032,.175,run,p.wall,skin.plaster);
  m.box(side+.104,y+.233,z-run/2,.048,.028,run+.025,concrete);
  for(const offset of [.22,.68]){
   const zz=z-offset*run;
   m.box(side+.010,y+.366,zz,.026,.49,.255,dark,skin.wood);
   m.box(side+.029,y+.365,zz,.018,.46,.014,concrete);
   for(const s of [-1,1]){
    m.box(side+.031,y+.35,zz+s*.161,.022,.48,.066,p.joinery,skin.wood);
    for(let j=0;j<5;j++)m.box(side+.047,y+.19+j*.073,zz+s*.161,.011,.013,.053,'#839184');
   }
  }
 }else if(p.front==='screen'){
  const width=w*.88;
  for(let j=0;j<=4;j++)m.box(0,y+.055+j*.145,face+.008,width,.027,.08,'#bd7958',skin.brick);
  for(let k=0;k<4;k++)for(let j=0;j<7;j++){
   const x=(j-3)*width/7;
   m.box(x,y+.126+k*.145,face+.01,.029,.138,.078,'#c48761',skin.brick,0,0,(j+k)%2?.37:-.37);
  }
 }else if(p.front==='slats'){
  for(let j=0;j<8;j++)m.box(w*(j-3.5)*.108,y+.34,face+.012,.042,.61,.112,p.joinery,skin.wood,0,-.42);
 }else if(p.front==='glass'){
  glazing(m,0,y+.335,face-.014,w-.12,.61,p.joinery,4);
  m.box(0,y+.648,face+.035,w,.033,.12,concrete);
 }else if(p.front==='deco'){
  for(const s of [-1,1]){
   const x=s*w*.249;glazing(m,x,y+.355,face-.027,w*.342,.495,p.joinery,2);
   m.box(x,y+.085,face+.025,w*.415,.05,.114,concrete);
  }
  for(let j=-1;j<=1;j++)m.box(j*.052,y+.40,face+.036,.025,.51-Math.abs(j)*.10,.06,concrete);
 }else{
  const cage=p.front==='cage',edge=face+.093;
  m.box(0,y+.025,face-.02,w*.93,.06,.255,concrete);
  guardrail(m,w*.88,y+.044,edge,cage?iron:p.joinery);
  if(cage){
   for(let j=0;j<6;j++)m.box((j-2.5)*w*.17,y+.40,edge,.015,.53,.021,iron);
   m.box(0,y+.452,edge,w*.88,.019,.024,iron);
   m.box(0,y+.679,face,w*.95,.042,.32,'#84928b',skin.plain,.09);
  }
  if(level===0&&p===plans[id.gallery]){
   const blindW=w*.45,x=-w*.19;
   m.box(x,y+.52,face+.016,blindW,.245,.029,'#c1a775',skin.wood);
   for(let j=0;j<5;j++)m.box(x,y+.42+j*.046,face+.035,blindW-.016,.013,.012,'#997b53');
   m.box(x+blindW*.39,y+.36,face+.042,.009,.24,.012,iron);
  }else if(level===1&&p===plans[id.enclosed]){
   for(let j=0;j<3;j++)m.box((j-1)*w*.20,y+.37,edge+.017,w*.14,.15+j%2*.045,.014,['#ceab91','#94a8a3','#d9cdad'][j],skin.cloth,0,0,(j-1)*.05);
  }else if(level===0&&p===plans[id.loggia]){
   m.box(-w*.24,y+.44,glazingZ+.038,w*.18,.34,.014,'#d9d1b2',skin.cloth);
   m.box(-w*.24,y+.40,glazingZ+.052,w*.18,.012,.012,'#b8ab91');
  }
  if(level===0||p===plans[id.terrace])planter(m,w*.19,y+.08,edge-.083,w*.30);
 }
}

function foldingShade(m:Card,p:HousePlan){
 const z=p.depth/2,top=.81,start=m.positions.length,w=p.width*.78;
 for(let i=0;i<7;i++){
  const x=(i-3)*w/7,col=i%2?(p.shop==='silk'?'#c08a6c':'#9caa97'):'#dfcda7';
  m.box(x,top-.030,z+.097,w/7,.029,.202,col,skin.cloth,.22);
  m.box(x,top-.082,z+.189,w/7,.058,.019,col,skin.cloth);
 }
 m.hinges.push({start,end:m.positions.length,y:top,z,sign:1});
}

function top(m:Card,p:HousePlan,y:number){
 const {width:w,depth:d,roof}=p;
 const z=d/2;
 m.box(0,y,0,w+.032,.095,d+.028,concrete,skin.plaster);
 if(roof==='tiles'||roof==='court'){
  const spans=roof==='tiles'?[[0,d]]:[[d*.291,d*.41],[-d*.32,d*.34]];
  for(const [cz,depth] of spans){
   const rise=depth*.22,angle=Math.atan2(rise,depth/2);
   for(const s of [-1,1])m.box(0,y+rise/2+.034,cz+s*depth*.25,w+.045,.047,Math.hypot(depth/2,rise),'#a86547',skin.tile,s*angle);
   m.box(0,y+rise+.057,cz,w+.06,.044,.055,'#bd825b',skin.tile);
  }
  if(roof==='court'){
   // A sunken lightwell between the two roof bays, with a glazed lean-to along one wall.
   m.box(0,y+.052,-.035,w*.85,.012,d*.24,'#605b49',skin.brick);
   m.box(-w*.29,y+.12,-.037,w*.29,.035,d*.26,'#829994',skin.plain,0,0,.18);
   planter(m,w*.19,y+.072,-.04,w*.32);
  }
 }else{
  for(const s of [-1,1])m.box(s*(w/2-.028),y+.098,0,.052,.17,d,p.wall,skin.plaster);
  m.box(0,y+.097,-z+.02,w,.165,.051,p.wall,skin.plaster);
  m.box(0,y+.092,z-.013,w,.15,.045,p.wall,skin.plaster);
  if(roof==='tank'){
   const x=w*.19,rz=-d*.22;
   m.box(-w*.24,y+.18,-d*.31,w*.34,.25,d*.32,p.wall,skin.plaster);
   m.box(-w*.24,y+.325,-d*.31,w*.39,.03,d*.36,'#899791',skin.plain,.075);
   for(const s of [-1,1])m.box(x+s*.094,y+.129,rz,.032,.19,.22,iron);
   m.cyl(x,y+.331,rz,.142,.147,.265,'#a3ada4',12);
   for(const dy of [.216,.30,.40,.466])m.cyl(x,y+dy,rz,.153,.153,.018,'#ced0bd',12);
   m.cyl(x,y+.48,rz,.071,.082,.02,iron,10);
   m.box(x+.13,y+.119,rz+.047,.018,.16,.018,'#7a9693');
  }else if(roof==='pergola'||roof==='drying'){
   const w2=w*.70,z1=-z+.14,z2=.17;
   for(const x of [-w2/2,w2/2])for(const zz of [z1,z2])m.box(x,y+.28,zz,.03,.48,.035,p.joinery);
   if(roof==='pergola'){
    for(let i=0;i<7;i++)m.box((i-3)*w2/6,y+.53,(z1+z2)/2,.043,.05,z2-z1+.10,p.joinery,skin.wood);
    for(const zz of [z1,z2])m.box(0,y+.49,zz,w2+.10,.049,.035,p.joinery);
    planter(m,0,y+.052,z*.66,w*.62);
   }else{
    m.box(0,y+.49,z2,w2,.014,.014,iron);
    for(let j=0;j<3;j++)m.box((j-1)*w2*.28,y+.39,z2+.01,w2*.19,.20-(j%2)*.04,.016,['#c4b89b','#88a9a0','#c09085'][j],skin.cloth,.09,0,(j-1)*.07);
   }
  }else{
   m.box(0,y+.19,-z*.44,w*.60,.30,d*.36,p.wall,skin.plaster);
   m.box(0,y+.36,-z*.44,w*.65,.045,d*.41,'#909b90');
   if(p.front==='deco')for(let k=0;k<3;k++)m.box(0,y+.17+k*.078,z-.01,w*(.72-k*.17),.099,.083,p.wall,skin.plaster);
  }
 }
}

export function streetHouse(type:number){
 const p=plans[type];if(!p)return house(991+type*439);
 const m=new Card(),w=p.width,d=p.depth,height=firstSlab+(p.floors-1)*storey;
 m.box(0,.025,0,w+.055,.085,d+.075,'#a79e88',skin.brick);
 m.box(0,.47,-.13,w-.09,.89,d-.26,p.wall,skin.plaster);
 shopFloor(m,p);
 for(let i=0;i<p.floors-1;i++)upperFloor(m,p,i);
 if(['silk','cafe','books'].includes(p.shop))foldingShade(m,p);
 top(m,p,height-.044);
 if(p.front==='curve'){
  const x=w*.5;
  m.box(x+.012,.47,.33,.035,.59,.59,p.joinery);
  for(const s of [-1,1])m.box(x+.034,.48,.33+s*.145,.017,.52,.257,glass);
  m.box(x+.046,.27,.33,.065,.031,.68,concrete);
  m.box(x+.087,.817,.33,.235,.037,.74,'#899b7f',skin.cloth,0,0,-.14);
 }
 // The back faces a court or an alley. Service windows face this rear wall.
 for(let floor=0;floor<p.floors-1;floor++){
  const y=firstSlab+.33+floor*storey;
  m.box(w*.16,y,-d/2-.015,w*.34,.36,.04,iron);
  for(let j=0;j<3;j++)m.box(w*(.04+j*.12),y,-d/2-.041,.018,.35,.019,concrete);
 }
 if(p.front==='cage'||p.front==='glass'||p.front==='recess'){
  m.box(-w*.39,1.33,d/2+.019,.22,.145,.09,'#b7b7a4');
  for(let j=0;j<4;j++)m.box(-w*.39,1.292+j*.024,d/2+.068,.159,.011,.012,iron);
  m.box(w*.48,height/2,-d*.32,.03,height-.08,.032,'#8a8e80');
 }
 return m;
}
