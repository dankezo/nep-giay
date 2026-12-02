import {Card,rng,skin} from './paper';

const grass=['#78874a','#939657','#566d43','#a3a063','#b8a65b'];
const foliage=['#647d43','#83904a','#506a40','#a2a155'];
const berry=['#c37455','#a54f49','#b85f50','#c89052'];

// A blade has a raised middle crease; the two halves catch the side light differently.
function blade(m:Card,x:number,y:number,z:number,angle:number,height:number,width:number,lean:number,col:string){
 const dx=Math.sin(angle),dz=Math.cos(angle),sx=dz*width,sz=-dx*width;
 const q=[x+dx*lean*.45,y+height*.63,z+dz*lean*.45];
 const a=[x,y,z],b=[q[0]+sx,q[1],q[2]+sz],c=[q[0]-sx,q[1],q[2]-sz];
 const spine=[q[0]+dx*width*.38,q[1]+width*.32,q[2]+dz*width*.38],tip=[x+dx*lean,y+height,z+dz*lean];
 const color=hexRgb(col);
 for(const tri of [[a,b,spine],[a,spine,c],[spine,b,tip],[spine,tip,c]]){
  const u=tri[1].map((v,i)=>v-tri[0][i]),v=tri[2].map((n,i)=>n-tri[0][i]);
  const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],L=Math.hypot(...normal)||1;
  for(const p of tri){m.positions.push(...p);m.normals.push(normal[0]/L,normal[1]/L,normal[2]/L);m.colors.push(...color);m.uvs.push(.11,.27);}
 }
}
function hexRgb(col:string){return [1,3,5].map(i=>{const srgb=parseInt(col.slice(i,i+2),16)/255;return srgb<=.04045?srgb/12.92:((srgb+.055)/1.055)**2.4;});}
function paintedFoot(m:Card,x:number,z:number,r:number,sy:number,color:string){m.cyl(x,.012,z,r,r*1.04,.013,color,11,sy,.3);}
function bloom(m:Card,x:number,y:number,z:number,size:number,phase:number,color:string){
 m.beam([x-.018,y*.33,z+.014],[x,y,z],.009,'#687a41');
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3+phase,px=x+Math.sin(a)*size*.62,pz=z+Math.cos(a)*size*.62;
  m.cyl(px,y+.007,pz,size*.59,size*.43,.012,color,5,.68,-a);
 }
 m.cyl(x,y+.015,z,size*.30,size*.34,.023,'#dda142',7);
}
// Four beds with different outlines at walking height: clipped hedge, flowering
// sprays, a low violet border and loose fans of strap grass.
function streetBed(variant:number) {
 const m=new Card(),r=rng(3811+variant);
 for(let i=0;i<6;i++){
  const x=(i%3-1)*.27+(r()-.5)*.09,z=(i<3?-.12:.12)+(r()-.5)*.07;
  paintedFoot(m,x,z,.15,.83,'#8c996c');
  if(variant===8){
   for(let j=0;j<14;j++){
    const a=j*2.40+r()*.5;
    blade(m,x,.026,z,a,.14+r()*.22,.016+r()*.013,.10+r()*.13,['#396855','#548653','#88a752'][j%3]);
   }
   continue;
  }
  const height=variant===5?.26:variant===6?.48:.17;
  const top=height*(.76+r()*.32);
  m.beam([x,.02,z],[x,top,z+.035],.022,'#706446');
  if(variant===5){
   // Chuỗi ngọc: a dark interior, clipped tops and young chartreuse tips.
   m.cyl(x,top*.57,z,.135,.12,top*.70,'#518044',7,1.13,r());
   m.cyl(x+.018,top*.84,z,.105,.15,top*.43,'#81a447',7,1.05,r());
  }
  for(let j=0;j<11;j++){
   const a=j*2.40+i,radius=.05+r()*.10;
   const px=x+Math.sin(a)*radius,pz=z+Math.cos(a)*radius;
   const h=top*(.48+r()*.50);
   blade(m,px,h*.62,pz,a,h*.45,variant===6?.046:.024,.075,
    (variant===5?['#639642','#a6bc53']:variant===6?['#386d4c','#668c50']:['#426f58','#6f985f'])[j%2]);
  }
  if(variant===6||variant===7){
   for(let j=0;j<5;j++){
    const a=j*2.4+i,dx=Math.sin(a),dz=Math.cos(a);
    const tip=top*(.48+j*.085);
    m.beam([x,top*.32,z],[x+dx*.105,tip,z+dz*.105],.012,'#637f4e');
    blade(m,x+dx*.076,tip*.91,z+dz*.076,a,.085,.038,.084,'#508153');
    blade(m,x,.024,z,a+.4,.12,.025,.105,'#678751');
   }
  }
  if(variant===6&&i%2===0){
   const y=top+.035;
   for(let j=0;j<5;j++){const a=j*Math.PI*2/5;
    m.leaf(x+Math.sin(a)*.031,y,z+Math.cos(a)*.031,.095,.097,'#cd514b',a,1.03);}
   m.beam([x,y+.018,z],[x+.048,y+.095,z+.065],.014,'#e2b755');
  }
  if(variant===7)for(let j=0;j<3;j++){
   const px=x+(r()-.5)*.16,pz=z+(r()-.5)*.14;
   bloom(m,px,top+.018+r()*.055,pz,.029,j*1.38,j%2?'#a67daf':'#c098bd');
  }
 }
 return m;
}

export function gardenPatch(variant:number){
 if(variant>=9){
  const m=new Card(),r=rng(8123+variant),gold=variant===10,fern=variant===11;
  for(let i=0;i<(fern?12:24);i++){
   const a=i*2.4,spread=Math.sqrt(r()),x=Math.cos(a)*spread*.80,z=Math.sin(a)*spread*.48;
   if(fern){
    const dx=Math.cos(a),dz=Math.sin(a);
    for(let k=1;k<=5;k++){
     const u=k/6,h=.052+.28*Math.sin(u*2),len=.20*(1-.68*u);
     for(const s of [-1,1])blade(m,x+dx*u*.23,h,z+dz*u*.23,a+s*.92,len,.026,.10,['#416f53','#698a59','#88a060'][k%3]);
    }
    m.beam([x,.013,z],[x+dx*.23,.29,z+dz*.23],.011,'#71854e');
   }else{
    for(let j=0;j<4;j++)blade(m,x,.003,z,a+j*1.49,.065+r()*.14,.013+r()*.018,.065+r()*.08,['#5c8053','#91a367','#768c58'][j%3]);
    if(gold&&i%2===0){
     const y=.11+r()*.07;
     for(let j=0;j<4;j++)m.leaf(x+.021*Math.cos(j*1.57),y,z+.021*Math.sin(j*1.57),.049,.054,'#ecc64e',a+j*1.57,.93);
    }
   }
  }
  return m;
 }
 if(variant>=5)return streetBed(variant);
 const m=new Card(),random=rng(1999+variant*389);
 const point=()=>({x:(random()-.5)*.98,z:(random()-.5)*.54});
 if(variant===4){
  for(let i=0;i<3;i++){
   const x=(i-1)*.26,z=.10*(i%2),size=i===0?.77:i===1?1.04:.64,top=.14*size;
   m.cyl(x,.145*size,z,top,.090*size,.26*size,['#975a3e','#74928c','#ae7245'][i],10);
   m.cyl(x,.270*size,z,top*1.12,top*1.1,.052*size,'#ca9b71',10);
   m.cyl(x,.294*size,z,top*.91,top*.91,.012,'#66533f',10);
   for(let j=0;j<13;j++)blade(m,x,.295*size,z,j*2.4+random(),(.13+random()*.28)*size,.024*size,(.10+random()*.13)*size,foliage[j%4]);
   if(i===1)for(let j=0;j<7;j++)bloom(m,x+(random()-.5)*.18,.45+random()*.10,z+(random()-.5)*.14,.038,j*.29,'#d59c83');
  }return m;
 }
 for(let i=0;i<6;i++){const p=point();paintedFoot(m,p.x,p.z,.13+random()*.10,.60+random()*.42,['#89915b','#8b9058','#95975e'][i%3]);}
 for(let i=0;i<95;i++){const p=point(),a=random()*Math.PI*2;blade(m,p.x,.02,p.z,a,.05+random()*.12,.009+random()*.009,.018+random()*.073,grass[i%grass.length]);}
 if(variant===0||variant===3){
  const colors=['#697a4a','#7c914e','#8c9955','#617748','#a7a456'];
  for(let i=0;i<11;i++){
   const a=i*2.4,r=.24+random()*.70,x=Math.cos(a)*r,z=Math.sin(a)*r*.64,h=.21+random()*.24;
   m.cyl(x,h*.50,z,.11,.19,h,colors[i%5],7,.91,a);
   m.cyl(x+.04,h*.88,z-.02,.055,.143,h*.56,colors[(i+2)%5],7,1,a+.4);
   if(i%3===0)bloom(m,x+.08,h*1.18,z,.045,a,'#eec997');
  }
 }
 if(variant===1){
  for(let i=0;i<27;i++){const p=point(),y=.11+random()*.17;
   blade(m,p.x,.02,p.z,i*.82,y*.77,.021,.09,foliage[i%4]);bloom(m,p.x,y,p.z,.035+random()*.019,random()*3,i%4?'#f3e7c8':'#dba644');}
 }else if(variant===2){
  for(let i=0;i<20;i++){const p=point(),h=.15+random()*.25;
   m.beam([p.x,.032,p.z],[p.x+.019,h,p.z],.009,'#686f43');
   blade(m,p.x,h*.33,p.z,i*.41,h*.44,.027,.085,foliage[i%4]);
   for(let j=0;j<4;j++)m.cyl(p.x+.019+Math.sin(j+i)*.013,h+j*.020,p.z+(j%2)*.013,.020-j*.003,.032-j*.004,.038,berry[(i+j)%4],6);
  }
 }else if(variant===3){
  for(let i=0;i<3;i++){const p=point(),h=.36+random()*.29;
   m.cyl(p.x,h*.43,p.z,.022,.043,h*.86,'#90934d',7);
   for(let j=0;j<9;j++){const a=j*2.4+i*.86;blade(m,p.x,h*.54,p.z,a,h*(.52+random()*.32),.052+random()*.04,.20+random()*.15,foliage[j%4]);}
  }
 }else for(let i=0;i<8;i++){const p=point();m.box(p.x,.025,p.z,.054,.012,.033,i%2?'#be964f':'#9b9657',skin.leaf,0,random()*6);}
 return m;
}
