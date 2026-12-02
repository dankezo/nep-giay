export class PaperSounds{
 private ctx?:AudioContext; private last=0;
 private soles:AudioBuffer[]=[]; private nextSole=0;
 private piano?:HTMLAudioElement;
 unlocked=false; muted=false; pianoEnabled=true; gamePaused=false;
 syncMusic(){
  if(!this.unlocked||this.muted||!this.pianoEnabled||this.gamePaused||document.hidden){
   this.piano?.pause();return;
  }
  if(!this.piano){
   this.piano=new Audio(import.meta.env.BASE_URL+'lakeside-piano.mp3');
   this.piano.loop=true;
  }
  if(this.piano.paused)void this.piano.play().catch(()=>{/* Retry on the next gesture. */});
 }
 unlock(){
  this.unlocked=true;this.syncMusic();if(this.muted||this.gamePaused)return;
  try{const c=this.ctx??=new AudioContext({latencyHint:'interactive'});if(c.state==='suspended')void c.resume().catch(()=>{});}catch{/* Sound is optional. */}
 }
 private footstep(c:AudioContext){
  if(!this.soles.length){
   for(const length of [.054,.062]){
    const buf=c.createBuffer(1,Math.ceil(c.sampleRate*length),c.sampleRate),samples=buf.getChannelData(0);
    let slow=0,fast=0;
    for(let i=0;i<samples.length;i++){
     const noise=Math.random()*2-1,elapsed=i/c.sampleRate;
     slow+=.08*(noise-slow);fast+=.30*(noise-fast);
     const brush=Math.min(1,elapsed/.003)*Math.pow(1-i/samples.length,2);
     samples[i]=(fast-slow)*brush*.027;
    }
    this.soles.push(buf);
   }
  }
  const source=c.createBufferSource();source.buffer=this.soles[this.nextSole];this.nextSole=1-this.nextSole;
  source.connect(c.destination);source.onended=()=>source.disconnect();source.start();
 }
 play(kind:'fold'|'stamp'|'complete'|'step'|'horn'|'discover'|'collect'){
  if(!this.unlocked||this.muted||this.gamePaused||document.hidden)return;
  try{
   const c=this.ctx??=new AudioContext({latencyHint:'interactive'}),t=c.currentTime;
   if(kind==='step'){if(c.state==='running')this.footstep(c);return;}
   if(kind==='discover'||kind==='collect'){
    const notes=kind==='collect'?[659.25,880]:[523.25,659.25];
    notes.forEach((hz,i)=>{const at=t+i*.092,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=hz;
     g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(i?.018:.014,at+.016);
     g.gain.exponentialRampToValueAtTime(.0001,at+.35);o.connect(g).connect(c.destination);o.onended=()=>{o.disconnect();g.disconnect();};o.start(at);o.stop(at+.36);});return;
   }
   if(kind==='horn'){for(const hz of [311,392]){const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.014,t+.04);g.gain.exponentialRampToValueAtTime(.0001,t+.24);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.25);}return;}
   if(kind==='fold'&&t-this.last<0.2)return;this.last=t;
   const dur=kind==='fold'?0.08:0.15,buffer=c.createBuffer(1,Math.ceil(c.sampleRate*dur),c.sampleRate),array=buffer.getChannelData(0);
   for(let i=0;i<array.length;i++)array[i]=(Math.random()*2-1)*Math.pow(1-i/array.length,3);
   const source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();source.buffer=buffer;filter.type=kind==='fold'?'highpass':'lowpass';filter.frequency.value=kind==='fold'?1700:680;gain.gain.value=.085;
   source.connect(filter).connect(gain).connect(c.destination);source.start();
   if(kind==='complete')for(const [i,hz] of [392,494,587].entries()){const o=c.createOscillator(),g=c.createGain();o.frequency.value=hz;g.gain.setValueAtTime(.04,t+i*.14);g.gain.exponentialRampToValueAtTime(.0001,t+i*.14+.5);o.connect(g).connect(c.destination);o.start(t+i*.14);o.stop(t+i*.14+.5)}
  }catch{/* audio may be unavailable in embedded browsers */}
 }
}
