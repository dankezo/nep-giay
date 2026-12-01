import {chromium} from '@playwright/test';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
const places=JSON.parse(await readFile('data/observations.json','utf8')),world=JSON.parse(await readFile('data/world.json','utf8'));
const folder='evidence/kien-truc';await mkdir(folder,{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1152,height:768},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 await page.goto((process.env.ATLAS_URL||'http://127.0.0.1:4179/')+'?lang=vi&capture=1');
 await page.waitForSelector('body[data-style="papercraft-autumn"]');
 const proof=[];
 for(const l of world.landmarks){
  const id=l.id;
  await page.evaluate(id=>window.atlasReview.view(id),id);
  // Pin the selected gate when neighbouring circular ranges overlap.
  await page.keyboard.press('l');await page.locator('[data-modal-pick="'+id+'"]').click();
  await page.keyboard.press('i');await page.locator('.factwow').waitFor();
  const name=await page.locator('#dialogtitle').innerText();
  const link=await page.locator('.study-links a').getAttribute('href');
  if(link!==places[id].url)throw Error('Tư liệu sai tại '+id);
  await page.locator('[data-act="study"]').click();
  await page.waitForSelector('body.studying');
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await page.screenshot({path:folder+'/'+id+'.jpg',quality:89});
  if(id==='nha-hat-lon'){await page.keyboard.press('ArrowRight');await page.locator('[data-act="study-zoom"]').click();await page.screenshot({path:folder+'/nha-hat-lon-can.jpg',quality:89});}
  await page.keyboard.press('Escape');await page.locator('.factwow').waitFor();await page.keyboard.press('Escape');
  // Closing the last card can open the completed passport.
  if(await page.locator('dialog[open]').count())await page.keyboard.press('Escape');
  proof.push({id,name,link});
 }
 const html='<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quan sát kiến trúc Hà Nội</title><style>body{margin:2rem auto;padding:0 1rem;max-width:70rem;background:#f5eedf;color:#373b30;font:1rem/1.5 Georgia,serif}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr));gap:1.2rem}figure{margin:0}img{width:100%;height:auto}a{color:#285148}h2{font-size:1.15rem;margin:.35rem 0}p{margin:.25rem 0}</style><h1>Quan sát kiến trúc Hà Nội</h1><p>Mô hình giấy được giản lược theo tỉ lệ sa bàn. Từng ảnh có đường dẫn đến tư liệu hình thể để đối chiếu.</p><main>'+proof.map(p=>'<figure><a href="'+p.id+'.jpg"><img loading="lazy" src="'+p.id+'.jpg" alt="'+p.name+'"></a><h2>'+p.name+'</h2><p>'+places[p.id].vi+'</p><a href="'+p.link+'">Tư liệu gốc ↗</a></figure>').join('')+'</main></html>';
 await writeFile(folder+'/index.html',html);await writeFile(folder+'/kiem-tra.json',JSON.stringify({proof,errors},null,2));
 if(errors.length)throw Error(errors.join('\n'));console.log(proof.length,'mô hình xoay, thẻ và nguồn đúng.');
}finally{await browser.close();}
