import {gaitRate,initialGait,plantedFoot} from '../render/gait';
import {civicGrounds} from '../render/civic-grounds';
import type {RideMode,Point,StyleInstance,World,MountOpts} from '../render/contract';
export function mapView(el:HTMLElement,w:World,o:MountOpts,blue:boolean):StyleInstance{
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');el.append(canvas);
 const ctx=canvas.getContext('2d')!,nodes=new Map(w.nodes.map(n=>[n.id,n]));
 const greens=civicGrounds(w);
 let width=1,height=1,dpr=1,zoom=1,hero:Point={...nodes.get(w.spawn)!},center={...hero},guide:Point[]=[],heading=0;
 let timeOfDay='afternoon',shade=0,previous=0,viewFactor=1,ride:RideMode=null,flight=0;
 const marks=new Map<string,string>();let frame=0;
 let gait=initialGait;
 const scale=()=>Math.min(width,height)/(blue?42:30)*zoom*viewFactor;
 const X=(x:number)=>(x-center.x)*scale()+width/2,Z=(z:number)=>(z-center.z)*scale()+height/2;
 const way=(points:Point[])=>{ctx.beginPath();points.forEach((p,i)=>{if(i)ctx.lineTo(X(p.x),Z(p.z));else ctx.moveTo(X(p.x),Z(p.z))})};
 function draw(){
  frame=0;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=blue?'#143d4b':'#dfdfcf';ctx.fillRect(0,0,width,height);
  if(blue){ctx.strokeStyle='#24515e';ctx.lineWidth=.65;const s=scale()*4;ctx.beginPath();for(let i=X(0)%s;i<width;i+=s){ctx.moveTo(i,0);ctx.lineTo(i,height)}for(let i=Z(0)%s;i<height;i+=s){ctx.moveTo(0,i);ctx.lineTo(width,i)}ctx.stroke()}
  for(const wat of w.waters){way(wat.points);ctx.closePath();for(const hole of wat.holes??[]){hole.forEach((q,i)=>{if(i)ctx.lineTo(X(q.x),Z(q.z));else ctx.moveTo(X(q.x),Z(q.z));});ctx.closePath();}ctx.fillStyle=blue?'#285e69':'#9cb9b4';ctx.fill('evenodd');ctx.strokeStyle=blue?'#8bc8bb':'#91a39c';ctx.lineWidth=2;ctx.stroke()}
  for(const green of greens){way(green.corners);ctx.closePath();ctx.fillStyle=blue?'#315958':'#b6c495';ctx.fill();}
  ctx.lineCap='round';for(const s of o.surface.segments){
   ctx.strokeStyle=s.crossing==='jade'?(blue?'#cb8063':'#b56a50'):s.crossing==='iron'?(blue?'#9caeaa':'#88837d'):blue?'#729490':'#e6cfad';
   way([s.a,s.b]);ctx.lineWidth=Math.max(1.6,2*s.radius*scale());ctx.stroke();
  }
  ctx.strokeStyle=blue?'#729490':'#e6cfad';
  for(const lane of o.surface.alleys){way([lane.a,lane.b]);ctx.lineWidth=Math.max(1,2*lane.radius*scale());ctx.stroke()}
  ctx.fillStyle=blue?'#729490':'#e6cfad';for(const c of o.surface.courtyards){ctx.save();ctx.translate(X(c.center.x),Z(c.center.z));ctx.rotate(-(c.angle??0));ctx.fillRect(-c.halfWidth*scale(),-c.halfDepth*scale(),2*c.halfWidth*scale(),2*c.halfDepth*scale());ctx.restore()}
  if(blue){
   ctx.save();ctx.lineWidth=1;ctx.strokeStyle='#adc3aa';ctx.setLineDash([3,6]);
   for(const s of o.surface.segments){way([s.a,s.b]);ctx.stroke()}
   ctx.setLineDash([]);ctx.strokeStyle='#bed6be';ctx.fillStyle='#285364';
   for(const s of w.sites??[]){
    if(s.kind==='bridge')continue;
    const x=X(s.x),z=Z(s.z),w=s.halfWidth*scale(),d=s.halfDepth*scale(),r=w+d+5;
    if(x+r<0||z+r<0||x-r>width||z-r>height)continue;
    ctx.save();ctx.translate(x,z);ctx.rotate(-s.angle);
    ctx.beginPath();
    if(s.id==='thap-rua')ctx.ellipse(0,0,w,d,0,0,Math.PI*2);else ctx.rect(-w,-d,2*w,2*d);
    ctx.fill();ctx.stroke();ctx.clip();
    ctx.strokeStyle='#548082';ctx.beginPath();
    for(let i=-w-2*d;i<w+2*d;i+=9){ctx.moveTo(i,-d);ctx.lineTo(i+2*d,d)}ctx.stroke();
    ctx.restore();
   }
   ctx.restore();
  }
  ctx.lineWidth=1.5;
  for(const l of w.landmarks){const x=X(l.x),z=Z(l.z);if(x< -30||x>width+30||z< -30||z>height+30)continue;
   ctx.fillStyle=marks.get(l.id)==='target'?'#faad60':marks.get(l.id)==='visited'?'#70ba87':blue?'#efdcac':'#897f66';ctx.strokeStyle=blue?'#112e38':'#625e4d';
   if(blue){ctx.save();ctx.translate(x,z);ctx.rotate(Math.PI/4);ctx.fillRect(-6,-6,12,12);ctx.strokeRect(-6,-6,12,12);ctx.restore()}else{ctx.fillRect(x-8,z-10,16,19);ctx.strokeRect(x-8,z-10,16,19)}
  }
  if(guide.length){way([hero,...guide]);ctx.strokeStyle=blue?'#ffb876':'#a44d31';ctx.setLineDash([7,6]);ctx.lineWidth=3;ctx.stroke();ctx.setLineDash([])}
  const goal=timeOfDay==='night'?.27:timeOfDay==='morning'?.035:0,now=performance.now(),dt=Math.min(.08,(now-previous)/1000);previous=now;
  shade+=Math.sign(goal-shade)*Math.min(Math.abs(goal-shade),o.reducedMotion?1:dt*.12);
  if(shade){ctx.fillStyle='rgba(22,30,65,'+shade+')';ctx.fillRect(0,0,width,height);}
  if(Math.abs(shade-goal)>.001)dirty();
  if(ride){ctx.fillStyle=ride==='taxi'?'#d5a751':ride==='motorbike'?'#42855f':ride==='cyclo'?'#ba7864':'#8ea89a';ctx.beginPath();ctx.ellipse(X(hero.x),Z(hero.z)-(ride==='ufo'?6+Math.sin(flight*Math.PI)*10:0),11,6,0,0,2*Math.PI);ctx.fill();}
  if(o.surface.travel(hero)==='boat'){ctx.save();ctx.translate(X(hero.x),Z(hero.z));ctx.rotate(-heading);ctx.fillStyle='#e8c879';ctx.beginPath();ctx.ellipse(0,0,10,14,0,0,Math.PI*2);ctx.fill();ctx.restore();}
  ctx.save();ctx.translate(X(hero.x),Z(hero.z));ctx.rotate(-heading);ctx.fillStyle=blue?'#ffd075':'#9c3c29';ctx.strokeStyle='#fff5d9';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,9);ctx.lineTo(-7,-7);ctx.lineTo(0,-4);ctx.lineTo(7,-7);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 }
 const dirty=()=>{if(!frame)frame=requestAnimationFrame(draw)};
 function pick(e:MouseEvent){const box=canvas.getBoundingClientRect(),x=e.clientX-box.left,z=e.clientY-box.top;
 const near=w.landmarks.map(l=>({id:l.id,d:Math.hypot(X(l.x)-x,Z(l.z)-z)})).sort((a,b)=>a.d-b.d)[0];if(near&&near.d<14)o.onPick(near.id);else o.onGroundPick({x:center.x+(x-width/2)/scale(),z:center.z+(z-height/2)/scale()})}
 canvas.addEventListener('click',pick);
 return {setView(v){viewFactor=v==='street'?1:v==='high'?.66:1.35;dirty();},setRide(v,t=0){ride=v;flight=t;dirty();},setDaylight(day){timeOfDay=day;dirty()},projectGround(p){return {x:X(p.x),z:Z(p.z)}},heroLabelAnchor(){return {x:X(hero.x),z:Z(hero.z)-12}},
 setHero(p,h,state){const distance=Math.hypot(p.x-hero.x,p.z-hero.z);
  if(state==='walk'&&!ride&&distance<1&&o.surface.travel(p)==='foot'){
   const next=gait+distance*gaitRate;if(plantedFoot(gait,next))o.onSound?.('step');gait=next;
  }
  hero=p;heading=h;dirty()},setCameraTarget(p,opts){center={...p};if(opts?.zoom)zoom=opts.zoom;dirty()},placeMarker(id,kind){marks.set(id,kind);dirty()},showGuide(path){guide=path;dirty()},clearGuide(){guide=[];dirty()},setZoom(v){zoom=v;dirty()},resize(w,h,r){width=Math.max(1,w);height=Math.max(1,h);dpr=r;canvas.width=width*r;canvas.height=height*r;dirty()},screenshotHook(){draw();return new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG'))))},dispose(){cancelAnimationFrame(frame);canvas.removeEventListener('click',pick);canvas.remove()}};
}
