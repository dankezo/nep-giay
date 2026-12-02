import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {createServer} from 'vite';

const folder='evidence/mat-chong',name=process.argv[2]||'sau';
await mkdir(folder,{recursive:true});
const vite=await createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'});
await vite.listen();
const browser=await chromium.launch({channel:process.env.PW_CHANNEL||'chrome'});
try{
 const page=await browser.newPage();
 page.on('pageerror',e=>console.error(e));
 await page.goto(vite.resolvedUrls.local[0]+'tests/visual/depth.html');
 await page.waitForFunction(()=>Array.isArray(window.models));
 const models=await page.evaluate(()=>window.models),results=[];
 for(const id of models)results.push(await page.evaluate(id=>window.checkModel(id),id));
 await writeFile(folder+'/'+name+'.json',JSON.stringify({browser:browser.version(),results},null,2)+'\n');
 console.log(results.map(({id,peak})=>id+': '+peak).join(', '));
 // Shared silhouette pixels may swap between adjoining triangles at an exact
 // edge. Areas of coplanar fill remain visible well above this allowance.
 if(name==='sau'&&results.some(({peak})=>peak>32))throw Error('Có mẫu vượt ngưỡng 32 điểm ảnh đổi mặt tại cùng góc máy.');
}finally{await browser.close();await vite.close();}
