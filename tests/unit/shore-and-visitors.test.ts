import {expect,it} from 'vitest';
import {Mesh,MeshBasicMaterial,OrthographicCamera} from 'three';
import played from '../../data/play-world.json';
import {WalkSurface} from '../../core/walk-surface';
import type {World} from '../../render/contract';
import {landmarkVisitors} from '../../render/landmark-visitors';
import {jadeAxis,localCoordinates} from '../../render/site-layout';
import {streetScenes} from '../../styles/papercraft-autumn/neighbourhood';
import {bridgeLevel} from '../../styles/papercraft-autumn/heritage-ground';

const world=played as World,surface=new WalkSurface(world);
it('ends the red deck at the water, with a walkable threshold and the mound outside the walk',()=>{
 const c=jadeAxis(world)!;
 const along=(d:number)=>({x:c.gate.x+c.dx*d,z:c.gate.z+c.dz*d});
 expect(surface.isWater(along(c.shore-.18))).toBe(true);
 expect(surface.isWater(along(c.shore+.18))).toBe(false);
 expect(c.L-c.shore).toBeGreaterThan(2);
 expect(bridgeLevel(c,c.bank)).toBeLessThan(.09);
 expect(surface.canTravel(c.gate,c.bank)).toBe(true);
 expect(surface.travel(c.tower)).toBeNull();
 for(const pier of c.arch)expect(surface.travel(pier)).toBeNull();
 expect(surface.travel({x:-47.81145433172522,z:-26.29633482160166})).toBe('foot');
});
it('places guards beside the doorway and aims each street camera at its subject',()=>{
 const people=landmarkVisitors(world);
 expect(people.filter(p=>p.role==='guard')).toHaveLength(4);
 for(const person of people){
  const site=world.sites!.find(s=>s.id===person.site)!;
  const local=localCoordinates(site,person);
  expect(Math.abs(local.x)).toBeGreaterThan(.65);
  expect(local.z).toBeGreaterThan(site.halfDepth);
  expect(surface.travel(person)).toBeNull();
  if(person.role==='photographer'){
   const partner=people.find(p=>p.site===person.site&&p.role==='companion')!;
   const dx=partner.x-person.x,dz=partner.z-person.z;
   expect(dx*Math.sin(person.angle)+dz*Math.cos(person.angle)).toBeCloseTo(Math.hypot(dx,dz));
  }
 }
});
it('unfolds the park both ways and flashes only on the camera body, respecting reduced motion',()=>{
 const mat=new MeshBasicMaterial(),life=streetScenes(surface,mat,world),view=new OrthographicCamera();
 try{
  for(const kind of ['guitar','photo','picnic','pets'])expect(surface.gardenScenes.some(s=>s.kind===kind)).toBe(true);
  const photographer=life.root.getObjectByName('photographer-nha-hat-lon')!,star=photographer.getObjectByName('camera-flash')!;
  expect(star.parent?.parent).toBe(photographer);
  expect(star.position.z).toBeLessThan(.25);
  const update=(x:number,t:number,reduce=false)=>life.update(t,view,()=>true,reduce,{x:photographer.position.x+x,z:photographer.position.z});
  update(16,0);expect(photographer.scale.y).toBeGreaterThan(0);expect(photographer.scale.y).toBeLessThan(1);
  update(20,0);expect(photographer.visible).toBe(false);
  update(1,0);expect(photographer.scale.y).toBe(1);
  let on=0;
  for(let i=0;i<585;i++){update(1,i/50);if(star.visible)on++;}
  expect(on).toBeGreaterThan(5);expect(on).toBeLessThan(14);
  for(let i=0;i<585;i++){update(1,i/50,true);expect(star.visible).toBe(false);}
 }finally{
  life.root.traverse(o=>{if(o instanceof Mesh)o.geometry.dispose();});life.dispose();mat.dispose();
 }
});
