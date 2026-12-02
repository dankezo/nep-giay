import {Card,skin} from './paper';
import {portrait,jacketPrint} from './figure-print';

export type VisitorRole='guard'|'photographer'|'companion'|'visitor'|'owner';
export const flashSocket={x:.066,y:.846,z:.231};
export function visitingFigure(role:VisitorRole){
 const m=new Card(),guard=role==='guard',posing=role==='companion',shooting=role==='photographer';
 const coat=guard?'#607a88':posing?'#984d55':shooting?'#647d68':'#a8794b',face='#ce9874';
 const pants=guard?'#3a4954':posing?'#e2cfa9':'#575956';
 for(const s of [-1,1]){
  const x=.066*s,z=posing?s*.039:0;
  m.beam([x,.43,0],[x*1.22,.068,z],.088,pants);
  m.box(x*1.22,.036,z+.024,.094,.064,.152,guard?'#353839':'#6b5240');
 }
 m.cyl(0,.535,0,.145,.117,.273,coat,10,.72);
 if(posing){m.cyl(0,.361,0,.115,.171,.245,coat,10,.68);m.leaf(.10,.41,.078,.033,.092,'#e3ad8f',.43,.1);}
 jacketPrint(m,.572,.099,.117,coat,posing?'scarf':guard?'pocket':'lapel');
 m.cyl(0,.69,0,.046,.047,.092,face,9);
 portrait(m,0,.796,.006,.104,.121,.088,face,guard?'crop':posing?'bun':shooting?'fringe':'bob');
 if(guard){
  m.cyl(0,.909,-.012,.115,.103,.057,'#384f60',12);
  m.box(0,.892,.078,.157,.019,.102,'#364954');
  m.box(-.071,.592,.094,.042,.048,.009,'#e7d8ab');
  m.box(.087,.486,.095,.034,.061,.024,'#3c4946');
 }else if(!posing){
  m.box(0,.515,-.112,.205,.218,.092,shooting?'#aa7850':'#798a7a',skin.cloth);
  for(const s of [-1,1])m.beam([s*.081,.664,0],[s*.095,.482,.090],.019,'#685747');
 }
 for(const s of [-1,1]){
  const elbow:[number,number,number]=[s*.168,shooting?.594:.473,.058];
  const hand:[number,number,number]=shooting?[s*.088,.756,.156]:guard?[s*.067,.460,.12]:posing?[s*.10,s>0?.70:.48,.12]:role==='owner'?[s*.145,.39,.10]:[s*.092,.53,.17];
  m.beam([s*.126,.642,0],elbow,.073,coat);m.beam(elbow,hand,.048,face);
  m.box(...hand,.052,.047,.049,face);
 }
 if(shooting){
  m.box(0,.778,.160,.192,.109,.093,'#384441');
  m.box(0,.821,.164,.197,.023,.097,'#b3afa1');
  m.box(.066,.844,.181,.044,.034,.037,'#e5e3c8');
  m.beam([-.018,.773,.184],[-.018,.773,.24],.084,'#505755');
  m.box(-.018,.773,.246,.056,.057,.01,'#739495');
 }else if(role==='visitor'){
  for(const s of [-1,1]){
   m.box(s*.066,.536,.167,.132,.013,.148,'#e7dec3',0,.48,0,s*.12);
   m.box(s*.062,.549,.176,.07,.012,.062,s>0?'#99aaa0':'#b78565',0,.48);
  }
 }
 return m;
}

export function acousticGuitar(){
 const m=new Card();
 const outline:[number,number][]=[[-.24,0],[-.23,-.075],[-.16,-.103],[-.09,-.092],[-.03,-.046],[.029,-.063],[.085,-.046],[.104,-.007],[.086,.048],[.03,.069],[-.03,.049],[-.088,.096],[-.165,.10],[-.221,.068]];
 m.cut(outline,0,0,0,.049,'#805335');
 m.cut(outline.map(([x,y])=>[x*.97,y*.94]),0,0,.05,.009,'#cf985c');
 m.cut(Array.from({length:12},(_,i)=>[-.045+.035*Math.cos(i*Math.PI/6),.035*Math.sin(i*Math.PI/6)] as [number,number]),0,0,.061,.005,'#4a3e32');
 m.box(.181,.004,.031,.217,.035,.029,'#76543c',skin.wood);
 m.box(.304,.004,.032,.067,.049,.031,'#b68a59');
 for(const s of [-1,1])for(let k=0;k<3;k++)m.box(.282+k*.021,s*.031,.034,.012,.014,.015,'#a5a290');
 m.box(-.151,.001,.060,.027,.054,.012,'#795239');
 for(const y of [-.009,0,.009])m.beam([-.153,y,.07],[.315,y,.057],.0029,'#efddbc');
 return m;
}
