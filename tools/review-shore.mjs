import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';

const folder='evidence/ho-va-pho';
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
 await mkdir(folder,{recursive:true});
 const measurements=[];
 for(const touch of [false,true]){
  const viewport=touch?{width:430,height:820}:{width:1152,height:744};
  const ctx=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,
   recordVideo:touch?undefined:{dir:'.cache/shore-film',size:viewport}});
  try{
   const page=await ctx.newPage();
   await page.goto((process.env.ATLAS_URL||'http://127.0.0.1:4179/')+'?lang=vi&capture=motion');
   await page.waitForSelector('body[data-ready="true"]');
   await page.evaluate(()=>window.atlasReview.view('thap-rua'));
   await page.waitForTimeout(500);
   const bank=await page.evaluate(()=>window.atlasReview.state().pos);
   const started=Date.now();
   for(const [mode,point] of [['boat',{x:-2.75,z:.65}],['foot',bank]]){
    const screen=await page.evaluate(p=>window.atlasReview.project(p),point);
    if(touch)await page.touchscreen.tap(screen.x,screen.z);else await page.mouse.click(screen.x,screen.z);
    try{
     await page.waitForFunction(({mode,point})=>{
      const s=window.atlasReview.state();return s.travel===mode&&Math.hypot(s.pos.x-point.x,s.pos.z-point.z)<.48;
     },{mode,point},{timeout:11000});
    }catch(error){throw Error(JSON.stringify({touch,point,screen,mode,state:await page.evaluate(()=>window.atlasReview.state())}),{cause:error});}
    const state=await page.evaluate(()=>window.atlasReview.state());
    measurements.push({input:touch?'chạm':'chuột',mode,point,actual:state.pos});
    await page.waitForTimeout(touch?200:1700);
   }
   if(!touch){
    const video=page.video();
    const length=(Date.now()-started)/1000;
    await ctx.close();
    const file=await video.path();
    const duration=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',file],{encoding:'utf8'}));
    execFileSync('ffmpeg',['-loglevel','error','-y','-ss',String(Math.max(0,duration-length-.5)),'-i',file,'-i','public/music/vit-tren-ho.mp3','-map','0:v:0','-map','1:a:0','-vf','fps=30','-t',String(length+.5),'-c:v','libx264','-pix_fmt','yuv420p','-preset','veryfast','-crf','20','-c:a','aac','-af','volume=0.35','-movflags','+faststart',folder+'/tu-bo-xuong-ho.mp4']);
    await video.delete();
   }
  }finally{await ctx.close();}
 }
 await writeFile(folder+'/qua-bo.json',JSON.stringify(measurements,null,2)+'\n');
 console.log(JSON.stringify(measurements));
}finally{await browser.close();}
