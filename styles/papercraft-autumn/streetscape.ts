import type {Point,World,StreetSurface} from '../../render/contract';
import {Card,ink} from './paper';
export type {Placement} from '../../render/settlement';

export function streetLots(world:World,street:StreetSurface){
 const lots=street.placements,spawn=world.nodes.find(n=>n.id===world.spawn)!,dao=world.sites?.find(s=>s.id==='hang-dao');

  const wires=new Card();
  if(spawn){const a={x:-10.75,z:-4.2},b={x:-8.85,z:6.3};
   for(const p of [a,b])wires.beam([p.x,.05,p.z],[p.x,3.08,p.z],.057,ink.wood);
   for(let i=0;i<2;i++){let prior=[a.x,2.85+i*.13,a.z] as [number,number,number];for(let j=1;j<=7;j++){const t=j/7;
    const q:[number,number,number]=[a.x+(b.x-a.x)*t,2.85+i*.13-.34*Math.sin(Math.PI*t),a.z+(b.z-a.z)*t];wires.beam(prior,q,.015,ink.deep);prior=q;}}
  }
  if(dao){
   const gate=world.nodes.find(n=>n.id===dao.arrival)!;
   const post=(d:number)=>({x:gate.x+.315*d+3.05*.949,z:gate.z+.949*d-3.05*.315});
   for(const k of [-8,-1,6]){const p=post(k);wires.beam([p.x,.08,p.z],[p.x,3.35,p.z],.064,ink.wood);
    wires.box(p.x,3.09,p.z,.60,.058,.062,ink.wood);for(const dx of [-.19,.18])wires.cyl(p.x+dx,3.17,p.z,.045,.052,.093,'#b5a68b',6);}
   for(const k of [-8,-1])for(const dx of [-.19,.18]){
    const a=post(k),b=post(k+7);let previous:[number,number,number]=[a.x+dx,3.18,a.z];
    for(let j=1;j<=10;j++){const t=j/10,next:[number,number,number]=[a.x+(b.x-a.x)*t+dx,3.18-.38*Math.sin(t*Math.PI),a.z+(b.z-a.z)*t];
     wires.beam(previous,next,.013,ink.deep);previous=next;}
   }
  }
  const geometry=wires.geometry();
  return (center:Point)=>({items:lots.filter(p=>p.key.startsWith('person')||Math.abs(p.x-center.x)<19&&Math.abs(p.z-center.z)<19),wires:geometry});
}
