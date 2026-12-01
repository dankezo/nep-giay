import * as T from 'three';
import type {Point,World} from '../../render/contract';

// A soft ink wash follows each surveyed bank. It is baked once so the water
// pass only samples a small print, even on the long curves of West Lake.
export function lakePrint(water:World['waters'][number],islands:Point[],clock:{value:number},night:{value:number}){
 const xs=water.points.map(p=>p.x),zs=water.points.map(p=>p.z);
 const x=Math.min(...xs),z=Math.min(...zs),w=Math.max(...xs)-x,h=Math.max(...zs)-z;
 const sheet=document.createElement('canvas');
 const scale=512/Math.max(w,h);
 sheet.width=Math.max(48,Math.round(w*scale));sheet.height=Math.max(48,Math.round(h*scale));
 const ctx=sheet.getContext('2d')!;
 ctx.fillStyle='#181818';ctx.fillRect(0,0,sheet.width,sheet.height);
 ctx.setTransform(sheet.width/w,0,0,sheet.height/h,-x*sheet.width/w,-z*sheet.height/h);
 ctx.lineJoin='round';
 const shoreline=new Path2D();
 for(const ring of [water.points,...(water.holes??[])]){
  shoreline.moveTo(ring[0].x,ring[0].z);
  for(const p of ring.slice(1))shoreline.lineTo(p.x,p.z);
  shoreline.closePath();
 }
 for(let i=20;i>0;i--){
  const tint=Math.round(28+(1-i/21)**1.4*210);
  ctx.strokeStyle='rgb('+[tint,tint,tint].join(',')+')';ctx.lineWidth=.25+i*.62;ctx.stroke(shoreline);
 }
 for(const p of islands){
  const wash=ctx.createRadialGradient(p.x,p.z,1,p.x,p.z,4.1);
  wash.addColorStop(0,'#eeeeee');wash.addColorStop(1,'rgba(160,160,160,0)');
  ctx.fillStyle=wash;ctx.fillRect(p.x-4.1,p.z-4.1,8.2,8.2);
 }
 const mask=new T.CanvasTexture(sheet);mask.flipY=false;
 const material=new T.MeshLambertMaterial({color:water.id.startsWith('song-hong')?'#648a80':'#458a85'});
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{bankPrint:{value:mask},waterTime:clock,waterNight:night,waterBounds:{value:new T.Vector4(x,z,w,h)}});
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 lakeXZ;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nlakeXZ=position.xz;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
   '#include <common>\nvarying vec2 lakeXZ;uniform sampler2D bankPrint; uniform vec4 waterBounds; uniform float waterTime,waterNight;')
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=lakeXZ;
    float bank=texture2D(bankPrint,(p-waterBounds.xy)/waterBounds.zw).r;
    float swell=.5+.5*sin(.75*p.x+.38*p.y+.65*sin(p.y*.7));
    diffuseColor.rgb*=vec3(.83,.96,1.12)*(.83+.20*swell);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.43,.31),bank*.76);
    // Broken strokes in a diagonal swath read as reflected sky on laid paper.
    float phase=p.y*16.+p.x*2.7+2.1*sin(.72*p.x+p.y*.54)+1.2*sin(p.y*2.7)+.65*sin(p.x*3.7-waterTime*.64)+waterTime*.8;
    float ridge=.5+.5*cos(phase);
    float aa=clamp(fwidth(phase)*.10,.02,.13);
    float crest=smoothstep(.90-aa,.96+aa,ridge);
    float breaks=smoothstep(.29,.98,sin(p.x*3.9+p.y*1.19+1.6*cos(.91*p.y))+.59*cos(p.y*5.1+p.x*.76-waterTime*.37));
    float light=.5+.5*sin(.41*p.x-.32*p.y+.64*sin(.33*p.y));
    diffuseColor.rgb+=mix(vec3(.26,.23,.14),vec3(.14,.21,.29),waterNight)*crest*breaks*(.16+.84*light*light)*(1.-.50*bank);
   `);
 };
 material.customProgramCacheKey=()=>'lake-bank-and-ripple-print-v1';
 return {material,mask};
}
