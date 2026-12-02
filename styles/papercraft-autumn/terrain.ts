import * as T from 'three';
import type {World,Point,StreetSurface} from '../../render/contract';
import {civicGrounds,groundPoint} from '../../render/civic-grounds';
import {parcel,touchesWay} from '../../render/parcel-footprints';
import {Card,rng,skin,nationalFlag} from './paper';
import {jadeAxis,groundCoordinates} from '../../render/site-layout';
import {jadeIsland} from './heritage-ground';
import {courtArt} from './court-art';
import {streetLots} from './streetscape';
import {gutterPrint,streetMaterial} from './street-stock';
import {inside,lakePrint} from './lake-print';
export const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export type Placement={key:string,x:number,z:number,rot:number,size:number,y?:number};
export function layout(world:World,material:T.MeshLambertMaterial,street:StreetSurface,stock:HTMLImageElement[]) {
 const group=new T.Group(),extraMaterials:T.Material[]=[],extraTextures:T.Texture[]=[];
 const minX=Math.min(...world.nodes.map(p=>p.x)),maxX=Math.max(...world.nodes.map(p=>p.x)),minZ=Math.min(...world.nodes.map(p=>p.z)),maxZ=Math.max(...world.nodes.map(p=>p.z));
 const ground=new Card();ground.box((minX+maxX)/2,-.21,(minZ+maxZ)/2,maxX-minX+300,.4,maxZ-minZ+300,'#a3ad8d',skin.ground);
 const surface=new Card();
 function tiledMaterial(ix:number,iz:number){const source=material.map?.image as HTMLCanvasElement,cv=document.createElement('canvas');cv.width=cv.height=256;const ctx=cv.getContext('2d')!;ctx.drawImage(source,ix*256,iz*256,256,256,0,0,256,256);
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;const m=material.clone();m.map=t;extraTextures.push(t);extraMaterials.push(m);return m;}
 const groundPaper=tiledMaterial(2,1),waterTime={value:0},waterNight={value:0};
 function add(g:T.BufferGeometry,mat:T.Material=material){const m=new T.Mesh(g,mat);m.receiveShadow=true;group.add(m);}
 const groundGeo=ground.geometry(),gpos=groundGeo.attributes.position;for(let i=0;i<gpos.count;i++)groundGeo.attributes.uv.setXY(i,gpos.getX(i)/3.7,gpos.getZ(i)/3.7);add(groundGeo,groundPaper);


 for(const water of world.waters){const points=water.points;
   const shape=new T.Shape(points.map(p=>new T.Vector2(p.x,-p.z)));for(const hole of water.holes??[])shape.holes.push(new T.Path(hole.map(p=>new T.Vector2(p.x,-p.z))));const geo=new T.ShapeGeometry(shape);
   const islands=water.id==='hoan-kiem'?(world.sites??[]).filter(s=>s.kind==='island'):[];
   const print=lakePrint(water,islands,waterTime,waterNight);
   extraMaterials.push(print.material);extraTextures.push(print.mask);
   geo.rotateX(-Math.PI/2);geo.translate(0,.063,0);add(geo,print.material);
   for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);if(L<.02)continue;
     const angle=Math.atan2(dx,dz);
     surface.box((a.x+b.x)/2,.059,(a.z+b.z)/2,.34,.075,L+.12,'#a1a07d',skin.brick,0,angle);
     surface.box((a.x+b.x)/2,.085,(a.z+b.z)/2,.18,.052,L+.08,'#c8c9b7',skin.brick,0,angle);}
 }

 // Continuous world-space UVs keep the paving joints aligned at every intersection.
 const paving=streetMaterial(stock[2],stock[3],true),asphaltPrint=streetMaterial(stock[0],stock[1],false);
 const paveMat=paving.material,roadMat=asphaltPrint.material;
 extraMaterials.push(paveMat,roadMat);extraTextures.push(paving.map,paving.normalMap,asphaltPrint.map,asphaltPrint.normalMap);
 const pos:number[]=[],uv:number[]=[],norm:number[]=[];
 function point(x:number,z:number,y:number,nx=0,ny=1,nz=0){
  pos.push(x,y,z);norm.push(nx,ny,nz);uv.push((x*.96-z*.28)/6.0,(x*.28+z*.96)/6.0);
 }
 const jadeGate=jadeAxis(world)?.gate.id;
 for(const {a,b,radius,bridge,crossing} of street.segments){
   if(crossing==='access')continue;
   if(crossing==='jade'||a.id===jadeGate||b.id===jadeGate)continue;
   const dx=b.x-a.x,dz=b.z-a.z,angle=Math.atan2(dz,dx),r=radius,outline:Point[]=[];
   if(bridge&&crossing!=='iron'){surface.box((a.x+b.x)/2,.078,(a.z+b.z)/2,1.40,.064,dist(a,b),'#bda788',skin.wood,0,Math.atan2(dx,dz));}
   for(let i=0;i<=14;i++){const t=angle+Math.PI*(.5+i/14);outline.push({x:a.x+Math.cos(t)*r,z:a.z+Math.sin(t)*r});}
   for(let i=0;i<=14;i++){const t=angle+Math.PI*(-.5+i/14);outline.push({x:b.x+Math.cos(t)*r,z:b.z+Math.sin(t)*r});}
   for(let i=0;i<outline.length;i++){const p=outline[i],q=outline[(i+1)%outline.length];point((a.x+b.x)/2,(a.z+b.z)/2,.045);point(q.x,q.z,.045);point(p.x,p.z,.045);}
 }
 for(const {center,halfWidth,halfDepth} of world.sites?[]:street.courtyards){
  const left=center.x-halfWidth,right=center.x+halfWidth,back=center.z-halfDepth,front=center.z+halfDepth;
  point(left,back,.046);point(left,front,.046);point(right,front,.046);point(right,front,.046);point(right,back,.046);point(left,back,.046);
 }

 // Formal lawns end inside the surveyed streets. Their paths share the ground plane
 // with the retained OSM walks. They never cover a street or create a raised curb.
 for(const grounds of civicGrounds(world)){
  const formal=grounds.id==='ba-dinh',grass=new Card();
  const patch=(u:number,v:number,U:number,V:number,y:number,color:string)=>{
   const corners=[[u,v],[U,v],[U,V],[u,V]].map(([x,z])=>groundPoint(grounds,x,z));
   for(const i of [0,1,2,0,2,3]){
    const p=corners[i];grass.positions.push(p.x,y,p.z);grass.normals.push(0,1,0);
    const col=new T.Color(color);grass.colors.push(col.r,col.g,col.b);grass.uvs.push(p.x/5,p.z/5);
   }
  };
  if(formal&&world.layoutVersion){
   // Fit complete beds inside the actual street envelopes, including the turn around the flagpole.
   // A single paving sheet also fills the tiny wedges between the lawn and the bordering pavements.
   for(const i of [0,1,2,0,2,3])point(grounds.corners[i].x,grounds.corners[i].z,.017);
   const width=dist(grounds.corners[0],grounds.corners[1]),length=dist(grounds.corners[0],grounds.corners[3]);
   const azimuth=Math.atan2(grounds.corners[0].z-grounds.corners[1].z,grounds.corners[1].x-grounds.corners[0].x);
   const margin=(from:number,to:number)=>{
    const p=grounds.corners[from],q=grounds.corners[to],mid={x:(p.x+q.x)/2,z:(p.z+q.z)/2};
    const edges=street.segments.filter(s=>Math.abs(dist(p,s.a)+dist(s.a,q)-dist(p,q))<.01&&Math.abs(dist(p,s.b)+dist(s.b,q)-dist(p,q))<.01);
    return Math.max(.5,...edges.filter(e=>dist(e.a,mid)+dist(e.b,mid)<dist(p,q)+.02).map(e=>e.radius))+.22;
   };
   const u0=margin(0,3)/width,u1=1-margin(1,2)/width;
   const rowStep=.1,steps=Math.floor(length/rowStep);
   let start=-1;
   const fillBeds=(a:number,b:number)=>{
    const rows=Math.max(1,Math.round((b-a)*length/1.35)),columns=3;
    for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
     const U=(u1-u0)/columns,V=(b-a)/rows,x=u0+col*U,z=a+row*V;
     patch(x+.055/width,z+.055/length,x+U-.055/width,z+V-.055/length,.029,(row+col)%3?'#829865':'#879c69');
    }
   };
   for(let i=0;i<=steps;i++){
    const v=(i+.5)/steps,p=groundPoint(grounds,(u0+u1)/2,v);
    const strip=parcel(p,azimuth,(u1-u0)*width/2,rowStep/2+.10);
    const clear=i<steps&&!street.segments.some(s=>touchesWay(strip,s.a,s.b,s.radius+.06));
    if(clear&&start<0)start=i;
    if(!clear&&start>=0){if((i-start)*rowStep>.65)fillBeds(start/steps,i/steps);start=-1;}
   }
  }else if(formal){
   patch(.085,.045,.91,.955,.014,'#d0cfc1');
   for(const [start,stop] of [[.062,grounds.axis-.023],[grounds.axis+.023,.938]]){
    const rows=Math.max(2,Math.round((stop-start)*20));
    for(let i=0;i<rows;i++)for(let j=0;j<4;j++){
     const v=start+(stop-start)*i/rows,u=.14+.177*j;
     patch(u,v,u+.157,v+(stop-start)/rows-.008,.029,(i+j)%3?'#81945e':'#889965');
    }
   }
  }else{
   // Two long panels frame the visitor axis between Kỳ Đài and Đoan Môn.
   const paving=[groundPoint(grounds,.42,.14),groundPoint(grounds,.58,.14),groundPoint(grounds,.58,.88),groundPoint(grounds,.42,.88)];
   for(const i of [0,1,2,0,2,3])point(paving[i].x,paving[i].z,.039);
   for(const [u,U] of [[.08,.42],[.58,.92]])patch(u,.16,U,.83,.022,'#91a076');
  }
  if(formal){
   const pole=groundPoint(grounds,.30,grounds.axis);
   surface.box(pole.x,.095,pole.z,.52,.15,.52,'#938f84');
   surface.cyl(pole.x,1.92,pole.z,.030,.055,3.6,'#dddcd3',10);
   nationalFlag(surface,pole.x+.38,3.49,pole.z,.74);
  }
  add(grass.geometry(),groundPaper);
 }
 const edges=new Card(),asphalt=new Card();let roadIndex=0;
 const gutterPositions:number[]=[],gutterUvs:number[]=[];
 const junctionWidth=new Map<string,number>();
 for(const {a,b,radius,carriageway,bridge} of street.segments){
  if(!carriageway||bridge)continue;
  for(const node of [a,b])junctionWidth.set(node.id,Math.max(junctionWidth.get(node.id)??0,radius));
 }
 for(const segment of street.segments){
  const {a,b,radius,sidewalkWidth}=segment;
  if(segment.bridge||!segment.carriageway)continue;
  const L=dist(a,b),rot=Math.atan2(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/L,dz=(b.z-a.z)/L;
  const roadWidth=Math.max(.45,radius-sidewalkWidth);
  asphalt.box((a.x+b.x)/2,.051,(a.z+b.z)/2,roadWidth*2,.014,L,'#b8af95',skin.ground,0,rot);
  for(const p of [a,b])asphalt.cyl(p.x,.051,p.z,roadWidth,roadWidth,.014,'#b8af95',14);
  const start=junctionWidth.get(a.id)??radius,end=L-(junctionWidth.get(b.id)??radius);
  if(end-start>1.05&&roadWidth>.82){
   for(const side of [-1,1]){
    const near=side<0?0:1,far=1-near;
    for(const [along,outer] of [[start,near],[end,near],[end,far],[start,near],[end,far],[start,far]]){
     const across=side*(roadWidth-.19+outer*.19);
     gutterPositions.push(a.x+dx*along-dz*across,.0605,a.z+dz*along+dx*across);
     gutterUvs.push(along/3.05,outer);
    }
   }
   if(roadIndex%5===2&&end-start>2.4){
    const t=start+(end-start)*.38,across=roadWidth-.21,gx=a.x+t*dx-dz*across,gz=a.z+t*dz+dx*across;
    edges.box(gx,.069,gz,.265,.012,.52,'#64665e',0,0,rot);
    for(let j=-2;j<=2;j++){
     const slide=j*.089;edges.box(gx+dx*slide,.080,gz+dz*slide,.194,.006,.035,'#393f3c',0,0,rot);
    }
   }
  }
  roadIndex++;
  if(L>4.4){
   const t=roadIndex%2?.46:.61,cx=a.x+(b.x-a.x)*t,cz=a.z+(b.z-a.z)*t;
   if(roadIndex%7===0){
    for(let j=-3;j<=3;j++){const shift=j*(roadWidth-.24)/3.6;edges.box(cx-dz*shift,.066,cz+dx*shift,.175,.009,.86,'#e6dfc5',skin.plain,0,rot);}
   }else if(roadIndex%4===1){
    const x=cx-dz*.49,z=cz+dx*.49;edges.cyl(x,.066,z,.20,.20,.014,'#69695b',16);
    for(let k=-2;k<=2;k++)edges.box(x+k*.057,.076,z,.014,.007,.21-Math.abs(k)*.028,'#969582',0,0,rot);
   }else if(roadIndex%9===2){
    edges.cyl(cx,.065,cz,.266,.266,.012,'#948b76',8,.61,rot);edges.cyl(cx+.024,.074,cz,.188,.19,.008,'#807d71',7,.60,rot);
   }
  }
 }
 const alleyStone=new Card();
 for(const lane of street.alleys){
  const {b,radius}=lane,len=dist(lane.a,b);
  const parent=street.segments.find(s=>Math.abs(dist(s.a,lane.a)+dist(lane.a,s.b)-dist(s.a,s.b))<.015);
  const inset=Math.min(len,(parent?.radius??2.75)+.012),a={x:lane.a.x+(b.x-lane.a.x)*inset/len,z:lane.a.z+(b.z-lane.a.z)*inset/len};
  alleyStone.box((a.x+b.x)/2,.048,(a.z+b.z)/2,radius*2,.034,dist(a,b),'#c7ae91',skin.brick,0,Math.atan2(b.x-a.x,b.z-a.z));
  alleyStone.cyl(b.x,.048,b.z,radius,radius,.034,'#c7ae91',11);
 }
 // Alley aprons use the same world-locked print as the adjoining sidewalk.
 for(let i=0;i<alleyStone.positions.length;i+=3){
  point(alleyStone.positions[i],alleyStone.positions[i+2],alleyStone.positions[i+1],alleyStone.normals[i],alleyStone.normals[i+1],alleyStone.normals[i+2]);
 }
 // Each court opens onto the pavement. Print stones at the same real size
 // across the sidewalk and entrance, even for the largest monument.
 for(const site of world.sites??[]){
  if(site.kind!=='court')continue;
  const w=site.halfWidth,d=site.halfDepth,front=d+site.apron,cut=Math.min(.32,site.apron*.25);
  const border=[[-w,-d],[-w,front-cut],[-w+cut,front],[w-cut,front],[w,front-cut],[w,-d]];
  for(let i=1;i<border.length-1;i++)for(const [x,z] of [border[0],border[i],border[i+1]]){
   const p=groundCoordinates(site,x,z);point(p.x,p.z,.053);
  }
 }
 for(const {center,angle=0,halfWidth:w,halfDepth:d} of street.entranceWalks??[]){
  const sin=Math.sin(angle),cos=Math.cos(angle);
  for(const [x,z] of [[-w,-d],[-w,d],[w,d],[w,d],[w,-d],[-w,-d]]){
   point(center.x+x*cos+z*sin,center.z-x*sin+z*cos,.05);
  }
 }
 const roadGeo=asphalt.geometry(),v=roadGeo.attributes.position;
 for(let i=0;i<v.count;i++)roadGeo.attributes.uv.setXY(i,v.getX(i)/6.1,v.getZ(i)/6.1);
 add(roadGeo,roadMat);
 const gutterGeo=new T.BufferGeometry();
 gutterGeo.setAttribute('position',new T.Float32BufferAttribute(gutterPositions,3));
 gutterGeo.setAttribute('uv',new T.Float32BufferAttribute(gutterUvs,2));
 gutterGeo.computeVertexNormals();
 const drainMap=gutterPrint(),drainMat=new T.MeshLambertMaterial({map:drainMap,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 extraTextures.push(drainMap);extraMaterials.push(drainMat);add(gutterGeo,drainMat);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));add(geo,paveMat);add(surface.geometry());
 add(edges.geometry());
 const crossing=jadeAxis(world);
 if(crossing){
  const island=new T.Mesh(jadeIsland(crossing).geometry(),material);
  island.castShadow=island.receiveShadow=true;group.add(island);
 }
 for(const site of world.sites??[]){
  if(site.kind!=='court'&&site.kind!=='shore')continue;
  const m=new T.Mesh(courtArt(site).geometry(),material);m.position.set(site.x,0,site.z);m.rotation.y=site.angle;
  m.receiveShadow=true;m.castShadow=true;group.add(m);
 }
 // Dashes are printed onto the water at two scales. Their position stays fixed while the player moves.
 const litter=new Card(),bits=rng(8903),home=world.nodes.find(n=>n.id===world.spawn)!;
 for(let i=0;i<390;i++){
  const x=home.x+bits()*22-11,z=home.z+bits()*24-12,p={x,z};
  if(!street.contains(p)||street.isWater(p))continue;
  const a=bits()*6.28,size=.025+bits()*.038;
  litter.box(x,.058,z,size,.008,size*.42,['#c59243','#b88848','#d7bb75','#dba452'][i%4],0,0,a);
  if(i%3===0)litter.box(x+.015,.062,z+.002,size*.53,.008,size*.22,'#ba7c32',0,-.27,a);
 }
 add(litter.geometry());
 const waterMarks=new Card(),random=rng(1992);

 for(const water of world.waters){
   const poly=water.points;
   if(poly.length<3)continue;
   const [longInk,shortInk,crestInk]=water.id==='hoan-kiem' ? ['#608b77','#487765','#6a9480'] : ['#699a82','#4b876f','#74a28a'];
   const lx=Math.min(...poly.map(p=>p.x)),hx=Math.max(...poly.map(p=>p.x)),lz=Math.min(...poly.map(p=>p.z)),hz=Math.max(...poly.map(p=>p.z));
   const area=(hx-lx)*(hz-lz),count=Math.min(1900,Math.ceil(area*.19));
   for(let i=0;i<count;i++){const p={x:lx+random()*(hx-lx),z:lz+random()*(hz-lz)};if(!inside(p,poly)||!street.isWater(p))continue;
    const len=.13+random()**2*.74;waterMarks.box(p.x,.068,p.z,len,.008,.012+random()*.016,random()>.29?longInk:shortInk,0,0,-.4);
    if(i%6===0)waterMarks.box(p.x+.19,.068,p.z+.07,len*.55,.006,.015,crestInk,0,0,-.4);
   }}
 add(waterMarks.geometry());
 const populate=streetLots(world,street);
 return {group,populate,updateWater(time:number,night:number){waterTime.value=time;waterNight.value=night;},dispose(){for(const m of extraMaterials)m.dispose();for(const t of extraTextures)t.dispose();}};
}
