// Draw the map plan directly from the coordinates used by A* and the renderer.
import {readFileSync, writeFileSync} from 'node:fs';
const world=JSON.parse(readFileSync('data/play-world.json','utf8'));
const nodes=new Map(world.nodes.map(n=>[n.id,n]));
const inks={'ho-guom':'#327e76','pho-co':'#aa5637','long-bien':'#7d634f','pho-phap':'#93658a','di-san':'#587d46','van-mieu':'#8b7031','ho-tay':'#47799c'};
const project=p=>[Math.round((p.x+69)*6.45+22),Math.round((p.z+72)*6.45+54)];
const line=ps=>ps.map(p=>project(p).join(',')).join(' ');
const text=(x,y,t,style='')=>'<text x="'+x+'" y="'+y+'" '+style+'>'+t+'</text>';
let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1110 710" role="img" aria-label="Bảy khu đi bộ và 19 điểm tem ở Hà Nội"><defs><clipPath id="sheet"><rect x="16" y="54" width="773" height="632" rx="8"/></clipPath></defs><rect width="1110" height="710" fill="#f8f5eb"/><g font-family="system-ui,sans-serif" fill="#263b32">'+text(22,35,'Hà Nội · Bảy khu đi bộ','font-size="25" font-weight="650"')+'<g clip-path="url(#sheet)"><rect x="16" y="54" width="773" height="632" fill="#e9e7d7"/>';
for(const water of world.waters)svg+='<polygon points="'+line(water.points)+'" fill="#8cbcb7"/>';
for(const space of world.openSpaces)svg+='<polygon points="'+line(space.points)+'" fill="#ced7ae"/>';
for(const e of world.edges)svg+='<polyline points="'+line([nodes.get(e.a),nodes.get(e.b)])+'" stroke="'+inks[e.district]+'" stroke-width="'+(e.surface==='road'?3.8:2.3)+'" stroke-linecap="round" fill="none"/>';
const dots=[];
for(const [i,site] of world.sites.entries()){
 const name=JSON.parse(readFileSync('data/facts/'+site.id+'.json','utf8')).name.vi;
 const [x,y]=project(site),[gx,gy]=project(nodes.get(site.arrival));const k=String(i+1).padStart(2,'0');
 const dot=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+inks[site.district]+'" stroke="#fffdf3" stroke-width="1.5"/>'+text(x,y+3.7,k,'text-anchor="middle" fill="white" font-weight="bold" font-size="10"');
 svg+='<path d="M'+gx+' '+gy+'L'+x+' '+y+'" stroke="#858674" stroke-width="1"/>'+dot(x,y,9);
 dots.push(dot(814,80+i*31,10)+text(833,85+i*31,name,'font-size="14"'));
}
svg+='</g>'+dots.join('')+text(23,703,'Bắc ở phía trên · Số đánh dấu công trình, nét nối ngắn dẫn tới điểm nhận tem.','font-size="13"')+'</g></svg>\n';
writeFileSync(process.argv[2]??'docs/map-review/after/plan.svg',svg);
