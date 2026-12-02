import * as T from 'three';
import {Card,skin,nationalFlag} from './paper';

const cream='#e9e9df',lime='#d7d6c6',granite='#8e8985',iron='#414d49';
function step(m:Card,width:number,front:number,n:number){
 for(let i=0;i<n;i++)m.box(0,.034+i*.051,front-i*.083,width-i*.045,.065,.24,'#a69e92',skin.brick);
}
function pane(m:Card,x:number,y:number,z:number,w:number,h:number,tone=iron){
 m.box(x,y,z,w+.065,h+.062,.038,cream);m.box(x,y,z+.027,w,h,.025,tone);
 m.box(x,y,z+.047,.018,h,.021,lime);m.box(x,y+h*.13,z+.048,w,.018,.022,lime);
 m.box(x,y-h*.5-.029,z+.028,w+.10,.045,.088,cream);
}
function frenchColumn(m:Card,x:number,z:number,y:number,h:number){
 m.box(x,y+.055,z,.15,.11,.15,cream);m.cyl(x,y+h*.52,z,.063,.078,h*.89,cream,12);
 for(const sign of [-1,1])m.cyl(x+sign*.046,y+h-.04,z,.041,.045,.069,lime,9);
 m.box(x,y+h,z,.174,.058,.165,cream);
}
function opera(){
 const m=new Card(),wall='#e0be7b',roof='#65726d';
 m.box(0,.11,-.06,3.55,.22,1.92,granite,skin.brick);
 m.box(0,1.01,-.16,3.42,1.62,1.49,wall,skin.plaster);
 m.box(0,.28,-.20,3.49,.17,1.60,'#b79d74',skin.brick);
 m.box(0,1.87,-.16,3.53,.13,1.63,cream);m.box(0,2.005,-.22,2.92,.16,1.26,roof,skin.tile);
 for(const side of [-1,1]){
  const x=side*1.40;m.box(x,1.04,.19,.70,1.71,1.51,wall,skin.plaster);
  for(const y of [.70,.78,1.77,1.87])m.box(x,y,.20,.78,.06,1.61,cream);
  pane(m,x,.489,.966,.26,.365,'#695b4e');pane(m,x,1.24,.965,.27,.70);
  for(const dx of [-.263,.263]){m.box(x+dx,1.22,.99,.072,.95,.104,cream);m.box(x+dx,1.725,1.0,.13,.081,.135,lime);}
  m.box(x,1.973,.19,.64,.14,1.34,'#9c9e8d');
  const profile=[[.36,0],[.368,.052],[.31,.087],[.276,.18],[.218,.253],[.134,.28]];
  const dome=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),16);
  m.add(dome,x,2.004,.50,1,1,.95,roof);dome.dispose();
  for(let k=0;k<8;k++){const a=k*Math.PI/4;
   for(let j=1;j<profile.length;j++){const [ra,ya]=profile[j-1],[rb,yb]=profile[j];
    m.beam([x+ra*Math.cos(a),2.004+ya,.50+ra*.95*Math.sin(a)],[x+rb*Math.cos(a),2.004+yb,.50+rb*.95*Math.sin(a)],.011,'#8e9382');}}
  m.cyl(x,2.315,.50,.072,.14,.113,granite,10);m.cyl(x,2.418,.50,.008,.042,.13,iron,8);
  for(let j=0;j<4;j++){const zz=.28-j*.28;m.box(side*1.724,1.21,zz,.031,.47,.15,iron);m.box(side*1.752,1.21,zz,.027,.47,.016,cream);}
 }
 for(let j=-2;j<=2;j++){const x=j*.417;pane(m,x,.48,.605,.26,.37,'#554f42');pane(m,x,1.205,.611,.257,.61,'#646351');}
 for(const y of [.774,1.757])m.box(0,y,.847,2.34,.115,.56,cream);
 const landing=.034+4*.051+.065/2,soffit=.774-.115/2;
 for(let j=0;j<6;j++){
  const x=(j-2.5)*.428;
  m.box(x,(landing+soffit)/2,1.003,.113,soffit-landing,.14,'#c9ad78');frenchColumn(m,x,1.004,.827,.866);
 }
 for(let j=0;j<22;j++)m.box((j-10.5)*.097,.89,1.108,.043,.13,.05,cream);
 m.box(0,.99,1.108,2.27,.044,.083,cream);
 for(let j=-2;j<=2;j++){const x=j*.417;const opening:[number,number][]=[[-.137,0],[.137,0]];
  for(let i=0;i<=14;i++){const a=Math.PI*i/14;opening.push([.137*Math.cos(a),.183+.137*Math.sin(a)]);}
  m.cut(opening,x,.302,.662,.016,'#514d43');m.box(x,.465,.685,.012,.26,.014,'#897b5d');}
 for(let j=0;j<23;j++)m.box((j-11)*.10,1.822,1.155,.044,.046,.052,cream);
 m.box(0,1.857,.94,2.35,.084,.51,lime);
 for(let j=0;j<26;j++)m.box((j-12.5)*.087,1.916,1.10,.044,.074,.05,cream);
 m.box(0,1.978,1.10,2.37,.056,.088,cream);step(m,2.45,1.312,5);
 m.cyl(0,2.17,.72,.012,.015,.48,'#897c67',8);nationalFlag(m,.10,2.324,.72,.18);return m;
}
function mausoleum(){
 const m=new Card(),stone='#938a83',edge='#aaa29b',dark='#5c5954';
 for(let i=0;i<3;i++)m.box(0,.056+i*.092,0,3.22-i*.16,.118,2.05-i*.095,edge,skin.brick);
 m.box(0,.532,0,2.91,.53,1.70,'#6f6763',skin.brick);
 m.box(0,.775,0,3.05,.104,1.84,granite);m.box(0,1.266,-.04,2.24,.91,1.06,dark,skin.brick);
 for(const side of [-1,1]){
  for(let j=0;j<6;j++){const x=(j-2.5)*.449;m.box(x,1.275,side*.71,.199,.96,.207,stone,skin.brick);m.box(x-.059,1.268,side*.71+.107,.022,.91,.012,edge);}
  for(const z of [-.25,.25])m.box(side*1.128,1.275,z,.199,.96,.199,stone,skin.brick);
  m.box(side*.76,.512,.86,.42,.32,.032,'#58534f');
  for(let j=0;j<4;j++)m.box(side*.76+(j-1.5)*.085,.51,.888,.018,.29,.016,granite);
 }
 m.box(0,.475,.87,.76,.385,.032,'#3f4341');for(const x of [-.24,0,.24])m.box(x,.47,.898,.029,.36,.02,'#817b6d');
 m.box(0,1.802,0,2.94,.156,1.85,granite);m.box(0,1.967,0,3.04,.20,1.91,stone,skin.brick);m.box(0,2.103,0,3.10,.077,1.98,edge);
 step(m,.95,1.03,4);return m;
}
function market(){
 const m=new Card(),wall='#dfdccc',rim='#eee7d5',rib='#aba99d',pier='#c99e62';
 m.box(0,.65,-.36,3.40,1.26,1.11,wall,skin.plaster);
 // Printed corrugations, louvres and loading shutters continue around the sides
 // of the hall so the perimeter walk still reads as a wholesale market.
 for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const z=-.71+i*.32;
   m.box(side*1.709,.37,z,.024,.67,.256,'#817c69',skin.wood);
   for(let j=0;j<5;j++)m.box(side*1.725,.16+j*.098,z,.014,.014,.242,'#afa58d');
   m.box(side*1.724,.966,z,.023,.133,.224,'#5c6a60');
   for(const y of [.94,.982])m.box(side*1.74,y,z,.014,.013,.219,rim);
  }
  m.box(side*1.753,.757,-.39,.204,.045,1.02,'#b1a78f',skin.tile,0,0,side*.14);
 }
 // A shallow raised centre carries the roof letters, behind the three historic bays.
 const skyline:[number,number][]=[[-1.69,0],[-1.69,.09],[-1.18,.21],[-.62,.285],[0,.303],[.62,.285],[1.18,.21],[1.69,.09],[1.69,0]];
 m.cut(skyline,0,1.22,-.91,1.12,wall);
 for(let i=0;i<12;i++){const x=(i-5.5)*.264;m.box(x,1.17,.214,.133,.093,.023,'#56675f');m.box(x,1.17,.231,.009,.095,.013,rim);}
 for(let i=0;i<5;i++)m.box((i-2)*.176,1.526,.046,.010,.079,.012,'#807d71');
 for(const bay of [-1,0,1]){
  const x=bay*1.11;
  // The shoulder curves upwards into a point. A recessed arch of panels sits beneath it.
  const contour:[number,number][]=[[-.552,0],[-.552,.162],[-.50,.25],[-.40,.33],[-.27,.405],[-.14,.467],[-.055,.518],[0,.607],[.055,.518],[.14,.467],[.27,.405],[.40,.33],[.50,.25],[.552,.162],[.552,0]];
  m.cut(contour,x,.551,.79,.112,wall);
  for(let j=2;j<contour.length-1;j++){const [ax,ay]=contour[j-1],[bx,by]=contour[j];m.beam([x+ax,.551+ay,.922],[x+bx,.551+by,.922],.035,rim);}
  const panel=(u:number)=>.080+.35*Math.sqrt(Math.max(0,1-(u/.494)**2));
  for(let i=-4;i<=4;i++){const u=i*.102,h=panel(u);m.box(x+u,.576+h*.5,.915,.023,h,.025,rib);}
  for(let i=0;i<16;i++){const a=(i/16-.5)*.972,b=((i+1)/16-.5)*.972;
   m.beam([x+a,.571+panel(a),.938],[x+b,.571+panel(b),.938],.030,rim);}
  m.box(x,.560,.82,1.093,.088,.30,rim);
  m.box(x,.283,.474,.99,.486,.055,'#4c534e');
  for(const side of [-1,1]){m.box(x+side*.481,.273,.831,.089,.51,.156,pier);
   m.box(x+side*.481,.497,.839,.129,.075,.18,rim);}
  m.box(x,.258,.512,.021,.42,.034,rib);
  m.cyl(x,1.164,.849,.014,.024,.104,rim,7);
 }
 return m;
}
function prison(){
 const m=new Card(),yellow='#cfa84f',ochre='#b59148';m.box(0,.81,-.045,2.91,1.53,.91,yellow,skin.plaster);
 for(const x of [-.94,0,.94]){m.box(x,1.258,.423,.59,.366,.039,'#e1c776');
  m.box(x,1.256,.449,.516,.313,.027,'#3d504e');m.box(x,1.252,.47,.028,.31,.026,ochre);
  for(const k of [-2,-1,1,2])m.box(x+k*.094,1.253,.47,.012,.31,.016,'#5d6d61');}
 for(const x of [-.94,.94]){m.box(x,.53,.422,.60,.67,.028,ochre);m.box(x,.53,.445,.47,.51,.021,'#b79a60');}
 m.box(0,1.57,-.025,3.05,.10,1.0,'#b6a273',skin.brick);
 for(const x of [-1.42,-.47,.47,1.42])m.box(x,1.05,.451,.083,.90,.082,'#dcc479');
 const arch=(r:number,y:number,z:number,col:string)=>{const outline:[number,number][]=[[-r,0],[r,0]];for(let i=0;i<=22;i++){const a=Math.PI*i/22;outline.push([r*Math.cos(a),y+r*Math.sin(a)]);}m.cut(outline,0,.05,z,.018,col);};
 arch(.459,.53,.479,'#76705e');arch(.389,.52,.506,iron);
 m.box(0,.36,.546,.60,.55,.022,'#353c37');
 for(let j=-3;j<=3;j++){const x=j*.074;const h=Math.sqrt(.354**2-x*x);m.box(x,.589+h/2,.549,.022,h,.015,'#899588');}
 m.box(0,.691,.564,.62,.020,.02,'#949787');
 for(const x of [-.94,.94]){m.box(x,.48,.476,.401,.30,.023,'#6e483c');
  m.box(x,.48,.491,.37,.266,.014,'#9e6d53');
  for(let j=0;j<4;j++)m.box(x,.536-j*.038,.502,.26-.025*(j%2),.008,.009,'#c6ac81');}
 m.box(0,1.514,.466,2.95,.048,.14,'#e3c879');
 return m;
}
function artsMuseum(){
 const m=new Card(),rose='#c3927b',light='#e4d9c4',tile='#9b624b';
 m.box(0,.97,-.13,3.79,1.86,1.14,light,skin.plaster);
 for(let floor=0;floor<3;floor++){
  const y=.36+floor*.58;m.box(0,y,-.124,3.73,.50,1.16,floor===0?rose:light);
  for(let i=-5;i<=5;i++){const x=i*.312;pane(m,x,y+.012,.470,.156,.317,iron);m.box(x,y+.189,.491,.206,.041,.045,rose);}
  m.box(0,y+.274,-.12,3.86,.057,1.25,'#c6ada0');
 }
 for(const side of [-1,1]){const x=side*1.59;
  m.box(x,1.0,.10,.65,1.88,1.05,light,skin.plaster);
  for(let j=0;j<3;j++)for(const dx of [-.147,.147])pane(m,x+dx,.386+j*.58,.635,.13,.32);
  m.box(x,1.99,.10,.75,.08,1.15,tile);}
 m.box(0,1.99,-.12,3.86,.11,1.29,tile,skin.tile);
 m.cut([[-.48,0],[0,.31],[.48,0]],0,2.04,.50,.10,tile);m.cut([[-.35,0],[0,.21],[.35,0]],0,2.069,.616,.022,cream);
 for(const s of [-1,1])frenchColumn(m,s*.375,.89,.19,.49);
 m.box(0,.755,.71,1.0,.096,.59,rose);step(m,1.07,.99,3);return m;
}
export const civicModels:Record<string,()=>Card>={'nha-hat-lon':opera,'ba-dinh':mausoleum,'dong-xuan':market,'hoa-lo':prison,'my-thuat':artsMuseum};

const plaques:Record<string,[string,number,number,number,number,string,string]>={'hoa-lo':['MAISON CENTRALE',0,.829,.576,1.03,'#eee4cb','transparent'],'ba-dinh':['CHỦ TỊCH HỒ-CHÍ-MINH',0,1.966,.967,2.02,'#783f42','transparent'],'dong-xuan':['CHỢ ĐỒNG XUÂN',0,1.566,.083,1.62,'#934e42','transparent']};
export function inscription(id:string){
 const data=plaques[id];if(!data)return null;
 const [text,x,y,z,width,color,bg]=data,c=document.createElement('canvas');const arch=id==='hoa-lo';c.width=768;c.height=arch?418:88;
 const g=c.getContext('2d')!;if(bg!=='transparent'){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);}
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
 if(arch){
  g.beginPath();g.arc(384,399,369,Math.PI,2*Math.PI);g.arc(384,399,283,2*Math.PI,Math.PI,true);g.closePath();g.fillStyle='#383c38';g.fill();
  g.fillStyle=color;g.font='bold 55px Arial';
  for(const [i,char] of [...text].entries()){const theta=(i/(text.length-1)-.5)*2.71;
   g.save();g.translate(384+326*Math.sin(theta),399-326*Math.cos(theta));g.rotate(theta);g.fillText(char,0,0);g.restore();}
 }else{g.font='bold 59px Arial';g.fillText(text,384,46,710);}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
 const mesh=new T.Mesh(new T.PlaneGeometry(width,width*c.height/c.width),mat);mesh.position.set(x,y,z);
 return {mesh,dispose(){tex.dispose();mat.dispose();}};
}
