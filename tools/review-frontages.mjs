import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const folder='evidence/lo-dat';
await mkdir(folder,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({viewport:{width:1080,height:720}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.ATLAS_URL||'http://127.0.0.1:4179/')+'?lang=vi&capture=test');
 await page.waitForSelector('body[data-style="papercraft-autumn"]');
 for(const id of ['hoa-lo','nha-tho-lon','nha-hat-lon','lich-su']){
  await page.evaluate(id=>window.atlasReview.view(id,.94,'gate'),id);
  await page.waitForTimeout(450);
  const jpg=await page.evaluate(async()=>{
   const b=await createImageBitmap(await window.atlasReview.snapshot()),c=document.createElement('canvas');c.width=b.width;c.height=b.height;c.getContext('2d').drawImage(b,0,0);b.close();return c.toDataURL('image/jpeg',.92).split(',')[1];
  });
  await writeFile(folder+'/'+id+'-'+(process.argv.includes('--before')?'truoc':'sau')+'.jpg',Buffer.from(jpg,'base64'));
 }
 if(process.argv.includes('--motion')){
  await page.goto((process.env.ATLAS_URL||'http://127.0.0.1:4179/')+'?lang=vi&capture=motion');
  await page.waitForSelector('body[data-style="papercraft-autumn"]');
  await page.evaluate(()=>window.atlasReview.view('hoa-lo',1.10,'stamp'));await page.waitForTimeout(1400);
  const film=page.evaluate(async()=>{
   const stream=document.querySelector('#scene canvas').captureStream(30);
   const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:4200000}),parts=[];
   recorder.ondataavailable=e=>parts.push(e.data);
   const end=new Promise(resolve=>recorder.onstop=resolve);recorder.start();
   await new Promise(resolve=>setTimeout(resolve,4900));recorder.stop();await end;stream.getTracks().forEach(t=>t.stop());
   const reader=new FileReader(),data=new Promise(resolve=>reader.onload=()=>resolve(reader.result.split(',')[1]));reader.readAsDataURL(new Blob(parts));return data;
  });
  await page.keyboard.down('d');await page.waitForTimeout(1600);await page.keyboard.up('d');
  await page.waitForTimeout(350);await page.keyboard.down('a');await page.waitForTimeout(1600);await page.keyboard.up('a');
  const raw='.cache/lia-may-hoa-lo.webm';await writeFile(raw,Buffer.from(await film,'base64'));
  execFileSync('ffmpeg',['-loglevel','error','-y','-i',raw,'-an','-vf','fps=30','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',folder+'/lia-may-hoa-lo.mp4']);
 }
 if(errors.length)throw Error(errors.join('\n'));
}finally{await browser.close();}
