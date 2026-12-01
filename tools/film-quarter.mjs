import {chromium} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createServer} from 'vite';
const folder='evidence/quy-hoach/phim';await mkdir(folder,{recursive:true});
// An eight-second diptych on each historic approach and a continuous night walk.
const plans=[
 ['nha-tho-lon','afternoon',[['thap-rua','nha-tho-lon'],['nha-tho-lon','thap-rua']]],
 ['nha-hat-lon','afternoon',[['thap-rua','nha-hat-lon'],['nha-hat-lon','thap-rua']]],
 ['pho-duong-tau','night',[['pho-duong-tau','hoa-lo']]]
];
const browser=await chromium.launch({channel:'chrome'});
const marks=[];
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},appType:'custom',optimizeDeps:{noDiscovery:true}});
try{
 const {composeDistricts}=await vite.ssrLoadModule('/render/site-layout.ts');
 const {Streets}=await vite.ssrLoadModule('/core/navigation.ts');
 const world=composeDistricts(JSON.parse(await readFile('data/world.json','utf8'))),streets=new Streets(world);
 for(const [id,light,legs] of plans){
  const clips=[];
  for(const [start,destination] of legs){
   const page=await browser.newPage({viewport:{width:1100,height:680},deviceScaleFactor:1});
   await page.addInitScript(v=>localStorage.setItem('nepgiay.daylight',JSON.stringify(v)),light);
   await page.goto((process.env.ATLAS_URL??'http://127.0.0.1:4179/')+'?lang=vi&capture=motion');
   await page.waitForSelector('body[data-style="papercraft-autumn"]');
   await page.evaluate(id=>window.atlasReview.view(id,1,'stamp'),start);
   if(legs.length===2&&start==='thap-rua'){
    const place=world.landmarks.find(p=>p.id===id),from=id==='nha-hat-lon'?'75617751':world.landmarks.find(p=>p.id===start).arrival;
    const chain=streets.route(from,place.arrival).ids.reverse().map(k=>streets.at(k));let remain=15;
    for(let j=1;j<chain.length;j++){
     const a=chain[j-1],b=chain[j],length=Math.hypot(a.x-b.x,a.z-b.z);
     if(length>=remain){const t=remain/length;await page.evaluate(p=>window.atlasReview.stand(p),{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});break;}
     remain-=length;
    }
   }
   await page.keyboard.press('l');
   await page.locator('[data-modal-pick="'+destination+'"]').click();
   await page.waitForTimeout(light==='night'?3600:550);
   const origin=await page.evaluate(()=>window.atlasReview.state().pos);
   const seconds=8/legs.length;
   const clip=page.evaluate(async ms=>{
    const stream=document.querySelector('#scene canvas').captureStream(30),chunks=[];
    const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:4000000});
    recorder.ondataavailable=e=>chunks.push(e.data);
    const stopped=new Promise(resolve=>recorder.onstop=resolve);
    recorder.start();await new Promise(r=>setTimeout(r,ms));recorder.stop();await stopped;
    stream.getTracks().forEach(t=>t.stop());
    return await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(chunks));});
   },(seconds+.3)*1000);
   await page.locator('[data-act="follow"]').click();
   const file='.cache/film-'+id+'-'+clips.length+'.webm';await writeFile(file,Buffer.from(await clip,'base64'));
   const end=await page.evaluate(()=>window.atlasReview.state().pos);
   if(Math.hypot(end.x-origin.x,end.z-origin.z)<3)throw Error('Nhân vật đứng yên '+id);
   marks.push({clip:id,start,destination,seconds,origin,end});clips.push(file);await page.close();
  }
  const args=['-v','error','-y',...clips.flatMap(f=>['-i',f])];
  const filter=clips.map((_,i)=>'['+i+':v]fps=30,tpad=stop_mode=clone:stop_duration=0.25,trim=duration='+(8/clips.length)+',setpts=PTS-STARTPTS[v'+i+']').join(';')+';'+clips.map((_,i)=>'[v'+i+']').join('')+'concat=n='+clips.length+':v=1:a=0[v]';
  const ff=spawnSync('ffmpeg',[...args,'-filter_complex',filter,'-map','[v]','-frames:v','240','-pix_fmt','yuv420p','-c:v','libx264','-crf','20','-movflags','+faststart',folder+'/'+id+'.mp4'],{stdio:'inherit'});
  if(ff.status!==0)throw Error('FFmpeg '+id);
 }
 await writeFile(folder+'/tuyen.json',JSON.stringify(marks,null,2));
}finally{await browser.close();await vite.close();}
