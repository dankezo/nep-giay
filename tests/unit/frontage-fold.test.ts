import {expect,it} from 'vitest';
import {advanceFrontage,foldBreadth,frontageGroups,type Frontage} from '../../styles/papercraft-autumn/street-fold';

const lot=(key:string,x:number,z:number)=>({key,x,z,rot:0,size:1});
const near={x:0,z:0},far={x:23,z:0};
const fresh=():Frontage=>({x:0,z:0,opening:0,velocity:0,target:0});

it('assigns adjacent houses, trees and dining props to a stable shared fold',()=>{
 const house=lot('house3',0,0),tree=lot('tree4',2.4,.4),food=lot('eatery-tea',-.5,1.2),next=lot('house1',7,0);
 const group=frontageGroups([tree,food,next,house],far);
 expect(group.get(tree)).toBe(group.get(house));
 expect(group.get(food)).toBe(group.get(house));
 expect(group.get(next)).not.toBe(group.get(house));
 expect(group.get(tree)?.opening).toBe(0);
 expect(frontageGroups([next,house,food,tree],near).get(tree)).toMatchObject({x:0,z:0,opening:1});
});

it('keeps motion continuous when reversing, crossing the deadband or changing frame rate',()=>{
 const g=fresh(),fast=fresh();
 for(let i=0;i<15;i++)advanceFrontage(g,near,1/30);
 for(let i=0;i<60;i++)advanceFrontage(fast,near,1/120);
 expect(g.opening).toBeCloseTo(fast.opening,10);
 const previous=g.opening;
 advanceFrontage(g,far,1/120);
 expect(Math.abs(g.opening-previous)).toBeLessThan(.02);
 expect(g.target).toBe(0);
 advanceFrontage(g,{x:17,z:0},1/60);expect(g.target).toBe(0);
 for(let i=0;i<160;i++)advanceFrontage(g,far,1/60);
 expect(g.opening).toBe(0);
 advanceFrontage(g,near,1/120);
 expect(foldBreadth(g.opening)).toBeLessThan(.001);
 for(let i=0;i<160;i++)advanceFrontage(g,near,1/60);
 expect([g.opening,foldBreadth(g.opening)]).toEqual([1,1]);
});
