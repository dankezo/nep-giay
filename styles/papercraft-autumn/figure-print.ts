import * as T from 'three';
import {Card,shade} from './paper';

type Cut=[number,number][];
export type Haircut='crop'|'bob'|'bun'|'elder'|'fringe';
const volume=new T.SphereGeometry(1,10,7);
const fringes:Record<Haircut,Cut>={
 crop:[[-.91,.42],[-.77,.83],[-.39,1.01],[.38,.99],[.83,.67],[.81,.37],[.37,.48],[.52,.63],[.13,.49],[-.04,.57],[-.52,.38],[-.65,.05],[-.83,.04]],
 bob:[[-.93,-.13],[-.91,.62],[-.54,1.01],[.28,1.02],[.81,.76],[.96,.21],[.87,-.22],[.73,-.12],[.62,.39],[.22,.50],[-.02,.66],[-.44,.40],[-.67,.31],[-.74,-.18]],
 bun:[[-.90,.24],[-.85,.63],[-.43,1.0],[.19,1.04],[.77,.79],[.91,.45],[.83,.10],[.68,.26],[.48,.50],[.19,.65],[-.06,.62],[-.36,.47],[-.63,.39],[-.78,.04]],
 elder:[[-.85,.18],[-.85,.58],[-.50,.88],[-.13,.97],[.48,.91],[.82,.60],[.85,.14],[.70,.12],[.59,.48],[.32,.62],[-.14,.69],[-.56,.54],[-.69,.21]],
 fringe:[[-.88,.19],[-.81,.79],[-.36,1.04],[.33,.99],[.86,.64],[.88,.26],[.58,.46],[.62,.30],[.17,.43],[.18,.27],[-.16,.44],[-.38,.36],[-.47,.51],[-.72,.35],[-.76,.06]]
};
// The large facial planes and locks read at miniature scale. Ink details are cut once into the same mesh.
export function portrait(m:Card,x:number,y:number,z:number,w:number,h:number,d:number,skin:string,style:Haircut,glasses=false){
 const hair=style==='elder'?'#70675b':style==='bun'?'#433531':'#3e3633';
 const plate=(points:Cut,depth:number,color:string,thickness=.047)=>{
  m.cut(points.map(([px,py])=>[px*w,py*h]),x,y,z+depth*d,thickness*d,color);
 };
 m.add(volume,x,y,z,w,h,d,skin);
 // A broad front card keeps the printed expression readable between the side facets.
 plate([[-.83,.42],[-.66,.71],[.25,.79],[.73,.53],[.79,-.09],[.61,-.53],[.22,-.85],[-.16,-.87],[-.64,-.55],[-.80,-.10]],-.24,skin,1.23);
 const cheek=shade(skin,.79);
 plate([[.64,.37],[.77,.24],[.76,-.14],[.56,-.53],[.27,-.76],[.46,-.48],[.60,-.13]],1.00,cheek);
 for(const s of [-1,1]){
  m.add(volume,x+s*w*.88,y-.04*h,z,w*.155,h*.245,d*.23,skin);
  plate([[s*.53,.12],[s*.28,.20],[s*.20,.17],[s*.20,.11],[s*.47,.065]],1.045,hair);
  plate([[s*.41,.00],[s*.32,.025],[s*.29,-.085],[s*.36,-.11],[s*.42,-.064]],1.055,'#39322c');
  plate([[s*.62,-.17],[s*.44,-.19],[s*.45,-.25],[s*.61,-.24]],1.055,'#c88973');
 }
 plate([[-.04,.04],[.02,-.19],[.16,-.22],[.09,-.27],[-.06,-.23]],1.052,shade(skin,.66));
 plate([[-.16,-.41],[.04,-.46],[.22,-.36],[.14,-.47],[.00,-.51],[-.16,-.46]],1.055,'#88584c');
 m.add(volume,x,y+h*.28,z-d*.20,w*1.025,h*.81,d*1.02,hair);
 plate(fringes[style],-.18,hair,1.25);
 plate([[-.72,.56],[-.38,.86],[.10,.94],[-.27,.80],[-.57,.58]],1.083,shade(hair,1.4),.018);
 if(style==='bun')m.add(volume,x+w*.07,y+.28*h,z-d*.92,w*.55,h*.53,d*.49,hair);
 for(const side of [-1,1]){
  m.add(volume,x+side*w*.77,y+.39*h,z,w*.26,h*.43,d*.83,hair);
 }
 if(style==='bob')for(const s of [-1,1])m.add(volume,x+s*w*.82,y-.12*h,z-d*.20,w*.19,h*.51,d*.59,hair);
 if(glasses){
  const brass='#776446';
  for(const s of [-1,1]){
   const cx=x+s*w*.357,cy=y-h*.053,zz=z+d*1.16;
   const rim:[number,number][]=[[-.24,.13],[.20,.13],[.24,.02],[.16,-.15],[-.14,-.15],[-.24,-.07]];
   for(let i=0;i<rim.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length];m.beam([cx+a[0]*w,cy+a[1]*h,zz],[cx+b[0]*w,cy+b[1]*h,zz],w*.051,brass);
   }
  }
  m.box(x,y+h*.008,z+d*1.16,w*.33,h*.039,d*.05,brass);
 }
}

export function jacketPrint(m:Card,y:number,front:number,width:number,cloth:string,detail:'scarf'|'lapel'|'pocket'){
 const cut=(p:Cut,z:number,c:string)=>m.cut(p.map(([x,h])=>[x*width,h*width]),0,y,z,.006,c);
 const shadeCoat=shade(cloth,.76),light=shade(cloth,1.32);
 cut([[-.94,.35],[-.69,.54],[-.24,-.43],[-.41,-.32]],front,light);
 if(detail==='scarf'){
  cut([[-.86,.51],[-.54,.66],[0,.37],[.53,.68],[.83,.56],[.27,.08],[-.08,-.04]],front+.007,'#e3bb7e');
  cut([[-.04,.16],[.20,.24],[.42,-.51],[.23,-.40],[.14,-.52]],front+.014,'#b75c4a');
 }else{
  cut([[-.71,.61],[-.46,.72],[0,.29],[-.20,.05]],front+.007,'#e8d5b4');
  cut([[0,.29],[.43,.71],[.71,.62],[.23,.06]],front+.008,'#cfb89a');
 }
 if(detail==='pocket'){
  cut([[.20,-.20],[.73,-.20],[.68,-.53],[.47,-.65],[.24,-.53]],front+.009,shadeCoat);
  cut([[.18,-.16],[.74,-.16],[.74,-.25],[.18,-.25]],front+.016,light);
 }
}
