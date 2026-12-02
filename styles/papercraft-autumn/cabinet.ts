import * as T from 'three';
import {landmark} from './pieces';
import type {World} from '../../render/contract';
import {jadeAxis} from '../../render/site-layout';
import {jadeIsland} from './heritage-ground';
import {streetHouse} from './townhouses';
import {railwayRow,silkRow} from '../../render/house-frontages';
import {courtArt} from './court-art';
import {inscription} from './civic-models';

export function architectureStudy(texture:T.Texture,world:World){
 const room=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.02,90);
 room.background=new T.Color('#e5e7e0');room.add(new T.HemisphereLight('#f2f7fa','#c7c8bd',1.36));
 const key=new T.DirectionalLight('#fffaf0',2.42);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00024;key.shadow.radius=2;
 room.add(key,key.target);let lightingDirty=true;
 const floor=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShadowMaterial({color:'#51473a',opacity:.15}));
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;room.add(floor);
 const material=new T.MeshLambertMaterial({map:texture,vertexColors:true,side:T.DoubleSide});
 const center=new T.Vector3(),size=new T.Vector3();let radius=2;
 const model=new T.Group();room.add(model);
 const base=new T.Mesh(new T.CylinderGeometry(1,1.025,.065,72),new T.MeshLambertMaterial({color:'#c9bfa4'}));base.castShadow=base.receiveShadow=true;room.add(base);
 let id:string|null=null,yaw=.30,pitch=.27,magnification=1,plaque:ReturnType<typeof inscription>=null;
 function clear(){
  for(const m of model.children)if(m instanceof T.Mesh)m.geometry.dispose();
  if(plaque){plaque.mesh.geometry.dispose();plaque.dispose();plaque=null;}model.clear();
 }
 function show(next:string|null,rotation=.30,elevation=.27,zoom=1){
  if(id!==next){clear();id=next;
   if(next){
    const geo=landmark(next).geometry(),m=new T.Mesh(geo,material);model.add(m);
    plaque=inscription(next);if(plaque)m.add(plaque.mesh);
    const site=world.sites?.find(s=>s.id===next);
    if(next==='ngoc-son'&&site){const crossing=jadeAxis(world);
     if(crossing){const g=jadeIsland(crossing).geometry();g.translate(-site.x,0,-site.z);g.rotateY(-site.angle);g.scale(1/site.scale,1/site.scale,1/site.scale);
      model.add(new T.Mesh(g,material));m.position.y=.29/site.scale;}}
    if(next==='ba-dinh'&&site){const g=courtArt(site).geometry();g.scale(1/site.scale,1/site.scale,1/site.scale);model.add(new T.Mesh(g,material));m.position.y=.083/site.scale;}
    if(next==='pho-duong-tau')for(let i=0;i<7;i++){
     const h=new T.Mesh(streetHouse(railwayRow[i]).geometry(),material);h.scale.set(.98,1,.69);h.position.set((i-3)*1.85,0,-1.60);model.add(h);}
    if(next==='hang-dao'){
     m.geometry.dispose();model.remove(m);for(const side of [-1,1])for(let i=0;i<3;i++){
      const h=new T.Mesh(streetHouse(silkRow[i+2+(side>0?7:0)]).geometry(),material);h.rotation.y=side<0?0:Math.PI;h.position.set((i-1)*1.76,0,side*2.05);model.add(h);}
    }
    const box=new T.Box3().setFromObject(model);box.getCenter(center);box.getSize(size);radius=Math.max(size.length()*.47,.6);
    base.scale.set(Math.hypot(size.x,size.z)*.56,1,Math.hypot(size.x,size.z)*.56);base.position.set(center.x,box.min.y-.036,center.z);
    for(const part of model.children){part.castShadow=true;part.receiveShadow=true;}
    floor.scale.setScalar(radius*8);floor.position.set(center.x,box.min.y-.071,center.z);
    key.target.position.copy(center);key.position.set(center.x-radius*1.7,center.y+radius*2.8,center.z+radius*2);
    const reach=radius*1.65,shadow=key.shadow.camera;
    shadow.left=-reach;shadow.right=reach;shadow.top=reach;shadow.bottom=-reach;
    shadow.near=.04;shadow.far=radius*7;shadow.updateProjectionMatrix();
    key.shadow.normalBias=.00065*radius;lightingDirty=true;
   }
  }
  yaw=rotation;pitch=T.MathUtils.clamp(elevation,.04,1.32);magnification=T.MathUtils.clamp(zoom,.72,1.75);
 }
 function draw(renderer:T.WebGLRenderer,w:number,h:number){
  if(!id)return false;
  camera.aspect=w/h;camera.setViewOffset(w,h,0,Math.round(h*.075),w,h);camera.updateProjectionMatrix();
  const d=radius/(Math.tan(T.MathUtils.degToRad(camera.fov/2))*Math.min(1,camera.aspect)) /magnification;
  camera.position.set(center.x+d*Math.sin(yaw)*Math.cos(pitch),center.y+d*Math.sin(pitch),center.z+d*Math.cos(yaw)*Math.cos(pitch));
  camera.lookAt(center);renderer.setRenderTarget(null);if(lightingDirty){renderer.shadowMap.needsUpdate=true;lightingDirty=false;}renderer.render(room,camera);return true;
 }
 return {show,draw,dispose(){clear();key.shadow.map?.dispose();floor.geometry.dispose();floor.material.dispose();base.geometry.dispose();base.material.dispose();material.dispose();}};
}
