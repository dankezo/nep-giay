import type {Point} from '../../render/contract';
import {jadeAxis} from '../../render/site-layout';
import {Card,rng,skin} from './paper';

type Crossing=NonNullable<ReturnType<typeof jadeAxis>>;
export function bridgeLevel(c:Crossing|null,p:Point){
 if(!c)return .068;
 const dx=p.x-c.gate.x,dz=p.z-c.gate.z,t=(dx*c.dx+dz*c.dz)/c.shore,side=Math.abs(dx*c.dz-dz*c.dx);
 if(side>.52||t<-.22||t>1.10)return .068;
 const u=Math.min(1,Math.max(0,t));
 return .485*(1-u)+.085*u+.18*Math.sin(Math.PI*u);
}
export function jadeIsland(c:Crossing){
 const m=new Card(),rand=rng(6119),{dx,dz,gate,shore:L,center}=c;
 const growth=c.scale/1.18;
 const at=(u:number,v:number,y:number):[number,number,number]=>[gate.x+dx*u-dz*v,y,gate.z+dz*u+dx*v];
 const plankAngle=Math.atan2(-dz,dx),red='#aa3f28',sunred='#d15a36',darkred='#783426';
 // The island's retaining wall wraps a raised, layered foundation. Its tip meets the last bridge board.
 m.cyl(center.x,.090,center.z,2.40*growth,2.54*growth,.155,'#737f69',34,.87,c.angle);
 m.cyl(center.x,.177,center.z,2.35*growth,2.42*growth,.093,'#a49c7c',34,.87,c.angle);
 m.cyl(center.x,.231,center.z,2.32*growth,2.36*growth,.062,'#87914f',34,.87,c.angle);
 m.box(center.x,.265,center.z,3.56*growth,.054,2.87*growth,'#c2b18b',skin.brick,0,c.angle);
 for(let i=0;i<72;i++){
  const a=i*2*Math.PI/72,rx=2.38+.06*Math.sin(a*5),rz=2.03+.05*Math.cos(a*3);
  const u=Math.cos(a)*rx*growth,v=Math.sin(a)*rz*growth;
  const p={x:center.x+dx*u-dz*v,z:center.z+dz*u+dx*v};
  m.box(p.x,.16,p.z,.23+rand()*.07,.11+rand()*.06,.18,['#7f8171','#a39a83','#8f9077'][i%3],skin.brick,0,-a);
  if((p.x-gate.x)*dx+(p.z-gate.z)*dz>-.54&&Math.abs(v)<.76)continue;
  if(i%3===0){m.cyl(p.x-.05,.30,p.z,.11,.19,.22,['#627842','#7d8d46','#819849'][i%3],9,1.16);
   for(let j=0;j<4;j++)m.leaf(p.x+.11*Math.cos(j*1.5),.26,p.z+.12*Math.sin(j*1.5),.12,.25,'#79904f',j*1.57,.35);}
 }
 for(let i=0;i<26;i++){
  const u=(i+.5)*L/26,[x,,z]=at(u,0,0),h=bridgeLevel(c,{x,z});
  m.box(x,h-.042,z,L/26+.011,.085,.86,i%4===0?sunred:red,skin.wood,0,plankAngle);
 }
 for(const sign of [-1,1])for(let i=0;i<=8;i++){
  const u=L*i/8,[x,,z]=at(u,sign*.44,0),y=bridgeLevel(c,{x,z});
  m.box(x,y+.19,z,.049,.42,.049,sunred,skin.wood);
  m.cyl(x,y+.419,z,.021,.042,.062,'#d77e49',6);
  if(i===8)continue;
  const [xx,,zz]=at(u+L/8,sign*.44,0),yy=bridgeLevel(c,{x:xx,z:zz});
  for(const h of [.14,.34])m.beam([x,y+h,z],[xx,yy+h,zz],.039,red);
  m.beam([x,y+.05,z],[xx,yy+.28,zz],.021,darkred);
  if(i%2===0)m.box(x,(y-.048)/2,z,.085,y-.048,.11,darkred,skin.wood);
 }
 // The stone threshold crosses the embankment. Beyond it a brick path widens
 // into the public walk; railings and timber piles stay over the water.
 const landing=c.paving-L;
 if(landing>.08){
  const rows=Math.ceil(landing/.30),step=landing/rows;
  for(let i=0;i<rows;i++){
   const u=(i+.5)/rows,width=1.15+.29*u,seams=i%2?[0,.16,.5,.84,1]:[0,.33,.67,1];
   for(let j=1;j<seams.length;j++){
    const low=seams[j-1],high=seams[j],[x,,z]=at(L+landing*u,((low+high)/2-.5)*width,0);
    m.box(x,.044,z,step-.006,.075,(high-low)*width-.006,['#ae8e79','#b49983','#aa8975'][(i+j)%3],skin.brick,0,plankAngle);
   }
  }
  const [x,,z]=at(L,0,0);m.box(x,.083,z,.33,.072,1.18,'#bab7a2',skin.brick,0,plankAngle);
 }
 if(c.arch.length){
  // Đài Nghiên frames the threshold. The masonry voussoirs leave a true open arch.
  const u=L+.58,white='#dbd7bf',lime='#bdab87',slate='#707c77';
  for(const pier of c.arch){
   m.box(pier.x,.59,pier.z,.34,1.12,.29,lime,skin.plaster,0,plankAngle);
   m.box(pier.x,.12,pier.z,.42,.16,.35,slate,skin.brick,0,plankAngle);
   m.box(pier.x,1.12,pier.z,.42,.11,.36,white,skin.brick,0,plankAngle);
  }
  const [x,,z]=at(u,0,0);
  for(let i=0;i<13;i++){
   const a=Math.PI*i/13,b=Math.PI*(i+1)/13;
   const outline:[number,number][]=[[.64*Math.cos(a),1.10+.55*Math.sin(a)],[.89*Math.cos(a),1.10+.68*Math.sin(a)],
    [.89*Math.cos(b),1.10+.68*Math.sin(b)],[.64*Math.cos(b),1.10+.55*Math.sin(b)]];
   m.cut(outline,x+dx*.145,0,z+dz*.145,.29,i%3?white:'#c7c5af',plankAngle-Math.PI/2,skin.brick);
   m.cut([outline[1],outline[2],[outline[2][0],1.79],[outline[1][0],1.79]],
    x+dx*.117,0,z+dz*.117,.234,lime,plankAngle-Math.PI/2,skin.plaster);
  }
  m.box(x,1.78,z,.36,.10,1.68,white,skin.brick,0,plankAngle);
  m.box(x,1.87,z,.32,.09,1.23,lime,skin.brick,0,plankAngle);
  m.cyl(x,1.98,z,.232,.171,.14,slate,9,.81,plankAngle);
  m.cyl(x,2.053,z,.167,.15,.013,'#515f57',9,.74,plankAngle);
 }
 const {x:penX,z:penZ}=c.tower;
 m.cyl(penX,.085,penZ,.70,.78,.19,'#819260',13,.93);
 m.cyl(penX,.30,penZ,.45,.66,.47,'#868972',9,.91);
 for(let i=0;i<13;i++){
  const a=i*2.4,r=.38+.15*rand(),x=penX+r*Math.cos(a),z=penZ+r*Math.sin(a);
  m.cyl(x,.22,z,.14,.24,.26+rand()*.25,['#8e907c','#a4a38e','#777d69'][i%3],6,.78,a);
  if(i%2===0)m.leaf(x,.16,z,.12,.26,'#738a51',a,.6);
 }
 const tiers=[.59,.51,.43,.35,.27];let base=.52;
 for(const [i,w] of tiers.entries()){
  const h=.62-i*.047;
  m.box(penX,base+h/2,penZ,w,h,w,'#aba995',skin.plaster,0,c.angle);
  m.box(penX,base+h-.045,penZ,w+.068,.09,w+.068,'#d9d4b9',skin.brick,0,c.angle);
  m.box(penX,base+.043,penZ,w+.036,.086,w+.036,'#939580',skin.brick,0,c.angle);
  const x=penX+dx*(w/2+.005),z=penZ+dz*(w/2+.005);
  m.box(x,base+h*.52,z,.015,h*.51,w*.24,'#746f62',skin.plain,0,c.angle);
  base+=h;
 }
 m.cyl(penX,base+.065,penZ,.102,.164,.13,'#bab69e',10);
 m.cyl(penX,base+.185,penZ,.115,.087,.13,'#685c51',9);
 m.cyl(penX,base+.465,penZ,0,.115,.43,'#403d3a',9);
 return m;
}
