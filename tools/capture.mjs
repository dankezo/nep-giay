import {chromium} from '@playwright/test';
import {mkdir,readFile,writeFile,unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
import {execFileSync,spawn} from 'node:child_process';
const out='evidence';await mkdir(out,{recursive:true});
const base=process.env.ATLAS_URL||'http://127.0.0.1:4179/',cams=JSON.parse(await readFile('tests/golden_cameras.json','utf8'));
const browser=await chromium.launch({channel:process.env.PW_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const profiles=['papercraft-autumn','swap-test'];
async function pageAt(style,width=1366,height=900,quiet=true){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<600,isMobile:width<600,deviceScaleFactor:1,reducedMotion:quiet?'reduce':'no-preference'});
 await page.goto(base+'?'+(quiet?'capture=1':'capture=motion')+'&lang=vi&style='+style);await page.waitForSelector('body[data-style="'+style+'"]');await page.evaluate(()=>document.fonts.ready);return page;
}
async function pick(page,id){await page.keyboard.press('l');await page.locator('[data-modal-pick="'+id+'"]').click();const go=page.locator('[data-act="follow"]');if(await go.count())await go.click()}
function ff(args){return new Promise((ok,fail)=>{const p=spawn('ffmpeg',['-loglevel','error','-y',...args],{stdio:['ignore','ignore','pipe']});let err='';p.stderr.on('data',v=>err+=v);p.on('error',fail);p.on('close',n=>n?fail(Error(err)):ok())})}
async function clip(name,length,script,vertical=false){
 const ctx=await browser.newContext({hasTouch:vertical,isMobile:vertical,viewport:vertical?{width:450,height:800}:{width:1088,height:768},deviceScaleFactor:1,recordVideo:{dir:resolve(out,'.record'),size:vertical?{width:450,height:800}:{width:1088,height:768}}});
 const page=await ctx.newPage();await page.goto(base+'?lang=vi&capture=motion&style=papercraft-autumn');await page.waitForSelector('body[data-style="papercraft-autumn"]');await page.evaluate(()=>document.fonts.ready);
 await page.evaluate(async()=>{
  const Native=window.AudioContext,output=new Native(),bus=output.createMediaStreamDestination();
  // Record the same Web Audio output as the game, starting on a silent track.
  const original=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(destination,...args){if(destination===output.destination){original.call(this,bus,...args)} return original.call(this,destination,...args)};
  window.AudioContext=class extends Native{constructor(){super();void this.close();return output}};
  const silent=output.createConstantSource(),gain=output.createGain();gain.gain.value=0;silent.connect(gain).connect(bus);silent.start();await output.resume();
  const recorder=new MediaRecorder(bus.stream,{mimeType:'audio/webm;codecs=opus'}),chunks=[];recorder.ondataavailable=e=>chunks.push(e.data);recorder.start();
  window.endReviewAudio=()=>new Promise(done=>{recorder.onstop=async()=>{const reader=new FileReader();reader.onload=()=>done(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(chunks,{type:'audio/webm'}))};recorder.stop()});
 });
 const start=Date.now(),at=async sec=>{const delay=start+sec*1000-Date.now();if(delay>0)await page.waitForTimeout(delay)};
 await script(page,at);await at(length);const recordedSeconds=(Date.now()-start)/1000;
 const audioFile=resolve(out,'.record',name+'-audio.webm');await writeFile(audioFile,Buffer.from(await page.evaluate(()=>window.endReviewAudio()),'base64'));await ctx.close();
 const file=await page.video().path();const duration=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',file],{encoding:'utf8'}));
 await ff(['-ss',String(Math.max(0,duration-recordedSeconds)),'-i',file,'-i',audioFile,'-map','0:v:0','-map','1:a:0','-vf','setpts=PTS-STARTPTS,fps=30:start_time=0,tpad=stop_mode=clone:stop_duration=3','-af','apad','-t',String(length),'-c:v','libx264','-preset','veryfast','-crf','21','-c:a','aac','-b:a','96k','-pix_fmt','yuv420p','-movflags','+faststart',out+'/'+name+'.mp4']);const frames=Number(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','csv=p=0',out+'/'+name+'.mp4'],{encoding:'utf8'}));if(frames!==30*length)throw Error(name+' frame count: '+frames);await page.video().delete();await unlink(audioFile);
}
async function guideClip(){await clip('mo-cam-nang',6,async(p,at)=>{await at(.7);await p.locator('#manual').click();await at(2.7);await p.locator('[data-nav="options"]').click();await at(4.6);await p.keyboard.press('Escape')})}
try{
 if(process.argv.includes('--guide')){await guideClip()}else{
 for(const style of profiles){const p=await pageAt(style);for(const c of cams){
   await p.setViewportSize({width:c.width,height:c.height});
   if(c.id!=='thap-rua')await p.evaluate(async({id,zoom})=>window.atlasReview.view(id,zoom),c);
   await p.waitForTimeout(200);
   await p.locator('#scene').screenshot({path:out+'/'+style+'-'+c.id+'.png',style:'#stage > :not(#scene){visibility:hidden!important}'});
  }
  await p.setViewportSize({width:1366,height:900});
  if(style===profiles[0]){await p.reload();await p.waitForSelector('body[data-ready=true]');await p.screenshot({path:out+'/g1-desktop.png'});await p.locator('#manual').click();await p.locator('dialog').screenshot({path:out+'/cam-nang.png'});await p.keyboard.press('Escape');await p.locator('#mini').click();await p.locator('dialog').screenshot({path:out+'/g2-map.png'})}await p.close();}
 const mobile=await pageAt(profiles[0],390,844);await mobile.locator('#stick').waitFor();await mobile.screenshot({path:out+'/g1-mobile.png'});await mobile.close();
 execFileSync(process.env.PYTHON||'python',['tests/visual/compare.py',...(process.argv.includes('--update-baselines')?['--update']:[])],{stdio:'inherit'});
 const rows=[];for(const c of cams){const a=await readFile(out+'/'+profiles[0]+'-'+c.id+'.png'),b=await readFile(out+'/'+profiles[1]+'-'+c.id+'.png');rows.push([c.id,a.toString('base64'),b.toString('base64')])}
 const sheet=await browser.newPage({viewport:{width:1100,height:1200},deviceScaleFactor:1});await sheet.setContent('<style>body{margin:18px;background:#f7f2df;color:#473b2c;font:16px Georgia}h1{font-size:22px}section{display:grid;grid-template-columns:1fr 1fr;gap:7px}h2{font-size:14px;margin:10px 0 3px}img{width:100%}</style><h1>Hà Nội · Mô hình giấy / Bản vẽ lam</h1>'+rows.map(([id,a,b])=>'<h2>'+id+'</h2><section><img src="data:image/png;base64,'+a+'"><img src="data:image/png;base64,'+b+'"></section>').join(''));await sheet.screenshot({path:out+'/so-sanh-sau-goc.png',fullPage:true});await sheet.close();
 if(!process.argv.includes('--stills')){
  await clip('pho-co',8,async p=>{await pick(p,'hang-dao')});
  await clip('cong-trinh',8,async p=>{await p.evaluate(()=>window.atlasReview.view('nha-hat-lon'));await pick(p,'lich-su')});
  await clip('doc-bo-ho',8,async p=>{await pick(p,'ngoc-son')},true);
  await clip('luot-choi-30s',30,async (p,at)=>{await at(3);await p.locator('#scene').focus();await p.keyboard.down('ArrowRight');await at(4.4);await p.keyboard.up('ArrowRight');await at(6);await p.keyboard.down('ArrowLeft');await at(7.8);await p.keyboard.up('ArrowLeft');await at(11.7);await p.locator('#mini').click();await at(13.4);await p.locator('.map-pin[data-pick="thap-rua"]').click();await at(16.2);const walk=p.locator('[data-act="follow"]');if(await walk.count())await walk.click();await p.locator('#routeAction [data-act="read"]').waitFor({timeout:12000});await at(22.8);await p.keyboard.press('i');await p.locator('.factwow').waitFor();await at(26);await p.keyboard.press('Escape');await p.locator('#manual').click();await p.locator('[data-nav="passport"]').click();await p.locator('.passport-stamp.collected').waitFor();await at(28.8);await p.keyboard.press('Escape')});
  await guideClip();
 }
 await writeFile(out+'/README.md','# Bằng chứng từ trình duyệt\n\nẢnh khung mở ngang, dọc, bản đồ, sáu góc hai phong cách và video được tạo từ bản dựng Vite. Hình chụp theo mã địa danh cho phép đối chiếu khi thay đổi phong cách. Các clip thể hiện điều khiển trong trình duyệt.\n');

 }
}finally{await browser.close()}
