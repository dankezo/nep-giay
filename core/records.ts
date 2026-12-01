import {read,save} from './preferences';

const tracks=['he-nang','vit-tren-ho','chuyen-tau-dem'];
export class RecordPlayer {
 private audio=new Audio();
 private index=0;
 enabled=read('musicOn',true);
 constructor(){
  this.audio.preload='none';this.audio.volume=.24;
  this.audio.addEventListener('ended',()=>{this.index=(this.index+1)%tracks.length;this.audio.removeAttribute('src');this.start();});
 }
 start(){
  if(!this.enabled||this.audio.muted||!this.audio.paused)return;
  if(!this.audio.getAttribute('src'))this.audio.src=import.meta.env.BASE_URL+'music/'+tracks[this.index]+'.mp3?mix=kevin-jazz-1';
  void this.audio.play().catch(()=>{});
 }
 mute(value:boolean){this.audio.muted=value;if(value)this.audio.pause();else this.start();}
 toggle(){this.enabled=!this.enabled;save('musicOn',this.enabled);if(this.enabled)this.start();else this.audio.pause();}
}
