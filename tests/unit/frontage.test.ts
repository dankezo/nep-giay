import {describe,expect,it} from 'vitest';
import raw from '../../data/world.json';
import {composeDistricts,localCoordinates} from '../../render/site-layout';
import {Streets} from '../../core/navigation';

const world=composeDistricts(raw),streets=new Streets(world);
const site=(id:string)=>world.sites!.find(s=>s.id===id)!;
describe('Quan hệ giữa phố, sân và cổng',()=>{
 for(const [id,road] of [['lich-su','Phố Phạm Ngũ Lão'],['pho-duong-tau','Phố Trần Phú']]){
  it(id+' có đường chạy xuyên và điểm dấu riêng trên lề',()=>{
   const s=site(id),access=world.edges.find(e=>e.b===s.arrival&&e.crossing==='access')!;
   const curb=streets.at(s.arrival),junction=streets.at(access.a);
   const continuations=world.edges.filter(e=>e.name===road&&(e.a===junction.id||e.b===junction.id));
   expect(continuations).toHaveLength(2);
   expect(Math.hypot(curb.x-junction.x,curb.z-junction.z)).toBeGreaterThan(1.85);
   expect(access.meters).toBeGreaterThan(4);
   expect(streets.surface.isSidewalk(curb)).toBe(true);
   expect(localCoordinates(s,curb).z).toBeGreaterThan(s.halfDepth);
  });
 }
 it('cổng Lăng mở về đông, Văn Miếu và Đoan Môn mở về nam',()=>{
  expect(Math.sin(site('ba-dinh').angle)).toBeGreaterThan(.95);
  for(const id of ['van-mieu','doan-mon'])expect(Math.cos(site(id).angle)).toBeGreaterThan(.96);
 });
 it('giữ phương chợ Đồng Xuân tới Ô Quan Chưởng',()=>{
  const source=raw.landmarks.find(s=>s.id==='dong-xuan')!,other=raw.landmarks.find(s=>s.id==='o-quan-chuong')!;
  const market=site('dong-xuan'),gate=site('o-quan-chuong');
  const surveyed=Math.atan2(other.z-source.z,other.x-source.x);
  expect(Math.abs(Math.atan2(gate.z-market.z,gate.x-market.x)-surveyed)).toBeLessThan(.08);
  for(const name of ['Phố Cầu Đông','Phố Hàng Khoai','Phố Nguyễn Thiện Thuật'])expect(world.edges.some(e=>e.name===name)).toBe(true);
 });
});
