import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import {mkdir,readFile,writeFile,mkdtemp} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Object3D} from 'three';

const dest='evidence/vuon-pho';
await mkdir(dest,{recursive:true});
const v=await createServer({configFile:false,optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false},appType:'custom'});
const film=process.argv.includes('--film');
const frames=film?await mkdtemp(join(tmpdir(),'nep-giay-npc-')):'';
let sites,turn;
try{
 const {WalkSurface}=await v.ssrLoadModule('/core/walk-surface.ts');
 const {composeDistricts}=await v.ssrLoadModule('/render/site-layout.ts');
 const {clearsWays,rootRadius}=await v.ssrLoadModule('/render/green-spaces.ts');
 const {scooterItineraries}=await v.ssrLoadModule('/styles/papercraft-autumn/neighbour-routes.ts');
 const world=composeDistricts(JSON.parse(await readFile('data/world.json','utf8'))),s=new WalkSurface(world);
 const trees=s.placements.filter(p=>p.key.startsWith('tree')),routes=scooterItineraries(s),o=new Object3D();
 const lengths=routes.map(r=>{let maxStep=0,wet=0;r.pose(-.049,o);let x=o.position.x,z=o.position.z;
  for(let d=0;d<r.length;d+=.049){r.pose(d,o);maxStep=Math.max(maxStep,Math.hypot(o.position.x-x,o.position.z-z));if(s.isWater(o.position))wet++;x=o.position.x;z=o.position.z;}
  return {length:+r.length.toFixed(2),maxStep:+maxStep.toFixed(3),wet};});
 if(film){
  // Find a real U-turn that the moving rider reaches in the first seconds after loading.
  const candidates=[];
  for(const [i,r] of routes.entries())for(let t=3;t<9;t+=.5){
   const at=time=>(i*.381966+.17)%1*r.length+time*(1.03+.07*(i%4))+.72*Math.sin(time*.29+i);
   r.pose(at(t-1),o);const angle=o.rotation.y;r.pose(at(t+1),o);
   if(Math.cos(angle-o.rotation.y)>-.65)continue;
   r.pose(at(t),o);const center={x:o.position.x,z:o.position.z};
   if(world.sites.some(p=>Math.hypot(p.x-center.x,p.z-center.z)<7))continue;
   candidates.push({center,t,route:i,score:Math.hypot(center.x,center.z)});
  }
  turn=candidates.sort((a,b)=>a.score-b.score)[0];
  if(!turn)throw Error('Thiếu đoạn quay đầu để kiểm tra');
 }
 sites=s.gardenScenes;
 await writeFile(dest+'/mat-bang.json',JSON.stringify({trees:trees.length,trunksOnRoad:trees.filter(t=>!clearsWays(s,t,rootRadius(t.size))).length,sites,routes:lengths},null,2));
}finally{await v.close();}
const browser=await chromium.launch({channel:process.env.PW_CHANNEL||'chrome'});
try{
 const page=await browser.newPage({viewport:{width:1080,height:720},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto((process.env.ATLAS_URL||'http://127.0.0.1:4179/')+'?lang=vi&capture=motion');
 await page.waitForSelector('body[data-style="papercraft-autumn"]');
 const record=async(name,seconds)=>{
  const bytes=await page.evaluate(async seconds=>{
   const c=document.querySelector('#scene canvas'),stream=c.captureStream(30);
   const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:2800000});
   const parts=[],end=new Promise(resolve=>{recorder.onstop=resolve;});
   recorder.ondataavailable=e=>parts.push(e.data);recorder.start();await new Promise(done=>setTimeout(done,seconds*1000));
   recorder.stop();await end;for(const track of stream.getTracks())track.stop();
   return await new Promise(done=>{const reader=new FileReader();reader.onload=()=>done(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(parts));});
  },seconds);
  const webm=join(frames,name+'.webm');await writeFile(webm,Buffer.from(bytes,'base64'));
  execFileSync('ffmpeg',['-loglevel','error','-y','-i',webm,'-an','-vf','fps=30','-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',dest+'/'+name+'.mp4']);
 };
 if(film){
  const stood=await page.evaluate(p=>{
   for(const a of [.55,1.7,3.4,4.6]){const q={x:p.x+2.05*Math.sin(a),z:p.z+2.05*Math.cos(a)};
    if(window.atlasReview.stand(q)&&window.atlasReview.state().travel==='foot')return true;}
   return false;
  },turn.center);
  if(!stood)throw Error('Không thể đứng xem đường vòng');
  await record('xe-quay-dau',Math.ceil(turn.t)+4);
 }
 const photo=async(name)=>{
  const jpeg=await page.evaluate(async()=>{
   const source=await window.atlasReview.snapshot(),bitmap=await createImageBitmap(source),c=document.createElement('canvas');
   c.width=bitmap.width;c.height=bitmap.height;c.getContext('2d').drawImage(bitmap,0,0);bitmap.close();return c.toDataURL('image/jpeg',.9).split(',')[1];
  });
  await writeFile(dest+'/'+name+'.jpg',Buffer.from(jpeg,'base64'));
 };
 await page.evaluate(()=>window.atlasReview.view('nha-tho-lon',1,'gate'));await page.waitForTimeout(3400);await photo('via-he-nha-tho');
 for(const [kind,name,angle,r] of [['chess','ban-co',1.05,2.55],['reading','doc-sach',-.38,1.98],['picnic','da-ngoai',2.45,2.48]]){
  const s=sites.find(p=>p.kind===kind);
  const p=await page.evaluate(({s,angle,r})=>{
   for(const off of [0,-.2,.25,-.5,.65,1.2,-1.5,2.7])for(const range of [r,r+.4,r+.85]){
    const a=s.angle+angle+off,q={x:s.x+Math.sin(a)*range,z:s.z+Math.cos(a)*range};
    if(window.atlasReview.stand(q)&&window.atlasReview.state().travel==='foot')return q;
   }throw Error('Thiếu điểm nhìn cạnh '+s.kind);
  },{s,angle,r});
  for(let i=0;i<6&&await page.evaluate(()=>window.atlasReview.state().view)!=='first';i++)await page.keyboard.press('v');
  const target=Math.atan2(s.x-p.x,s.z-p.z);
  for(let i=0;i<14;i++){
   const dir=await page.evaluate(()=>window.atlasReview.state().screenUp),a=Math.atan2(dir.x,dir.z);
   const e=Math.atan2(Math.sin(target-a),Math.cos(target-a));if(Math.abs(e)<.04)break;
   const k=e>0?'a':'d';await page.keyboard.down(k);await page.waitForTimeout(Math.min(580,Math.max(17,Math.abs(e)*345)));await page.keyboard.up(k);
  }
  await page.waitForTimeout(600);await photo(name);
  if(film&&kind==='picnic')await record('ngoai-troi',10);
 }
 if(errors.length)throw Error(errors.join('\n'));
}finally{await browser.close();}
