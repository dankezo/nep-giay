import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
const dir='.cache/hat-review',out='evidence/ho-va-pho';await mkdir(dir,{recursive:true});
try{
 const page=await browser.newPage({viewport:{width:1152,height:744}});
 await page.goto((process.env.ATLAS_URL||'http://127.0.0.1:4179/')+'?lang=vi&capture=motion');
 await page.waitForSelector('body[data-style="papercraft-autumn"]');
 await page.evaluate(()=>window.atlasReview.view('thap-rua'));
 await page.waitForTimeout(900);
 const states=[];
 for(let i=0;i<16;i++){
  if(i===4)await page.keyboard.down('s');
  if(i===11)await page.keyboard.up('s');
  const state=await page.evaluate(()=>{
   const s=window.atlasReview.state();return {p:s.pos,screen:window.atlasReview.project(s.pos)};
  });
  const clip={x:Math.floor(state.screen.x-58),y:Math.floor(state.screen.z-110),width:116,height:116};
  await page.screenshot({path:dir+'/'+String(i).padStart(2,'0')+'.png',clip});
  states.push(state.p);await page.waitForTimeout(36);
 }
 if(Math.hypot(states[11].x-states[3].x,states[11].z-states[3].z)<.5)throw Error('Thiếu khung đang đi');
 execFileSync('ffmpeg',['-v','error','-y','-framerate','7','-i',dir+'/%02d.png','-vf','tile=8x2','-frames:v','1',out+'/non-khi-di.png']);
 await writeFile(out+'/chuyen-dong-non.json',JSON.stringify({note:'16 khung cắt quanh nhân vật bằng tọa độ chân trong cảnh. Giữ S từ khung thứ 5 đến khung thứ 11.',positions:states},null,2));
}finally{await browser.close();}
