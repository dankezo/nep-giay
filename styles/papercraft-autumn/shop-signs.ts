import * as T from 'three';
import type {Placement} from './streetscape';
import {FlapSpring} from './vendor/paper-motion.js';

const shops=['HÀNG LỤA','HIỆU MAY','TRÀ SEN','HÀNG VẢI','TIỆM HOA','TƠ TẰM','HÀNG XÉN','HIỆU SÁCH','TẠP HÓA','VÉ SỐ','XÔI NÓNG','XIÊN NƯỚNG','BÒ BÍA'];
const colors=['#724235','#315950','#526348','#99573f','#42685c','#906742','#754737','#415844','#526954'];
// The reference spring is sampled once. Every panel can resume correctly after streaming out and back.
const spring=new FlapSpring({size:.36});spring.set(1);
export const unfold=Array.from({length:145},(_,i)=>i?Number(spring.step(1/120)):0);
export function flap(t:number){const at=Math.min(144,Math.max(0,t*120)),i=Math.floor(at);return unfold[i]+((unfold[i+1]??1)-unfold[i])*(at-i);}
export function shopSigns(){
 const cv=document.createElement('canvas');cv.width=512;cv.height=shops.length*96;const ctx=cv.getContext('2d')!;
 for(const [i,title] of shops.entries()){
  const y=i*96;ctx.fillStyle=colors[i%colors.length];ctx.fillRect(0,y,512,96);ctx.strokeStyle='#daba83';ctx.lineWidth=4;ctx.strokeRect(9,y+7,494,82);ctx.lineWidth=1;ctx.strokeRect(15,y+13,482,70);
  ctx.fillStyle='#fff0c9';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 51px Georgia';ctx.fillText(title,256,y+50,461);
 }
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1});
 const d=new T.Object3D(),group=new T.Group();
 const pools=shops.map((_,i)=>{
  const g=new T.PlaneGeometry(1,.18).translate(0,-.09,0),uv=g.getAttribute('uv');
  for(let k=0;k<uv.count;k++)uv.setY(k,(shops.length-1-i+uv.getY(k))/shops.length);
  const batch=new T.InstancedMesh(g,mat,128);batch.count=0;batch.frustumCulled=false;group.add(batch);return batch;
 });
 let houses:{p:Placement;type:number;slot:number;key:string;previous:number;visible:boolean}[]=[];const started=new Map<string,number>();
 function set(items:Placement[]){for(const batch of pools)batch.count=0;
  houses=items.filter(p=>p.key.startsWith('house')||p.key.startsWith('stall')).flatMap(p=>{const type=p.key.startsWith('stall')?9+Number(p.key.slice(5)):Number(p.key.slice(5))%9,batch=pools[type];if(batch.count>=128)return [];
   return [{p,type,slot:batch.count++,previous:-1,visible:false,key:p.x.toFixed(3)+'/'+p.z.toFixed(3)}];});
 }
 function update(hero:{x:number;z:number},time:number,reduced:boolean,opening:(p:Placement)=>number){
  const changed=new Set<T.InstancedMesh>();
  for(const entry of houses){const {p,type,slot,key}=entry;const dx=p.x-hero.x,dz=p.z-hero.z;
   if(!started.has(key)&&(reduced||dx*dx+dz*dz<137))started.set(key,reduced||time<.1?-10:time);
   const since=started.get(key),amount=since===undefined?0:flap(Math.max(0,time-since-.10));
   const folded=type>=9?1:opening(p);const depth=type>=9?.29:.81+((Math.imul(1664525,991+type*439)+1013904223)>>>0)/4294967296*.15;
   const visible=amount>.01&&folded>.92;
   const pose=visible?amount+folded*2:0;
   if(entry.previous===pose&&entry.visible===visible)continue;
   entry.previous=pose;entry.visible=visible;changed.add(pools[type]);
   d.position.set(p.x+Math.sin(p.rot)*(type>=9?depth+.085:depth+.27)*p.size,(type>=9?1.23:1.03)*p.size*folded+.07,p.z+Math.cos(p.rot)*(type>=9?depth+.085:depth+.27)*p.size);
   d.rotation.set(0,p.rot,0);d.rotateX((1-amount)*1.48);d.scale.setScalar(amount>.01&&folded>.92?p.size*(type>=9?.61:.80):0);
   d.updateMatrix();pools[type].setMatrixAt(slot,d.matrix);
  }
  for(const p of changed)p.instanceMatrix.needsUpdate=true;
 }
 return {group,set,update,dispose(){group.removeFromParent();for(const m of pools){m.dispose();m.geometry.dispose();}map.dispose();mat.dispose();}};
}
