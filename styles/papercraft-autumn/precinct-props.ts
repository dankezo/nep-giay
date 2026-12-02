import {Card,skin} from './paper';

export const precinctPropKeys=['precinct-brick','precinct-cloister','precinct-wicket','precinct-prison','precinct-market','precinct-workshop','precinct-river'] as const;

// These modules are repeated along the sides and backs of the public parcels.
// Their local +z is the street face, like the townhouses.
export function precinctProp(key:typeof precinctPropKeys[number]){
 const m=new Card(),post=(x:number,height:number,color:string)=>{
  m.box(x,height/2,0,.15,height,.21,color,skin.brick);
  m.box(x,height+.035,0,.19,.07,.25,'#aa9782',skin.brick);
 };
 if(key==='precinct-market'||key==='precinct-workshop'){
  const market=key==='precinct-market';
  m.box(0,.045,0,1.66,.09,.89,'#9c9484',skin.brick);
  m.box(0,.62,-.36,1.58,1.16,.12,market?'#d8c09c':'#beaf93',skin.plaster);
  for(const x of [-.71,.71]){
   m.box(x,.60,.34,.072,1.15,.074,'#625c4e',skin.wood);
   m.beam([x,.97,.34],[x,1.17,.12],.049,'#756e5c');
  }
  for(const sign of [-1,1])m.box(0,1.29,sign*.24,1.78,.064,.54,market?'#a05d46':'#798782',market?skin.tile:skin.wood,sign*.31);
  m.box(0,.37,.11,1.42,.065,.39,'#876745',skin.wood);
  for(let i=-2;i<=2;i++){
   const x=i*.255;
   m.box(x,.26,-.10,.21,.31,.30,'#a77c52',skin.wood);
   if(market){
    m.cyl(x,.47,.11,.090,.076,.16,i%2?'#b97047':'#85945e',9);
    m.box(x,1.08,.357,.235,.155,.042,i%2?'#ddd3ab':'#847b5f',skin.cloth);
   }else m.box(x,.57,.09,.109,.32,.16,i%2?'#6c8275':'#aa8466',skin.wood);
  }
  return m;
 }
 if(key==='precinct-river'){
  for(const x of [-.84,0,.84]){
   m.cyl(x,.34,0,.047,.061,.68,'#80705c',8);
   m.cyl(x,.65,0,.055,.054,.043,'#ad966e',8);
  }
  for(const h of [.27,.50])m.box(0,h,0,1.70,.043,.049,'#9a895e',skin.wood);
  return m;
 }
 const iron=key==='precinct-wicket',prison=key==='precinct-prison',cloister=key==='precinct-cloister';
 const coat=iron?'#c7b5a1':prison?'#c19b52':cloister?'#c4ae89':'#ac8570',h=iron?.24:prison?1.35:cloister?.85:.56;
 m.box(0,h/2,0,1.65,h,.17,coat,skin.brick);
 m.box(0,.074,.006,1.67,.145,.205,iron?'#96988a':'#9b8b73',skin.brick);
 if(iron){
  for(const z of [.30,.70])m.box(0,z,0,1.66,.032,.048,'#50645c');
  for(let i=-6;i<=6;i++)m.box(i*.12,.51,0,.024,.54,.024,'#50645c');
 }else{
  m.box(0,h+.025,0,1.70,.065,.215,prison?'#807563':'#a8876b',skin.brick);
  if(cloister)for(const sign of [-1,1])m.box(0,h+.09,sign*.058,1.71,.032,.142,'#9e634c',skin.tile,sign*.33);
 }
 for(const side of [-1,1])post(side*.797,iron?.79:h+.11,coat);
 return m;
}
