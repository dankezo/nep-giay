import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const folder='evidence/ho-va-pho';await mkdir(folder,{recursive:true});
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:1220,height:765}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))});
 await p.goto((process.env.ATLAS_URL||'http://127.0.0.1:4179/')+'?lang=vi&capture=motion');
 await p.waitForSelector('body[data-style="papercraft-autumn"]');await p.evaluate(()=>document.fonts.ready);
 await p.waitForTimeout(1000);await p.screenshot({path:folder+'/bo-ho.jpg',quality:88});
 await p.evaluate(()=>window.atlasReview.view('hang-dao'));await p.waitForTimeout(1200);await p.screenshot({path:folder+'/hang-dao.jpg',quality:88});
 const lake=await p.evaluate(()=>{for(const x of [-3.3,-2.9,-2.4,1.9])for(const z of [.4,2.2,3.2]){
  if(window.atlasReview.stand({x,z})&&window.atlasReview.state().travel==='boat')return {x,z};}return null;});
 if(!lake)throw Error('Không tìm được đích đạp vịt');
 await p.waitForTimeout(1100);await p.screenshot({path:folder+'/dap-vit.jpg',quality:90});
 await p.evaluate(()=>window.atlasReview.view('pho-duong-tau'));
 await p.locator('#manual').click();await p.locator('[data-nav="options"]').click();await p.locator('[data-light="night"]').click();await p.keyboard.press('Escape');
 await p.waitForTimeout(3500);await p.screenshot({path:folder+'/pho-tau-dem.jpg',quality:90});
 await p.locator('#manual').click();await p.locator('[data-nav="options"]').click();await p.waitForTimeout(500);await p.screenshot({path:folder+'/nhac-nen.jpg',quality:88});
 await writeFile(folder+'/trinh-duyet.json',JSON.stringify({lake,errors},null,2));if(errors.length)throw Error(errors.join('\n'));
}finally{await b.close();}
