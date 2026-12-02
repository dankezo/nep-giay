import * as T from 'three';
import type {Placement} from './streetscape';
import {foldBreadth} from './street-fold';
import type {StreetSign} from '../../render/contract';
import {houseSign} from './townhouses';

const shops=['HÀNG LỤA','HIỆU MAY','TRÀ SEN','HÀNG VẢI','TIỆM HOA','TƠ TẰM','HÀNG XÉN','HIỆU SÁCH','TẠP HÓA','VÉ SỐ','XÔI NÓNG','XIÊN NƯỚNG','BÒ BÍA','CÀ PHÊ','SỬA XE','MẮT KÍNH','BÁNH MÌ','BIA HƠI','BÚN RIÊU','TRÀ ĐÁ'];
const colors=['#724235','#315950','#526348','#99573f','#42685c','#906742','#754737','#415844','#526954'];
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
 let houses:{p:Placement;origin:Placement;type:number;slot:number;previous:number;stall:boolean;depth:number;y:number}[]=[];
 function set(items:Placement[]){for(const batch of pools)batch.count=0;
  houses=items.filter(p=>p.key.startsWith('house')||p.key.startsWith('stall')||p.key.startsWith('guidepost-')||p.key.startsWith('eatery-')).flatMap(p=>{
   const stall=p.key.startsWith('stall'),variant=Number(p.key.slice(5));
   if(p.key.startsWith('eatery-')){
    const tea=p.key==='eatery-tea',type=tea?19:p.key==='eatery-beer'?17:18;
    const offset=tea?.55:.84;
    const sign={...p,x:p.x-offset*p.size*Math.cos(p.rot),z:p.z+offset*p.size*Math.sin(p.rot)};
    return [{p:sign,origin:p,type,slot:pools[type].count++,stall:true,depth:tea?.095:.273,y:tea?.261:1.085,previous:-1}];
   }
   if(p.key.startsWith('guidepost-')){
    const type=shops.length+Number(p.key.slice(10)),batch=pools[type];
    return [0,Math.PI].map(turn=>({p:{...p,rot:p.rot+turn},origin:p,type,slot:batch.count++,stall:true,depth:.038,y:1.39,previous:-1}));
   }
   const sign=stall?{shop:variant===4?16:9+variant,depth:variant===1||variant===4?.323:.375,y:1.23}:houseSign(variant);
   if(!sign)return [];
   const type=sign.shop,batch=pools[type];if(batch.count>=128)return [];
   return [{p,origin:p,type,stall,depth:sign.depth,y:sign.y,slot:batch.count++,previous:-1}];});
 }
 function update(opening:(p:Placement)=>number){
  const changed=new Set<T.InstancedMesh>();
  for(const entry of houses){
   const {p,origin,type,slot,stall,depth,y}=entry,t=opening(origin);
   if(entry.previous===t)continue;
   entry.previous=t;changed.add(pools[type]);
   const width=foldBreadth(t),size=p.size;
   const x=p.x-origin.x+Math.sin(p.rot)*depth*size,z=p.z-origin.z+Math.cos(p.rot)*depth*size;
   d.position.set(origin.x+x*width,(origin.y??.068)+(y*size+.07-(origin.y??.068))*t,origin.z+z*width);
   d.rotation.set(0,p.rot,0);
   const signSize=p.key==='eatery-tea'?.48:stall?.61:.80;
   if(p.key.startsWith('guidepost-'))d.scale.set(1.08,1.44,1);
   else d.scale.set(size*signSize*width,size*signSize*t,1);
   d.updateMatrix();pools[type].setMatrixAt(slot,d.matrix);
  }
  for(const p of changed)p.instanceMatrix.needsUpdate=true;
 }
 return {group,set,update,dispose(){group.removeFromParent();for(const m of pools){m.dispose();m.geometry.dispose();}map.dispose();mat.dispose();}};
}
