import { createReadStream, createWriteStream, existsSync } from 'node:fs';
import { mkdir, readFile, rename, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { spawnSync } from 'node:child_process';

const root=fileURLToPath(new URL('../',import.meta.url));
const cache=join(root,'data','raw','osm.geojson');
const args=process.argv.slice(2);
const source='https://download.geofabrik.de/asia/vietnam/vietnam-261129.osm.pbf';
const expectedMd5='707ae50aaabad3a4333431daf0ae2782';
async function digest(file){
  const hash=createHash('md5');
  for await(const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}
const riverCache=join(root,'data','raw','song-hong.json');
if(existsSync(cache) && existsSync(riverCache) && !args.includes('--refresh')){
  const cached=JSON.parse(await readFile(cache,'utf8'));
  if(cached.source!==source || cached.features?.length<100)throw Error('Invalid cache. Restore the committed data or run --refresh.');
  console.log('Using pinned local OSM GeoJSON, '+cached.features.length+' features.');
}else{
  const input=args.indexOf('--pbf');
  const location=input===-1 ? join(tmpdir(),'hanoi-vietnam-261129.osm.pbf') : args[input+1];
  if(!location)throw Error('--pbf requires a file path');
  if(!existsSync(location)){
    if(input!==-1)throw Error('Input PBF does not exist: '+location);
    const temp=location+'.'+process.pid+'.partial';
    try{
      const response=await fetch(source);
      if(!response.ok||!response.body)throw Error('Geofabrik HTTP '+response.status);
      await pipeline(Readable.fromWeb(response.body),createWriteStream(temp,{flags:'wx'}));
      if(await digest(temp)!==expectedMd5)throw Error('Unexpected checksum for downloaded PBF');
      await rename(temp,location);
    }finally{
      await rm(temp,{force:true});
    }
  }
  if(await digest(location)!==expectedMd5)throw Error('The file does not match the pinned Geofabrik MD5.');
  await mkdir(join(root,'data','raw'),{recursive:true});
  const result=spawnSync(process.env.PYTHON||'python',[join(root,'tools','extract_osm.py'),location,cache],{stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.status!==0)throw Error('Extract failed. The previous valid GeoJSON was retained. Install Python package osmium==4.3.2.');
  const banks=spawnSync(process.env.PYTHON||'python',[join(root,'tools','extract_river.py'),location],{cwd:root,stdio:'inherit'});
  if(banks.error)throw banks.error;
  if(banks.status!==0)throw Error('Riverbank extraction failed. Install the Python packages osmium and shapely.');
}
