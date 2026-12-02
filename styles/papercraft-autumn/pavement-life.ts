import * as T from 'three';
import type {Point,StreetSurface,World} from '../../render/contract';
import {onParcel} from '../../render/site-layout';
import {Card,ink,skin} from './paper';
import {figure} from './pieces';

type Address=Point & {rot:number};
function pubSign(){
 const cv=document.createElement('canvas');cv.width=384;cv.height=112;
 const g=cv.getContext('2d')!;g.fillStyle='#8a4437';g.fillRect(0,0,384,112);g.strokeStyle='#e4bc76';g.lineWidth=3;g.strokeRect(7,7,370,98);
 g.fillStyle='#fff0cb';g.font='bold 64px Georgia';g.textAlign='center';g.fillText('BIA HƠI',192,80);
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map,side:T.DoubleSide});
}
function tables(){
 const c=new Card();
 for(const [i,x] of [-.86,0,.86].entries()){
  const z=i===1?.07:0;
  c.box(x,.31,z,.57,.045,.43,'#8a6e4c',skin.wood);
  for(const s of [-1,1])for(const end of [-1,1])c.box(x+s*.22,.148,z+end*.16,.035,.295,.035,'#59675c');
  c.cyl(x,.346,z,.089,.076,.025,'#d4c5a6',10);
  for(let k=0;k<5;k++)c.cyl(x+.054*Math.cos(k*2),.364,z+.046*Math.sin(k*2),.021,.022,.022,'#b28a49',7);
  for(const s of [-1,1]){
   const xx=x+s*.15;
   c.cyl(xx,.399,z+s*.073,.045,.039,.111,'#c99446',10);
   c.cyl(xx,.46,z+s*.073,.046,.046,.017,'#f4e9c8',10);
   c.box(xx+.05,.40,z+s*.073,.025,.052,.020,'#dcc69c');
   c.box(x,.177,z+s*.39,.28,.051,.25,i===1?'#9a543f':'#426c63');
   for(const k of [-1,1])for(const h of [-1,1])c.box(x+k*.103,.078,z+s*.39+h*.09,.034,.16,.035,'#46665c');
  }
 }
 c.box(-1.24,.61,-.54,.055,1.22,.052,ink.wood);
 return c;
}
const sq=(a:Point,b:Point)=>(a.x-b.x)**2+(a.z-b.z)**2;
export function pavementLife(world:World,surface:StreetSurface,material:T.Material){
 const root=new T.Group(),venues:T.Group[]=[],beer:Address[]=[],anglers:Address[]=[];
 const voices:{head:T.Object3D;kind:'beer'|'fishing'}[]=[];
 const voice=(person:T.Mesh,kind:typeof voices[number]['kind'])=>{
  person.geometry.computeBoundingBox();const head=new T.Object3D();head.position.y=person.geometry.boundingBox!.max.y+.08;person.add(head);voices.push({head,kind});
 };
 const sign=pubSign();
 const geom=(c:Card,g:T.Object3D)=>{const m=new T.Mesh(c.geometry(),material);m.castShadow=true;g.add(m);return m;};
 const place=(a:Address)=>{const g=new T.Group();g.position.set(a.x,.070,a.z);g.rotation.y=a.rot;root.add(g);venues.push(g);return g;};
 const businesses=surface.placements.filter(p=>p.key.startsWith('house'));
 for(const lot of surface.placements.filter(p=>p.key==='eatery-beer')){
  const g=place(lot),head=new T.Object3D();g.scale.setScalar(lot.size);head.position.set(.81,.64,.40);
  g.add(head);voices.push({head,kind:'beer'});beer.push(lot);
 }
 for(const district of world.layoutVersion?[]:['hang-dao','dong-xuan']){
  const site=world.landmarks.find(l=>l.id===district);if(!site)continue;
  const foodFront=(key:string)=>['house2','house11','house16','house22'].includes(key);
  const facades=businesses.filter(p=>sq(p,site)<240&&foodFront(p.key)).sort((a,b)=>sq(a,site)-sq(b,site));
  for(const h of facades){
   const sx=Math.sin(h.rot),cz=Math.cos(h.rot),depth=h.size*1.02+.72;
   const a={x:h.x+sx*depth,z:h.z+cz*depth,rot:h.rot};
   if(beer.some(b=>sq(b,a)<45)||world.sites?.some(s=>onParcel(s,a,.7,true))||surface.gardenScenes?.some(s=>sq(s,a)<(s.radius+1.55)**2))continue;
   const fits=[-1.05,0,1.05].every(side=>{
    const q={x:a.x+cz*side,z:a.z-sx*side};
    return !surface.isWater(q)&&!businesses.some(b=>sq(q,b)<(.85*b.size+.28)**2)&&!surface.placements.some(p=>(p.key.startsWith('stall')||p.key.startsWith('guest-')||p.key.startsWith('silk')||p.key.startsWith('tree')||p.key==='bench'||p.key==='cart')&&sq(p,q)<(.53+.33*p.size)**2);
   });
   if(!fits)continue;
   const g=place(a);beer.push(a);geom(tables(),g);
   for(const [i,x] of [-.86,0,.86].entries())for(const s of i===1?[-1]:[-1,1]){
    const guest=geom(figure(i%2?1:4),g);guest.scale.setScalar(.78);guest.rotation.y=s===1?Math.PI:0;guest.position.set(x,.014,s*.4+(i===1?.07:0));voice(guest,'beer');
   }
   const board=new T.Mesh(new T.PlaneGeometry(.85,.249),sign);g.add(board);board.position.set(-1.24,1.23,-.54);break;
  }
 }
 const fishGroups:{group:T.Group;fish:T.Mesh[];bob:T.Mesh}[]=[];
 for(const [id,near] of [['hoan-kiem','thap-rua'],['ho-tay','tran-quoc']]){
  const lake=world.waters.find(w=>w.id===id),spot=world.landmarks.find(l=>l.id===near);if(!lake||!spot)continue;
  const gate=world.nodes.find(n=>n.id===spot.arrival)!;
  const candidates=lake.points.map((q,i)=>({q,b:lake.points[(i+1)%lake.points.length]})).sort((a,b)=>sq(a.q,gate)-sq(b.q,gate));
  for(const {q,b} of candidates){
   const dx=b.x-q.x,dz=b.z-q.z,len=Math.hypot(dx,dz);if(len<.1)continue;
   let fx=-dz/len,fz=dx/len;if(!surface.isWater({x:q.x+fx*.45,z:q.z+fz*.45})){fx=-fx;fz=-fz;}
   const a={x:q.x-fx*.42,z:q.z-fz*.42,rot:Math.atan2(fx,fz)};
   if(surface.isWater(a)||!surface.isWater({x:q.x+fx*1.65,z:q.z+fz*1.65})||surface.fixtures.some(p=>sq(p,a)<.64)||world.sites?.some(s=>onParcel(s,a)))continue;
   const g=place(a);anglers.push(a);const seat=geom(figure(1),g);seat.scale.setScalar(.88);voice(seat,'fishing');
   const c=new Card();c.box(0,.205,0,.34,.045,.30,'#816345',skin.wood);
   for(const x of [-.13,.13])for(const z of [-.11,.11])c.box(x,.1,z,.03,.20,.03,ink.wood);
   c.beam([.14,.43,.19],[.24,1.03,.87],.025,'#af8b53');c.beam([.24,1.03,.87],[.30,1.14,1.63],.014,'#b89561');
   c.beam([.30,1.14,1.63],[.3,-.01,1.76],.006,'#a8aa90');c.cyl(-.3,.12,0,.11,.087,.23,'#769299',11);geom(c,g);
   const float=new Card();float.cyl(0,0,0,.03,.028,.065,'#b95038',8);const bob=geom(float,g);
   const body=new Card();body.cyl(0,0,0,.065,.072,.086,'#887b4e',9,2.35);body.cut([[-.065,-.025],[.069,-.018],[0,.075]],0,-.022,-.145,.025,'#9a8754');body.box(0,.042,.07,.024,.014,.034,'#aa9a69');
   const fish=Array.from({length:4},()=>geom(body,g));fishGroups.push({group:g,fish,bob});break;
  }
 }
 function update(t:number,inView:(p:Point,r:number)=>boolean){
  venues.forEach(g=>g.visible=inView(g.position,3));
  for(const {group,fish,bob} of fishGroups){if(!group.visible)continue;
   bob.position.set(.3,-.025+.012*Math.sin(t*1.7),1.76);
   fish.forEach((f,i)=>{const a=t*.49+i*.62;f.position.set(.80*Math.sin(a)+i*.16,-.014+.008*Math.sin(a*3),1.93+.33*Math.cos(a)+.13*i);f.rotation.y=Math.atan2(.80*Math.cos(a),-.33*Math.sin(a));});
  }
 }
 return {root,update,voices,beer,anglers,dispose(){sign.map?.dispose();sign.dispose();}};
}
