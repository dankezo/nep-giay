import portrait from './danny-phan.svg?inline';
import type {Lang} from '../render/contract';

const papercraft = '<a href="https://github.com/xikhar/papercraft" target="_blank" rel="noopener">papercraft</a>';

export function authorNote(lang: Lang) {
 const vi = lang === 'vi';
 const letter = vi
   ? `<p>Mình làm Nếp Giấy từ cảm hứng khi chơi ${papercraft} của Shikhar, và từ chút tình cảm mình dành cho Hà Nội. Mình muốn gấp một góc thành phố vào đây để bạn cũng có thể ghé qua.</p>
      <p>Biết đâu một ngày nào đó, mình sẽ dựng được cả Hà Nội tỉ lệ 1:1 và thử thêm nhiều chất liệu khác nữa. Mong mọi người chơi vui và ủng hộ mình nha :D</p>`
   : `<p>Playing Shikhar’s ${papercraft} inspired me to make Nếp Giấy. The rest came from my love for Hanoi. I wanted to fold a little corner of the city into a game you could visit, too.</p>
      <p>Maybe one day I’ll build Hanoi at 1:1 scale and try my hand at other materials. I hope you have fun exploring. Thanks for cheering me on :D</p>`;
 return `<article class="author-letter">
   <img class="author-portrait" src="${portrait}" width="500" height="528" alt="${vi ? 'Danny Phan đeo kính tròn, mỉm cười và giơ tay chữ V' : 'Danny Phan smiling in round glasses and making a peace sign'}">
   ${letter}<p class="author-sign">Have a good day!<br><i>Danny</i></p>
   <footer><a href="https://github.com/dankezo" target="_blank" rel="noopener">GitHub ↗</a>
   <a href="https://dannyphan.me/" target="_blank" rel="noopener">dannyphan.me ↗</a></footer>
 </article>`;
}
