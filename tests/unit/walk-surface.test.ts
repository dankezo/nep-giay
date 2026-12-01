import {expect,it} from 'vitest';
import {Streets,Walker} from '../../core/navigation';
import type {Point,World} from '../../render/contract';
import world from '../../data/world.json';
const block:World={spawn:'a',nodes:[{id:'a',x:0,z:0},{id:'b',x:12,z:0},{id:'c',x:12,z:12}],
 edges:[{a:'a',b:'b',meters:120},{a:'b',b:'c',meters:120}],landmarks:[],waters:[]};
it('keeps the actual lateral offset and walks around corners to the clicked position',()=>{
 const streets=new Streets(block),walker=new Walker(streets,'a');
 walker.advance(1.1,{x:0,z:1});expect(walker.pos.z).toBeCloseTo(1.1);
 const goal:Point={x:12.75,z:10.3};const steps=walker.planToPoint(goal);
 expect(steps.length).toBeGreaterThan(1);
 for(let i=0;steps.length&&i<500;i++){
  walker.advanceWaypoints(.1,steps);expect(streets.surface.contains(walker.pos)).toBe(true);
 }
 expect(walker.pos.x).toBeCloseTo(goal.x);expect(walker.pos.z).toBeCloseTo(goal.z);
});
it('rejects lake clicks and holds the waterfront when walking toward open water',()=>{
 const streets=new Streets(world),w=new Walker(streets,world.spawn),tower=world.landmarks[0];
 expect(w.planToPoint(tower)).toEqual([]);w.advance(8,{x:1,z:0});
 expect(streets.surface.contains(w.pos)).toBe(true);expect(w.pos.x).toBeLessThan(-2);
});
it('treats the lakeside bench as a solid furnishing',()=>{
 const s=new Streets(world).surface,q=s.fixtures.find(p=>p.key==='bench')!;
 expect(s.contains(q)).toBe(false);const start={x:q.x-.95,z:q.z};expect(s.contains(start)).toBe(true);
 const p=s.move(start,{x:1.25,z:0});expect(Math.hypot(p.x-q.x,p.z-q.z)).toBeGreaterThanOrEqual(q.radius-1e-6);
});
