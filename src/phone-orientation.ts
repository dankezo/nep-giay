import type {Lang} from '../render/contract';
import {illustration} from './art';

export const phonePortrait = matchMedia('(pointer: coarse) and (max-width: 600px) and (orientation: portrait)');

const turnSheet = document.createElement('dialog');
turnSheet.id = 'turn-phone';
turnSheet.setAttribute('aria-labelledby', 'turn-title');
turnSheet.setAttribute('aria-describedby', 'turn-note');
turnSheet.addEventListener('cancel', event => event.preventDefault());

export function labelTurnSheet(lang: Lang) {
  const vi = lang === 'vi';
  turnSheet.innerHTML = `<div class="turn-print" aria-hidden="true">
    <div class="turn-stamp">${illustration('thap-rua')}</div>
    <svg viewBox="0 0 94 70" class="turn-arrow" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <path d="M9 55C8 27 36 8 68 17m-7-9 10 10-15 5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg></div>
    <p class="turn-imprint">Nếp Giấy</p>
    <h1 id="turn-title">${vi ? 'Xoay ngang để nhìn rộng hơn' : 'Turn for a wider view'}</h1>
    <p id="turn-note">${vi ? 'Bạn cũng có thể giữ điện thoại theo chiều dọc để dạo quanh hồ.' : 'You can also keep your phone upright for a walk around the lake.'}</p>
    <button id="play-portrait" class="ink-button" type="button">${vi ? 'Chơi dọc' : 'Play in portrait'}</button>`;
}
export function showTurnSheet() {
  if (!turnSheet.isConnected) document.body.append(turnSheet);
  if (!turnSheet.open) turnSheet.showModal();
}
export function hideTurnSheet() {
  if (!turnSheet.open) return;
  turnSheet.close();
  turnSheet.remove();
}
