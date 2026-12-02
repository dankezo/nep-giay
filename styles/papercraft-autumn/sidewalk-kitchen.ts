import {Matrix4,Vector3,type BufferGeometry} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Card,skin} from './paper';
import {streetCustomer} from './pieces';

// The stall, tables, food and diners share a batch and a reserved rectangular bay.
export function sidewalkKitchen(noodles:boolean){
 const card=new Card();
 const stripe=noodles?'#3f776b':'#8e493b';
 card.box(0,.023,0,2.64,.055,1.51,'#bdb5a4',skin.brick);
 const counterX=-.84;
 card.box(counterX,.31,-.24,.75,.53,.63,noodles?'#788e86':'#a87951',skin.wood);
 for(const side of [-1,1])card.box(counterX+side*.33,.71,-.47,.033,.96,.034,'#687369');
 for(let i=0;i<6;i++)card.box(counterX+(i-2.5)*.155,1.19,-.16,.155,.041,.83,i%2?'#ece4c9':stripe,skin.cloth,.13);
 card.box(counterX,1.10,.243,.92,.158,.046,stripe,skin.wood);
 if(noodles){
  card.cyl(counterX-.10,.64,-.19,.18,.16,.17,'#869791',12);
  card.cyl(counterX-.10,.729,-.19,.15,.15,.008,'#957546',12);
  for(let i=0;i<4;i++)card.cyl(counterX+.18,.61+.027*i,-.20,.078,.051,.043,'#e3e2d4',9);
 }else{
  card.cyl(counterX,.73,-.19,.20,.21,.25,'#89968b',12);
  card.cyl(counterX,.87,-.19,.20,.19,.036,'#b5bcae',12);
  card.box(counterX,.71,.045,.022,.065,.086,'#524e42');
 }
 const guests:BufferGeometry[]=[];
 const customer=streetCustomer('order');
 customer.rotateY(Math.PI-.12).scale(.86,.86,.86).translate(counterX,.05,.41);
 guests.push(customer);
 const table=(x:number,z:number)=>{
  card.box(x,.345,z,.55,.042,.46,noodles?'#aa7354':'#527968',skin.wood);
  for(const a of [-1,1])for(const b of [-1,1])card.box(x+a*.21,.18,z+b*.17,.031,.30,.031,'#53665a');
  for(const side of [-1,1]){
   const xx=x+side*.14;
   if(noodles){
    card.cyl(xx,.395,z,.078,.043,.061,'#e5e2cf',10);card.cyl(xx,.428,z,.068,.067,.007,'#b88d58',10);
    card.leaf(xx,.437,z,.045,.044,'#759154',.6,1.03);
    card.beam([xx+.083,.37,z-.079],[xx+.088,.39,z+.09],.01,'#875d41');
   }else{
    card.cyl(xx,.424,z,.043,.038,.109,'#d0a047',10);card.cyl(xx,.485,z,.045,.044,.015,'#eee9cf',10);
    card.box(xx+.047,.425,z,.018,.053,.019,'#ddc99d');
   }
  }
 };
 for(const [i,x] of [-.08,.81].entries()){
  table(x,-.03);
  for(const side of i===0?[1]:[-1,1]){
   const guest=streetCustomer(i===0?'rice':'roll');
   const transform=new Matrix4().makeRotationY(side>0?Math.PI:0).scale(new Vector3(.87,.87,.87));
   transform.setPosition(x,.05,side*.43-.03);guest.applyMatrix4(transform);guests.push(guest);
  }
 }
 const surface=card.geometry();
 // Animated visitors and static card models carry different auxiliary attributes.
 const parts=[surface,...guests];
 for(const part of parts)for(const name of Object.keys(part.attributes))if(!['position','normal','uv','color'].includes(name))part.deleteAttribute(name);
 const geometry=mergeGeometries(parts)!;
 for(const part of parts)part.dispose();
 return geometry;
}
