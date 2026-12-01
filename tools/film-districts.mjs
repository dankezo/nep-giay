import {chromium} from '@playwright/test';
import {mkdir,writeFile,rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
const folder='evidence/khu-pho',cache='.cache/district-recordings';
await mkdir(cache,{recursive:true});
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']});
const traces={};
try{
 for(const kind of ['cau-the-huc','ngo-hep','giu-chi-duong']){
  if(process.argv[2]&&process.argv[2]!==kind)continue;
  const ctx=await b.newContext({viewport:{width:1100,height:680},recordVideo:{dir:cache,size:{width:1100,height:680}}});
  const p=await ctx.newPage(),video=p.video();await p.goto('http://127.0.0.1:4179/?lang=vi&capture=motion');
  await p.waitForSelector('body[data-style="papercraft-autumn"]');await p.evaluate(()=>document.fonts.ready);
  const stat=()=>p.evaluate(()=>window.atlasReview.state());
  const clickAt=async goal=>{const q=await p.evaluate(g=>window.atlasReview.project(g),goal);await p.mouse.click(q.x,q.z);};
  const choose=async id=>{await p.keyboard.press('l');await p.locator('[data-modal-pick="'+id+'"]').click();};
  let finish;
  if(kind==='cau-the-huc'){
   await p.evaluate(()=>window.atlasReview.view('ngoc-son',1,'approach'));await choose('ngoc-son');
  }else if(kind==='ngo-hep'){
   const lane=await p.evaluate(()=>window.atlasReview.alleys()[0]);
   await p.evaluate(l=>window.atlasReview.stand({x:l.a.x*.85+l.b.x*.15,z:l.a.z*.85+l.b.z*.15}),lane);
   finish=lane.b;
  }else{await choose('thap-rua');}
  await p.waitForTimeout(1000);const before=await stat(),start=Date.now(),samples=[];
  if(kind==='cau-the-huc'){
   await p.waitForTimeout(430);await p.locator('[data-act="follow"]').click();
   await p.waitForSelector('#routeAction [data-act="read"]');await p.waitForTimeout(550);
   await p.keyboard.press('i');await p.waitForTimeout(1800);await p.keyboard.press('Escape');
  }else if(kind==='ngo-hep'){
   const dx=finish.x-before.pos.x,dz=finish.z-before.pos.z,up=before.screenUp;
   const vertical=dx*up.x+dz*up.z,horizontal=-dx*up.z+dz*up.x,pressed=[];
   if(Math.abs(vertical)>.43*Math.abs(horizontal))pressed.push(vertical>0?'w':'s');
   if(Math.abs(horizontal)>.43*Math.abs(vertical))pressed.push(horizontal>0?'d':'a');
   for(const key of pressed)await p.keyboard.down(key);
   for(let i=0;i<11;i++){await p.waitForTimeout(195);samples.push(await stat());if(i===7)for(const key of pressed)await p.keyboard.up(key);}
   for(let i=0;i<6;i++){await p.waitForTimeout(270);samples.push(await stat());}
  }else{
   await clickAt({x:before.pos.x-.75,z:before.pos.z-.55});
   await p.waitForFunction(()=>window.atlasReview.state().footTarget!==null);
   await p.waitForTimeout(700);samples.push(await stat());
   await p.keyboard.down('a');await p.waitForTimeout(440);await p.keyboard.up('a');
   samples.push(await stat());await p.locator('[data-act="follow"]').click();
   await p.waitForSelector('#routeAction [data-act="read"]');await p.keyboard.press('i');
   await p.waitForTimeout(1000);await p.keyboard.press('Escape');
  }
  const after=await stat();
  if(kind==='ngo-hep'){
   console.log('camera',before.bearing,samples.map(s=>s.bearing.toFixed(2)).join(','));
   if(Math.hypot(after.pos.x-before.pos.x,after.pos.z-before.pos.z)<3)throw Error('Alley was not traversed');
   if(!samples.some(s=>Math.abs(Math.atan2(Math.sin(s.bearing-before.bearing),Math.cos(s.bearing-before.bearing)))>.16))throw Error('Camera did not turn in the alley');
  }else if(!after.stamps.includes(kind==='cau-the-huc'?'ngoc-son':'thap-rua'))throw Error('Missing stamp');
  if(kind==='giu-chi-duong'&&samples.some(s=>s.target!=='thap-rua'))throw Error('Destination lost during detour');
  await p.waitForTimeout(Math.max(200,8350-(Date.now()-start)));
  traces[kind]={before,samples,after};await ctx.close();
  const src=await video.path();
  const ff=spawnSync('ffmpeg',['-loglevel','error','-y','-sseof','-8.08','-i',src,'-vf','fps=30,tpad=stop_mode=clone:stop_duration=0.2','-frames:v','240','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','veryfast','-movflags','+faststart',folder+'/'+kind+'.mp4'],{stdio:'inherit'});
  if(ff.status!==0)throw Error('FFmpeg conversion failed');await rm(src);console.log(kind,after.pos);
 }
 await writeFile(folder+'/luot-choi.json',JSON.stringify(traces,null,2));
}finally{await b.close();}
