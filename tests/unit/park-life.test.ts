import {expect,it} from 'vitest';
import {Object3D,MeshBasicMaterial} from 'three';
import source from '../../data/world.json';
import {WalkSurface} from '../../core/walk-surface';
import {composeDistricts} from '../../render/site-layout';
import {clearsWays,distanceToSegment,rootRadius} from '../../render/green-spaces';
import {scooterItineraries} from '../../styles/papercraft-autumn/neighbour-routes';
import {createStreetLife} from '../../styles/papercraft-autumn/street-life';
import type {Point} from '../../render/contract';
const world=composeDistricts(source),surface=new WalkSurface(world);
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
const trunks=surface.placements.filter(p=>p.key.startsWith('tree'));
it('keeps every planted trunk off the city lanes and alleys',()=>{
 expect(trunks.length).toBeGreaterThan(260);
 expect(trunks.filter(tree=>!clearsWays(surface,tree,rootRadius(tree.size)))).toEqual([]);
});
it('reserves the garden scenes around their furniture, pets and seated visitors',()=>{
 const scenes=surface.gardenScenes;
 expect(scenes.map(s=>s.kind).sort()).toEqual(['chess','chess','flowers','flowers','pets','pets','pets','picnic','picnic','reading','reading']);
 for(const [i,s] of scenes.entries()){
  expect(clearsWays(surface,s,s.radius,true)).toBe(true);
  expect(surface.travel(s)).toBeNull();
  expect(trunks.every(t=>gap(s,t)>s.radius+rootRadius(t.size))).toBe(true);
  expect(scenes.slice(i+1).every(t=>gap(s,t)>s.radius+t.radius)).toBe(true);
  if(s.kind==='picnic'||s.kind==='reading')expect(trunks.some(t=>gap(s,t)<4.3)).toBe(true);
 }
});
it('keeps riders on dry roads and carries position and heading through turns and loop joins',()=>{
 const pose=new Object3D(),routes=scooterItineraries(surface);
 expect(routes.length).toBeGreaterThan(5);
 const surveyed=new Set(world.edges.filter(e=>e.surface==='road'&&!e.crossing).map(e=>e.a+'/'+e.b));
 const roads=surface.segments.filter(s=>surveyed.has(s.a.id+'/'+s.b.id)&&!s.bridge&&!s.promenade);
 for(const route of routes){
  let worstStep=0,largestTurn=0,offRoad=0;
  const steps=Math.ceil(route.length/.10),sample=route.length/steps;
  route.pose(-sample,pose);let x=pose.position.x,z=pose.position.z,angle=pose.rotation.y;
  for(let i=0;i<=steps;i++){
   route.pose(sample*i,pose);const p=pose.position;
   worstStep=Math.max(worstStep,Math.hypot(p.x-x,p.z-z));
   largestTurn=Math.max(largestTurn,Math.acos(Math.max(-1,Math.min(1,Math.cos(pose.rotation.y-angle)))));
   if(i%4===0&&(surface.isWater(p)||!roads.some(s=>distanceToSegment(p,s.a,s.b)<s.radius-s.sidewalkWidth)))offRoad++;
   x=p.x;z=p.z;angle=pose.rotation.y;
  }
  expect(worstStep).toBeLessThan(.112);expect(largestTurn).toBeLessThan(.77);
  expect(offRoad).toBe(0);
 }
});
it('retains the same street performers in sight even as the camera moves within the district',()=>{
 const material=new MeshBasicMaterial(),life=createStreetLife(world,surface,material,()=>false);
 try{
  const center=world.nodes.find(n=>n.id===world.spawn)!;
  let p={x:center.x,z:center.z};
  const visible=(q:Point,r:number)=>gap(p,q)<17+r;
  life.update(1,false,visible);
  const tracked=life.group.children.filter(a=>a.visible&&gap(p,a.position)<8).map(a=>({a,start:a.position.clone()}));
  expect(tracked.length).toBeGreaterThan(1);
  for(let i=1;i<=120;i++){
   p={x:center.x+3*Math.sin(i/40),z:center.z+3*Math.cos(i/40)};
   life.update(1+i*.4,false,visible);
   for(const {a,start} of tracked){
    expect(a.visible).toBe(true);expect(a.position.distanceTo(start)).toBeLessThan(4);
   }
  }
 }finally{life.dispose();material.dispose();}
});
