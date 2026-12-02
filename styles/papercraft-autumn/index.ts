import {neighbourhoodLoop} from './neighbour-routes';
import type {ViewMode,RideMode} from '../../render/contract';
import {gaitRate,initialGait,plantedFoot} from '../../render/gait';
import * as T from 'three';
import {architectureStudy} from './cabinet';
import {inscription} from './civic-models';
import {pavementLife} from './pavement-life';
import {streetAir} from './street-air';
import {streetScenes,taxi,saucer,hiredVehicle} from './neighbourhood';
import type {StylePack,StyleInstance,World,Point,MountOpts} from '../../render/contract';
import {skyShadow} from './clouds';
import {paperSky} from './sky';
import {seasonalLife,kiosk} from './almanac';
import type {Daylight} from '../../render/contract';
import lights from './tokens/lights.json';
import lensSettings from './tokens/lens.json';
import manifest from './style.json';
import {Card,ink,skin,tree,printAtlas} from './paper';
import {shadeRecesses} from './recess-light';
import {streetHouse} from './townhouses';
import {townhouse} from '../../render/house-frontages';
import {landmark,figure,bicycle,prop,createWalker,streetCustomer} from './pieces';
import {dist,layout} from './terrain';
import type {Placement} from './streetscape';
import {paperLens} from './lens';
import {jadeAxis,onParcel} from '../../render/site-layout';
import {bridgeLevel} from './heritage-ground';
import {createStreetLife} from './street-life';
import {gardenPatch} from './gardens';
import {sidewalkKitchen,sidewalkTea} from './sidewalk-kitchen';
import {precinctProp,precinctPropKeys} from './precinct-props';
import {animateMealHand} from './meal-hand';
import {pavementCart} from './pavement-carts';
import {shopSigns} from './shop-signs';
import {frontageGroups,advanceFrontage,foldBreadth,type Frontage} from './street-fold';
import {silkStall} from './court-art';
import {loadStreetStock} from './street-stock';

function markerTexture(number:number,status:string) {
  const canvas=document.createElement('canvas');canvas.width=112;canvas.height=132;
  const g=canvas.getContext('2d')!;const brick=status==='target'?'#9b442c':status==='visited'?'#41654c':'#806d4f';
  g.fillStyle='rgba(71,54,37,.25)';g.beginPath();g.ellipse(58,117,14,4,0,0,Math.PI*2);g.fill();
  g.beginPath();g.moveTo(55,116);g.lineTo(43,94);g.lineTo(67,94);g.closePath();g.fillStyle=brick;g.fill();
  g.beginPath();g.arc(55,58,41,0,Math.PI*2);g.fillStyle='#ffedbb';g.fill();g.lineWidth=5;g.strokeStyle=brick;g.stroke();
  g.beginPath();g.arc(55,58,34,0,Math.PI*2);g.lineWidth=1.5;g.stroke();
  g.fillStyle=brick;g.font='bold 39px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(number).padStart(2,'0'),55,59);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;return texture;
}
function arrowModel() {
 const c=new Card();c.cut([[0,.41],[-.23,-.12],[0,-.015],[.23,-.12]],0,0,0,.055,ink.rust);
 const g=c.geometry();g.rotateX(-Math.PI/2);return g;
}
function mount(container:HTMLElement,world:World,opts:MountOpts,stock:HTMLImageElement[]):StyleInstance {
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:false,alpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
 const phone=matchMedia('(pointer: coarse) and (max-width:600px), (pointer: coarse) and (max-height:600px)').matches;
 // Static world geometry keeps its baked matrices while the actors animate independently.
 scene.matrixAutoUpdate=false;
 const gl=renderer.getContext(),adapter=gl.getExtension('WEBGL_debug_renderer_info');
 const software=!!adapter&&/swiftshader|llvmpipe|softpipe|software rasterizer|basic render/i.test(String(gl.getParameter(adapter.UNMASKED_RENDERER_WEBGL)));
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=!software;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
 const canvas=renderer.domElement;canvas.style.cssText='width:100%;height:100%;display:block;touch-action:none';canvas.setAttribute('aria-hidden','true');container.append(canvas);
 const tex=printAtlas(),paper=new T.MeshLambertMaterial({vertexColors:true,map:tex,side:T.DoubleSide});
 // Use multisample coverage when a foreground roof or canopy obscures the traveller.
 paper.onBeforeCompile=(shader)=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>', '#include <common>\n varying float coverFade;\n #ifdef USE_INSTANCING\n attribute float inkFade;\n #endif').replace('#include <begin_vertex>','#include <begin_vertex>\n coverFade=0.;\n #ifdef USE_INSTANCING\n coverFade=inkFade;\n #endif');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>', '#include <common>\n varying float coverFade;').replace('#include <opaque_fragment>','#include <opaque_fragment>\n gl_FragColor.a *= 1.0-coverFade;');
 };
 if(software){
  const withFade=paper.onBeforeCompile;
  paper.onBeforeCompile=function(shader,context){
   withFade.call(this,shader,context);
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
    'if(coverFade > 0.0 && fract(dot(floor(gl_FragCoord.xy),vec2(.25,.625))) < coverFade) discard;\n#include <opaque_fragment>');
  };
 }
 paper.alphaToCoverage=!software;
 const rendererResources:Array<{dispose():void}>=[tex,paper];const material=paper;
 // Awnings pivot at the wall as the reference spring opens. The masonry stays upright.
 const facadeMaterial=paper.clone();
 const foldShader:T.Material['onBeforeCompile']=function(shader){
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 paperHinge; attribute float flapOpen;');
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   if(abs(paperHinge.z)>.5){
    float angle=(1.-flapOpen)*paperHinge.z*1.52;
    vec2 yz=transformed.yz-paperHinge.xy;
    transformed.yz=paperHinge.xy+vec2(cos(angle)*yz.x-sin(angle)*yz.y,sin(angle)*yz.x+cos(angle)*yz.y);
   }`);
 };
 const foldDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
 foldDepth.onBeforeCompile=foldShader;rendererResources.push(foldDepth);
 facadeMaterial.onBeforeCompile=shader=>{paper.onBeforeCompile(shader,renderer);foldShader.call(facadeMaterial,shader,renderer);};
 facadeMaterial.customProgramCacheKey=()=>'folded-shopfront-2';rendererResources.push(facadeMaterial);
 const lens=paperLens(renderer,software),cabinet=architectureStudy(tex,world);let studyOpen=false;
 const fill=new T.HemisphereLight(lights.sky,lights.bounce,lights.fill);scene.add(fill);
 const sun=new T.DirectionalLight(lights.key,lights.strength);sun.castShadow=true;sun.shadow.mapSize.set(lights.shadowMap,lights.shadowMap);sun.shadow.camera.left=-17;sun.shadow.camera.right=17;sun.shadow.camera.top=17;sun.shadow.camera.bottom=-17;sun.shadow.camera.near=.5;sun.shadow.camera.far=78;sun.shadow.bias=-.00035;sun.shadow.normalBias=.018;sun.shadow.radius=1.4;scene.add(sun,sun.target);
 if(phone)sun.shadow.mapSize.setScalar(Math.min(1024,lights.shadowMap));
 const spawn=world.nodes.find(n=>n.id===world.spawn)??world.nodes[0];
 // A painted horizon softens the visible edge of the diorama in the two low views.
 const horizons={morning:new T.Color('#e3eeef'),afternoon:new T.Color('#edece4'),night:new T.Color('#687792')};
 const fogTones={morning:new T.Color('#d2e1e8'),afternoon:new T.Color('#dde4e4'),night:horizons.night};
 const fromFog=fogTones.afternoon.clone(),fogTint=fromFog.clone();
 const horizon=horizons.afternoon.clone(),fromHorizon=horizon.clone();
 renderer.setClearColor(horizon);
 // Keep the same material programs for all views. Enabling fog on the first
 // shoulder frame used to compile a new variant for every visible material.
 const lowFog=new T.Fog(horizon,160,200);
 scene.fog=lowFog;
 const {dome:lowSky,material:skyMaterial,mask:skyMask}=paperSky(horizon);
 scene.add(lowSky);rendererResources.push(skyMaterial,skyMask);
 const camera=new T.PerspectiveCamera(lensSettings.fov,1,lensSettings.near,lensSettings.far);
 const viewFrustum=new T.Frustum(),viewMatrix=new T.Matrix4(),viewSphere=new T.Sphere();
 function inView(p:Point,radius:number){
  viewSphere.center.set(p.x,.82,p.z);viewSphere.radius=radius;
  return (haze<.001||Math.hypot(p.x-camera.position.x,p.z-camera.position.z)<lowFog.far+radius)&&viewFrustum.intersectsSphere(viewSphere);
 }
 const away=new T.Vector2(.52,.854).normalize();
 const up={x:-away.x,z:-away.y};let heroPos:Point={x:spawn.x,z:spawn.z},heroHeading=Math.PI,walking=false;
 const current={...heroPos};let want:Point={...heroPos},zoom=1,width=960,height=600,dirty=true,closed=false;
 let generatedAt:Point={x:Infinity,z:Infinity},lastShadow:Point={...generatedAt};
 const map=layout(world,material,opts.surface,stock);scene.add(map.group);
 map.group.traverse(part=>{part.updateMatrix();part.matrixAutoUpdate=false;});
 const sky=skyShadow(),shaded=new Set<T.Material>([material,facadeMaterial]);map.group.traverse(o=>{if(o instanceof T.Mesh&&!Array.isArray(o.material))shaded.add(o.material);});
 // Three's default screen-pixel rotation changes the filter as a stationary
 // roof traverses the screen. Keep the same disk for the directional sun.
 const stablePCF=T.ShaderChunk.shadowmap_pars_fragment.replace('interleavedGradientNoise( gl_FragCoord.xy ) * PI2','0.73');
 for(const m of shaded)if(m instanceof T.MeshLambertMaterial||m instanceof T.MeshPhongMaterial){
  sky.apply(m);
  const before=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.onBeforeCompile=function(shader,r){before.call(this,shader,r);shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',stablePCF);};
  m.customProgramCacheKey=()=>key+'-stable-sun';
 }
 const signs=shopSigns(world.directions??[]);scene.add(signs.group);
 const prefabs=new Map<string,T.BufferGeometry>();
 const load=(key:string,card:Card)=>{
  const geometry=card.geometry();
  if(key.startsWith('house'))shadeRecesses(geometry);
  prefabs.set(key,geometry);
 };
 for(const i of [0,2,3])load('stall'+i,kiosk(i));
 load('stall1',pavementCart('xoi'));load('stall4',pavementCart('banh-mi'));load('sanitation',pavementCart('sanitation'));
 for(let i=0;i<12;i++)load('garden'+i,gardenPatch(i));
 for(const [i] of (world.directions??[]).entries()){
  const post=new Card();post.box(-.43,.71,0,.09,1.43,.09,'#536354',skin.wood);
  post.box(0,1.28,0,1.13,.32,.072,'#38564e',skin.wood);
  post.beam([.55,1.427,0],[.68,1.28,0],.043,'#dabd86');
  post.beam([.68,1.28,0],[.55,1.134,0],.043,'#dabd86');
  load('guidepost-'+i,post);
 }
 for(const key of precinctPropKeys)load(key,precinctProp(key));
 for(let i=0;i<3;i++)load('silk'+i,silkStall(i));
 for(let i=0;i<10;i++)load('tree'+i,tree(i));
 for(let i=0;i<6;i++)load('person'+i,figure(i));
 load('bike',bicycle());for(const key of ['lamp','stool','bench','motorbike','cart','cyclo','lantern','lotus'])load(key,prop(key));
 const mealClock={value:0},mealMaterial=paper.clone(),mealDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
 if(!opts.reducedMotion){animateMealHand(mealMaterial,mealClock);animateMealHand(mealDepth,mealClock);}
 rendererResources.push(mealMaterial,mealDepth);
 const puppet=createWalker(material),hero=puppet.group;
 hero.traverse(o=>{if(o instanceof T.Mesh)o.receiveShadow=false;});
 const seasons=seasonalLife(world,opts.surface,material,()=>opts.onSound?.('horn'));scene.add(seasons.group);
 let lightPhase:Daylight='afternoon';
 const lightPresets={
   morning:['#d8e6f4','#c2cad0','#fffdf7',1.23,3.289,14,11,-7],
   afternoon:[lights.sky,lights.bounce,lights.key,lights.fill,lights.strength,...lights.offset],
   night:['#a7bde3','#8d7189','#c9ddff',.99,.88,-6,15,-7]
 } as const;
 const lightOffset=new T.Vector3(...lights.offset as [number,number,number]);
 let lightMix=1,nightFactor=0,fromNight=0,fromAmbient=lights.fill,fromStrength=lights.strength;
 const fromSky=new T.Color(),fromBounce=new T.Color(),fromKey=new T.Color(),fromOffset=new T.Vector3();
 const endSky=new T.Color(),endBounce=new T.Color(),endKey=new T.Color(),endOffset=new T.Vector3();
 function setDaylight(value:Daylight){
  if(value===lightPhase)return;
  fromFog.copy(fogTint);fromHorizon.copy(horizon);fromSky.copy(fill.color);fromBounce.copy(fill.groundColor);fromKey.copy(sun.color);fromOffset.copy(lightOffset);
  fromStrength=sun.intensity;fromAmbient=fill.intensity;fromNight=nightFactor;lightPhase=value;lightMix=0;
  const [sky,bounce,key,,,x,y,z]=lightPresets[value];endSky.set(sky);endBounce.set(bounce);endKey.set(key);endOffset.set(x,y,z);
  dirty=true;
 }
 function blendLight(dt:number){
  if(lightMix===1)return;
  lightMix=Math.min(1,lightMix+(opts.reducedMotion?1:dt/3.4));const u=lightMix*lightMix*(3-2*lightMix);
  fogTint.lerpColors(fromFog,fogTones[lightPhase],u);
  horizon.lerpColors(fromHorizon,horizons[lightPhase],u);renderer.setClearColor(horizon);
  fill.color.lerpColors(fromSky,endSky,u);fill.groundColor.lerpColors(fromBounce,endBounce,u);sun.color.lerpColors(fromKey,endKey,u);
  const preset=lightPresets[lightPhase];fill.intensity=T.MathUtils.lerp(fromAmbient,preset[3],u);sun.intensity=T.MathUtils.lerp(fromStrength,preset[4],u);
  lightOffset.lerpVectors(fromOffset,endOffset,u);nightFactor=T.MathUtils.lerp(fromNight,lightPhase==='night'?1:0,u);
  lastShadow={x:Infinity,z:Infinity};
 }
 const pavement=pavementLife(world,opts.surface,material),air=streetAir(world);scene.add(pavement.root,air.root);
 const localScenes=streetScenes(opts.surface,material,world);scene.add(localScenes.root);rendererResources.push(localScenes);
 const cab=new T.Mesh(taxi().geometry(),material),ufo=new T.Mesh(saucer().geometry(),material);
 const transport={taxi:cab,motorbike:new T.Mesh(hiredVehicle('motorbike').geometry(),material),cyclo:new T.Mesh(hiredVehicle('cyclo').geometry(),material)};
 for(const v of [transport.motorbike,transport.cyclo]){v.castShadow=true;v.visible=false;scene.add(v);}
 cab.castShadow=ufo.castShadow=true;cab.visible=ufo.visible=false;scene.add(cab,ufo);
 const lamp=new T.PointLight(0xffc98b,0,4.3,2);scene.add(lamp);
 const beamMaterial=new T.MeshBasicMaterial({color:0xffeab4,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide});
 const beam=new T.Mesh(new T.ConeGeometry(.80,1.75,28,1,true),beamMaterial);ufo.add(beam);beam.position.y=-.83;rendererResources.push(beamMaterial);
 let rideMode:RideMode=null,fly=0,viewMode:ViewMode='street',eyeHeading=heroHeading,manualEye=false;
 const lowView=()=>rideMode!=='ufo'&&(viewMode==='first'||viewMode==='shoulder');
 hero.scale.setScalar(1.18);hero.rotation.y=Math.PI;scene.add(hero);
 const headAnchor=new T.Vector3();
 let gait=initialGait,blend=0,previousHero:Point={...heroPos};
 const footMark=new T.Mesh(new T.RingGeometry(.14,.172,32),new T.MeshBasicMaterial({color:0xc56b40,transparent:true,opacity:.85,depthWrite:false}));
 footMark.rotation.x=-Math.PI/2;footMark.visible=false;scene.add(footMark);rendererResources.push(footMark.material);

 const landmarkMeshes:T.Mesh[]=[],markers=new Map<string,{sprite:T.Sprite,index:number,status:string,textures:Map<string,T.Texture>}>();let selected:string|null=null;
 for(const [i,l] of (world.sites??[]).entries()){
   const geometry=l.kind==='street'?streetHouse(townhouse.courtyard).geometry():landmark(l.id).geometry();geometry.computeBoundingBox();const model=new T.Mesh(geometry,material);
   model.scale.setScalar(l.scale);
   const plaque=inscription(l.id);if(plaque){model.add(plaque.mesh);rendererResources.push(plaque);}
   model.position.set(l.x,l.id==='ngoc-son'?.29:l.kind==='shore'?.245:.083,l.z);model.userData.id=l.id;
   model.rotation.y=l.angle;model.castShadow=true;model.receiveShadow=true;scene.add(model);landmarkMeshes.push(model);
   const texture=markerTexture(i+1,'landmark'),sm=new T.SpriteMaterial({map:texture,depthTest:true,depthWrite:false,transparent:true});
   const s=new T.Sprite(sm);s.position.set(l.x,(geometry.boundingBox?.max.y??1.3)*model.scale.y+.34,l.z);s.scale.set(.52,.62,1);s.userData.id=l.id;scene.add(s);
   if(l.id==='long-bien'){
    const runs=opts.surface.segments.filter(e=>e.crossing==='iron');
    model.visible=false;model.removeFromParent();landmarkMeshes.pop();
    for(const {a,b} of runs){
     const length=dist(a,b),spans=Math.max(1,Math.round(length/5.4)),rot=Math.atan2(a.z-b.z,b.x-a.x);
     for(let j=0;j<spans;j++){
      const bridge=new T.Mesh(geometry,material),t=(j+.5)/spans;
      bridge.position.set(a.x+(b.x-a.x)*t,.051,a.z+(b.z-a.z)*t);bridge.rotation.y=rot;bridge.scale.set(length/(spans*4.72),1.22,1.6);
      bridge.castShadow=bridge.receiveShadow=true;bridge.userData.id=l.id;scene.add(bridge);landmarkMeshes.push(bridge);
     }
    }
    const gate=world.nodes.find(n=>n.id===l.arrival)!;s.position.set(gate.x,2.9,gate.z);
   }
   s.visible=false;
   markers.set(l.id,{sprite:s,index:i+1,status:'landmark',textures:new Map([['landmark',texture]])});rendererResources.push(sm);
 }
 // A row of houses unfolds from 13.5 units. The landmark beyond that row
 // should already have a silhouette as the player turns into the street.
 const modelBounds=(mesh:T.Mesh)=>{
   mesh.updateMatrixWorld();
   return mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld);
 };
 const structures=(world.sites??[]).map(site=>{
   const parts=landmarkMeshes.filter(mesh=>mesh.userData.id===site.id)
     .map(mesh=>({mesh,bounds:modelBounds(mesh),fullHeight:mesh.scale.y}));
   const entrance=world.nodes.find(node=>node.id===site.arrival)!;
   const height=parts.reduce((max,{bounds})=>Math.max(max,bounds.max.y-bounds.min.y),0);
   const lead=22+Math.min(11,height*1.3);
   const near=(p:Point)=>dist(entrance,p)<=lead||parts.some(({bounds})=>{
     const dx=Math.max(bounds.min.x-p.x,0,p.x-bounds.max.x);
     const dz=Math.max(bounds.min.z-p.z,0,p.z-bounds.max.z);
     return dx*dx+dz*dz<=lead*lead;
   });
   const ready=opts.reducedMotion||near(spawn);
   for(const {mesh} of parts){
    mesh.visible=ready;
    if(ready){mesh.updateMatrix();mesh.matrixAutoUpdate=false;}
   }
   return {parts,near,ready,start:-1};
 });
 const d=new T.Object3D(),instances=new Map<string,T.InstancedMesh>();let wires:T.Mesh|undefined;
 type Cover={mesh:T.InstancedMesh;index:number;p:Placement;radius:number;height:number;fade:number};
 let covers:Cover[]=[];
 const coverHistory=new WeakMap<Placement,number>();
 const groups=frontageGroups(opts.surface.placements,spawn);
 let activeGroups=new Set<Frontage>();
 type Fold={mesh:T.InstancedMesh;index:number;lot:Placement;group:Frontage;last:number};
 let folds:Fold[]=[];
 const openingOf=(lot:Placement)=>opts.reducedMotion||lot.key.startsWith('guidepost-')?1:(groups.get(lot)?.opening??0);
 const foldPose=(f:Fold)=>{
   const t=f.group.opening;if(t===f.last)return;f.last=t;
   const p=f.lot,width=foldBreadth(t);
   d.position.set(p.x,p.y??.068,p.z);d.rotation.set(0,p.rot,0);
   d.scale.set(p.size*width,p.size*Math.max(.0001,t),p.size*width);
   const hinge=f.mesh.geometry.getAttribute('flapOpen');if(hinge){hinge.setX(f.index,t*t*(3-2*t));hinge.needsUpdate=true;}
   d.updateMatrix();f.mesh.setMatrixAt(f.index,d.matrix);f.mesh.instanceMatrix.needsUpdate=true;
 };
 let updateWires:((opening:(p:Placement)=>number)=>void)|undefined;
 function populate(center:Point){
   const value=map.populate(center);signs.set(value.items);air.set(value.items);emitters.length=0;for(const p of value.items)if(p.key.startsWith('tree'))emitters.push({...p,lot:p,seed:Math.abs(Math.sin(p.x*8.7+p.z)*37)});generatedAt={...center};const batches=new Map<string,typeof value.items>();
   for(const p of value.items){if(localScenes.occupiesGarden(p))continue;const shade=p.key==='eatery-tea'&&Math.floor(p.x+2*p.z)%2!==0;
    const prefab=shade?'eatery-tea-shade':p.key,list=batches.get(prefab)??[];list.push(p);batches.set(prefab,list);}
   const previousGroups=activeGroups;
   for(const m of instances.values())m.visible=false;folds=[];covers=[];activeGroups=new Set();
   for(const [key,list] of batches){let mesh=instances.get(key);
     if(!mesh||mesh.instanceMatrix.count<list.length){if(mesh){scene.remove(mesh);mesh.dispose();}
       if(key.startsWith('house')&&!prefabs.has(key))load(key,streetHouse(Number(key.slice(5))));
       if(key.startsWith('eatery-')&&!prefabs.has(key))prefabs.set(key,key.startsWith('eatery-tea')?sidewalkTea(key.endsWith('-shade')):sidewalkKitchen(key==='eatery-noodles'));
       const guest=key.startsWith('guest-');
       if(guest&&!prefabs.has(key))prefabs.set(key,streetCustomer(key.slice(6)));
       const shape=prefabs.get(key)!;if(!shape.boundingBox)shape.computeBoundingBox();const hinged=shape.hasAttribute('paperHinge');
       mesh=new T.InstancedMesh(shape,hinged?facadeMaterial:guest?mealMaterial:material,Math.max(list.length+35,128));mesh.geometry.setAttribute('inkFade',new T.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count),1));if(guest)mesh.customDepthMaterial=mealDepth;if(hinged)mesh.customDepthMaterial=foldDepth;if(hinged)shape.setAttribute('flapOpen',new T.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count).fill(1),1));mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;instances.set(key,mesh);scene.add(mesh);}
     mesh.name=key;mesh.count=list.length;mesh.visible=true;mesh.boundingSphere=null;
     for(const [i,p] of list.entries()){d.position.set(p.x,p.y??.068,p.z);d.rotation.set(0,p.rot,0);d.scale.setScalar(p.size);d.updateMatrix();mesh.setMatrixAt(i,d.matrix);
       const unfold=mesh.geometry.getAttribute('flapOpen');if(unfold){unfold.setX(i,1);unfold.needsUpdate=true;}
       if(key.startsWith('house')||key.startsWith('tree')){
        const height=mesh.geometry.boundingBox!.max.y*p.size;
        covers.push({mesh,index:i,p,radius:p.size*(key.startsWith('house')?.89:.73),height,fade:coverHistory.get(p)??0});mesh.geometry.getAttribute('inkFade').setX(i,coverHistory.get(p)??0);
       }
       {
        if(!opts.reducedMotion&&!key.startsWith('guidepost-')){
         const group=groups.get(p)!;
         const f={lot:p,mesh,index:i,group,last:-1};activeGroups.add(group);
         folds.push(f);foldPose(f);
        }
       }
     }
     mesh.instanceMatrix.needsUpdate=true;mesh.geometry.getAttribute('inkFade').needsUpdate=true;
   }
   // A fast ride or a home cut may retire a block before its closing animation finishes.
   for(const g of previousGroups)if(!activeGroups.has(g)){g.opening=0;g.velocity=0;g.target=0;}
   if(!wires){wires=new T.Mesh(value.wires,material);scene.add(wires);updateWires=value.updateWires;}
 }
 const cyclist=new T.Group(),cycle=new T.Mesh(prefabs.get('bike')!,material),rider=new T.Mesh(prefabs.get('person1')!,material);rider.position.set(-.06,.14,0);rider.scale.setScalar(.75);cyclist.add(cycle,rider);cycle.castShadow=true;rider.castShadow=true;scene.add(cyclist);
 const cycleEdge=opts.surface.segments.filter(s=>s.carriageway&&!s.bridge&&dist(s.a,s.b)>3.5)
  .sort((a,b)=>Math.min(dist(spawn,a.a),dist(spawn,a.b))-Math.min(dist(spawn,b.a),dist(spawn,b.b)))[0];
 const cycleTrack=cycleEdge?neighbourhoodLoop([cycleEdge.a,cycleEdge.b],.40):undefined;
 const leafModel=new Card();
 leafModel.leaf(0,0,0,.112,.19,'#bd8436');const leaves=new T.InstancedMesh(leafModel.geometry(),material,72);
 leaves.frustumCulled=false;scene.add(leaves);const emitters:{x:number;z:number;size:number;seed:number;lot:Placement}[]=[];
 const island=jadeAxis(world);
 const spans=opts.surface.segments.filter(s=>s.crossing==='iron');
 function level(p:Point){
  if(island){
   const site=world.sites?.find(l=>l.id==='ngoc-son');
   if(site&&onParcel(site,p))return .29+.15*site.scale;
   const y=bridgeLevel(island,p);if(y>.069)return y;
  }
  for(const s of spans){const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,L=Math.hypot(dx,dz),t=((p.x-s.a.x)*dx+(p.z-s.a.z)*dz)/(L*L);
   if(t>=-.002&&t<=1.002&&Math.abs((p.x-s.a.x)*dz-(p.z-s.a.z)*dx)/L<.8){
    const abutment=(id:string)=>id==='west-ramp'||id==='landing';
    const ramp=abutment(s.a.id)?t*L:abutment(s.b.id)?(1-t)*L:5;
    return .078+Math.min(1,Math.max(0,ramp/2.6))*1.08;
   }}
  const shore=world.sites?.find(l=>l.kind==='shore'&&onParcel(l,p,.1,true));return shore?.kind==='shore'?.248:.078;
 }
 const life=createStreetLife(world,opts.surface,material,p=>(world.sites??[]).some(s=>onParcel(s,p,.12)));
 scene.add(life.group);
 function autumn(){
  let i=0;
  for(const e of emitters){if(dist(e,heroPos)>16||openingOf(e.lot)<.95)continue;
   for(let j=0;j<3&&i<72;j++,i++){
    const seed=e.seed+j*1.732,t=(clock*(.13+.016*j)+seed)%1,fall=Math.min(1,t/.79),wave=Math.sin(4*fall+seed);
    d.position.set(e.x+Math.cos(seed)*.44+fall*(.74+.24*wave),.09+(1-fall)*e.size*(1.40+.18*j),e.z+Math.sin(seed)*.48+fall*.40+Math.sin(fall*8+seed)*.16);
    d.rotation.set(fall*1.55,seed+fall*4,.58*wave*(1-fall));d.scale.setScalar((.63+.13*j)*Math.min(1,t*22,(1-t)*15));
    d.updateMatrix();leaves.setMatrixAt(i,d.matrix);
   }
  }
  leaves.count=i;leaves.instanceMatrix.needsUpdate=true;
 }
 const strip=new Card();strip.box(0,0,0,.105,.025,1,ink.rust);
 const guide=new T.InstancedMesh(strip.geometry(),material,96);guide.count=0;guide.frustumCulled=false;scene.add(guide);const arrow=new T.Mesh(arrowModel(),material);arrow.visible=false;scene.add(arrow);
 let path:Point[]=[],guideMode='both',lastT=performance.now(),clock=0,raf=0;
 let yaw=Math.atan2(away.x,away.y),holdYaw=yaw,blockedFor=0,clearFor=0,avoiding=false;
 const deltaAngle=(v:number)=>Math.atan2(Math.sin(v),Math.cos(v));
 function obstruction(angle:number){
  const x=Math.sin(angle),z=Math.cos(angle);let score=0;
  for(const c of covers){const dx=c.p.x-heroPos.x,dz=c.p.z-heroPos.z,front=dx*x+dz*z,side=Math.abs(dx*z-dz*x);
   if(front>.24&&front<6&&side<c.radius+.20&&c.height>.82+front*.67)score+=Math.max(0,c.radius+.22-side);
  }return score;
 }
 const heights=new Map<string,number>();
 for(const mesh of landmarkMeshes)heights.set(mesh.userData.id,(mesh.geometry.boundingBox?.max.y??2)*mesh.scale.y);
 const entrances=new Map((world.sites??[]).map(s=>[s.id,world.nodes.find(n=>n.id===s.arrival)!]));
 const sitesById=new Map((world.sites??[]).map(s=>[s.id,s]));
 const tracking={x:spawn.x,z:spawn.z,y:.64,span:9.25};
 let arrivalFocus:string|null=null,eyeGreeting=false;
 const cameraAim=new T.Vector3(),previousAim=new T.Vector3(),offset=new T.Vector3();
 const previousOrbit=new T.Spherical(),nextOrbit=new T.Spherical();
 let transition=1,previousFov=camera.fov,previousNear=camera.near,previousHaze=0,haze=0,shoulderArm=3.1;
 const courts=(world.sites??[]).filter(s=>s.kind==='court');
 function changeView(next:ViewMode){
  if(next===viewMode)return;
  previousAim.copy(cameraAim);
  previousOrbit.setFromVector3(offset.subVectors(camera.position,cameraAim));
  previousFov=camera.fov;previousNear=camera.near;previousHaze=haze;
  transition=opts.reducedMotion||rideMode==='ufo'?1:0;
  viewMode=next;eyeHeading=heroHeading;manualEye=false;avoiding=false;dirty=true;
 }
 function clearArm(fx:number,fz:number){
  let distance=3.1/zoom;
  for(const c of covers){
   const dx=heroPos.x-c.p.x,dz=heroPos.z-c.p.z,along=dx*fx+dz*fz;
   const radius=c.radius+.18,side=dx*fz-dz*fx;
   if(along+radius<.45||along-radius>distance||Math.abs(side)>=radius)continue;
   distance=Math.min(distance,Math.max(.45,along-Math.sqrt(radius*radius-side*side)-.08));
  }
  for(const site of courts){
   if(Math.abs(heroPos.x-site.x)>site.halfWidth+site.halfDepth+distance||
      Math.abs(heroPos.z-site.z)>site.halfWidth+site.halfDepth+distance)continue;
   for(let reach=.5;reach<distance;reach+=.25){
    if(onParcel(site,{x:heroPos.x-fx*reach,z:heroPos.z-fz*reach})){distance=Math.max(.45,reach-.25);break;}
   }
  }
  return distance;
 }
 function aim(dt:number,snap:boolean){
  const at=arrivalFocus?sitesById.get(arrivalFocus):undefined;
  let subject=at&&(dist(entrances.get(at.id)!,heroPos)<8.8||dist(at,heroPos)<at.halfWidth+3.5)?at:undefined;
  if(!subject){
   let closest=Infinity;
   for(const site of sitesById.values()){
    const distance=dist(entrances.get(site.id)!,heroPos);
    if(distance>=(site.id==='ngoc-son'?5.8:8.4))continue;
    if(site.id===selected){subject=site;break;}
    if(distance<closest){subject=site;closest=distance;}
   }
  }
  let desired=width/height<.85&&dist(current,spawn)<10?.74:.546;
  if(subject&&subject.id!=='thap-rua'&&subject.kind!=='bridge'){
    desired=subject.id==='ngoc-son'?1.18:subject.kind==='street'?subject.angle+.38:subject.angle+(subject.id==='chua-mot-cot'?.78:.28);

  }
  const facade=!!subject&&['court','shore','gate'].includes(subject.kind);
  if(viewMode==='reverse'&&!facade)desired+=Math.PI;
  const blocked=obstruction(yaw)>.32;blockedFor=blocked?blockedFor+dt:0;
  clearFor=obstruction(desired)<.18?clearFor+dt:0;
  if(!facade&&!opts.reducedMotion&&blockedFor>.35){
   const angles=[yaw-.62,yaw+.62,yaw-1.09,yaw+1.09,desired];
   const next=angles.sort((a,b)=>obstruction(a)-obstruction(b)||Math.abs(deltaAngle(a-yaw))-Math.abs(deltaAngle(b-yaw)))[0];
   if(obstruction(next)+.13<obstruction(yaw)){holdYaw=next;avoiding=true;clearFor=0;}blockedFor=0;
  }
  if(clearFor>1.2||snap)avoiding=false;
  const target=avoiding&&!facade?holdYaw:desired;
  yaw+=deltaAngle(target-yaw)*(snap||opts.reducedMotion?1:1-Math.exp(-(facade?3.8:2.1)*dt));
  away.set(Math.sin(yaw),Math.cos(yaw));up.x=-away.x;up.z=-away.y;
  return subject;
 }
 function updateCamera(snap=false,dt=1/60) {
    const inFlight=rideMode==='ufo',k=snap||inFlight?1:1-Math.exp(-8.7*dt);current.x+=(want.x-current.x)*k;current.z+=(want.z-current.z)*k;
    const immersive=lowView();
    const subject=immersive||inFlight?undefined:aim(dt,snap),focus=world.layoutVersion?subject:subject?.id!=='thap-rua'&&subject?.kind!=='bridge'&&subject?.kind!=='street'?subject:undefined;
    const ratio=width/height,near=Math.max(0,1-dist(current,spawn)/14);
    // Frame the tower island and the lakeside walker together on a tall phone.
    const lakePan=phone&&ratio<.85?near*.85:0;
    const greeting=!!focus&&(focus.id===arrivalFocus||focus.id===selected);
    const pan=focus&&!greeting?Math.min(.26,1.45/Math.max(.01,dist(current,focus))):.51;
    const desiredX=focus?current.x+(focus.x-current.x)*pan:current.x+up.x*1.85+near*(ratio<.85?3.24:1.98)+lakePan*away.y;
    const desiredZ=focus?current.z+(focus.z-current.z)*pan:current.z+up.z*1.85-lakePan*away.x;
    const tall=focus?(heights.get(focus.id)??2):1.6;
    const ease=snap?1:1-Math.exp(-4*dt);
    tracking.x+=(desiredX-tracking.x)*ease;tracking.z+=(desiredZ-tracking.z)*ease;
    tracking.y+=((!greeting?.68:focus?.kind==='gate'?tall*.30:Math.max(.64,tall*.42))-tracking.y)*ease;
    const base=focus?Math.max(9.4,tall*1.24+dist(current,focus)*.66+1.1):9.25+near*(ratio<.85?2.05:.55);
    tracking.span+=(base-tracking.span)*ease;
    const lookX=tracking.x,lookZ=tracking.z;
    const viewHeight=(ratio<.85?tracking.span*1.03/Math.max(phone?.44:.54,ratio):tracking.span)/zoom*(viewMode==='high'?1.40:1);
    const range=viewHeight/(2*Math.tan(T.MathUtils.degToRad(lensSettings.fov/2)));
    const pitch=T.MathUtils.degToRad(viewMode==='high'?58:focus?.id==='lich-su'?40:focus?35:34);
    camera.position.set(lookX+away.x*range*Math.cos(pitch),tracking.y+range*Math.sin(pitch),lookZ+away.y*range*Math.cos(pitch));
    cameraAim.set(lookX,tracking.y,lookZ);
    let fov=immersive?(viewMode==='first'?66:54):lensSettings.fov;
    let nearPlane=immersive?.055:lensSettings.near;
    if(immersive){
     const front=arrivalFocus?sitesById.get(arrivalFocus):undefined;
     if(viewMode==='shoulder'&&front&&['court','shore','gate'].includes(front.kind)&&eyeGreeting&&!manualEye&&!walking){
      const look=Math.atan2(front.x-heroPos.x,front.z-heroPos.z);
      eyeHeading+=deltaAngle(look-eyeHeading)*(snap||opts.reducedMotion?1:1-Math.exp(-3*dt));
     }else if(!manualEye&&walking)eyeHeading+=deltaAngle(heroHeading-eyeHeading)*(snap?1:1-Math.exp(-7*dt));
     const fx=Math.sin(eyeHeading),fz=Math.cos(eyeHeading),ground=level(heroPos);
     up.x=fx;up.z=fz;away.set(-fx,-fz);
     if(viewMode==='first'){
      const eye=ground+(rideMode?1.22:1.01);
      camera.position.set(heroPos.x+fx*.12,eye,heroPos.z+fz*.12);
      cameraAim.set(heroPos.x+fx*7,eye-.16,heroPos.z+fz*7);
     }else{
      const free=clearArm(fx,fz);
      shoulderArm=free<shoulderArm||snap||opts.reducedMotion?free:T.MathUtils.lerp(shoulderArm,free,1-Math.exp(-5*dt));
      camera.position.set(heroPos.x-fx*shoulderArm,ground+1.04+.32*shoulderArm,heroPos.z-fz*shoulderArm);
      cameraAim.set(heroPos.x+fx*1.05,ground+.82,heroPos.z+fz*1.05);
     }
    }
    if(inFlight&&!opts.reducedMotion){
      const smooth=T.MathUtils.smoothstep,drop=smooth(fly,.61,.735),settle=smooth(fly,.825,1);
      const ground=level(heroPos),elevation=1.77*(smooth(fly,.09,.25)-smooth(fly,.61,.715));
      const lookY=ground+.84+elevation-.28*drop;
      const close=1-smooth(fly,.28,.40)+smooth(fly,.53,.65);
      const arm=7.4-2.85*Math.min(1,close)+1.25*settle;
      const angle=fly<.48?yaw:.57,eye=new T.Vector3(heroPos.x+arm*Math.sin(angle),lookY+arm*.43,heroPos.z+arm*Math.cos(angle));
      const target=new T.Vector3(heroPos.x,lookY,heroPos.z);
      // Blend back to the ordinary lakeside composition before giving the controls back.
      camera.position.lerp(eye,1-settle);target.lerp(new T.Vector3(lookX,tracking.y,lookZ),settle);
      cameraAim.copy(target);
    }
    transition=snap||inFlight?1:Math.min(1,transition+dt/.46);
    haze=immersive?1:0;
    if(transition<1){
     const t=T.MathUtils.smootherstep(transition,0,1),lerp=T.MathUtils.lerp;
     nextOrbit.setFromVector3(offset.subVectors(camera.position,cameraAim));
     nextOrbit.theta=previousOrbit.theta+t*deltaAngle(nextOrbit.theta-previousOrbit.theta);
     nextOrbit.phi=lerp(previousOrbit.phi,nextOrbit.phi,t);
     nextOrbit.radius=lerp(previousOrbit.radius,nextOrbit.radius,t);
     cameraAim.lerp(previousAim,1-t);
     camera.position.copy(cameraAim).add(offset.setFromSpherical(nextOrbit));
     fov=lerp(previousFov,fov,t);nearPlane=lerp(previousNear,nearPlane,t);haze=lerp(previousHaze,haze,t);
    }
    camera.lookAt(cameraAim);
    if(camera.fov!==fov||camera.near!==nearPlane){camera.fov=fov;camera.near=nearPlane;camera.updateProjectionMatrix();}
    const clearRange=camera.position.distanceTo(cameraAim)+1.6;
    lowFog.near=T.MathUtils.lerp(T.MathUtils.lerp(clearRange,10,haze),T.MathUtils.lerp(160,15,haze),nightFactor);
    lowFog.far=T.MathUtils.lerp(T.MathUtils.lerp(clearRange+72,45,haze),T.MathUtils.lerp(200,43,haze),nightFactor);
    const depression=Math.atan2(camera.position.y-cameraAim.y,Math.hypot(camera.position.x-cameraAim.x,camera.position.z-cameraAim.z));
    lowSky.visible=depression<T.MathUtils.degToRad(fov*.5)+.04;
    lowFog.color.copy(fogTint);
    if(lowSky.visible){
      lowSky.position.copy(camera.position);
      skyMaterial.uniforms.night.value=nightFactor;
      skyMaterial.uniforms.sunDirection.value.copy(lightOffset).normalize();
      skyMaterial.uniforms.drift.value=opts.reducedMotion?0:(clock*.00024)%1;
    }
    camera.updateMatrixWorld();viewFrustum.setFromProjectionMatrix(viewMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    if(dist(current,generatedAt)>6.5)populate(current);
    if(dist(current,lastShadow)>2.4){
      // Lock the moving shadow camera to the same texels on stationary walls and paving.
      const horizontal=Math.hypot(lightOffset.x,lightOffset.z);
      const forwardX=lightOffset.x/horizontal,forwardZ=lightOffset.z/horizontal;
      const step=(sun.shadow.camera.right-sun.shadow.camera.left)/sun.shadow.mapSize.x;
      const tilt=lightOffset.y/lightOffset.length();
      const across=Math.round((lookX*forwardZ-lookZ*forwardX)/step)*step;
      const along=Math.round((lookX*forwardX+lookZ*forwardZ)*tilt/step)*step/tilt;
      renderer.shadowMap.needsUpdate=true;
      sun.target.position.set(across*forwardZ+along*forwardX,0,along*forwardZ-across*forwardX);
      sun.position.copy(sun.target.position).add(lightOffset);
      lastShadow={...current};
    }
 }
 let lastShadowFrame=-Infinity;
 let lowPower=false,paused=false,screenDpr=1;
 let nominalDpr=1,quality=1,framesInWindow=0,frameTime=0,goodWindows=0;
 function adapt(now:number){
  const elapsed=now-lastT;
  if(document.hidden||elapsed>150||elapsed<3){framesInWindow=0;frameTime=0;return;}
  framesInWindow++;frameTime+=elapsed;
  if(framesInWindow<(phone?48:90))return;
  const ms=frameTime/framesInWindow;framesInWindow=0;frameTime=0;
  goodWindows=ms<19?goodWindows+1:0;
  const next=ms>(phone?24:29)?Math.max(.66,quality-.13):goodWindows>=4?Math.min(1,quality+.07):quality;
  if(next!==quality){quality=next;goodWindows=0;const ratio=nominalDpr*quality;renderer.setPixelRatio(ratio);lens.size(width,height,ratio);dirty=true;}
 }
 function draw(now:number){
   if(closed)return;
   if(paused&&!dirty){lastT=now;raf=requestAnimationFrame(draw);return;}
   if(studyOpen){if(dirty){cabinet.draw(renderer,width,height);dirty=false;}lastT=now;raf=requestAnimationFrame(draw);return;}
   adapt(now);const dt=T.MathUtils.clamp((now-lastT)/1000,0,.065);lastT=now;clock+=dt;
   if(!opts.reducedMotion||dirty||dist(current,want)>.02){
     blendLight(dt);updateCamera(false,dt);
     const travelled=dist(heroPos,previousHero);previousHero={...heroPos};
     const pace=Math.min(1,travelled/Math.max(.001,dt)/2.1);
     blend+=((walking?pace:0)-blend)*(1-Math.exp(-14*dt));
     mealClock.value=clock;
     sky.update(opts.reducedMotion?0:clock,nightFactor);
     map.updateWater(opts.reducedMotion?0:clock,nightFactor);
     const riding=seasons.update(heroPos,hero.rotation.y,walking,clock,opts.reducedMotion,nightFactor,inView);
     if(lightMix===1&&!opts.reducedMotion&&lightPhase!=='night')sun.intensity=Number(lightPresets[lightPhase][4])*(.98+.022*Math.sin(clock*.23)+.016*Math.sin(clock*.105));
     const oldGait=gait;
     if(walking&&travelled<1)gait+=Math.min(travelled,.32)*gaitRate;
     if(walking&&!riding&&!rideMode&&plantedFoot(oldGait,gait))opts.onSound?.('step');
     puppet.pose(gait,opts.reducedMotion?0:blend,opts.reducedMotion?0:clock,riding);
     hero.position.set(heroPos.x,riding?.145:level(heroPos),heroPos.z);
     const ground=level(heroPos),flying=rideMode==='ufo'&&!opts.reducedMotion;
     const smooth=(v:number)=>T.MathUtils.smoothstep(v,0,1);
     const lift=flying?1.77*(smooth((fly-.09)/.16)-smooth((fly-.61)/.105)):0;
     const tumble=flying?smooth((fly-.66)/.075)*(1-smooth((fly-.79)/.16)):0;
     hero.rotation.x=-1.32*tumble;hero.position.y+=.10*tumble;
     hero.visible=!rideMode&&viewMode!=='first'||rideMode==='ufo';hero.position.y+=lift;
     for(const [kind,vehicle] of Object.entries(transport)){
      vehicle.visible=rideMode===kind;
      if(vehicle.visible){vehicle.position.set(heroPos.x,ground,heroPos.z);vehicle.rotation.y=heroHeading;}
     }
     ufo.visible=rideMode==='ufo';if(ufo.visible){ufo.position.set(heroPos.x,ground+1.65+lift+3.1*(1-smooth(fly/.15)+smooth((fly-.69)/.20)),heroPos.z);ufo.rotation.y=fly*6;beamMaterial.opacity=.28*smooth(fly/.12)*(1-smooth((fly-.64)/.09));}
     lamp.intensity=nightFactor*3.4;lamp.position.set(heroPos.x,ground+1.18,heroPos.z+.24);
     if(!opts.reducedMotion){
      for(const group of activeGroups)advanceFrontage(group,heroPos,dt);
      for(const fold of folds)foldPose(fold);
      updateWires?.(openingOf);
     }
     const windTime=opts.reducedMotion?0:clock;pavement.update(windTime,inView);air.update(heroPos,camera,nightFactor,windTime,life.tea,openingOf);
     localScenes.update(opts.reducedMotion?0:clock,camera,inView,opts.reducedMotion,heroPos);
     const turn=Math.atan2(Math.sin(heroHeading-hero.rotation.y),Math.cos(heroHeading-hero.rotation.y));
     hero.rotation.y+=turn*(opts.reducedMotion?1:1-Math.exp(-15*dt));
     if(cycleTrack){cycleTrack.pose((opts.reducedMotion?0:clock)*.92+1.2,cyclist);cyclist.scale.setScalar(.86);cyclist.visible=inView(cyclist.position,1.3);}else cyclist.visible=false;
     life.update(clock,opts.reducedMotion,inView);signs.update(openingOf);
     if(!opts.reducedMotion){autumn();
       for(const item of structures){
        if(item.ready)continue;
        if(item.start<0){
         if(!item.near(heroPos))continue;
         item.start=now;
         for(const {mesh} of item.parts)mesh.visible=true;
        }
        const t=Math.min(1,(now-item.start)/650);
        const openness=t===1?1:Math.max(.012,1-Math.exp(-7*t)*Math.cos(4.5*t));
        for(const {mesh,fullHeight} of item.parts){
         mesh.scale.y=fullHeight*openness;
         if(t===1){mesh.updateMatrix();mesh.matrixAutoUpdate=false;}
        }
        item.ready=t===1;
       }

     } else leaves.visible=false;
     for(const c of covers){
      const dx=c.p.x-heroPos.x,dz=c.p.z-heroPos.z,front=dx*away.x+dz*away.y,lateral=Math.abs(dx*away.y-dz*away.x);
      const cover=front>.20&&front<6.5&&c.height>.54+front*.62&&lateral<c.radius;
      const goal=cover?.76:0,fade=c.fade+(goal-c.fade)*(opts.reducedMotion?1:1-Math.exp(-12*dt));
      if(Math.abs(fade-c.fade)>.002){c.fade=fade;coverHistory.set(c.p,fade);const attr=c.mesh.geometry.getAttribute('inkFade');attr.setX(c.index,fade);attr.needsUpdate=true;}
     }

     if(path.length>1){let i=1;while(i<path.length-1&&dist(heroPos,path[i])<.4)i++;
       const dx=path[i].x-heroPos.x,dz=path[i].z-heroPos.z,reach=.76/Math.max(.76,Math.hypot(dx,dz));
       arrow.position.set(heroPos.x+dx*reach,level(heroPos)+.57+(opts.reducedMotion?0:.045*Math.sin(clock*3)),heroPos.z+dz*reach);arrow.rotation.y=Math.atan2(-(path[i].x-heroPos.x),-(path[i].z-heroPos.z));arrow.visible=guideMode!=='trail';}
     for(const [id,m] of markers){const p=m.sprite.position,near=dist(heroPos,p);m.sprite.visible=id===selected && near>1.15;m.sprite.scale.setScalar(id===selected?.82:.56);m.sprite.scale.y*=1.18;}
     // Keep moving shadows within one 30 Hz frame on phones. A new light-camera snap is drawn immediately.
     const updateShadow=!phone||opts.reducedMotion||renderer.shadowMap.needsUpdate||now-lastShadowFrame>=(lowPower?64:32);
     if(updateShadow)lastShadowFrame=now;
     lens.draw(scene,camera,updateShadow);dirty=false;
   }
   raf=requestAnimationFrame(draw);
 }
 let startX=0,startY=0;function start(e:PointerEvent){startX=e.clientX;startY=e.clientY;}
 const ray=new T.Raycaster();function pick(e:PointerEvent){if(Math.hypot(e.clientX-startX,e.clientY-startY)>8)return;
   const box=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-box.left)/box.width*2-1,1-(e.clientY-box.top)/box.height*2),camera);
   const objects:T.Object3D[]=[...landmarkMeshes.filter(m=>m.visible),...[...markers.values()].filter(m=>m.sprite.visible).map(m=>m.sprite)];
   if(e.button!==0||!e.isPrimary)return;
   const hit=ray.intersectObjects(objects,false)[0];
   const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-.078),new T.Vector3());
   if(!p)return;
   for(const seed of [1.158,.50,.32,.18]){
    const plane=new T.Plane(new T.Vector3(0,1,0),-seed),raised=new T.Vector3();
    for(let i=0;i<6;i++){
     if(!ray.ray.intersectPlane(plane,raised))break;
     const floor=level(raised);if(floor<.10)break;
     if(Math.abs(floor-raised.y)<.004){if(opts.surface.travel(raised))p.copy(raised);break;}
     plane.constant=-floor;
    }
    if(p.y>.09)break;
   }
   const foreground=[...instances.entries()].filter(([key,mesh])=>mesh.visible&&key.startsWith('house')).map(([,mesh])=>mesh);
   // A roof in front of a street is not a valid ground click.
   const cover=ray.intersectObjects(foreground,false)[0]?.distance??Infinity;
   if(hit&&hit.distance<cover&&!(hit.object.userData.id==='long-bien'&&opts.surface.contains(p)&&level(p)>.8&&Math.abs(hit.point.y-level(p))<.19)){opts.onPick(hit.object.userData.id);return;}
   if(opts.surface.travel(p)&&cover>=ray.ray.origin.distanceTo(p)-.04)opts.onGroundPick({x:p.x,z:p.z});
 }
 canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointerup',pick);
 function clearGuide(){guide.count=0;arrow.visible=false;path=[];selected=null;dirty=true;}
 function resize(w:number,h:number,dpr:number){
  if(w<2||h<2)return;
  width=w;height=h;
  screenDpr=dpr;
  nominalDpr=Math.min(dpr,lowPower?1:phone?1.5:lensSettings.maxDpr,software?Math.sqrt(90000/(w*h)):Infinity);
  renderer.setPixelRatio(nominalDpr*quality);renderer.setSize(w,h,false);lens.size(w,h,renderer.getPixelRatio());
  camera.aspect=w/h;camera.updateProjectionMatrix();updateCamera(true);dirty=true;
 }
 const r=container.getBoundingClientRect();resize(r.width||960,r.height||600,window.devicePixelRatio||1);raf=requestAnimationFrame(draw);
 return {
   setLowPower(value){if(lowPower===value)return;lowPower=value;resize(width,height,screenDpr);},
   setPaused(value){if(paused===value)return;paused=value;lastT=performance.now();if(!paused)dirty=true;},
   setHero(pos,heading,state){if(pos.x!==heroPos.x||pos.z!==heroPos.z||heading!==heroHeading||walking!==(state==='walk'))dirty=true;heroPos={...pos};heroHeading=heading;walking=state==='walk';},
   heroLabelAnchor(){
     if(viewMode==='first'&&!rideMode)return {x:width*.5,z:height*.59};
     headAnchor.set(hero.position.x,hero.position.y+1.25,hero.position.z).project(camera);
     return {x:(1+headAnchor.x)*width/2,z:(1-headAnchor.y)*height/2};
   },
   projectGround(p){const near=new T.Vector3(p.x,level(p),p.z).project(camera);return {x:(near.x+1)*width/2,z:(1-near.y)*height/2};},
   setFootTarget(pos){footMark.visible=Boolean(pos);if(pos)footMark.position.set(pos.x,level(pos)+.034,pos.z);dirty=true;},
   setCameraTarget(pos,options){if(pos.x!==want.x||pos.z!==want.z||options)dirty=true;want={...pos};if(options?.zoom)zoom=options.zoom;if(options?.snap){updateCamera(true);}},
   placeMarker(id,kind){const item=markers.get(id);if(!item)return;if(kind==='target')selected=id;
     if(item.status!==kind){let t=item.textures.get(kind);if(!t){t=markerTexture(item.index,kind);item.textures.set(kind,t);}item.sprite.material.map=t;item.status=kind;}dirty=true;},
   showGuide(points,mode){const target=selected;clearGuide();selected=target;path=points.slice();guideMode=mode;
     if(mode!=='arrow'&&points.length>1){let count=0,phase=0;let visibleLength=0;for(let i=1;i<points.length&&visibleLength<18;i++){
       const a=points[i-1],b=points[i],L=dist(a,b);if(L<.01)continue;const dx=(b.x-a.x)/L,dz=(b.z-a.z)/L;
       const drawLength=Math.min(L,18-visibleLength);visibleLength+=drawLength;
       for(let t=phase;t<drawLength;t+=.49){const len=Math.min(.29,drawLength-t);const px=a.x+(t+len*.5)*dx,pz=a.z+(t+len*.5)*dz;if(count<guide.instanceMatrix.count){d.position.set(px,level({x:px,z:pz})+.028,pz);d.rotation.set(0,Math.atan2(dx,dz),0);d.scale.set(1,1,len);d.updateMatrix();guide.setMatrixAt(count++,d.matrix);}}
       phase=(phase-L)%.49;if(phase<0)phase+=.49;}
       guide.count=count;guide.instanceMatrix.needsUpdate=true;}dirty=true;},
   clearGuide,resize,setDaylight,inspectLandmark(id,yaw,pitch,z){studyOpen=!!id;cabinet.show(id,yaw,pitch,z);dirty=true;},setArrivalFocus(id){if(arrivalFocus!==id){arrivalFocus=id;eyeGreeting=!!id;avoiding=false;dirty=true;}},setView:changeView,turnView(delta,manual){manualEye=manual;if(delta){eyeGreeting=false;eyeHeading-=delta;dirty=true;}},setRide(k,t=0){rideMode=k;fly=t;dirty=true;},nearbySpeaker(p){
    const worldHead=new T.Vector3(),projected=new T.Vector3();
    function headPosition(head:T.Object3D,listener:Point,radius:number){
     if(closed)return null;
     for(let parent:T.Object3D|null=head;parent;parent=parent.parent)if(!parent.visible)return null;
     head.getWorldPosition(worldHead);if(dist(worldHead,listener)>radius)return null;
     projected.copy(worldHead).project(camera);
     if(Math.abs(projected.x)>=1||Math.abs(projected.y)>=1||Math.abs(projected.z)>=1)return null;
     return {x:(projected.x+1)*width/2,z:(1-projected.y)*height/2};
    }
    const candidates=[...localScenes.voices,...pavement.voices,...life.speakers()];
    let closest:typeof candidates[number]|null=null,range=Infinity;
    for(const v of candidates){if(!headPosition(v.head,p,5.4))continue;const r=dist(worldHead,p);if(r<range){range=r;closest=v;}}
    if(!closest)return null;
    const {kind,head}=closest,atAddress='atAddress' in closest?closest.atAddress:null;
    return {kind,anchor:listener=>atAddress&&!atAddress()?null:headPosition(head,listener,7)};
},setZoom(value){zoom=Math.max(.55,Math.min(2.2,value));dirty=true;},screenUp(){return up;},bearing(){return yaw;},restoreBearing(value){yaw=holdYaw=value;away.set(Math.sin(yaw),Math.cos(yaw));dirty=true;},
   async screenshotHook(){lens.draw(scene,camera);return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG')),'image/png'));},
   dispose(){closed=true;cancelAnimationFrame(raf);canvas.removeEventListener('pointerdown',start);canvas.removeEventListener('pointerup',pick);
     pavement.dispose();air.dispose();cabinet.dispose();seasons.dispose();life.dispose();signs.dispose();const geometries=new Set<T.BufferGeometry>(prefabs.values());scene.traverse(obj=>{if(obj instanceof T.Mesh){geometries.add(obj.geometry);if(obj instanceof T.InstancedMesh)obj.dispose();}});
     for(const geo of geometries)geo.dispose();for(const m of markers.values())for(const t of m.textures.values())t.dispose();for(const obj of rendererResources)obj.dispose();map.dispose();sun.shadow.dispose();lens.dispose();renderer.dispose();canvas.remove();}
 };
}
const pack:StylePack={manifest,async mount(container,world,opts){return mount(container,world,opts,await loadStreetStock());}};
export default pack;
