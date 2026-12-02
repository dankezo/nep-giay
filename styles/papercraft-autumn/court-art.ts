import type {Site} from '../../render/contract';
import {cathedralStatue} from '../../render/site-layout';
import {Card,ink,skin,rng,nationalFlag} from './paper';

export function silkStall(variant:number){
 const m=new Card(),fabric=['#975343','#3b7372','#c89945','#c9796a','#627942','#d7bf8b'];
 for(const x of [-.37,.37])for(const z of [-.15,.15])m.box(x,.17,z,.052,.33,.052,ink.wood);
 m.box(0,.35,0,.84,.07,.43,'#8a6242',skin.wood);
 for(let j=0;j<5;j++){const x=(j-2)*.143;
  m.cyl(x,.45,.03,.075,.075,.38,fabric[(j+variant)%6],9);
  m.box(x,.395,.16,.128,.023,.25,fabric[(j+variant+2)%6]);}
 m.beam([-.43,.04,-.22],[-.43,1.12,-.22],.034,ink.wood);
 m.beam([-.44,1.11,-.22],[.45,1.11,-.22],.032,ink.wood);
 for(let j=0;j<3;j++){m.box((j-1)*.24,.88,-.22,.21,.44,.032,fabric[(j+variant+1)%6]);}
 return m;
}
function sentry(m:Card,x:number,z:number,floor:number){
 const white='#f4eee0',shade='#dfdccb',gold='#be9950',red='#ab453d',boots='#332e2b',face='#c28c66';
 const panel=(dx:number,y:number,dz:number,w:number,h:number,d:number,c:string)=>m.box(x+dx,floor+y,z+dz,w,h,d,c);
 for(const s of [-1,1]){
  panel(s*.056,.056,.024,.09,.097,.164,boots);
  panel(s*.054,.246,0,.086,.312,.103,white);
  panel(s*.096,.244,0,.009,.293,.014,gold);
 }
 panel(0,.505,0,.223,.258,.134,white);panel(0,.383,0,.205,.066,.149,shade);
 panel(0,.416,.005,.223,.033,.143,white);panel(0,.416,.083,.038,.028,.012,gold);
 for(const s of [-1,1]){
  m.beam([x+s*.123,floor+.604,z],[x+s*.141,floor+.395,z+.012],.066,white);
  panel(s*.141,.364,.014,.053,.066,.064,'#fff8eb');
  panel(s*.102,.638,0,.062,.020,.089,red);panel(s*.102,.650,0,.057,.009,.065,gold);
  panel(s*.042,.611,.070,.041,.032,.011,red);
 }
 for(let j=0;j<3;j++)panel(0,.563-.047*j,.072,.014,.014,.012,gold);
 panel(.062,.55,.074,.036,.014,.01,gold);
 m.cyl(x,floor+.675,z,.049,.052,.074,face,8);
 m.cyl(x,floor+.746,z,.083,.069,.117,face,10);
 m.box(x,floor+.738,z+.066,.04,.022,.025,face);
 m.cyl(x,floor+.807,z,.091,.084,.045,'#944138',14);
 m.cyl(x,floor+.846,z,.119,.092,.051,white,14);
 panel(0,.805,.074,.146,.019,.102,boots);panel(0,.821,.092,.025,.027,.014,gold);
}
export function courtArt(s:Site){
 const m=new Card(),w=s.halfWidth,d=s.halfDepth,a=s.apron,random=rng(s.id.length*1987);
 if(s.kind==='shore'){
  m.cyl(0,.097,.2,w*1.32,w*1.43,.21,'#97957b',32,(d+a*.86)/w);
  m.cyl(0,.201,.2,w*1.30,w*1.34,.038,'#919850',32,(d+a*.86)/w);
 }
 if(s.kind!=='court'&&s.kind!=='shore')return m;
 const floor=s.kind==='shore'?.235:.070;
 if(s.kind==='shore'){
 m.box(0,floor-.032,0,2*w+.14,.067,2*d+.13,'#b5a58a',skin.brick);
 m.box(0,floor-.024,d+a/2,2*w+.72,.06,a+.25,s.id==='van-mieu'?'#bf896d':'#d7c3a0',skin.brick);
 }
 const z=d+a*.5;
 if(s.id==='ba-dinh'){
  for(const side of [-1,1])sentry(m,side*.69*s.scale,1.10*s.scale,floor+.012);
  for(const side of [-1,1])for(let col=0;col<4;col++)for(let j=0;j<5;j++)
   m.box(side*(.79+col*1.05),floor+.009,d+.46+j*(a-.45)/5,.92,.035,(a-.9)/5,'#829059',skin.ground);
  m.box(0,floor+.055,z,.37,.08,.37,ink.stone);m.cyl(0,1.21,z,.028,.045,2.29,ink.bone);
  nationalFlag(m,.25,2.17,z,.47);
 }else if(s.id==='van-mieu'){
  for(const side of [-1,1]){
   for(let j=0;j<3;j++){const p=d+.47+j*1.36;
    m.box(side*(w-.35),floor+.025,p,.72,.066,1.13,'#7e9156',skin.ground);
    for(let k=0;k<9;k++){const x=side*(w-.35)+.23*Math.cos(k*2.1),zz=p+.4*Math.sin(k*2.1);m.cyl(x,.205,zz,.09,.145,.19,k%2?'#71834b':'#829254',8);m.leaf(x,.25,zz,.13,.18,k%3?'#879b55':'#be9c51',k*2.4,.54);}}
   const x=side*(w-.4);m.box(x,.48,d+a-.29,1.23,.86,.22,'#beac8c',skin.brick);
   m.box(x,.94,d+a-.29,1.32,.09,.30,ink.tile,skin.tile);
   m.box(side*1.02,.67,d+a-.29,.23,1.22,.31,ink.bone,skin.brick);
   m.cyl(side*1.02,1.34,d+a-.29,.05,.17,.16,ink.rust,6);}
 }else if(s.id==='dong-xuan'){
  for(const side of [-1,1])for(let j=0;j<3;j++){const x=side*(w-.42),p=d+.48+j*.89;
   for(const dx of [-.34,.34])m.box(x+dx,.44,p,.036,.80,.036,ink.wood);
   m.box(x,.81,p,.89,.09,.63,j%2?ink.teal:ink.rust,skin.cloth,-.14);
   m.box(x,.30,p,.74,.055,.40,ink.wood);
   for(let k=0;k<5;k++)m.cyl(x+(k-2)*.11,.38,p,.067,.058,.12,['#bb8645','#8a9c54','#c46444'][k%3],6);}
  // A handcart and open produce crates occupy the side of the trading apron.
  const cx=w-.52,cz=d+a-.34;
  m.box(cx,.19,cz,.56,.077,.38,'#96744b',skin.wood);
  for(const side of [-1,1]){
   m.box(cx+side*.26,.085,cz,.076,.16,.15,'#454b45');
   m.beam([cx+side*.20,.21,cz+.15],[cx+side*.20,.35,cz+.51],.034,ink.wood);
  }
  for(let i=0;i<2;i++){const x=cx-.135+i*.27;
   m.box(x,.26,cz,.24,.14,.28,'#a6865c',skin.wood);
   for(let j=0;j<6;j++)m.cyl(x-.064+j%3*.064,.35,cz-.064+Math.floor(j/3)*.12,.042,.049,.078,i?'#8b9a4b':'#ca8753',8);
  }
 }else if(s.id==='pho-duong-tau'){
  // A cafe occupies each end of the public side of the fence. Keep its middle open for viewing.
  for(const side of [-1,1])for(let bay=0;bay<2;bay++){
   const x=side*(w-1.02-bay*1.16),p=d+.68+(bay%2)*.31;
   m.cyl(x,floor+.42,p,.26,.26,.058,'#b88a5b',12);m.cyl(x,floor+.22,p,.043,.071,.40,'#53615a',8);
   for(const sign of [-1,1]){
    const zz=p+sign*.43;m.box(x,floor+.211,zz,.235,.047,.205,'#976353',skin.wood);
    for(const leg of [-1,1])m.box(x+leg*.082,floor+.105,zz,.035,.207,.15,'#776044');
   }
   m.cyl(x+.07,floor+.49,p,.039,.033,.079,'#eee0bb',8);
   m.cyl(x-.08,floor+.51,p+.07,.028,.032,.11,'#73948b',8);
  }
 }else if(s.id==='nha-hat-lon'||s.id==='lich-su'){
  const opera=s.id==='nha-hat-lon';
  for(const side of [-1,1]){
   const x=side*(w-.37);
   if(opera){
    for(let i=0;i<2;i++){const p=d+.52+i*(a-.95);
     m.cyl(x,.18,p,.15,.24,.22,'#9f9686',10);m.cyl(x,.71,p,.035,.047,.95,'#576659',9);
     m.cyl(x,1.25,p,.102,.138,.20,'#e7d5a4',8);m.cyl(x,1.38,p,0,.142,.10,'#657264',8);}
    m.box(x,.105,d+a*.5,.45,.095,a*.52,'#a5a379');}
   else{
    m.box(x,.14,d+.58,.45,.17,1.04,'#a89c7c',skin.brick);
    for(let j=0;j<6;j++)m.cyl(x,.29,d+.18+j*.17,.16,.20,.22,'#72805a',8);
    for(let j=0;j<5;j++){const zz=-d+.25+j*d*.37;m.box(side*(w+.09),.31,zz,.14,.54,.15,'#b8a585',skin.brick);}
    m.box(side*(w+.09),.43,-.01,.073,.05,d*1.64,'#69755d');}
   if(!opera){
    // A low brick and iron boundary meets the pavement, leaving a central gateway.
    const near=w*.65,far=w-.18,mid=side*(near+far)*.5,zz=d+a-.20;
    m.box(mid,.16,zz,far-near,.24,.15,'#b79470',skin.brick);
    for(const xx of [near,far]){
     m.box(side*xx,.36,zz,.21,.61,.21,'#cda976',skin.plaster);
     m.box(side*xx,.69,zz,.27,.07,.27,ink.bone);
    }
    for(const h of [.35,.54])m.box(mid,h,zz,far-near,.026,.031,'#465d54');
    for(let j=1;j<7;j++)m.box(side*(near+(far-near)*j/7),.431,zz,.023,.265,.025,'#51655b');
   }
  }
 }else if(s.id==='hoa-lo'){
  // The prison entrance joins the perimeter on both sides of the central gate.
  const outer=w-.15,join=1.35*s.scale,front=.36*s.scale,back=-d+.19;
  for(const side of [-1,1]){
   const x=side*outer,middle=side*(outer+join)/2,span=outer-join+.18;
   m.box(middle,.94,front,span,1.85,.25,'#bd9b53',skin.plaster);
   m.box(middle,1.91,front,span+.04,.12,.32,'#786e56',skin.brick);
   m.box(x,.94,(front+back)/2,.25,1.85,front-back+.25,'#b19355',skin.plaster);
   m.box(x,1.91,(front+back)/2,.32,.12,front-back+.30,'#786e56',skin.brick);
   for(const z of [front,(front+back)/2,back])m.box(x,1.02,z,.38,2.02,.36,'#ad8d53',skin.plaster);
   m.box(middle,.18,front+.135,span,.30,.055,'#948065',skin.brick);
   // Low cell blocks enclose a narrow interior yard behind the gatehouse.
   const blockX=side*outer*.53,blockZ=back+.91,length=outer*.79,depth=1.20;
   m.box(blockX,1.02,blockZ,length,1.95,depth,'#c1a474',skin.plaster);
   for(const pitch of [-1,1])m.box(blockX,2.09,blockZ+pitch*.34,length+.16,.095,.77,'#975d46',skin.tile,pitch*.38);
   m.box(blockX,2.24,blockZ,length+.2,.094,.13,'#ad7454',skin.tile);
   for(let bay=-1;bay<=1;bay++){
    const wx=blockX+bay*length*.28,wz=blockZ+depth/2;
    m.box(wx,1.41,wz+.012,.36,.48,.07,'#535548');
    for(const bar of [-.10,0,.10])m.box(wx+bar,1.41,wz+.062,.026,.48,.024,'#9b9782');
   }
  }
  m.box(0,.94,back,2*outer,1.85,.24,'#b19355',skin.plaster);
  m.box(0,1.91,back,2*outer,.12,.32,'#786e56',skin.brick);
 }else if(s.id==='nha-tho-lon'){
  const statue=cathedralStatue(s),p=statue.z,stone='#a7a497',bronze='#627a70';
  m.cyl(0,.14,p,statue.radius,statue.radius,.15,stone,8);
  m.box(0,.33,p,.53,.26,.53,stone,skin.brick);
  m.box(0,.56,p,.40,.38,.40,'#b8b2a0',skin.plaster);
  m.box(0,.78,p,.51,.075,.51,stone);
  m.cyl(0,1.05,p,.084,.175,.49,bronze,10,.84);
  m.cyl(0,1.32,p,.104,.087,.15,'#789082',9,.80);
  m.cyl(0,1.47,p,.068,.090,.17,bronze,10);
  m.cyl(0,1.47,p+.032,.059,.055,.109,'#91a193',9);
  for(const sign of [-1,1]){
   m.beam([sign*.080,1.35,p],[sign*.139,1.25,p+.045],.057,bronze);
   m.beam([sign*.139,1.25,p+.045],[sign*.032,1.29,p+.10],.044,'#87988a');
   m.beam([sign*.066,1.31,p-.025],[sign*.143,.84,p+.025],.03,'#7c8e82');
  }
  for(const side of [-1,1]){
   const x=side*(w-.14);
   for(const z of [d-.2,d+a-.2]){
    m.box(x,.36,z,.32,.66,.32,'#9c9a89',skin.plaster);
    m.box(x,.71,z,.38,.09,.38,'#c0b8a0',skin.brick);
   }
   for(const h of [.30,.50])m.box(x,h,d+a*.5-.2,.058,.04,a,'#515c54');
   for(let j=1;j<8;j++)m.box(x,.425,d-.2+j*a/8,.027,.45,.027,'#515c54');
  }
 }else{
  for(const side of [-1,1]){
   const x=side*(w-.30),p=d+a*.55;
   m.box(x,floor+.04,p,.44,.10,a*.59,'#a6997b',skin.brick);
   for(let k=0;k<7;k++)m.cyl(x+.065*(random()-.5),floor+.18,p+(k/6-.5)*a*.50,.17,.21,.19,k%3?'#81904f':'#708347',8);
   for(let k=0;k<7;k++)m.cyl(x+.16*(random()-.5),floor+.298,p+(random()-.5)*a*.52,.039,.052,.046,['#c48e49','#cda772','#b86854'][k%3],6);
  }
 }
 return m;
}
