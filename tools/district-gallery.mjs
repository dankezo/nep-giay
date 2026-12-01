import {readFile, writeFile} from 'node:fs/promises';

const folder = 'evidence/khu-pho';
const audit = JSON.parse(await readFile(folder + '/mat-bang.json', 'utf8'));
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const image = (file, alt) => `<figure><a href="${esc(file)}"><img loading="lazy" src="${esc(file)}" alt="${esc(alt)}"></a><figcaption>${esc(alt)}</figcaption></figure>`;
const films = [
  ['cau-the-huc', 'Từ bờ hồ vào sân đền'],
  ['ngo-hep', 'Máy quay theo người vào ngõ'],
  ['giu-chi-duong', 'Rẽ khỏi tuyến rồi tiếp tục đi']
];
const stations = [['ngang-approach','Đầu đường'], ['ngang-gate','Trước cổng'], ['ngang-stamp','Điểm nhận dấu'], ['doc-stamp','Góc dọc tại điểm nhận dấu']];
const body = audit.sites.map(({id,name,description,references,landmarkCoordinates:c,model,routeMeters}) => `
  <section id="${id}"><h2>${esc(name)}</h2><p>${esc(description)}</p>
  <p class="meta">Từ bờ hồ · ${routeMeters.toLocaleString('vi-VN')} m &nbsp;|&nbsp;
  ${id === 'hang-dao' ? 'Một nhà đại diện' : id === 'long-bien' ? 'Toàn đoạn cầu trong cảnh' : 'Khối công trình'} · rộng ${model.width}, sâu ${model.depth}, cao ${model.height} đơn vị sa bàn</p>
  <article>${stations.map(([key,title]) => image('anh/' + id + '-' + key + '.jpg', title)).join('')}</article>
  <p class="meta"><a href="${esc(c.coordsSource)}">Tọa độ địa danh</a> · ${references.map((url,i) => '<a href="' + esc(url) + '">Tư liệu ' + (i+1) + '</a>').join(' · ')}</p></section>`).join('');
await writeFile(folder + '/index.html', `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${audit.sites.length} điểm dừng · Nếp Giấy</title>
<style>*{box-sizing:border-box}body{margin:0 auto;max-width:1500px;padding:3vw;background:#f6efdb;color:#343b30;font:18px/1.5 Georgia,serif}h1,h2{font-weight:500;line-height:1.13}h1{font-size:clamp(36px,5vw,70px);margin-bottom:.2em}a{color:#285c4e;text-underline-offset:3px}header,section{padding-bottom:1em}section{border-top:1px solid #bcaf92}article,.films{display:grid;gap:10px}article{grid-template-columns:repeat(3,1fr) .42fr}.films{grid-template-columns:repeat(3,1fr);margin:1.2em 0}video,img{display:block;width:100%;height:auto}figure{margin:0}figcaption,.meta{font:15px/1.5 system-ui,sans-serif;margin:.45em 0 1em}nav{margin:1em 0}nav a{display:inline-block;margin-right:.85em}details summary{cursor:pointer}@media(max-width:700px){article{grid-template-columns:1fr 1fr}.films{grid-template-columns:1fr}body{padding:4vw}}</style>
<header><h1>Hà Nội, ${audit.sites.length} điểm dừng</h1><p>Bấm vào ảnh để xem ở kích thước gốc. Mỗi địa danh có ba ảnh dọc đường tới điểm nhận dấu và một ảnh ở màn hình dọc.</p>
<p><a href="../so-sanh-sau-goc.png">Đối chiếu hai phong cách ở sáu góc</a> · <a href="mat-bang.json">Số đo, tọa độ và tuyến của từng điểm</a></p>
<details><summary>So sánh tranh ý tưởng với cảnh chơi ở Ngọc Sơn, Văn Miếu và Hàng Đào</summary>
${image('ba-khu-mau.png','Tranh ý tưởng cho ba khu mẫu')}
<div class="films">${image('anh/ngoc-son-ngang-gate.jpg','Cảnh chơi · cầu Thê Húc')}${image('anh/van-mieu-ngang-stamp.jpg','Cảnh chơi · sân Khuê Văn Các')}${image('anh/hang-dao-ngang-stamp.jpg','Cảnh chơi · hai dãy nhà trên phố Hàng Đào')}</div></details>
<div class="films">${films.map(([id,title]) => '<figure><video controls playsinline preload="none" poster="anh/'+({'cau-the-huc':'ngoc-son','ngo-hep':'hang-dao','giu-chi-duong':'thap-rua'}[id])+'-ngang-approach.jpg" src="'+id+'.mp4"></video><figcaption>'+title+'</figcaption></figure>').join('')}</div>
<details><summary>Chọn địa danh</summary><nav>${audit.sites.map(s=>'<a href="#'+s.id+'">'+esc(s.name)+'</a>').join('')}</nav></details></header>${body}</html>`);
