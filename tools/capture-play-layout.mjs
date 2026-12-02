import {chromium} from '@playwright/test';
import {createServer} from 'node:http';
import {stat,readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join,extname,sep} from 'node:path';

const [stage='after',build='.cache/review-dist',revision='working-tree',mode='desktop']=process.argv.slice(2);
const root=resolve(build),out=resolve('docs/map-review',stage);
const mobile=mode==='mobile',size=mobile?{width:844,height:390}:{width:1200,height:740};
const ids=JSON.parse(await readFile(stage==='before'?'data/world.json':'data/play-world.json','utf8')).landmarks.map(l=>l.id);
const type={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+sep)||!(await stat(file)).isFile())throw Error();
  res.setHeader('Content-Type',type[extname(file)]||'application/octet-stream');res.end(await readFile(file));
 }catch{res.writeHead(404).end();}
});
await mkdir(out,{recursive:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:process.env.PW_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']});
const notes=[],frames=[];
try{
 const page=await browser.newPage({viewport:size,deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});
 page.on('pageerror',err=>notes.push(err.message));
 await page.addInitScript(()=>{localStorage.setItem('nepgiay.daylight','"afternoon"');localStorage.setItem('nepgiay.piano','false');});
 await page.goto('http://127.0.0.1:'+server.address().port+'/?lang=vi&capture=motion');await page.waitForSelector('body[data-style="papercraft-autumn"]',{timeout:60000});
 const frame=async(id,file,zoom=1,station='stamp')=>{
  await page.evaluate(id=>window.atlasReview.view(id,1,'approach'),id);await page.waitForTimeout(420);
  await page.evaluate(([id,zoom,station])=>window.atlasReview.view(id,zoom,station),[id,zoom,station]);await page.waitForTimeout(1900);
  const state=await page.evaluate(()=>window.atlasReview.state());
  const shot=await page.evaluate(async()=>new Uint8Array(await (await window.atlasReview.snapshot()).arrayBuffer()).toBase64());
  const jpg=await page.evaluate(async(png)=>{const img=new Image();img.src='data:image/png;base64,'+png;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);return c.toDataURL('image/jpeg',.89).split(',')[1];},shot);
  const actual=(mobile?'mobile-':'')+file+'.jpg';await writeFile(join(out,actual),Buffer.from(jpg,'base64'));
  frames.push({id,file:actual,station,zoom,position:state.pos,bearing:state.bearing,view:state.view,daylight:state.daylight,arrival:state.arrival});console.log(actual,state.arrival,state.view);
 };
 for(const id of ids)await frame(id,id);
 if(!mobile){
  await page.keyboard.press('v');
  for(const id of ['thap-rua','hang-dao','ba-dinh'])await frame(id,'wide-'+id,.58,'approach');
  await page.locator('#mini').click();const map=page.locator('.bigmap svg');await map.scrollIntoViewIfNeeded();await map.screenshot({path:join(out,'map.jpg'),quality:91});
 }
 if(notes.length)throw Error(notes.join('\n'));
 await writeFile(join(out,mobile?'mobile-frames.json':'frames.json'),JSON.stringify({revision,profile:'papercraft-autumn',viewport:size,deviceScaleFactor:1,folding:'motion',frames},null,2)+'\n');
}finally{await browser.close();server.close();}
