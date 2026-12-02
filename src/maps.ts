import {civicGrounds} from '../render/civic-grounds';
import type {World,Point,Lang,Fact,StreetSurface} from '../render/contract';
import {groundCoordinates,jadeAxis} from '../render/site-layout';
import {escape} from './art';

const symbols:Record<string,string>={
 tower:'M-6 5H6M-5 3h10L3 1v-3H1v-3h-2v3h-2v3z',
 temple:'M-7 -1q5 0 7-5 2 5 7 5H-7m2 2h10m-9 0v4m3-4v4m3-4v4m3-4v4M-6 6H6',
 church:'M-6 5V-3l2-4 2 4v3l2-2 2 2v-3l2-4 2 4v8zm5 0V2h2v3',
 hall:'M-7 -2l7-4 7 4zM-5 0v4m3-4v4m4-4v4m3-4v4M-7 6H7',
 train:'M-5 1v-6h10v6l-2 2h-6zM-4 -2h8M-2 3l-3 4m7-4 3 4',
 market:'M-6 5V0m12 5V0M-7 0l2-5H5l2 5zM-4 5h8',
 bridge:'M-8 3H8M-7 2l4-6 4 6 4-6 3 6M-5 4v2m10-2v2'};
const iconKinds:Record<string,string>={'thap-rua':'tower','cot-co':'tower','tran-quoc':'tower','nha-tho-lon':'church','long-bien':'bridge','pho-duong-tau':'train','dong-xuan':'market','hang-dao':'market','ba-dinh':'hall','lich-su':'hall','my-thuat':'hall','nha-hat-lon':'hall','hoa-lo':'hall'};
const waterOutlines=new WeakMap<World,string>();
type MapRoad={a:Point;b:Point};
const streetLines=new WeakMap<World,MapRoad[]>();
function mapRoads(world:World){
 let lines=streetLines.get(world);
 if(!lines){
  const nodes=new Map(world.nodes.map(n=>[n.id,n]));
  lines=world.edges.filter(e=>e.crossing!=='access').map(e=>({a:nodes.get(e.a)!,b:nodes.get(e.b)!}));
  streetLines.set(world,lines);
 }
 return lines;
}
function waterPaths(world:World){
 let value=waterOutlines.get(world);
 if(value===undefined){const ring=(ps:Point[])=>'M'+ps.map(p=>p.x+','+p.z).join('L')+'Z';
  value=world.waters.map(w=>'<path fill-rule="evenodd" d="'+ring(w.points)+(w.holes??[]).map(ring).join('')+'"/>').join('');
  waterOutlines.set(world,value);
 }return value;
}
export function mapPicture(world:World,player:Point,selected:string,visited:Set<string>,facts:Map<string,Fact>,lang:Lang,small=false,guide:Point[]=[],surface?:StreetSurface){
 const landmarks=world.landmarks;
 const extent=small?[]:[...world.nodes,...landmarks];
 const xs=extent.map(p=>p.x),zs=extent.map(p=>p.z);
 const minX=small?player.x-11:Math.min(...xs,player.x)-8,maxX=small?player.x+11:Math.max(...xs,player.x)+8;
 const minZ=small?player.z-8:Math.min(...zs,player.z)-8,maxZ=small?player.z+8:Math.max(...zs,player.z)+8;
 const width=small?150:640,height=small?104:430,sc=Math.min(width/(maxX-minX),height/(maxZ-minZ));
 const x=(v:number)=>+((v-(maxX+minX)/2)*sc+width/2).toFixed(2),z=(v:number)=>+((v-(maxZ+minZ)/2)*sc+height/2).toFixed(2);
 const vertices=(p:Point[])=>p.map(v=>x(v.x)+','+z(v.z)).join(' ');
 const path=(p:Point[])=>p.map((q,i)=>(i?'L':'M')+x(q.x)+' '+z(q.z)).join('');
 const visible=(a:Point,b=a)=>Math.min(a.x,b.x)<maxX+4&&Math.max(a.x,b.x)>minX-4&&Math.min(a.z,b.z)<maxZ+4&&Math.max(a.z,b.z)>minZ-4;
 const waters='<g transform="translate('+x(0)+' '+z(0)+') scale('+sc+')" fill="#9cbcb0" stroke="#759e91" stroke-width="'+(.6/sc)+'">'+waterPaths(world)+'</g>';
 const roads=mapRoads(world).filter(e=>visible(e.a,e.b)).map(e=>path([e.a,e.b])).join('');
 const lanes=surface?.alleys.filter(a=>visible(a.a,a.b)).map(a=>path([a.a,a.b])).join('')??'';
 const buildings=small?(surface?.placements??[]).filter(o=>o.key.startsWith('house')&&visible(o)).map(o=>'<rect x="-4" y="-5" width="8" height="10" transform="translate('+x(o.x)+' '+z(o.z)+') rotate('+(-o.rot*180/Math.PI)+') scale('+(o.size*sc/5.5)+')" fill="#cfbb96" stroke="#b5a588" stroke-width=".45"/>').join(''):'';
 const greens=civicGrounds(world).map(g=>'<polygon points="'+vertices(g.corners)+'" fill="'+(g.id==='ba-dinh'?'#adbd91':'#bbc5a1')+'"/>').join('');
 const plots=(world.sites??[]).filter(s=>visible(s)).map(s=>{const w=s.halfWidth,d=s.halfDepth;
  return '<polygon points="'+vertices([[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>groundCoordinates(s,u,v)))+'" fill="'+(s.kind==='island'||s.kind==='shore'?'#93a071':'#c99f73')+'" stroke="#998966" stroke-width=".5"/>';
 }).join('');
 const crossing=jadeAxis(world);
 const bridge=crossing?'<path d="'+path([crossing.bank,crossing.gate])+'" stroke="#ad4931" stroke-width="'+(small?3.1:1.7)+'"/>':'';
 const markers=landmarks.filter(l=>visible(l)).map(l=>{
  const active=l.id===selected,color=active?'#9b3829':visited.has(l.id)?'#37634e':'#5c533c';
  const label=escape(facts.get(l.id)?.name[lang]??l.id),scale=small?.55:.83;
  return '<g data-pick="'+l.id+'" '+(small?'':'class="map-pin" role="button" tabindex="0" aria-label="'+label+'"')+' transform="translate('+x(l.x)+' '+z(l.z)+')"><title>'+label+'</title><g transform="scale('+scale+')"><circle r="10" fill="'+(active?'#f8deb3':'#fff4d8')+'" stroke="'+color+'" stroke-width="1.8"/><path d="'+symbols[iconKinds[l.id]??'temple']+'" fill="none" stroke="'+color+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"/></g></g>';
 }).join('');
 const dest=guide.at(-1);
 const off=small&&dest&&!visible(dest);
 const tx=off?x(dest.x)-width/2:0,tz=off?z(dest.z)-height/2:0;
 const factor=off?Math.min((width/2-10)/Math.max(.001,Math.abs(tx)),(height/2-9)/Math.max(.001,Math.abs(tz))):0;
 const edge=off?'<g data-rim transform="translate('+(width/2+tx*factor)+' '+(height/2+tz*factor)+') rotate('+(Math.atan2(tz,tx)*180/Math.PI)+')"><path d="M6 0-4 -4-2 0-4 4Z" fill="#923d28" stroke="#fff0d2" stroke-width="1"/></g>':'';

 return '<svg viewBox="0 0 '+width+' '+height+'" '+(small?'aria-hidden="true"':'role="group"')+'><rect x="-50%" y="-50%" width="200%" height="200%" fill="#eae5cc"/>'+waters+greens+buildings+'<path d="'+roads+'" fill="none" stroke="#c5b89b" stroke-width="'+(small?5:3.4)+'"/><path d="'+roads+'" fill="none" stroke="#fff5dc" stroke-width="'+(small?3:1.8)+'"/><path d="'+lanes+'" fill="none" stroke="#fff3d8" stroke-width="1.2"/>'+plots+bridge+(guide.length?'<path data-trail fill="none" stroke="#a0442d" stroke-width="2" stroke-dasharray="4 2" d="'+path([player,...guide])+'"/>':'')+markers+edge+(dest?'<circle cx="'+x(dest.x)+'" cy="'+z(dest.z)+'" r="2.5" fill="#a3412f"/>':'')+'<circle data-player cx="'+x(player.x)+'" cy="'+z(player.z)+'" r="'+(small?4:5.8)+'" fill="#244f40" stroke="#fff" stroke-width="2"/></svg>';
}
