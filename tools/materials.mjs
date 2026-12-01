import {createServer} from 'vite';
import {chromium} from '@playwright/test';
const vite=await createServer({server:{host:'127.0.0.1',port:0,open:false}});await vite.listen();
const browser=await chromium.launch({channel:process.env.PW_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader']});
try{
 const port=vite.httpServer.address().port,view=await browser.newPage({viewport:{width:1300,height:320},deviceScaleFactor:1});
 for(const variant of ['flat','printed']){await view.goto('http://127.0.0.1:'+port+'/tests/visual/materials.html?'+variant);await view.waitForSelector('html[data-ready="1"]');await view.locator('main').screenshot({path:'evidence/mau-giay-'+variant+'.png'})}
}finally{await browser.close();await vite.close()}
