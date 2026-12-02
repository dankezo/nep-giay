import type {Point} from '../render/contract';

/** A held finger remains the owner even when a second finger touches the screen. */
export function bindWalkingStick(stick:HTMLElement,begin:()=>boolean,change:(direction:Point|null)=>void){
 let touchId:number|null=null,pointerId:number|null=null,bounds:DOMRect;
 const nativeTouch='ontouchstart' in window;
 function steer(x:number,y:number){
  const dx=(x-bounds.left-bounds.width/2)/(bounds.width*.4),dz=(y-bounds.top-bounds.height/2)/(bounds.height*.4);
  const magnitude=Math.max(1,Math.hypot(dx,dz));
  const direction={x:dx/magnitude,z:dz/magnitude};
  change(direction);
  stick.style.setProperty('--jx',direction.x*14+'px');
  stick.style.setProperty('--jz',direction.z*14+'px');
 }
 function stop(){
  if(touchId===null&&pointerId===null)return;
  const captured=pointerId;touchId=pointerId=null;
  change(null);
  stick.style.removeProperty('--jx');stick.style.removeProperty('--jz');
  if(captured!==null&&stick.hasPointerCapture(captured))stick.releasePointerCapture(captured);
 }
 function find(list:TouchList){
  for(let i=0;i<list.length;i++)if(list[i].identifier===touchId)return list[i];
 }
 // Touch events keep both the contact identifier and the current list of fingers.
 // They continue to target the starting element when the thumb slides outside it.
 if(nativeTouch){
  window.addEventListener('touchstart',e=>{
   if(touchId!==null&&(!find(e.touches)||find(e.changedTouches)))stop();
  },{capture:true,passive:true});
  stick.addEventListener('touchstart',e=>{
   if(touchId!==null||pointerId!==null||!e.changedTouches.length||!begin())return;
   const finger=e.changedTouches[0];touchId=finger.identifier;bounds=stick.getBoundingClientRect();
   steer(finger.clientX,finger.clientY);
   if(e.cancelable)e.preventDefault();
  },{passive:false});
  stick.addEventListener('touchmove',e=>{
   if(touchId===null)return;
   const finger=find(e.touches);
   if(!finger){stop();return;}
   steer(finger.clientX,finger.clientY);
   if(e.cancelable)e.preventDefault();
  },{passive:false});
  for(const type of ['touchend','touchcancel'] as const){
   window.addEventListener(type,e=>{
    if(touchId!==null&&(find(e.changedTouches)||!find(e.touches)))stop();
   },{capture:true,passive:true});
  }
 }
 stick.addEventListener('pointerdown',e=>{
  if((e.pointerType==='touch'&&nativeTouch)||e.button!==0||touchId!==null)return;
  if(pointerId!==null){if(!e.isPrimary)return;stop();}
  if(!begin())return;
  pointerId=e.pointerId;bounds=stick.getBoundingClientRect();
  try{stick.setPointerCapture(pointerId);}catch{stop();return;}
  steer(e.clientX,e.clientY);e.preventDefault();
 });
 stick.addEventListener('pointermove',e=>{
  if(e.pointerId!==pointerId)return;
  if(e.buttons===0){stop();return;}
  steer(e.clientX,e.clientY);e.preventDefault();
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'] as const){
  window.addEventListener(type,e=>{if(e.pointerId===pointerId)stop();},true);
 }
 window.addEventListener('pagehide',stop);
 return stop;
}
