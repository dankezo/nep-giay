import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createServer} from 'vite';

const dest=resolve(process.argv[2]??'docs/map-review/after');
const world=JSON.parse(await readFile('data/play-world.json','utf8'));
const vite=await createServer({configFile:false,server:{middlewareMode:true,watch:null,ws:false},optimizeDeps:{noDiscovery:true,include:[]}});
try{
  const {measurePlayLayout}=await vite.ssrLoadModule('/tools/play-layout-metrics.ts');
  const {cells,matrix,...report}=measurePlayLayout(world);
  const xs=cells.map(c=>c.ix),zs=cells.map(c=>c.iz);
  const left=Math.min(...xs),top=Math.min(...zs),width=Math.max(...xs)-left+1,height=Math.max(...zs)-top+1;
  const fill={furnished:'#5d875e',intent:'#8cb7b7',route:'#8f8d86',flag:'#bd543a'};
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width*10+' '+height*10+'" role="img" aria-label="Mật độ cảnh vật mỗi ô 8 × 8"><rect width="100%" height="100%" fill="#f4f1e6"/>'+
    cells.map(c=>'<rect x="'+(c.ix-left)*10+'" y="'+(c.iz-top)*10+'" width="9.6" height="9.6" fill="'+fill[c.cls]+'"/>').join('')+'</svg>\n';
  const ids=Object.keys(matrix);
  const csv=['from/to,'+ids.join(','),...ids.map(id=>[id,...ids.map(other=>matrix[id][other])].join(','))].join('\n')+'\n';
  await mkdir(dest,{recursive:true});
  await Promise.all([writeFile(join(dest,'route-seconds.csv'),csv),writeFile(join(dest,'empty-cells.svg'),svg),
    writeFile(join(dest,'measurements.json'),JSON.stringify(report,null,2)+'\n')]);
  const sight=report.sightlines.filter(n=>n.guideCount<(n.degree>=3?2:1));
  console.log(JSON.stringify({world:report.world,timing:report.timing,heatmap:report.cellStats.counts,
    blocked:report.blocked,roofOverlaps:report.roofBoundsOverlaps.count,pacing:report.pacing,sight},null,2));
  const failed=[];
  if(report.sites!==19||!report.timing.reachable||report.timing.uniquePairs!==171)failed.push('passport connectivity');
  if(report.timing.pairsOver40||report.timing.farthestEdge.seconds>40||report.timing.surface.over40.length)failed.push('walking budget');
  if(report.timing.surface.unreachable.length||report.blocked.length)failed.push('blocked passage');
  if(report.pacing.maximumGap.seconds>20||sight.length)failed.push('pacing or wayfinding');
  if(report.placementConflicts.length||report.carriagewayClips.length)failed.push('scenery footprint or street intrusion');
  if(report.roofBoundsOverlaps.count||report.cellStats.counts.flag)failed.push('roof overlap or unaccounted land');
  for(const [id,s] of Object.entries(report.bySite)){
    if(!s.walkable||!s.readable||!s.context||s.roofBoundsIntersectParcel.length||(s.apron>0&&!s.apronWalkable))failed.push(id);
  }
  if(failed.length)throw Error('Walking map review: '+failed.join(', '));
}finally{await vite.close();}
