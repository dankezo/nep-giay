import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { Vector3 } from 'three';
import { createServer } from 'vite';

const folder = 'evidence/khu-pho';
const json = async path => JSON.parse(await readFile(path, 'utf8'));
const round = value => Number(value.toFixed(3));
const xy = p => ({ x: round(p.x), z: round(p.z) });
const commons = file => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file.replaceAll(' ', '_'));
const notes = {
  'pho-duong-tau': ['Nhìn qua lan can sân quan sát vào đường ray giữa hai khối phố. Đầu máy và toa xe đi qua theo chu kỳ của sa bàn.', 'https://hanoigo.hanoi.gov.vn/place/pho-duong-tau-ha-noi', commons('Train Street, Hanoi.jpg')],
  'thap-rua': ['Trên đảo giữa hồ, nhận dấu ở bờ tây. Nhìn qua mặt nước để thấy các tầng và nhịp vòm.', 'C74', 'C75'],
  'ngoc-son': ['Qua Tháp Bút và cầu Thê Húc, đi qua cổng vào sân trên đảo. Bậc đá tách sân khỏi mặt hồ.', 'C77', 'walk1'],
  'nha-tho-lon': ['Đường mở ra khoảng sân trước hai tháp chuông. Cửa hoa và vòm nhọn cùng hướng về phía người đến.', 'attractions12', commons('St Joseph Cathedral Hanoi 2025-10-26.jpg')],
  'nha-hat-lon': ['Chừa quảng trường trước bậc thềm và hàng cột. Hai cánh nhà và mái xanh nằm sau mặt sảnh.', 'attractions5', commons('Hanoi - Opera House.jpg')],
  'hang-dao': ['Đi giữa hai dãy nhà ống, nhận dấu trên phố. Hai lề có cửa hàng, mái hiên và những cuộn vải.', 'https://hanoionline.vn/dau-an-hang-dao-xua-va-nay-246268792.htm', 'https://hanoionline.vn/song-o-pho-hang-dao-246269949.htm'],
  'dong-xuan': ['Ba vòm mặt chợ hướng ra sân. Hàng quán nằm ở hai bên, chừa đường vào trước mặt tiền.', 'shopen2', commons('Cho Dong Xuan.jpg')],
  'o-quan-chuong': ['Tim đường qua cửa vòm. Hai bên vọng lâu chừa khoảng cho đường dẫn vào cửa.', 'C81', 'C82'],
  'long-bien': ['Các nhịp giàn lặp theo cầu trên sông Hồng. Điểm nhận dấu nằm trên mặt cầu ở phía bờ Hà Nội.', 'C83', 'C85'],
  'doan-mon': ['Cụm cửa vòm bằng đá và lầu mái ngói quay về sân trước. Cây, hoa và người dừng ở mép sân.', 'doan0', 'doan1'],
  'van-mieu': ['Lối gạch giữa hai vạt cây dẫn đến Khuê Văn Các. Bốn trụ đỡ gác đỏ có cửa tròn và mái kép.', 'heritage3', 'heritage4'],
  'chua-mot-cot': ['Bậc thang dẫn từ sân qua mép ao tới Liên Hoa Đài. Mặt nước để lộ trụ đỡ dưới sàn.', 'attractions2', commons('Chua mot cot 2.jpg')],
  'ba-dinh': ['Lưới ô cỏ, trục cờ và khoảng đi bộ phía trước Lăng tách khỏi nhà dân.', 'heritage6', 'attractions1'],
  'hoa-lo': ['Đặt cổng vào trên trục sân hẹp. Hai cánh tường màu vàng tiếp nối từ khối cổng.', 'kiln1', 'kiln2'],
  'tran-quoc': ['Bảo tháp nhiều tầng dựng ở mép Hồ Tây. Lối từ phía đường đi vào khoảng sân cạnh chùa.', 'west5', commons('Tran Quoc Pagoda, Hanoi, Vietnam, 20240123 1212 3310.jpg')],
  'phu-tay-ho': ['Chừa khoảng sân ở đầu bán đảo, mặt nước bao quanh phía sau các nếp mái.', commons('Phủ Tây Hồ.jpg'), commons('Phu Tay Ho in 2015 09.jpg')],
  'my-thuat': ['Bậc vào sân hướng tới sảnh nhô ra giữa hai dãy cửa chớp và mái ngói.', 'fine1', commons('Cơ sở 1 của Bảo tàng Mỹ thuật Việt Nam.png')],
  'lich-su': ['Hai cánh nhà thấp nhường tầm nhìn cho khối sảnh mái bát giác xếp tầng.', 'hist-arch3', 'hist-arch5'],
  'cot-co': ['Ba lớp đế, thân tháp nhiều cạnh và cán cờ đọc được từ đường vào sân.', 'tower0', 'tower1']
};

await mkdir(folder, { recursive: true });
const survey = await json('data/world.json');
const settings = await json('data/world.overrides.json');
const references = new Map((await json('research/sources.json')).map(item => [item.id, item]));
const server = await createServer({server: {middlewareMode: true}, appType: 'custom', optimizeDeps:{noDiscovery:true,include:[]}});
try {
  const {composeDistricts,localCoordinates,groundCoordinates} = await server.ssrLoadModule('/render/site-layout.ts');
  const {Streets} = await server.ssrLoadModule('/core/navigation.ts');
  const {landmark} = await server.ssrLoadModule('/styles/papercraft-autumn/pieces.ts');
  const {house} = await server.ssrLoadModule('/styles/papercraft-autumn/paper.ts');
  const world = composeDistricts(survey);
  const walk = new Streets(world), measured = new Streets(survey);
  const blocked = world.edges.filter(e => !walk.surface.canWalkStraight(walk.at(e.a), walk.at(e.b)));
  const metersPerDegree = 6371008.8 * Math.PI / 180;
  const sites = [];
  const houses=walk.surface.placements.filter(p=>p.key.startsWith('house'));
  const roofs=new Map();
  for(const h of houses){
    if(roofs.has(h.key))continue;
    const geo=house(991+Number(h.key.slice(5))*439).geometry();geo.computeBoundingBox();
    roofs.set(h.key,geo.boundingBox.clone());geo.dispose();
  }
  const rect=(xmin,xmax,zmin,zmax)=>[[xmin,zmin],[xmax,zmin],[xmax,zmax],[xmin,zmax]];
  const pointSegment=(p,a,b)=>{
    const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
    return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);
  };
  function overlaps(a,b){
    for(const poly of [a,b])for(let i=0;i<poly.length;i++){
      const p=poly[i],q=poly[(i+1)%poly.length],axisX=p.z-q.z,axisZ=q.x-p.x;
      const project=v=>v.x*axisX+v.z*axisZ;
      const u=a.map(project),v=b.map(project);
      if(Math.max(...u)<=Math.min(...v)+1e-6||Math.max(...v)<=Math.min(...u)+1e-6)return false;
    }return true;
  }
  function bankClearance(poly){
    let closest=Infinity,water='';
    const side=(a,b,p)=>(b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x);
    for(const lake of world.waters)for(let i=0;i<lake.points.length;i++){
      const a=lake.points[i],b=lake.points[(i+1)%lake.points.length];
      for(let j=0;j<poly.length;j++){
        const p=poly[j],q=poly[(j+1)%poly.length];
        const crosses=side(a,b,p)*side(a,b,q)<0&&side(p,q,a)*side(p,q,b)<0;
        const gap=crosses?0:Math.min(pointSegment(p,a,b),pointSegment(q,a,b),pointSegment(a,p,q),pointSegment(b,p,q));
        if(gap<closest){closest=gap;water=lake.id;}
      }
    }
    return {nearestBank:water,bankClearance:round(closest)};
  }
  function parcelClearance(site){
    if(site.kind!=='court')return undefined;
    const w=site.halfWidth,d=site.halfDepth,f=d+site.apron;
    const poly=rect(-w,w,-d,f).map(([x,z])=>groundCoordinates(site,x,z));
    const housesOnParcel=houses.filter(h=>{
      const box=roofs.get(h.key),s=h.size;
      const roof=rect(box.min.x*s,box.max.x*s,box.min.z*s,box.max.z*s)
        .map(([x,z])=>groundCoordinates({...h,angle:h.rot},x,z));
      return overlaps(poly,roof);
    }).length;
    let closest=Infinity;
    for(const road of walk.surface.segments){
      if(road.bridge||road.promenade||!road.name)continue;
      const radius=road.radius-road.sidewalkWidth;
      const diskDistance=p=>{
        const q=localCoordinates(site,p);
        return Math.hypot(Math.max(0,Math.abs(q.x)-w),Math.max(0,-d-q.z,q.z-f));
      };
      const dx=road.b.x-road.a.x,dz=road.b.z-road.a.z,L=Math.hypot(dx,dz);
      const edge=[road.a,road.b].map(p=>({x:p.x-dz/L*.0001,z:p.z+dx/L*.0001}));
      const cross=overlaps(poly,[road.a,road.b,edge[1],edge[0]]);
      const distance=cross?0:Math.min(diskDistance(road.a),diskDistance(road.b),...poly.map(p=>pointSegment(p,road.a,road.b)));
      closest=Math.min(closest,distance-radius);
    }
    const roadClearance=round(closest);
    if(housesOnParcel||roadClearance<-.005)throw Error(site.id+' · nhà lấn sân '+housesOnParcel+' · cách lòng đường '+roadClearance);
    const shore=bankClearance(poly);
    if(poly.some(p=>walk.surface.isWater(p))||shore.bankClearance<(site.id==='nha-tho-lon'?30:2.75)){
      throw Error(site.id+' · khuôn viên quá gần bờ '+shore.nearestBank+' · '+shore.bankClearance);
    }
    return {housesOnParcel,roadClearance,...shore};
  }
  for (const site of world.sites) {
    const card = await json('data/facts/' + site.id + '.json');
    const [description, ...photos] = notes[site.id];
    const referenceLinks = photos.map(id => references.get(id)?.url ?? new URL(id).href);
    const rawPoint = measured.at(site.arrival), stamp = walk.at(site.arrival);
    const route = walk.route(world.spawn, site.arrival);
    if (!walk.surface.contains(stamp) || Math.abs(route.meters - measured.route(survey.spawn, site.arrival).meters) > 0.000001)
      throw Error('Lối nhận dấu hoặc số mét sai tại ' + site.id);
    const geometry = (site.kind === 'street' ? house(991 + 5 * 439) : landmark(site.id)).geometry();
    geometry.computeBoundingBox();
    const size = geometry.boundingBox.getSize(new Vector3());
    const model = { width: round(size.x * site.scale), depth: round(size.z * site.scale), height: round(size.y * site.scale) };
    if (site.kind === 'bridge') {
      const segments = walk.surface.segments.filter(e => e.crossing === 'iron');
      const lengths = segments.map(({a,b}) => Math.hypot(a.x-b.x, a.z-b.z));
      model.width = round(size.z * 1.6);
      model.depth = round(lengths.reduce((a,b) => a + b, 0));
      model.height = round(size.y * 1.22);
      model.spans = lengths.reduce((n,l) => n + Math.max(1, Math.round(l / 5.4)), 0);
    }
    geometry.dispose();
    sites.push({
      id: site.id, name: card.name.vi, description, references: referenceLinks, landmarkCoordinates: card.coords,
      surveyedStamp: {
        lat: +(settings.origin.lat - rawPoint.z * settings.metersPerUnit / metersPerDegree).toFixed(6),
        lon: +(settings.origin.lon + rawPoint.x * settings.metersPerUnit / (metersPerDegree * Math.cos(settings.origin.lat * Math.PI / 180))).toFixed(6)
      },
      center: xy(site), stamp: xy(stamp), kind: site.kind, model, apronDepth: site.apron,
      parcel: parcelClearance(site), routeMeters: Math.round(route.meters)
    });
  }
  if (blocked.length) throw Error('Đường bị chắn: ' + JSON.stringify(blocked));
  const audit = { units: 'Kích thước là đơn vị sa bàn. Mô hình Hàng Đào đo một nhà đại diện. Chiều sâu cầu Long Biên là chiều dài tim cầu đã dựng. Khoảng cách tuyến tính bằng mét OSM.', surveyNodes: survey.nodes.length, surveyEdges: survey.edges.length, displayNodes: world.nodes.length, displayEdges: world.edges.length, alleys: walk.surface.alleys.length, courts: walk.surface.courtyards.length, blockedEdges: blocked.length, sites };
  await writeFile(folder + '/mat-bang.json', JSON.stringify(audit, null, 2) + '\n');
  console.log(sites.length + ' địa danh, ' + audit.displayEdges + ' cạnh đi được, ' + audit.alleys + ' ngõ.');
} finally {
  await server.close();
}
