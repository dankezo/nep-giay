import type {World} from './contract';
import {groundCoordinates} from './site-layout';

type Role='guard'|'visitor'|'photographer'|'companion';
// Local +Z points towards the street. Keep the through corridor and ceremonial axis clear.
const forecourts:Record<string,readonly [Role,number,number,number][]>={
 'hoa-lo':[['guard',-.55,.26,.20],['visitor',.45,.76,2.85]],
 'lich-su':[['guard',-.55,.26,.35],['visitor',.43,.68,3.30]],
 'my-thuat':[['guard',.56,.24,-.25],['visitor',-.44,.64,2.93]],
 'doan-mon':[['guard',-.54,.25,.20],['visitor',.46,.67,3.37]],
 'van-mieu':[['visitor',.38,.47,3.24]],
 'ba-dinh':[['visitor',.43,.79,3.22]],
 'nha-hat-lon':[['photographer',-.48,.84,0],['companion',-.43,.32,0]],
 'nha-tho-lon':[['photographer',.52,.86,0],['companion',.47,.36,0]],
};
export function landmarkVisitors(world:World){
 return (world.sites??[]).flatMap(site=>{
  const items=(forecourts[site.id]??[]).map(([role,side,depth,yaw])=>({
   ...groundCoordinates(site,side*site.halfWidth,site.halfDepth+depth*site.apron),
   role,site:site.id,angle:site.angle+yaw,radius:.19
  }));
  const camera=items.find(p=>p.role==='photographer'),subject=items.find(p=>p.role==='companion');
  if(camera&&subject){camera.angle=Math.atan2(subject.x-camera.x,subject.z-camera.z);subject.angle=camera.angle+Math.PI;}
  return items;
 });
}
