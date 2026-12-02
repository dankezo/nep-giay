import * as T from 'three';
import type {Placement} from './streetscape';
import {FlapSpring} from './vendor/paper-motion.js';
import type {StreetSign} from '../../render/contract';
import {houseSign} from './townhouses';

const shops=['HÀNG LỤA','HIỆU MAY','TRÀ SEN','HÀNG VẢI','TIỆM HOA','TƠ TẰM','HÀNG XÉN','HIỆU SÁCH','TẠP HÓA','VÉ SỐ','XÔI NÓNG','XIÊN NƯỚNG','BÒ BÍA','CÀ PHÊ','SỬA XE','MẮT KÍNH','BÁNH MÌ','BIA HƠI','BÚN RIÊU'];
const colors=['#724235','#315950','#526348','#99573f','#42685c','#906742','#754737','#415844','#526954'];
// The reference spring is sampled once. Every panel can resume correctly after streaming out and back.
const spring=new FlapSpring({size:.36});spring.set(1);
export const unfold=Array.from({length:145},(_,i)=>i?Number(spring.step(1/120)):0);
export function flap(t:number){const at=Math.min(144,Math.max(0,t*120)),i=Math.floor(at);return unfold[i]+((unfold[i+1]??1)-unfold[i])*(at-i);}
export function shopSigns(directions:StreetSign[]=[]){
 const titles=[...shops,...directions.map(s=>s.vi)];
 const cv=document.createElement('canvas');cv.width=512;cv.height=titles.length*96;const ctx=cv.getContext('2d')!;
 for(const [i,title] of titles.entries()){
  const y=i*96;ctx.fillStyle=colors[i%colors.length];ctx.fillRect(0,y,512,96);ctx.strokeStyle='#daba83';ctx.lineWidth=4;ctx.strokeRect(9,y+7,494,82);ctx.lineWidth=1;ctx.strokeRect(15,y+13,482,70);
  ctx.fillStyle='#fff0c9';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 51px Georgia';if(i<shops.length)ctx.fillText(title,256,y+50,461);
  else{ctx.fillText(title,256,y+35,465);ctx.font='23px Georgia';ctx.fillText(directions[i-shops.length].en,256,y+72,455);}
 }
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1});
 const d=new T.Object3D(),group=new T.Group();
 const pools=titles.map((_,i)=>{
  const g=new T.PlaneGeometry(1,.18).translate(0,-.09,0),uv=g.getAttribute('uv');
  for(let k=0;k<uv.count;k++)uv.setY(k,(titles.length-1-i+uv.getY(k))/titles.length);
  const batch=new T.InstancedMesh(g,mat,128);batch.count=0;batch.frustumCulled=false;group.add(batch);return batch;
 });
 let houses:{p:Placement;origin:Placement;type:number;slot:number;key:string;previous:number;visible:boolean;stall:boolean;depth:number;y:number}[]=[];const started=new Map<string,number>();
 function set(items:Placement[]){for(const batch of pools)batch.count=0;
  houses=items.filter(p=>p.key.startsWith('house')||p.key.startsWith('stall')||p.key.startsWith('guidepost-')||p.key.startsWith('eatery-')).flatMap(p=>{
   const stall=p.key.startsWith('stall'),variant=Number(p.key.slice(5));
   if(p.key.startsWith('eatery-')){
    const type=p.key==='eatery-beer'?17:18;
    const sign={...p,x:p.x-.84*p.size*Math.cos(p.rot),z:p.z+.84*p.size*Math.sin(p.rot)};
    return [{p:sign,origin:p,type,slot:pools[type].count++,key:p.key+'/'+p.x,stall:true,depth:.273,y:1.085,previous:-1,visible:false}];
   }
   if(p.key.startsWith('guidepost-')){
    const type=shops.length+Number(p.key.slice(10)),batch=pools[type];
    return [0,Math.PI].map(turn=>({p:{...p,rot:p.rot+turn},origin:p,type,slot:batch.count++,stall:true,depth:.038,y:1.39,key:p.key+'/'+turn,previous:-1,visible:false}));
   }
   const sign=stall?{shop:variant===4?16:9+variant,depth:variant===1||variant===4?.323:.375,y:1.23}:houseSign(variant);
   if(!sign)return [];
   const type=sign.shop,batch=pools[type];if(batch.count>=128)return [];
   return [{p,origin:p,type,stall,depth:sign.depth,y:sign.y,slot:batch.count++,previous:-1,visible:false,key:p.x.toFixed(3)+'/'+p.z.toFixed(3)}];});
 }
 function update(hero:{x:number;z:number},time:number,reduced:boolean,opening:(p:Placement)=>number){
  const changed=new Set<T.InstancedMesh>();
  for(const entry of houses){const {p,type,slot,key,stall,depth,y}=entry;const dx=p.x-hero.x,dz=p.z-hero.z;
   if(!started.has(key)&&(reduced||dx*dx+dz*dz<137))started.set(key,reduced||time<.1?-10:time);
   const since=started.get(key),amount=since===undefined?0:flap(Math.max(0,time-since-.10));
   const folded=opening(entry.origin);
   const visible=amount>.01&&folded>.92;
   const pose=visible?amount+folded*2:0;
   if(entry.previous===pose&&entry.visible===visible)continue;
   entry.previous=pose;entry.visible=visible;changed.add(pools[type]);
   d.position.set(p.x+Math.sin(p.rot)*depth*p.size,y*p.size*folded+.07,p.z+Math.cos(p.rot)*depth*p.size);
   d.rotation.set(0,p.rot,0);d.rotateX((1-amount)*1.48);if(p.key.startsWith('guidepost-'))d.scale.set(visible?1.08:0,visible?1.44:0,1);else d.scale.setScalar(visible?p.size*(stall?.61:.80):0);
   d.updateMatrix();pools[type].setMatrixAt(slot,d.matrix);
  }
  for(const p of changed)p.instanceMatrix.needsUpdate=true;
 }
 return {group,set,update,dispose(){group.removeFromParent();for(const m of pools){m.dispose();m.geometry.dispose();}map.dispose();mat.dispose();}};
}
