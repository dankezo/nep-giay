import {readFile,readdir,access} from 'node:fs/promises';
const catalog=[...(await readFile('core/catalog.ts','utf8')).matchAll(/^\s*'([^']+)'/gm)].map(m=>m[1]);
const dirs=(await readdir('styles',{withFileTypes:true})).filter(d=>d.isDirectory()).map(d=>d.name);
for(const name of process.argv[2]?[process.argv[2]]:dirs){
 const m=JSON.parse(await readFile('styles/'+name+'/style.json','utf8'));
 const declared=[...m.implemented,...m.degraded??[]];const missing=catalog.filter(id=>!declared.includes(id));
 const extra=declared.filter(id=>!catalog.includes(id));
 if(missing.length||extra.length||new Set(declared).size!==declared.length||m.name!==name||m.adapterVersion!==1)throw Error(name+': '+JSON.stringify({missing,extra}));
 await access('styles/'+name+'/index.ts');console.log(name,declared.length,'types.');
}
