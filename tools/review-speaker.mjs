import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {createServer} from 'vite';

const out='evidence/lo-dat';
await mkdir(out,{recursive:true});
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true,include:[]},appType:'custom'});
const points=[];
let reader;
try{
 const {composeDistricts}=await vite.ssrLoadModule('/render/site-layout.ts');
 const {WalkSurface}=await vite.ssrLoadModule('/core/walk-surface.ts');
 const surface=new WalkSurface(composeDistricts(JSON.parse(await readFile('data/world.json','utf8'))));
 const s=surface.gardenScenes.find(s=>s.kind==='reading'&&s.near==='thap-rua');
 reader={x:s.x-.08*Math.cos(s.angle),z:s.z+.08*Math.sin(s.angle)};
 for(const radius of [1.64,2.3,3.1])for(let i=0;i<24;i++){
   const p={x:s.x+radius*Math.sin(i*Math.PI/12),z:s.z+radius*Math.cos(i*Math.PI/12)};
   if(surface.travel(p)==='foot')points.push(p);
 }
}finally{await vite.close();}
const browser=await chromium.launch({channel:process.env.PW_CHANNEL||'chrome'});
try{
 const page=await browser.newPage({viewport:{width:1024,height:700}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(/Shader Error|VALIDATE_STATUS.*false/.test(m.text()))errors.push(m.text());});
 await page.addInitScript(()=>{
  const prev=WebGL2RenderingContext.prototype.shaderSource;
  window.printPasses={sun:false,foldedDepth:false};
  WebGL2RenderingContext.prototype.shaderSource=function(shader,src){
   if(src.includes('float phi = 0.73;'))window.printPasses.sun=true;
   if(src.includes('SHADER_TYPE MeshDepthMaterial')&&src.includes('vec2 yz=transformed.yz-paperHinge.xy'))window.printPasses.foldedDepth=true;
   return prev.call(this,shader,src);
  };
 });
 await page.goto((process.env.ATLAS_URL||'http://127.0.0.1:4179/')+'?lang=vi&capture=test');
 await page.waitForSelector('body[data-style="papercraft-autumn"]');
 assert(points.length);await page.evaluate(p=>window.atlasReview.stand(p),points[0]);
 await page.waitForSelector('#npc-line[aria-hidden="false"]',{timeout:18000});
 async function anchor(){
  return page.evaluate(reader=>{
   const el=document.getElementById('npc-line'),r=el.getBoundingClientRect(),floor=window.atlasReview.project(reader);
   return {x:r.x+r.width/2,y:r.bottom+4,footX:floor.x,footY:floor.z,line:el.textContent,visible:el.ariaHidden==='false'};
  },reader);
 }
 const before=await anchor();await page.screenshot({path:out+'/thoai-truoc-khi-doi-goc.jpg',quality:90});
 await page.setViewportSize({width:760,height:630});await page.waitForTimeout(120);
 const after=await anchor();await page.screenshot({path:out+'/thoai-sau-khi-doi-goc.jpg',quality:90});
 const poses=[before,after];assert.equal(before.line,after.line);assert(before.line);
 for(const v of poses){assert(v.visible);assert(Math.abs(v.x-v.footX)<18,JSON.stringify(v));assert(v.footY-v.y>3&&v.footY-v.y<110,JSON.stringify(v));}
 assert(Math.abs((after.x-before.x)-(after.footX-before.footX))<8);
 assert(Math.abs(after.x-before.x)>60);
 await page.evaluate(()=>window.atlasReview.view('hoa-lo'));await page.waitForSelector('#npc-line',{state:'hidden'});
 const passes=await page.evaluate(()=>window.printPasses);
 assert(passes.sun&&passes.foldedDepth,JSON.stringify(passes));assert.deepEqual(errors,[]);
 await writeFile(out+'/thoai-va-bong.json',JSON.stringify({browser:browser.version(),reader,poses,shaders:passes},null,2)+'\n');
 console.log('Thoại bám người đọc sách khi đổi khung nhìn. GPU dùng bộ lọc bóng ổn định và hình học mái hiên gập.');
}finally{await browser.close();}
