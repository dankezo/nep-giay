import {scooterItineraries} from './neighbour-routes';
import {squareLights} from './square-lights';
import * as T from 'three';
import type {Point,World,StreetSurface} from '../../render/contract';
import {Card,skin,ink,rng} from './paper';
import {streetHouse} from './townhouses';
import {railwayRow} from '../../render/house-frontages';
import {hiredVehicle} from './neighbourhood';
import {inside} from './lake-print';

export function railway(){
 const m=new Card();
 m.box(0,.086,0,13.9,.14,1.44,'#807660',skin.ground);
 for(let i=-31;i<=31;i++)m.box(i*.218,.174,0,.115,.086,1.20,'#695747',skin.wood);
 for(const z of [-.40,.40]){m.box(0,.237,z,13.9,.077,.065,'#626562');m.box(0,.286,z,13.9,.028,.083,'#bab5a4');}
 for(let i=-8;i<=8;i++){m.box(i*.84,.40,1.52,.066,.76,.066,'#49675c');}
 for(const y of [.39,.69])m.box(0,y,1.52,13.55,.041,.041,'#809484');
 for(const x of [-6.52,6.52]){
  m.box(x,1.47,-.91,.41,2.94,1.52,'#997751',skin.brick);
  m.box(x,2.94,-.04,.56,.29,2.8,'#ab9375',skin.brick);
  m.box(x,.06,0,.92,.045,1.47,'#494a3e');
  for(const side of [-1,1]){m.cyl(x,.43,side*.76,.063,.08,.72,'#968d70',8);m.box(x,.82,side*.76,.52,.10,.14,'#767863');}
  m.box(x,1.42,1.08,.39,2.85,.42,'#9f815c',skin.brick);
 }
 return m;
}
function carriage(loco:boolean){
 const m=new Card(),len=loco?1.64:1.85;
 m.box(0,.37,0,len,.19,.73,'#414c4e');
 for(const x of [-len*.32,len*.32])for(const z of [-.35,.35])m.box(x,.23,z,.28,.22,.078,'#3a4242');
 m.box(0,.71,0,len,.63,.73,loco?'#345b67':'#376377',skin.plain);
 m.box(0,.52,0,len+.012,.14,.744,'#ac5341');
 m.box(0,.613,0,len+.026,.049,.751,'#ebd8a4');
 m.box(0,1.06,0,len+.072,.12,.81,'#9a9b85',skin.plain);
 for(const z of [-.373,.373])for(let j=0;j<5;j++){
  const x=-len*.39+j*len*.195;
  m.box(x,.842,z,.24,.235,.023,'#e7d99d');
  m.box(x,.853,z*1.035,.199,.186,.012,'#4d7880');
 }
 if(loco){m.box(len/2+.018,.84,0,.048,.27,.62,'#d0c9a5');for(const z of [-.15,.15])m.box(len/2+.047,.86,z,.028,.18,.24,'#355660');
 for(const z of [-.23,.23])m.cyl(len*.48,.63,z,.073,.077,.11,'#ffe3a2');m.box(-.42,1.17,0,.41,.14,.44,'#647375');}
 return m;
}
function hull(){
 const m=new Card();m.cyl(0,.19,.02,.46,.37,.22,'#e9c66e',20,1.60);m.cyl(0,.29,.02,.46,.46,.046,'#a64c39',20,1.6);
 m.cyl(0,.328,-.07,.395,.414,.05,'#e3cd94',20,1.52);m.box(0,.398,-.18,.57,.085,.49,'#548477');
 m.beam([0,.26,.45],[0,.64,.60],.26,'#edcf75',.24);m.cyl(0,.75,.61,.169,.19,.225,'#f6dd8b',15,1.08);
 m.box(0,.707,.826,.177,.066,.197,'#d67a39');
 for(const x of [-.157,.157])m.box(x,.783,.660,.024,.045,.043,'#3e453d');
 for(const x of [-.43,.43]){m.leaf(x,.28,-.08,.23,.40,'#fff0bc',x>0?.8:-.8,.15);}
 return m;
}
export function kiosk(k:number){
 const m=new Card(),paint=['#ad594a','#718552','#ae7048','#4e8680'][k];
 for(const x of [-.40,.40])for(const z of [-.22,.22])m.box(x,.25,z,.056,.47,.056,ink.wood);
 m.box(0,.50,0,.98,.105,.64,'#9e754c',skin.wood);m.box(0,.355,.239,.84,.25,.045,paint);
 for(const x of [-.42,.42])m.beam([x,.50,-.23],[x,1.36,-.23],.04,'#806843');
 for(let j=0;j<7;j++)m.box((j-3)*.148,1.36,0,.145,.045,.74,j%2?'#e8d9af':paint,0,.105);
 if(k===0){for(let j=0;j<12;j++){const x=(j%4-1.5)*.166,z=(Math.floor(j/4)-1)*.14;m.box(x,.572,z,.146,.022,.116,['#c96350','#dbb657','#879f8e'][j%3]);m.box(x,.59,z,.085,.008,.025,'#f7e5bd');}}
 if(k===2){m.box(0,.61,0,.76,.15,.42,'#514d43');for(let j=0;j<8;j++){const x=(j-3.5)*.078;m.beam([x,.70,-.19],[x,.70,.31],.013,'#d6b980');for(let h=0;h<3;h++)m.box(x,.73,(h-1)*.105,.067,.068,.083,h%2?'#ae693f':'#884d31');}}
 if(k===3){for(let i=0;i<8;i++)m.cyl((i%4-1.5)*.17,.62,(Math.floor(i/4)-.5)*.19,.063,.07,.13,'#eddbad',10);m.cyl(.33,.73,0,.089,.088,.32,'#be8657',12);}
 return m;
}
export function seasonalLife(world:World,surface:StreetSurface,mat:T.Material,honk:()=>void){
 const group=new T.Group(),extra:T.Material[]=[];
 const mesh=(card:Card,parent:T.Object3D=group)=>{const m=new T.Mesh(card.geometry(),mat);parent.add(m);m.castShadow=true;return m;};
 const boat=mesh(hull()),wheel=new T.Group();boat.add(wheel);wheel.position.set(0,.17,-.49);
 const blades=new Card();for(let i=0;i<6;i++){const a=i*Math.PI/3;blades.box(0,.13*Math.cos(a),.13*Math.sin(a),.58,.15,.048,'#a75740',0,a);}
 mesh(blades,wheel);
 const turtle=new T.Group();group.add(turtle);
 const body=new Card(),dome=new T.SphereGeometry(1,18,9,0,Math.PI*2,0,Math.PI/2);
 body.add(dome,0,.057,0,.29,.172,.42,'#696746');dome.dispose();
 body.cyl(0,.050,0,.286,.265,.045,'#565940',18,1.45);
 const sphere=new T.SphereGeometry(1,12,7);
 body.add(sphere,0,.09,.422,.082,.068,.124,'#828260');
 for(const side of [-1,1]){
  body.add(sphere,side*.065,.123,.477,.012,.014,.016,'#383b2a');
  for(const z of [-.22,.21])body.add(sphere,side*.246,.039,z,.116,.026,.073,'#838265',0,0,side*.46);
 }
 for(let j=-1;j<=1;j++)body.add(sphere,0,.207-Math.abs(j)*.026,j*.153,.082,.018,.083,'#807957');
 sphere.dispose();mesh(body,turtle);
 const swordCard=new Card();swordCard.cut([[-.25,0],[.18,-.014],[.28,.014],[.18,.045],[-.25,.038]],0,.087,.539,.023,'#e1d29a');swordCard.box(-.255,.108,.552,.035,.105,.05,'#ac8142');swordCard.box(-.32,.11,.55,.11,.035,.045,'#825f38');const sword=mesh(swordCard,turtle);
 const ringMat=new T.MeshBasicMaterial({color:'#b7dacf',transparent:true,opacity:.53,depthWrite:false,side:T.DoubleSide});extra.push(ringMat);
 const ringGeo=new T.RingGeometry(.71,.736,48,1,.32,Math.PI*1.52);
 const rings=Array.from({length:16},(_,i)=>{const pigment=ringMat.clone();extra.push(pigment);const m=new T.Mesh(ringGeo,pigment);m.rotation.z=i*1.91;m.rotation.x=-Math.PI/2;group.add(m);return m;});
 const flightSites=world.landmarks.filter(l=>['thap-rua','tran-quoc','van-mieu','long-bien','hang-dao'].includes(l.id));
 const birds=Array.from({length:flightSites.length*3},()=>{const root=new T.Group();group.add(root);const wings=[-1,1].map(s=>{const wing=new Card();wing.cut([[0,0],[s*.18,.12],[s*.40,.16],[s*.23,.035],[s*.08,-.02]],0,0,0,.028,'#525649');return mesh(wing,root);});return {root,wings};});
 const site=world.sites?.find(s=>s.id==='pho-duong-tau'),rail=new T.Group();group.add(rail);
 if(site){rail.position.set(site.x,.089,site.z);rail.rotation.y=site.angle;}
 const train=new T.Group();rail.add(train);
 [0,1,2].forEach(i=>{mesh(carriage(i===0),train);});
 for(const [i,x] of [-5.55,-3.70,-1.85,0,1.85,3.7,5.55].entries()){
   const home=mesh(streetHouse(railwayRow[i]),rail);home.position.set(x,0,-1.60);home.scale.set(.98,1,.69);
 }
 const lightMat=new T.MeshBasicMaterial({vertexColors:true});extra.push(lightMat);
 const cable=new Card(),bulbs=new Card(),lanternPaper=new Card();
 const lanternMaterial=new T.MeshLambertMaterial({vertexColors:true,emissive:'#e88941',emissiveIntensity:0});extra.push(lanternMaterial);
 for(let i=0;i<32;i++){
  const x=(i-16)*.397,y=1.85+.37*(1-Math.cos(i*Math.PI/8));
  const nextY=1.85+.37*(1-Math.cos((i+1)*Math.PI/8));
  cable.beam([x,y,.77],[x+.397,nextY,.77],.019,'#55483c');
  bulbs.cyl(x,y-.064,.77,.049,.060,.10,'#fff2c2',10);
  if(i%4===2){
   const dyed=i%8===2?'#f3a95e':'#d8734e',cy=y-.24;
   cable.beam([x,y-.04,.77],[x,cy+.13,.77],.012,'#76513e');
   lanternPaper.cyl(x,cy+.070,.77,.077,.132,.11,dyed,10);
   lanternPaper.cyl(x,cy-.038,.77,.132,.089,.108,dyed,10);
   cable.cyl(x,cy+.13,.77,.080,.080,.024,'#786044',10);
   cable.cyl(x,cy-.10,.77,.074,.074,.021,'#886341',10);
   cable.beam([x,cy-.11,.77],[x,cy-.21,.77],.019,'#af563e');
  }
 }
 mesh(cable,rail);const glow=new T.Mesh(bulbs.geometry(),lightMat);rail.add(glow,new T.Mesh(lanternPaper.geometry(),lanternMaterial));
 const lampGlow=new T.MeshBasicMaterial({color:'#ffc475'});extra.push(lampGlow);
 const windows=new Card();for(let i=0;i<7;i++)for(const side of [-1,1]){const x=-5.55+i*1.85+side*.32;
  windows.box(x,1.37+(i%3)*.20,-.912,.21,.23,.03,'#ffcf8c');}
 const nightWindows=new T.Mesh(windows.geometry(),lampGlow);rail.add(nightWindows);
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;const ctx=glowCanvas.getContext('2d')!,g=ctx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,207,122,.8)');g.addColorStop(.38,'rgba(255,173,88,.36)');g.addColorStop(1,'rgba(255,160,76,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 const glowTex=new T.CanvasTexture(glowCanvas),haloMat=new T.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending});extra.push(haloMat);
 const halos=new T.Group();rail.add(halos);for(let i=0;i<32;i++){const light=new T.Sprite(haloMat);light.position.set((i-16)*.397,1.79+.37*(1-Math.cos(i*Math.PI/8))-(i%4===2?.17:0),.77);light.scale.setScalar(i%4===2?.88:.36);halos.add(light);}
 // One instanced print catches the light from the shop thresholds on the ballast.
 const spillMaterial=new T.MeshBasicMaterial({map:glowTex,color:'#ffbd80',transparent:true,depthWrite:false,
  blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 extra.push(spillMaterial);
 const spill=new T.InstancedMesh(new T.PlaneGeometry(1,1),spillMaterial,11),pose=new T.Object3D();
 pose.rotation.x=-Math.PI/2;
 for(let i=0;i<7;i++){
  pose.position.set(-5.55+i*1.85,.12,-.48);
  pose.scale.set(2.04+(i%3)*.15,1.58,1);pose.updateMatrix();spill.setMatrixAt(i,pose.matrix);
 }
 for(let i=0;i<4;i++){
  const x=(i<2?-1:1)*(5.8-(i%2)*1.24);
  pose.position.set(x,.11,2.14);pose.scale.set(2.62,2.87,1);pose.updateMatrix();spill.setMatrixAt(i+7,pose.matrix);
 }
 rail.add(spill);
 const routes=scooterItineraries(surface);
 const scooters=[{paint:'#547d74',coat:'#ad694d'},{paint:'#ac6956',coat:'#617989'},{paint:'#dad0ad',coat:'#728461'}]
  .map(palette=>hiredVehicle('motorbike',palette).geometry());
 const bikes=routes.map((route,i)=>{
  const g=new T.Group();g.name='scooter-'+i;group.add(g);
  const bike=new T.Mesh(scooters[i%scooters.length],mat);bike.rotation.y=Math.PI/2;bike.castShadow=true;g.add(bike);
  const phase=(i*.381966+.17)%1*route.length;return {g,bike,route,phase,previousHeading:NaN};
 });
 let lastHorn=0,trafficTime=0;
 const tower=world.landmarks.find(s=>s.id==='thap-rua')!,random=rng(642);
 const seeds=Array.from({length:12},()=>[random()*Math.PI*2,1+random()*8,random()]);
 const pagoda=world.landmarks.find(l=>l.id==='tran-quoc')!;
 function openWater(id:string,anchor:Point,count:number){
  const lake=world.waters.find(w=>w.id===id),places:Point[]=[];
  if(!lake)return places;
  for(let radius=2.8;radius<13&&places.length<count;radius+=.95)for(let i=0;i<24&&places.length<count;i++){
   const angle=i*2.399,p={x:anchor.x+radius*Math.cos(angle),z:anchor.z+radius*Math.sin(angle)};
   if(places.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<2.05))continue;
   const clear=[-.80,0,.80].every(dx=>[-.80,0,.80].every(dz=>{
    const q={x:p.x+dx,z:p.z+dz};return inside(q,lake.points)&&surface.travel(q)==='boat';
   }));
   if(clear)places.push(p);
  }
  return places;
 }
 const moorings=openWater('ho-tay',pagoda,4),turtlePool=openWater('hoan-kiem',tower,1)[0];
 const fleet=moorings.map(p=>{const h=mesh(hull());h.position.set(p.x,.068,p.z);h.scale.setScalar(.89);return h;});
 const square=world.sites?.find(l=>l.id==='ba-dinh'),fireworks=squareLights(square);group.add(fireworks.group);
 let flareTime=-10,atSquare=false;
 function update(p:Point,heading:number,walk:boolean,t:number,reduced:boolean,night:number,inView:(p:Point,r:number)=>boolean){
  const riding=surface.travel(p)==='boat',time=reduced?8:t;
  boat.visible=riding;
  if(riding){boat.position.set(p.x,.078+.018*Math.sin(time*2.1),p.z);boat.rotation.set(0,heading,.022*Math.sin(time*2.4));wheel.rotation.x=time*(walk?5:1);}
  const at=!!square&&Math.hypot(p.x-square.x,p.z-square.z)<11;
  if(at&&!atSquare)flareTime=time;atSquare=at;
  fireworks.update(at&&!reduced?time-flareTime:-1,night);
  fleet.forEach((h,i)=>{h.visible=Math.hypot(p.x-h.position.x,p.z-h.position.z)<25;h.rotation.set(.012*Math.sin(time*1.3+i),i*2.11+.17*Math.sin(time*.22+i),.031*Math.sin(time*1.05+i));});
  sword.visible=Math.floor(time/15)%2===0;
  const cycle=time%15,u=(cycle-2)/7;
  if(turtlePool)turtle.position.set(turtlePool.x+.52*Math.sin(time*.42),.059-.23*(1-Math.min(1,Math.max(0,Math.sin(u*Math.PI))*3)),turtlePool.z+.52*Math.cos(time*.42));
  turtle.rotation.y=-time*.42;turtle.visible=!!turtlePool&&u>0&&u<1&&Math.hypot(p.x-tower.x,p.z-tower.z)<18;
  rings.forEach((m,i)=>{
   const seed=seeds[i%12],phase=(time*.37+seed[2]+i*.26)%1;
   let x:number,z:number;
   if(i<3){x=turtle.position.x;z=turtle.position.z;m.visible=turtle.visible;}
   else if(i<6){x=p.x-Math.sin(heading)*(.58+phase*.66);z=p.z-Math.cos(heading)*(.58+phase*.66);m.visible=riding;}
   else {const cx=Math.floor(p.x/8)*8,cz=Math.floor(p.z/8)*8;x=cx+Math.cos(seed[0])*seed[1];z=cz+Math.sin(seed[0])*seed[1];m.visible=surface.isWater({x,z});}
   if(m.visible){m.material.opacity=(i<6?.46:.29)*Math.sin(Math.PI*phase);const size=.11+phase*(i<3?.70:1.13);m.position.set(x,.079+i*.0007,z);m.scale.set(size,size*.70,1);m.visible=phase<.92;}
  });
  birds.forEach(({root,wings},i)=>{const site=flightSites[Math.floor(i/3)],j=i%3,a=time*.16+Math.floor(i/3)*1.8-j*.11;
   root.position.set(site.x+Math.sin(a)*8+.43*j,5+.28*j+.30*Math.sin(a*2+j),site.z+Math.cos(a)*4.8+.32*j);
   root.rotation.y=Math.atan2(8*Math.cos(a),-4.8*Math.sin(a));root.scale.setScalar(.58+.035*j);
   root.visible=night<.7&&Math.hypot(root.position.x-p.x,root.position.z-p.z)<21;
   if(root.visible)wings.forEach((w,k)=>w.rotation.z=(k?1:-1)*Math.sin(time*6.8+j)*(.18+.21*(1+Math.sin(a*3))));});
  rail.visible=!!site&&Math.hypot(p.x-site.x,p.z-site.z)<28;
  const front=-8.1+((time+4)%24)*1.16;
  train.children.forEach((car,i)=>{const x=front-i*1.97,u=T.MathUtils.smoothstep(x,-7.45,-5.75)*(1-T.MathUtils.smoothstep(x,5.75,7.45));
   car.visible=u>.003;car.position.set(T.MathUtils.clamp(x,-6.72,6.72),-(1-u)*1.48,0);});
  glow.visible=halos.visible=nightWindows.visible=spill.visible=night>.01;spillMaterial.opacity=night*.81;
  lanternMaterial.emissiveIntensity=night*1.15;
  lightMat.transparent=lampGlow.transparent=true;lightMat.opacity=lampGlow.opacity=night;haloMat.opacity=night*.85;
  bikes.forEach((rider,i)=>{
   const {g,bike,route,phase}=rider;
   const progress=phase+time*(1.03+.07*(i%4))+.72*Math.sin(time*.29+i);
   route.pose(progress,g);g.visible=inView(g.position,1.55);
   const delta=time-trafficTime;
   if(Number.isFinite(rider.previousHeading)&&delta>0&&delta<.15){
    const turn=T.MathUtils.clamp(Math.sin(g.rotation.y-rider.previousHeading)/delta,-2,2);
    bike.rotation.z=T.MathUtils.lerp(bike.rotation.z,-turn*.075,1-Math.exp(-delta*6));
   }
   rider.previousHeading=g.rotation.y;
   if(g.visible&&!reduced&&time-lastHorn>14&&Math.hypot(g.position.x-p.x,g.position.z-p.z)<2.5){lastHorn=time;honk();}
  });
  trafficTime=time;return riding;
 }
 return {group,update,dispose(){fireworks.dispose();glowTex.dispose();extra.forEach(m=>m.dispose());}};
}
