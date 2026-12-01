import {chromium} from '@playwright/test';
import {execFileSync} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
const folder='evidence/kien-truc';await mkdir(folder,{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
 const ctx=await browser.newContext({viewport:{width:1152,height:744},recordVideo:{dir:'.cache/city-film',size:{width:1152,height:744}}}),p=await ctx.newPage();
 const url=(process.env.ATLAS_URL||'http://127.0.0.1:4179/')+'?capture=motion&lang=vi';
 await p.goto(url);await p.waitForSelector('body[data-style="papercraft-autumn"]');
 await p.evaluate(()=>window.atlasReview.view('hang-dao'));await p.waitForTimeout(550);
 const start=Date.now();
 await p.locator('#street-tools [data-act="phone"]').click();await p.locator('#cab-dest').selectOption('dong-xuan');await p.locator('[data-act="hail"]').click();
 await p.waitForTimeout(1200);await p.screenshot({path:folder+'/taxi.jpg',quality:88});
 await p.waitForFunction(()=>window.atlasReview.state().ride===null,undefined,{timeout:25000});
 await p.keyboard.press('i');await p.locator('[data-act="study"]').click();await p.waitForTimeout(450);await p.locator('[data-act="turn-left"]').click();await p.waitForTimeout(800);
 await p.keyboard.press('Escape');await p.keyboard.press('Escape');
 await p.locator('#home-key').click();await p.waitForTimeout(690);await p.screenshot({path:folder+'/ve-ho-guom.jpg',quality:88});await p.waitForFunction(()=>window.atlasReview.state().ride===null);
 await p.waitForTimeout(650);const len=(Date.now()-start)/1000,video=p.video();await ctx.close();
 const file=await video.path(),duration=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',file],{encoding:'utf8'}));
 execFileSync('ffmpeg',['-loglevel','error','-y','-ss',String(Math.max(0,duration-len-.3)),'-i',file,'-i','public/music/he-nang.mp3','-map','0:v','-map','1:a','-vf','fps=30','-af','volume=.36','-t',String(len),'-c:v','libx264','-preset','veryfast','-crf','21','-c:a','aac','-pix_fmt','yuv420p','-movflags','+faststart',folder+'/di-taxi-xem-cho.mp4']);await video.delete();
 const phone=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:1});
 const m=await phone.newPage();await m.goto(url);await m.waitForSelector('body[data-ready=true]');await m.screenshot({path:folder+'/man-hinh-doc.jpg',quality:88});
 await m.locator('#street-tools [data-act="view"]').tap();await m.locator('#street-tools [data-act="phone"]').tap();await m.locator('#cab-dest').selectOption('ngoc-son');await m.locator('[data-act="hail"]').tap();
 await m.waitForFunction(()=>window.atlasReview.state().arrival==='ngoc-son',undefined,{timeout:26000});
 await m.locator('#routeAction [data-act="read"]').tap();await m.locator('[data-act="study"]').tap();await m.locator('[data-act="turn-right"]').tap();await m.locator('[data-act="study-zoom"]').tap();await m.screenshot({path:folder+'/ngoc-son-doc.jpg',quality:88});
 await m.locator('[data-act="end-study"]').tap();await m.locator('.dialog-close').tap();await m.locator('#home-key').tap();await m.waitForFunction(()=>window.atlasReview.state().ride===null);
 await writeFile(folder+'/di-dong.json',JSON.stringify(await m.evaluate(()=>({state:window.atlasReview.state(),ready:Math.round(performance.getEntriesByName('scene-ready')[0].startTime)})),null,2));await phone.close();
}finally{await browser.close();}
