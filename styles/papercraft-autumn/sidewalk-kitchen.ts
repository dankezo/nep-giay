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
 return withGuests(card,guests);
}

// Lakeside tea fits a narrower apron. The two customers sit at an angle facing the lake.
export function sidewalkTea(shaded:boolean){
 const card=new Card(),guests:BufferGeometry[]=[];
 const blue=shaded?'#45766c':'#386b79',silver='#b0bdb9';
 // A small pad meets the edge of the pavement and keeps the stool feet on level ground.
 for(let row=0;row<2;row++)for(let col=0;col<3;col++)
  card.box((col-1)*.60,.015,(row-.5)*.59,.597,.035,.587,(row+col)%2?'#a8afa7':'#b2b7ac',skin.plaster);
 if(shaded){
  const x=-.38,z=-.08,edge=1.13,top=1.36,r=.51;
  card.cyl(x,.64,z,.019,.019,1.25,'#827b66',7);
  card.cyl(x,(edge+top)/2,z,.025,r,top-edge,'#9d6251',8);
  card.cyl(x,edge-.021,z,r,.49,.042,'#ddbf93',8);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   card.beam([x,top+.008,z],[x+r*Math.sin(a),edge+.006,z+r*Math.cos(a)],.011,'#d3ad84');
  }
  guests.push(streetCustomer('tea-seller').rotateY(.24).scale(.82,.82,.82).translate(-.65,.027,-.50));
 }
 card.box(-.55,.23,-.15,.57,.39,.43,'#70867c',skin.wood);
 card.box(-.55,.44,-.15,.61,.043,.46,'#9caaa3');
 card.box(-.55,.27,.079,.52,.15,.026,blue);
 // Vacuum flask with a ribbed jade sleeve, and a kettle with a raised handle.
 card.cyl(-.73,.63,-.19,.068,.078,.32,'#678a74',10);
 for(const y of [.51,.55,.59,.63,.67])card.cyl(-.73,y,-.19,.08,.08,.013,'#92a896',10);
 card.cyl(-.73,.805,-.19,.069,.063,.036,silver,10);
 card.cyl(-.46,.54,-.17,.10,.085,.13,silver,12);
 card.cyl(-.46,.616,-.17,.089,.078,.025,'#87988e',12);
 card.beam([-.40,.53,-.16],[-.32,.61,-.16],.034,silver);
 for(const x of [-.52,-.40])card.beam([x,.60,-.17],[x,.69,-.17],.014,'#596259');
 card.beam([-.52,.69,-.17],[-.40,.69,-.17],.015,'#596259');
 card.box(.25,.265,.12,.69,.046,.36,blue);
 for(const x of [-.03,.53])for(const z of [-.005,.25])card.box(x,.13,z,.036,.25,.036,blue);
 card.cyl(.22,.299,.11,.112,.114,.019,silver,12);
 for(const x of [.04,.36]){
  card.cyl(x,.34,.13,.037,.029,.09,'#b98940',9);card.cyl(x,.388,.13,.038,.038,.009,'#e3c990',9);
  card.box(x+.006,.397,.125,.027,.014,.023,'#dfe7d9');
 }
 for(const [x,z,turn,role] of [[.05,-.26,.32,'tea'],[.65,-.12,-.82,'tea-guest']] as const){
  guests.push(streetCustomer(role).rotateY(turn).scale(.89,.89,.89).translate(x,.033,z));
 }
 return withGuests(card,guests);
}

function withGuests(card:Card,guests:BufferGeometry[]){
 const surface=card.geometry();
 // Animated visitors and static card models carry different auxiliary attributes.
 const parts=[surface,...guests];
 for(const part of parts)for(const name of Object.keys(part.attributes))if(!['position','normal','uv','color'].includes(name))part.deleteAttribute(name);
 const geometry=mergeGeometries(parts)!;
 for(const part of parts)part.dispose();
 return geometry;
}
