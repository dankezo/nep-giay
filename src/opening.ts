// The illustrated sheet is present in the first HTML paint. Only make its folds
// once the real scene has a frame beneath it, then release the temporary layers.
export function revealLakeside(loader:HTMLElement,motion:MediaQueryList,instant:boolean){
 if(loader.hidden||loader.hasAttribute('data-reveal'))return;
 loader.dataset.reveal='ready';
 loader.setAttribute('aria-hidden','true');
 const listeners=new AbortController(),events={capture:true,passive:true,signal:listeners.signal};
 let frame=0,timer=0,map:HTMLElement|undefined;
 function finish(){
  cancelAnimationFrame(frame);clearTimeout(timer);
  listeners.abort();
  loader.hidden=true;map?.remove();
 }
 if(instant||document.hidden){finish();return;}
 window.addEventListener('pointerdown',finish,events);
 window.addEventListener('keydown',finish,events);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish();},events);
 motion.addEventListener('change',finish,events);
 frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{
  if(motion.matches||!CSS.supports('transform-style','preserve-3d')){
   loader.dataset.reveal='dissolve';
  }else{
   const sheet=loader.querySelector<HTMLElement>('.opening-sheet')!;
   map=document.createElement('div');map.className='opening-map';map.setAttribute('aria-hidden','true');
   const packet=document.createElement('div');packet.className='opening-packet';map.append(packet);
   let parent=packet;
   for(let i=0;i<3;i++){
    const hinge=document.createElement('div');hinge.className='opening-hinge';
    const face=document.createElement('div');face.className='opening-face';
    const panel=sheet.cloneNode(true) as HTMLElement;
    panel.style.left=(-100*i)+'%';face.append(panel);hinge.append(face);parent.append(hinge);parent=hinge;
   }
   loader.append(map);loader.dataset.reveal='fold';
  }
  // Child hinges and printed shadows also emit animationend.
  loader.addEventListener('animationend',e=>{
   if(e.animationName==='map-depart'||e.animationName==='print-dissolve')finish();
  },{signal:listeners.signal});
  timer=window.setTimeout(finish,motion.matches?250:1250);
 });});
}
