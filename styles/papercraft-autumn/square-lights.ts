import * as T from 'three';
import type {Site} from '../../render/contract';
import {rng} from './paper';

const colours = ['#ffb431','#ed5356','#52cfc1','#e381cc','#ffcf63','#9b94ff'];
const rays = 52, beads = 6, duration = 1.45;

export function squareLights(site:Site|undefined) {
 const group=new T.Group();
 if(site){group.position.set(site.x,0,site.z);group.rotation.y=site.angle;}
 const canvas=document.createElement('canvas');canvas.width=canvas.height=32;
 const context=canvas.getContext('2d')!,halo=context.createRadialGradient(16,16,1,16,16,15);
 halo.addColorStop(0,'white');halo.addColorStop(.32,'rgba(255,255,255,.93)');halo.addColorStop(1,'rgba(255,255,255,0)');
 context.fillStyle=halo;context.fillRect(0,0,32,32);
 const texture=new T.CanvasTexture(canvas);
 const bursts=[-1,1].map((side,index)=>{
  const random=rng(7241+index);
  const directions=Array.from({length:rays},(_,i)=>{
   const y=1-2*(i+.5)/rays,angle=i*2.39996+random()*.12,r=Math.sqrt(1-y*y);
   return new T.Vector3(Math.cos(angle)*r,y,Math.sin(angle)*r).multiplyScalar(.78+random()*.25);
  });
  const heads=new T.BufferGeometry(),trails=new T.BufferGeometry();
  const position=new T.Float32BufferAttribute(new Float32Array(rays*beads*3),3).setUsage(T.DynamicDrawUsage);
  const tails=new T.Float32BufferAttribute(new Float32Array(rays*6),3).setUsage(T.DynamicDrawUsage);
  const tint=new T.Float32BufferAttribute(new Float32Array(rays*beads*3),3);
  heads.setAttribute('position',position);heads.setAttribute('color',tint);trails.setAttribute('position',tails);
  const sparks=new T.PointsMaterial({vertexColors:true,map:texture,size:7,sizeAttenuation:false,transparent:true,depthWrite:false});
  const silk=new T.LineBasicMaterial({transparent:true,depthWrite:false});
  const cluster=new T.Group(),points=new T.Points(heads,sparks),lines=new T.LineSegments(trails,silk);
  lines.frustumCulled=points.frustumCulled=false;cluster.add(lines,points);group.add(cluster);
  return {side,index,directions,heads,trails,position,tails,tint,sparks,silk,cluster,lastWave:-1};
 });
 function update(elapsed:number,night:number){
  group.visible=!!site&&elapsed>=0&&elapsed<6.6;if(!group.visible||!site)return;
  for(const b of bursts){
   const age=elapsed-b.index*.18,wave=Math.floor(age/1.68),u=(age-wave*1.68)/duration;
   b.cluster.visible=age>=0&&wave<4&&u<1;if(!b.cluster.visible)continue;
   if(wave!==b.lastWave){b.lastWave=wave;
    const accent=new T.Color(colours[(wave*2+b.index)%colours.length]),gold=new T.Color('#fff0af');
    b.silk.color.copy(accent);for(let i=0;i<rays;i++){for(let j=0;j<beads;j++){const c=j<2&&i%3===0?gold:accent;b.tint.setXYZ(i*beads+j,c.r,c.g,c.b);}}b.tint.needsUpdate=true;
   }
   b.cluster.position.set(b.side*site.halfWidth*(.77+.09*(wave%2)),3.70+.46*(wave%2),site.halfDepth*.45);
   const spread=1.52+.21*(wave%2),grow=(v:number)=>spread*(1-Math.exp(-2.8*v));
   const t=Math.max(0,u-.19),r=grow(u),r0=grow(t);
   for(let i=0;i<rays;i++){const d=b.directions[i],x=d.x*r,y=d.y*r-.64*u*u,z=d.z*r;
    for(let j=0;j<beads;j++){const v=j/(beads-1),rr=r+(r0-r)*v,tt=u+(t-u)*v;
     b.position.setXYZ(i*beads+j,d.x*rr,d.y*rr-.64*tt*tt,d.z*rr);}
    b.tails.setXYZ(i*2,x,y,z);b.tails.setXYZ(i*2+1,d.x*r0,d.y*r0-.64*t*t,d.z*r0);}
   b.position.needsUpdate=b.tails.needsUpdate=true;
   const fade=Math.min(1,(1-u)*2.25)*Math.min(1,u*20);
   b.sparks.opacity=fade;b.sparks.size=(6.5+1.6*night)*(1+.20*(1-u));b.silk.opacity=fade*(.75+.14*night);
  }
 }
 function dispose(){for(const b of bursts){b.heads.dispose();b.trails.dispose();b.sparks.dispose();b.silk.dispose();}texture.dispose();}
 group.visible=false;return {group,update,dispose};
}
