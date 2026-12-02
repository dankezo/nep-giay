import * as T from 'three';
import type {Point,World} from '../../render/contract';
import type {Placement} from '../../render/settlement';
import {groundCoordinates} from '../../render/site-layout';

export function streetAir(world:World){
 const root=new T.Group(),d=new T.Object3D();
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const ctx=canvas.getContext('2d')!,gradient=ctx.createRadialGradient(32,32,0,32,32,32);
 gradient.addColorStop(0,'rgba(255,255,255,.90)');gradient.addColorStop(.4,'rgba(255,255,255,.45)');gradient.addColorStop(1,'rgba(255,255,255,0)');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
 const tex=new T.CanvasTexture(canvas);
 const light=new T.MeshBasicMaterial({color:0xffe0a3,transparent:true,depthWrite:false});
 const soft=(color:number)=>new T.MeshBasicMaterial({map:tex,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const halo=soft(0xffca81),pool=soft(0xffc07c),vapour=new T.MeshBasicMaterial({map:tex,color:0xffeee1,transparent:true,opacity:.25,depthWrite:false});
 const batch=(geo:T.BufferGeometry,mat:T.Material,n:number)=>{const m=new T.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.count=0;root.add(m);return m;};
 const bulbs=batch(new T.CylinderGeometry(.157,.09,.225,8),light,128),halos=batch(new T.PlaneGeometry(1,1),halo,128);
 const pools=batch(new T.PlaneGeometry(1,1),pool,128),steam=batch(new T.PlaneGeometry(1,1),vapour,112);
 type Wick=Point & {height:number;size:number;lot?:Placement};
 let lamps:Wick[]=[],stalls:Wick[]=[];
 const opera=world.sites?.find(s=>s.id==='nha-hat-lon'),courts:Wick[]=[];
 if(opera)for(const side of [-1,1])for(const i of [0,1]){
  const p=groundCoordinates(opera,side*(opera.halfWidth-.37),opera.halfDepth+.52+i*(opera.apron-.95));
  courts.push({...p,height:1.26,size:.89});
 }
 function set(items:Placement[]){
  lamps=[...courts,...items.filter(p=>p.key==='lamp').map(p=>({...p,lot:p,height:(p.y??.068)+1.46*p.size}))];
  stalls=items.filter(p=>p.key==='stall2'||p.key==='stall1'||p.key==='house11'||p.key==='house2'||p.key==='eatery-noodles').map(p=>{
   const house=p.key.startsWith('house'),noodles=p.key==='eatery-noodles',depth=house?p.size*1.12:noodles?-.19*p.size:0;
   const pot=(noodles?-.94:p.key==='stall1'?-.15:0)*p.size;
   return {...p,lot:p,x:p.x+depth*Math.sin(p.rot)+pot*Math.cos(p.rot),z:p.z+depth*Math.cos(p.rot)-pot*Math.sin(p.rot),height:(house?.55:.86)*p.size+.07};
  });
 }
 function update(p:Point,camera:T.Camera,night:number,t:number,tea:readonly Point[],opening:(p:Placement)=>number){
  let n=0;
  if(night>.015)for(const l of lamps){
   if(n>=128||Math.hypot(l.x-p.x,l.z-p.z)>23||(l.lot&&opening(l.lot)<.95))continue;
   d.position.set(l.x,l.height,l.z);d.rotation.set(0,0,0);d.scale.setScalar(l.size*1.02);d.updateMatrix();bulbs.setMatrixAt(n,d.matrix);
   d.quaternion.copy(camera.quaternion);d.scale.setScalar(l.size*1.65);d.updateMatrix();halos.setMatrixAt(n,d.matrix);
   d.rotation.set(-Math.PI/2,0,0);d.position.y=.086;d.scale.set(l.size*4.35,l.size*4.05,1);d.updateMatrix();pools.setMatrixAt(n++,d.matrix);
  }
  light.opacity=night*.94;pool.opacity=night*.39;halo.opacity=night*.48;
  for(const m of [bulbs,halos,pools]){m.count=n;m.visible=n>0;if(n)m.instanceMatrix.needsUpdate=true;}
  n=0;
  const plume=(x:number,z:number,h:number)=>{
   if(Math.hypot(x-p.x,z-p.z)>14||n>108)return;
   for(let i=0;i<3;i++){const a=(t*.43+i/3+Math.abs(x*.28+z*.076))%1,r=(.075+.17*a)*Math.sin(Math.PI*a);
    d.position.set(x+.10*a+.048*Math.sin(a*6+x),h+.055+a*.58,z+.045*Math.cos(a*4+z));
    d.quaternion.copy(camera.quaternion);d.scale.set(r,r*1.56,1);d.updateMatrix();steam.setMatrixAt(n++,d.matrix);
   }
  };
  for(const s of stalls)if(s.lot&&opening(s.lot)>.95)plume(s.x,s.z,s.height);
  for(const a of tea)plume(a.x,a.z,.48);
  steam.count=n;steam.visible=n>0;if(n)steam.instanceMatrix.needsUpdate=true;
 }
 return {root,set,update,dispose(){tex.dispose();for(const m of [light,halo,pool,vapour])m.dispose();}};
}
