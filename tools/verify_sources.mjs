import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const folder = path.join(root, 'data', 'facts');
const cards = await Promise.all((await readdir(folder)).filter(n => n.endsWith('.json')).sort().map(
  async name => JSON.parse(await readFile(path.join(folder, name), 'utf8'))
));
const offline = process.argv.includes('--offline');
const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Bangkok' }).format(new Date());
const issues = [];
const entries = [];
const fetched = new Map();

function plain(html) {
  return html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#(x[0-9a-f]+|\d+);/gi, (original, n) => {
      const code = n[0].toLowerCase() === 'x' ? parseInt(n.slice(1), 16) : Number(n);
      return code <= 0x10ffff ? String.fromCodePoint(code) : original;
    })
    .replace(/&([AEIOUYaeiouy])(acute|grave|circ|tilde|uml);/g,(_,letter,accent)=>
      (letter+({acute:'\u0301',grave:'\u0300',circ:'\u0302',tilde:'\u0303',uml:'\u0308'}[accent])).normalize('NFC'))
    .replace(/&(nbsp|amp|quot|rsquo|apos);/gi, (_, key) => ({nbsp:' ',amp:'&',quot:'"',rsquo:'’',apos:"'"})[key.toLowerCase()]);
}
function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')
    .replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
function checkURL(value) {
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
}
async function get(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {'User-Agent':'HanoiAutumnResearch/1.0 (educational browser map)'},
        signal: AbortSignal.timeout(18000)
      });
      if (response.status !== 200) throw new Error('HTTP ' + response.status);
      if (response.headers.get('content-type')?.includes('pdf')) {
        const bytes = new Uint8Array(await response.arrayBuffer());
        if (new TextDecoder().decode(bytes.slice(0,5)) !== '%PDF-') throw new Error('Tệp PDF không hợp lệ');
        return {body:'', status:'HTTP 200 · PDF'};
      }
      return {body:normalize(plain(await response.text())), status:'HTTP 200'};
    } catch (error) {
      if (attempt === 1) return {error: error.cause?.code || error.message};
      await new Promise(done => setTimeout(done, 500));
    }
  }
}
const urls = new Set();
const ids = new Set();
for (const card of cards) {
  if (ids.has(card.id)) issues.push(card.id + ' · Mã trùng.');
  ids.add(card.id);
  for (const [field,max] of [['name',Infinity],['tagline',12],['body',55],...(card.background?[['background',55]]:[]),['wow',30]]) {
    for (const lang of ['vi','en']) {
      const text = card[field]?.[lang]?.trim();
      if (!text || text.split(/\s+/).length > max) issues.push([card.id,field,lang,'độ dài'].join(' · '));
    }
  }
  if (!(card.coords?.lat > 20.9 && card.coords.lat < 21.2 && card.coords.lon > 105.7 && card.coords.lon < 106 && checkURL(card.coords.coordsSource))) {
    issues.push(card.id + ' · Tọa độ hoặc nguồn tọa độ không hợp lệ.');
  } else urls.add(card.coords.coordsSource);
  for(const row of card.milestones??[]){
    if(!row.vi?.trim()||!row.en?.trim()||!row.date?.trim()||!card.claims.some(c=>c.id===row.claim&&c.appearsIn.includes('history')&&c.sources.length))
      issues.push(card.id+' · Mốc lịch sử thiếu lời dẫn hoặc trích nguồn.');
  }
  const covered = new Set();
  for (const claim of card.claims ?? []) {
    if (!claim.text_en?.trim() || !claim.sources?.length) issues.push(card.id + ' · Nhận định thiếu nguồn/nội dung.');
    for (const field of claim.appearsIn ?? []) covered.add(field);
    const publishers = new Set(claim.sources?.map(s => s.publisher));
    if (/\b(\d+|first|largest|oldest|only)\b/i.test(claim.text_en) && !claim.sources?.some(s => s.tier === 1) && publishers.size < 2) {
      issues.push(claim.id + ' · Nhận định định lượng cần nguồn sơ cấp hoặc hai nguồn độc lập.');
    }
    for (const s of claim.sources ?? []) {
      if (!checkURL(s.url) || !s.publisher || !s.evidence || !s.title || !s.accessed || !s.matchTerms?.length) {
        issues.push(claim.id + ' · Thiếu bằng chứng hoặc URL.'); continue;
      }
      urls.add(s.url);
      entries.push({card,claim,source:s});
    }
  }
  if (!covered.has('body') || !covered.has('wow') || (card.background && !covered.has('background'))) issues.push(card.id + ' · Phần thẻ chưa gắn với nhận định.');
}
const quests = JSON.parse(await readFile(path.join(root, 'data', 'quests.json'), 'utf8'));
const byId = new Map(cards.map(card => [card.id, card]));
for (const trail of quests.trails) {
  for (const id of trail.landmarks) {
    const card = byId.get(id);
    if (!card) issues.push(trail.id + ' · Thiếu thẻ ' + id);
    if (trail.evidenceTopic && !card?.claims.some(c => c.topic === trail.evidenceTopic && c.sources?.length)) {
      issues.push(trail.id + ' · Chưa có nhận định về chủ đề tại ' + id);
    }
  }
}
if (!offline) {
  const pending = Array.from(urls)[Symbol.iterator]();
  async function worker() {
    for (const url of pending) fetched.set(url, await get(url));
  }
  await Promise.all(Array.from({length:4}, worker));
}
const lines = ['# Nhật ký kiểm chứng nội dung', '', 'Ngày kiểm tra '+date+'. Mỗi dòng đối chiếu một nhận định trên thẻ với trang đã mở. Cụm từ chỉ ra đoạn cần đọc. Ý nghĩa, bản dịch và cách diễn đạt cần được duyệt bằng đọc đối chiếu.', '',
  '| Địa danh | Nội dung trên thẻ | Bằng chứng khi đối chiếu | Kết quả |','|---|---|---|---|'];
const esc = text => String(text).replaceAll('|','\\|').replace(/\s+/g,' ').trim();
for (const {card,claim,source} of entries) {
  let status = 'Kiểm tra cấu trúc';
  if (!offline) {
    const page = fetched.get(source.url);
    const missing = source.matchTerms.filter(term => !page?.body?.includes(normalize(term)));
    if (page?.error || missing.length) {
      status = page?.error || ('Thiếu cụm '+ missing.join(', '));
      issues.push(claim.id+' · '+status);
    } else status = 'HTTP 200 · tìm thấy các cụm';
  }
  lines.push('| '+[card.name.vi,claim.text_en,esc(source.evidence)+' ['+esc(source.publisher)+']('+source.url+')',status].map(esc).join(' | ')+' |');
}
for (const card of cards) {
  const err = fetched.get(card.coords?.coordsSource)?.error;
  if (!offline && err) issues.push(card.id+' · Nguồn tọa độ: '+err);
}
if (!offline) {
  lines.push('','## Tọa độ','','Điểm ghi trên thẻ là tọa độ địa danh. Nút đi bộ và điểm quan sát bên bờ thuộc dữ liệu bản đồ.','');
  for (const c of cards) lines.push('- '+c.name.vi+' · '+c.coords.lat+', '+c.coords.lon+' · [Nguồn tọa độ]('+c.coords.coordsSource+') · '+(fetched.get(c.coords.coordsSource)?.status || 'Cần xem lại'));
  lines.push('','## Tổng hợp','',cards.length+' thẻ, '+entries.length+' dòng đối chiếu, '+issues.length+' lỗi.','');
  if (issues.length) lines.push(...issues.map(x => '- '+x),'');
  await mkdir(path.join(root,'docs'),{recursive:true});
  await writeFile(path.join(root,'docs','FACT_AUDIT.md'),lines.join('\n'),'utf8');
}
console.log(cards.length+' thẻ · '+entries.length+' dòng đối chiếu · '+(offline?'ngoại tuyến':urls.size+' URL')+' · '+issues.length+' lỗi');
if (issues.length) { console.error(issues.join('\n')); process.exitCode=1; }
