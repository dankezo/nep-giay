import type {Point} from '../../render/contract';
import {jadeAxis} from '../../render/site-layout';
import {Card,ink,rng,skin} from './paper';

type Crossing=NonNullable<ReturnType<typeof jadeAxis>>;
export function bridgeLevel(c:Crossing|null,p:Point){
 if(!c)return .068;
 const dx=p.x-c.gate.x,dz=p.z-c.gate.z,t=(dx*c.dx+dz*c.dz)/c.L,side=Math.abs(dx*c.dz-dz*c.dx);
 if(side>.52||t<-.22||t>1.10)return .068;
 const u=Math.min(1,Math.max(0,t));
 return .485*(1-u)+.085*u+.18*Math.sin(Math.PI*u);
}
export function jadeIsland(c:Crossing){
 const m=new Card(),rand=rng(6119),{dx,dz,gate,L,center}=c;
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
 // Pen Tower on a small stone mound beside the mainland approach.
 const [penX,,penZ]=at(L+.37,-1.02,0);
 for(let i=0;i<11;i++){const a=i*2.4,r=.34*Math.sqrt(i/11);
  m.cyl(penX+r*Math.cos(a),.13,penZ+r*Math.sin(a),.19,.28,.28+rand()*.12,'#888876',6,.82);}
 for(let j=0;j<5;j++){const w=.31-j*.037;m.box(penX,.42+j*.19,penZ,w,.19,w,'#aba890',skin.brick);m.box(penX,.50+j*.19,penZ,w+.05,.038,w+.05,ink.bone);}
 m.cyl(penX,1.43,penZ,0,.080,.36,'#62584a',6);
 return m;
}
