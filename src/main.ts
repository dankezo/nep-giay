import {revealLakeside} from './opening';
import {nextBanter,readingTime} from './banter';
import type {RideMode,StreetRide} from '../render/contract';
import './page.css';
import {nearPlaces} from '../core/nearby';
import type {Daylight} from '../render/contract';
import playMap from '../data/play-world.json';
import {phonePortrait, labelTurnSheet, showTurnSheet, hideTurnSheet} from './phone-orientation';
import {authorNote} from './author';
import {bindWalkingStick} from './walking-stick';
import {coverMark, compassRose} from './bindings';
import vi from '../core/i18n/vi.json';import en from '../core/i18n/en.json';
import type {Fact,Lang,Point,StyleInstance,World,Pair} from '../render/contract';
import {Streets,Walker} from '../core/navigation';import {read,save,validLang,initialLang,countryLanguage,cleanStamps,foldText} from '../core/preferences';
import {loadPack,styles} from '../render/loader';import {PaperSounds} from '../core/sounds';
import {icon,escape as esc,illustration,leafSprig} from './art';import {mapPicture} from './maps';
import fieldNotes from '../data/observations.json';
const observations:Record<string,{vi:string;en:string;url:string}>=fieldNotes;
const fm=import.meta.glob<Fact>('../data/facts/*.json',{eager:true,import:'default'});
const qm=import.meta.glob<{trails:{id:string;name:Pair;landmarks:string[]}[]}>('../data/quests.json',{eager:true,import:'default'});
const world=playMap as World,facts=new Map(Object.values(fm).map(f=>[f.id,f]));
const proximity=nearPlaces(world);
type LightMode=Daylight|'auto';
let lightMode:LightMode=read('daylight','auto'),activeLight:Daylight='afternoon',zoneId='',zoneName='',zoneTimer=0;
const districts:Record<string,Pair>={
 'ho-guom':{vi:'Hồ Gươm',en:'Sword Lake'},'ho-tay':{vi:'Hồ Tây',en:'West Lake'},
 'pho-co':{vi:'Phố cổ',en:'Old Quarter'},'di-san':{vi:'Ba Đình – Hoàng Thành',en:'Ba Đình and the Citadel'},
 'pho-phap':{vi:'Nhà Chung – Tràng Tiền',en:'Nhà Chung and Tràng Tiền'},'long-bien':{vi:'Bãi sông Long Biên',en:'Long Biên riverbank'},
 'van-mieu':{vi:'Văn Miếu – phố đường tàu',en:'Temple of Literature and railway quarter'}
};
const lightsText:Record<LightMode,Pair>={auto:{vi:'Theo vòng ngày',en:'Day cycle'},morning:{vi:'Sáng',en:'Morning'},afternoon:{vi:'Chiều',en:'Afternoon'},night:{vi:'Tối',en:'Night'}};
if(!Object.hasOwn(lightsText,lightMode))lightMode='auto';
const trails=Object.values(qm)[0]?.trails??[];
const $=<T extends Element=HTMLElement>(q:string)=>document.querySelector<T>(q)!;
const qs=new URLSearchParams(location.search),urlLang=qs.get('lang'),savedLang=read<unknown>('language',null);
let lang:Lang=initialLang(urlLang,savedLang,navigator.language),manualLang=false;
const t=(k:keyof typeof vi)=>(lang==='vi'?vi:en)[k];
// A portrait choice lasts through rotations, until the next page load.
let portraitAllowed=false;
const waitingForRotation=()=>phonePortrait.matches&&!portraitAllowed;
const touchControls=matchMedia('(pointer: coarse)');
let lowPower=read<unknown>('lowPower',false)===true;
let largePrint=read<unknown>('largePrint',false)===true;
const sound=new PaperSounds();sound.muted=read('muted',false);sound.pianoEnabled=read('piano',true);
const streets=new Streets(world),walker=new Walker(streets,world.spawn);
const landmarks=new Map(world.landmarks.map(l=>[l.id,l])),stamps=cleanStamps(read('stamps',[]),new Set(landmarks.keys()));
const name=(id:string)=>facts.get(id)?.name[lang]??id;
const landmark=(id:string)=>landmarks.get(id)!;
const fact=(id:string)=>facts.get(id)!;
let savedBearing:number|undefined;
let selected='thap-rua',target:string|null=null,auto=false,routeSteps:string[]=[],guide:Point[]=[],zoom=1,phase=0;
let instance:StyleInstance|undefined,packName=qs.get('style')||'papercraft-autumn',styleEpoch=0;
let modalType='',cardId='',listQuery='',activeTrail=read('trail',''),arrivalId:string|null=null,prevFocus:HTMLElement|null=null;
function nextTrailStop(){return trails.find(tr=>tr.id===activeTrail)?.landmarks.find(id=>!stamps.has(id));}
function syncRenderPause(){instance?.setPaused?.(document.hidden||waitingForRotation()||touchControls.matches&&!!modalType);}
const reviewEnabled=import.meta.env.DEV||import.meta.env.MODE==='review';
const capture=reviewEnabled?qs.get('capture'):null;
const testRate=capture==='test'?80:1;
let hasMoved=false;
let footPath:Point[]=[], lastFootPoint:Point|null=null;
const velocity:Point={x:0,z:0};
function cancelFootPath(){
 footPath=[];lastFootPoint=null;instance?.setFootTarget?.(null);
}
const views=['street','high','shoulder','first','reverse'] as const;
let viewIndex=0,ride:RideMode=null,flightStart=0,flightFrom:Point={x:0,z:0},speechUntil=0;
const speechFadeMs=300;
let nextSpeech=2400;
function viewLabel(){
 const b=$('#street-tools [data-act="view"]'),names=lang==='vi'?['Sa bàn','Từ trên cao','Sau vai','Góc thứ nhất','Góc đối diện']:['Diorama','Bird’s-eye view','Over the shoulder','First person','Reverse view'];
 b.innerHTML=icon('camera',21)+'<kbd aria-hidden="true">[V]</kbd>';b.setAttribute('aria-keyshortcuts','V');b.title=(lang==='vi'?'Đổi góc nhìn · ':'Change view · ')+names[viewIndex];b.setAttribute('aria-label',b.title+' [V]');b.dataset.viewName=names[viewIndex];
}
let viewTimer=0;
function setGameView(){instance?.setView?.(views[viewIndex]);viewLabel();const b=$('#street-tools [data-act="view"]');b.dataset.switched='';announce(b.title);
 window.clearTimeout(viewTimer);viewTimer=window.setTimeout(()=>delete b.dataset.switched,1500);}
let pickupUntil=0;
const travelModes={taxi:{vi:'Taxi',en:'Taxi'},motorbike:{vi:'Xe ôm',en:'Motorbike taxi'},cyclo:{vi:'Xích lô',en:'Cyclo'},foot:{vi:'Đi bộ',en:'Walk'}};
let chosenTravel:keyof typeof travelModes='taxi';
const streetRide=()=>ride!==null&&ride!=='ufo';
function endRide(){pickupUntil=0;cabVisible=false;ride=null;instance?.setRide?.(null);document.body.removeAttribute('data-ride');}
function startHome(){
 if(ride==='ufo')return;
 if(modalType)hideDialog();clearTarget();keys.clear();releaseStick();velocity.x=velocity.z=0;
 viewIndex=0;instance?.setView?.('street');viewLabel();$('#stage').style.setProperty('--beam-wash','0');flightFrom={...walker.pos};flightStart=performance.now();ride='ufo';document.body.dataset.ride='ufo';
 instance?.setRide?.('ufo',0);$('#scene').focus();
}
function flyHome(now:number){
 const home=streets.at(world.spawn),t=Math.min(1,(now-flightStart)/(reduce.matches?150:4800));
 const smooth=(v:number)=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u);};
 const a=smooth((t-.32)/.32),p=t<.48?flightFrom:home;
 $('#stage').style.setProperty('--beam-wash',String(reduce.matches?0:smooth((t-.36)/.10)*(1-smooth((t-.51)/.105))));
 const magnification=reduce.matches?zoom:zoom+1.05*Math.sin(Math.PI*Math.min(1,t/.36))-.42*Math.sin(a*Math.PI)+.78*Math.sin(Math.PI*smooth((t-.60)/.40));
 instance?.setRide?.('ufo',t);instance?.setHero(p,walker.heading,'idle');instance?.setCameraTarget(p,{zoom:magnification});
 if(t>=1){walker.reset(world.spawn);endRide();$('#stage').style.removeProperty('--beam-wash');instance?.setHero(walker.pos,walker.heading,'idle');instance?.setCameraTarget(walker.pos,{zoom,snap:true});phase=0;updateProgress(true);}
}

function pickGround(p:Point){
 if(modalType||studyId||ride==='ufo'||joystick)return false;
 const steps=walker.planToPoint(p);if(!steps.length)return false;
 if(streetRide())endRide();auto=false;footPath=steps;renderAction();lastFootPoint={...p};
 velocity.x=velocity.z=0;instance?.setFootTarget?.(p);sound.unlock();$('#scene').focus();return true;
}
let lastUi=0,latestRemaining=Infinity,pendingComplete=false,lastFrame=performance.now(),joystick:Point|null=null;
let releaseStick:()=>void=()=>{};
let inputBasis:Point|null=null;
let cabVisible=false;
function showCab(value:boolean){cabVisible=value;instance?.setRide?.(value?ride:null);}
function roadForCab(){
 const q=streets.surface.nearest(walker.pos);
 return !!q&&(q.segment.carriageway||q.segment.crossing==='iron')&&q.distance<=q.segment.radius&&streets.surface.travel(walker.pos)==='foot';
}
const keys=new Set<string>(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const sceneButtons=(action:string,ic:string,k:keyof typeof vi)=>'<button type="button" class="round" data-act="'+action+'" title="'+t(k)+'" aria-label="'+t(k)+'">'+icon(ic)+'</button>';
function updateLight(now:number){
 const light=lightMode==='auto'?(['afternoon','night','morning'] as const)[Math.floor(now/120000)%3]:lightMode;
 if(light!==activeLight){activeLight=light;instance?.setDaylight?.(light);document.body.dataset.light=light;}
}
const fmtMeters=(m:number)=>Number.isFinite(m)?m>=1000?(m/1000).toLocaleString(lang,{maximumFractionDigits:1})+' km':Math.round(m)+' m':'—';
const numberOf=(id:string)=>String(world.landmarks.findIndex(l=>l.id===id)+1).padStart(2,'0');
const routeTo=(id:string)=>walker.route(landmark(id).arrival);
function actionButton(act:string,ic:string,label:string,cls='primary'){return '<button class="'+cls+'" data-act="'+act+'">'+icon(ic,17)+esc(label)+'</button>'}
function initShell(){
 $('#app').innerHTML='<main id="stage" class="stage"><div id="scene" role="group" tabindex="0"></div><button id="head-read" data-act="near-read" hidden><span aria-hidden="true"><b>[I]</b>'+icon('book',17)+'</span></button><div id="zone-pop" aria-live="polite"></div><div id="place-title" aria-hidden="true"></div><button id="manual" data-act="journal" aria-keyshortcuts="B" aria-haspopup="dialog">'+coverMark+'<span></span></button><button type="button" id="author-key" data-act="author" aria-haspopup="dialog">'+icon('leaf',15)+'<span></span></button><div id="mini-dock"><button id="mini" data-act="map" aria-haspopup="dialog">'+compassRose+'<i id="mini-chart"></i><span id="mini-caption"></span></button><button id="home-key" data-act="home"></button></div><div id="street-tools"><button data-act="view"></button><button data-act="phone"></button></div><section id="study-tools" hidden></section><div id="achievement" popover="manual" role="status" aria-live="polite"></div><div id="npc-line" aria-hidden="true"></div><div class="navigator"><div id="routeAction"></div><div id="arrival"></div></div><div class="stick" id="stick"><i></i></div><dialog id="dlg" aria-labelledby="dialogtitle"><div class="binding"><div class="dialogbody"></div></div></dialog></main><div id="announce" aria-live="polite" class="sr"></div>';
}
function paintLabels(){
 labelTurnSheet(lang);
 document.documentElement.lang=lang;document.title=t('title')+' '+t('season')+' · Nếp Giấy';
 $('#place-title').innerHTML='<i></i><span>'+t('title')+' <em>'+t('season')+'</em></span>';
 $('#manual span').innerHTML=esc(t('journal'))+'<b class="key-hint" aria-hidden="true"> [B]</b>';$('#manual').setAttribute('aria-label',t('journal')+' [B]');
 $('#author-key span').textContent=t('author');
 $('#mini span').textContent=t('openMap');$('#mini').setAttribute('aria-labelledby','mini-caption');
 $('#scene').setAttribute('aria-label',t('scene'));
 const tool=(sel:string,ic:string,label:string)=>{const b=$(sel);const key=ic==='home'?'H':'C';b.innerHTML=icon(ic,20)+'<kbd aria-hidden="true">['+key+']</kbd>';b.setAttribute('aria-keyshortcuts',key);b.setAttribute('aria-label',label+' ['+key+']');b.title=label+' ['+key+']';};
 tool('#home-key','home',lang==='vi'?'Về bờ Hồ Gươm':'Return to the lakeside');
 tool('#street-tools [data-act="phone"]','phone',lang==='vi'?'Chọn cách đi':'Choose transport');viewLabel();
 if(!instance){
  const opening=$('#loading');opening.querySelector('h1')!.innerHTML=lang==='vi'?'Hà Nội<span>mùa thu</span>':'Hanoi<span>in autumn</span>';
  opening.querySelector('p')!.textContent=t('unready');
 }
 renderBook();updateProgress(true);if(modalType)renderModal();
}
function stampPlate(id:string,large=false){
 const coords=fact(id)?.coords;const coord=coords?coords.lat.toFixed(3)+'° N · '+coords.lon.toFixed(3)+'° E':'';
 return '<div class="postplate '+(large?'large ':'')+(stamps.has(id)?'inked':'')+'"><div class="ticket"><div class="posttop"><span>HÀ NỘI</span><span>'+numberOf(id)+'</span></div>'+illustration(id)+'<div class="postbottom">'+esc(coord)+'</div></div><div class="postlines"><i></i><i></i><i></i></div></div>';
}
function row(id:string,action='pick'){const checked=stamps.has(id);return '<button class="site-row" data-'+action+'="'+id+'"><span class="smallprint">'+illustration(id)+'</span><span><strong>'+esc(name(id))+'</strong><small>'+fmtMeters(routeTo(id).meters)+' · '+t(checked?'visited':'unvisited')+'</small></span>'+icon(checked?'check':'chevron',16)+'</button>'}
function renderBook(){renderAction()}
function renderAction(){
 const el=$('#routeAction');if(!el)return;
 if(!target){el.replaceChildren();return}
 const near=arrivalId===target&&!ride;
 const actionLabel=auto&&streetRide()?(lang==='vi'?'Xuống xe':'Get off'):t(auto?'stop':'follow');
 el.innerHTML='<div class="route-strip"><div class="route-place">'+icon('route',16)+'<span>'+esc(name(target))+'</span><small id="remaining">'+fmtMeters(latestRemaining)+'</small></div>'+
  (near?actionButton('read','stamp',t(stamps.has(target)?'reread':'read')):actionButton(auto?'stop':'follow',auto?'pause':'walk',actionLabel))+
  '<button class="cancel-route" data-act="clear" aria-label="'+t('close')+'">'+icon('close',15)+'</button></div>';
}
const discovered=cleanStamps(read('discovered',[]),new Set(landmarks.keys()));
for(const id of stamps)discovered.add(id);
let rewardTimer=0;
function achievement(id:string,kind:'discover'|'collect'){
 const toast=$('#achievement'),caption=lang==='vi'?(kind==='discover'?'Khám phá địa danh':'Dấu hộ chiếu mới'):(kind==='discover'?'Place discovered':'New passport stamp');
 toast.innerHTML='<span class="award-seal">'+icon(kind==='collect'?'stamp':'compass',23)+'</span><div><small>'+caption+'</small><strong>'+esc(name(id))+'</strong></div>';
 const popover=typeof toast.showPopover==='function';
 if(popover){if(toast.matches(':popover-open'))toast.hidePopover();toast.showPopover();}
 else{(modalType?$('#dlg'):$('#stage')).append(toast);toast.classList.add('reward-visible');}
 sound.play(kind);
 window.clearTimeout(rewardTimer);rewardTimer=window.setTimeout(()=>{if(popover&&toast.matches(':popover-open'))toast.hidePopover();toast.classList.remove('reward-visible');},3200);
}
function announce(msg:string){$('#announce').textContent=msg}
function pin(id:string,begin=true){
 if(!landmarks.has(id)||ride==='ufo')return;endRide();cancelFootPath();selected=id;auto=false;
 if(begin){if(target&&target!==id)instance?.placeMarker(target,stamps.has(target)?'visited':'landmark');target=id;instance?.placeMarker(id,'target');refreshRoute()}
 renderBook();updateProgress(true);
}
function refreshRoute(){
 if(!target){guide=[];return}
 const r=routeTo(target);
 const projection=streets.surface.nearest(walker.pos);
 const entry=projection&&projection.distance>.025?walker.planToPoint(projection.point):[];
 if(projection&&projection.distance>.025&&!entry.length){auto=false;guide=[];instance?.clearGuide();return;}
 routeSteps=r.ids.slice();latestRemaining=r.meters;
 guide=[...entry,...routeSteps.map(id=>streets.at(id))];instance?.showGuide([walker.pos,...guide],'both');
}
function clearTarget(){endRide();cancelFootPath();if(target)instance?.placeMarker(target,stamps.has(target)?'visited':'landmark');target=null;auto=false;guide=[];routeSteps=[];instance?.clearGuide();renderAction();updateProgress(true)}
let miniCenter:Point={x:Infinity,z:Infinity},miniVersion='';
function updateMini(){
 const mount=$('#mini-chart'),p=walker.pos;
 const version=[lang,target,stamps.size,!!guide.length].join('/');
 const scale=6.5;
 if(version!==miniVersion||Math.hypot(p.x-miniCenter.x,p.z-miniCenter.z)>3.4){
  miniCenter={...p};miniVersion=version;
  mount.innerHTML=mapPicture(world,p,target??'',stamps,facts,lang,true,target?guide:[],streets.surface);
  $('#mini').classList.add('guided');
 }
 const x=(p.x-miniCenter.x)*scale,z=(p.z-miniCenter.z)*scale;
 const svg=mount.firstElementChild;if(!svg)return;
 svg.setAttribute('viewBox',[x,z,150,104].join(' '));
 const dot=svg.querySelector('[data-player]');dot?.setAttribute('cx',String(75+x));dot?.setAttribute('cy',String(52+z));
 const trail=svg.querySelector('[data-trail]');if(trail)trail.setAttribute('d',[p,...guide].map((q,i)=>(i?'L':'M')+(75+(q.x-miniCenter.x)*scale).toFixed(2)+' '+(52+(q.z-miniCenter.z)*scale).toFixed(2)).join(''));
 const end=guide.at(-1),rim=svg.querySelector('[data-rim]');if(end&&rim){
  const dx=(end.x-p.x)*scale,dz=(end.z-p.z)*scale,k=Math.min(65/Math.max(.001,Math.abs(dx)),43/Math.max(.001,Math.abs(dz)));
  rim.setAttribute('transform','translate('+(75+x+dx*k)+' '+(52+z+dz*k)+') rotate('+Math.atan2(dz,dx)*180/Math.PI+')');
 }
}
const cathedralStreets=new Set(['Phố Nhà Thờ','Phố Hàng Trống','Phố Lý Quốc Sư','Phố Nhà Chung','Phố Ấu Triệu']);
function updateProgress(force=false){
 const now=performance.now();if(!force&&now-lastUi<200)return;lastUi=now;
 const places=proximity(walker.pos),near=places.filter(l=>(l.id!=='thap-rua'||streets.surface.travel(walker.pos)!=='boat')&&l.gap<=(l.id===arrivalId ? .32 : 0));
 const newArrival=(near.find(l=>l.id===target)??near.find(l=>l.id===arrivalId&&l.range<=(near[0]?.range??0)+.45)??near[0])?.id??null;
 const next=places[0],inside=next&&next.range<(zoneId===next.id?11.6:9.1);
 const nearestStreet=inside?null:streets.surface.nearest(walker.pos);
 const street=nearestStreet&&nearestStreet.distance<=nearestStreet.segment.radius+.25&&cathedralStreets.has(nearestStreet.segment.name??'')?nearestStreet.segment.name:null;
 const district=next?.district??'ho-guom',which=inside?next.id:street??district;
 const label=inside?name(next.id):street?(lang==='vi'?street:street.slice(4)+' Street'):districts[district]?.[lang]??'Hà Nội';
 if(which!==zoneId||label!==zoneName){zoneId=which;zoneName=label;const pop=$('#zone-pop');pop.textContent=label;pop.dataset.district=inside?districts[district]?.[lang]??'':'';
  pop.classList.remove('appear');void pop.offsetWidth;pop.classList.add('appear');window.clearTimeout(zoneTimer);zoneTimer=window.setTimeout(()=>pop.classList.remove('appear'),3300);}
 updateMini();
 const changed=newArrival!==arrivalId;arrivalId=newArrival;instance?.setArrivalFocus?.(arrivalId);
 if(instance&&!modalType&&!studyId&&!ride&&arrivalId&&!discovered.has(arrivalId)){discovered.add(arrivalId);save('discovered',[...discovered]);achievement(arrivalId,'discover');}
 if(target){latestRemaining=routeTo(target).meters;const dist=$('#remaining');if(dist)dist.textContent=fmtMeters(latestRemaining)}
 if(changed||force){renderAction();$('#arrival').innerHTML=arrivalId&&(!target||target!==arrivalId)?'<button data-act="near-read" class="arrive"><kbd>I</kbd>'+t('inspect')+' · '+esc(name(arrivalId))+'</button>':''}
}
let openingTimer=0;
function showDialog(type:string,origin:HTMLElement|null=document.activeElement as HTMLElement){
 if(!modalType)prevFocus=origin;
 instance?.setHero(walker.pos,walker.heading,'idle');phase=0;
 speaking=null;modalType=type;keys.clear();releaseStick();velocity.x=velocity.z=0;if(type==='list')listQuery='';
 const d=$<HTMLDialogElement>('#dlg');const opening=!d.open;renderModal();
 syncRenderPause();
 if(opening){d.showModal();d.dataset.turn='open';sound.play('fold');window.clearTimeout(openingTimer);openingTimer=window.setTimeout(()=>delete d.dataset.turn,480)}
 else {const page=$('.folio-page');if(!reduce.matches)page?.animate([{transform:'perspective(1000px) rotateY(-9deg)',opacity:.82},{transform:'perspective(1000px) rotateY(0)',opacity:1}],{duration:220,easing:'ease-out'});}
 const field=$<HTMLInputElement>('#search');if(type==='list'&&field&&!touchControls.matches)field.focus();else d.querySelector<HTMLElement>('.dialog-close')?.focus({preventScroll:true});
}
function hideDialog(deferComplete=false){
 const d=$<HTMLDialogElement>('#dlg');if(d.open)d.close();delete d.dataset.turn;modalType='';
 syncRenderPause();
 const restored=prevFocus?.isConnected&&!prevFocus.closest('dialog:not([open])')?prevFocus:prevFocus?.dataset.act?document.querySelector<HTMLElement>('[data-act="'+CSS.escape(prevFocus.dataset.act)+'"]'):null;
 (restored??$<HTMLElement>('#scene')).focus();prevFocus=null;
 if(pendingComplete&&!deferComplete){pendingComplete=false;showDialog('complete')}
}
function openFact(id:string,fromPassport=false){
 if(!facts.has(id)||(fromPassport?!stamps.has(id):arrivalId!==id||ride!==null))return;
 const origin=document.activeElement as HTMLElement;const first=!stamps.has(id);selected=cardId=id;
 if(first){stamps.add(id);save('stamps',[...stamps]);if(stamps.size===landmarks.size)sound.play('complete');pendingComplete=stamps.size===landmarks.size;announce(t('gotStamp')+' '+name(id))}
 if(target===id)clearTarget();
 instance?.placeMarker(id,'visited');renderBook();updateProgress(true);showDialog('fact',origin);if(first)achievement(id,'collect');
}
function trailButton(){
 const next=nextTrailStop();if(!next)return '';
 return actionButton('next-stop','route',(lang==='vi'?'Điểm tiếp theo · ':'Next stop · ')+name(next),'ink-button');
}
function listRows(){
 const trail=trails.find(tr=>tr.id===activeTrail),ids=trail?.landmarks??world.landmarks.map(l=>l.id);
 const result=ids.filter(id=>foldText(name(id)).includes(foldText(listQuery))).map(id=>row(id,'modal-pick')).join('');
 return (!listQuery?trailButton():'')+(result||'<p>'+t('noMatch')+'</p>');
}
function historyRows(f:ReturnType<typeof fact>){
 const rows=f.milestones??(f.history?[{...f.history,claim:f.id+'-date'}]:[]);
 if(!rows.length)return '';
 const items=rows.map(row=>{
  const source=f.claims.find(c=>c.id===row.claim)?.sources[0];
  const year=source?'<a href="'+esc(source.url)+'" target="_blank" rel="noopener noreferrer" title="'+esc(source.publisher)+'">'+esc(row.date)+' ↗</a>':esc(row.date);
  return '<li><strong>'+year+'</strong><p>'+esc(row[lang])+'</p></li>';
 }).join('');
 return '<aside class="fact-year"><small>'+(lang==='vi'?'Mốc lịch sử':'Historical milestones')+'</small><ol>'+items+'</ol></aside>';
}
function renderModal(){
 let title='',content='',cap='';
 if(modalType==='journal'){title=t('fieldbook');cap=t('journal');if(!touchControls.matches)content='<div class="journal-feature">'+stampPlate(selected,true)+'<div><strong>'+esc(name(selected))+'</strong><p>'+esc(fact(selected).tagline[lang])+'</p></div></div>'+actionButton('directions','route',t('directions'))+'<button class="unfold-map" data-act="map"><span class="map-slip">'+mapPicture(world,walker.pos,target??selected,stamps,facts,lang,true,guide,streets.surface)+'</span><span>'+icon('map',15)+t('mapTitle')+'</span></button><p class="guide-note">'+t('tip')+'</p>'}
 if(modalType==='phone'){title=lang==='vi'?'Chọn cách đi':'Choose transport';cap=lang==='vi'?'Điện thoại':'Telephone';content='<div class="cab-select"><fieldset class="travel-options"><legend>'+(lang==='vi'?'Cách di chuyển':'Travel mode')+'</legend>'+Object.entries(travelModes).map(([key,label])=>'<label><input type="radio" name="travel-mode" value="'+key+'" '+(chosenTravel===key?'checked':'')+'><span>'+esc(label[lang])+'</span></label>').join('')+'</fieldset><label for="cab-dest">'+(lang==='vi'?'Chọn nơi muốn đến':'Choose your destination')+'</label><select id="cab-dest">'+world.landmarks.map(l=>'<option value="'+l.id+'" '+(l.id===(target??selected)?'selected':'')+'>'+esc(name(l.id))+'</option>').join('')+'</select>'+actionButton('hail','phone',lang==='vi'?'Khởi hành':'Set off')+'</div>';}
 if(modalType==='options'){title=t('options');cap=t('journal');
  content='<div class="option-row"><strong>'+t('lang')+'</strong><div class="langs">'+(['vi','en'] as const).map(v=>'<button data-lang="'+v+'" aria-pressed="'+(v===lang)+'">'+(v==='vi'?'Tiếng Việt':'English')+'</button>').join('')+'</div></div>'+
  '<div class="option-row"><strong>'+t('sound')+'</strong>'+actionButton('sound',sound.muted?'mute':'volume',t(sound.muted?'unmute':'mute'),'ink-button')+'</div>'+
  '<div class="option-row"><strong>'+t('piano')+'</strong><button class="ink-button" data-act="piano" aria-label="'+t('piano')+'" aria-pressed="'+sound.pianoEnabled+'">'+t(sound.pianoEnabled?'on':'off')+'</button></div>'+
  (touchControls.matches&&instance?.setLowPower?'<div class="option-row"><strong>'+t('lowPower')+'</strong><button class="ink-button" data-act="low-power" aria-label="'+t('lowPower')+'" aria-pressed="'+lowPower+'">'+t(lowPower?'on':'off')+'</button></div>':'')+
  (matchMedia('(pointer: coarse)').matches?'<div class="option-row"><strong>'+t('portraitMode')+'</strong><button class="ink-button" data-act="portrait-play" aria-label="'+t('portraitMode')+'" aria-pressed="'+portraitAllowed+'">'+t(portraitAllowed?'on':'off')+'</button></div>':'')+
  '<div class="option-row"><strong>'+(lang==='vi'?'Ánh sáng':'Light')+'</strong><div class="time-picks">'+Object.entries(lightsText).map(([id,label])=>'<button data-light="'+id+'" aria-pressed="'+(lightMode===id)+'">'+label[lang]+'</button>').join('')+'</div></div>'+
  '<div class="option-row"><strong>'+t('zoom')+'</strong><div class="zoom-buttons">'+sceneButtons('zoom-out','minus','zoomOut')+'<output>'+Math.round(zoom*100)+'%</output>'+sceneButtons('zoom-in','plus','zoomIn')+'</div></div>'+
  (import.meta.env.DEV?'<label class="option-row">'+t('dev')+'<select id="dev-style">'+styles().map(s=>'<option '+(s===packName?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>':'')+actionButton('credits','info',t('credits'),'ink-link');
 }
 if(modalType==='map'){title=t('mapTitle');cap=t('atlas');content='<p>'+t('mapTip')+'</p><div class="bigmap">'+mapPicture(world,walker.pos,target??selected,stamps,facts,lang,false,guide,streets.surface)+'</div><div class="legend"><i></i>'+t('you')+' <b></b>'+t('target')+'</div><div class="map-directory">'+world.landmarks.map(l=>'<button data-modal-pick="'+l.id+'">'+esc(name(l.id))+'</button>').join('')+'</div>'}
 if(modalType==='list'){title=t('all');cap=world.landmarks.length+' '+t('sites');content='<label class="search">'+icon('search')+'<input id="search" type="search" placeholder="'+t('search')+'" aria-label="'+t('search')+'" value="'+esc(listQuery)+'"></label><div class="trailfilters"><button data-trail="" aria-pressed="'+(!activeTrail)+'">'+t('filterAll')+'</button>'+trails.map(tr=>'<button data-trail="'+tr.id+'" aria-pressed="'+(tr.id===activeTrail)+'">'+esc(tr.name[lang])+'</button>').join('')+'</div><div id="listrows">'+listRows()+'</div>'}
 if(modalType==='passport'){title=t('passport');cap=stamps.size+' / '+world.landmarks.length+' '+t('stamps');content='<p>'+t('passportTip')+'</p><div class="stampgrid">'+world.landmarks.map(l=>'<button class="passport-stamp '+(stamps.has(l.id)?'collected':'')+'" data-modal-pick="'+l.id+'">'+illustration(l.id)+'<strong>'+esc(name(l.id))+'</strong><small>'+t(stamps.has(l.id)?'visited':'unvisited')+'</small></button>').join('')+'</div>'}
 if(modalType==='fact'){
  const f=fact(cardId),sources=new Map(f.claims.flatMap(c=>c.sources).map(s=>[s.url,s]));title=f.name[lang];cap=t('card')+' · '+numberOf(cardId);
  content='<div class="factintro">'+stampPlate(cardId,true)+'<strong>'+esc(f.tagline[lang])+'</strong></div><p>'+esc(f.body[lang])+'</p>'+(f.background?'<p>'+esc(f.background[lang])+'</p>':'')+historyRows(f)+'<div class="factwow"><h3>'+icon('sun',17)+t('wow')+'</h3><p>'+esc(f.wow[lang])+'</p></div><h4>'+(lang==='vi'?'Nhìn kỹ':'Look closely')+'</h4><p>'+esc(observations[cardId][lang])+'</p><div class="study-links">'+(instance?.inspectLandmark?actionButton('study','compass',lang==='vi'?'Xoay mô hình':'Rotate the model','ink-button'):'')+'<a target="_blank" rel="noopener noreferrer" href="'+esc(observations[cardId].url)+'">'+(lang==='vi'?'Xem tư liệu gốc':'View the reference')+' ↗</a></div>'+(['ba-dinh','thap-rua','pho-duong-tau'].includes(cardId)?'<p class="scene-note">'+(lang==='vi'?({'ba-dinh':'Pháo hoa là hiệu ứng của trò chơi.','thap-rua':'Cảnh rùa ngậm gươm minh họa truyền thuyết.','pho-duong-tau':'Cơ cấu nâng hạ tàu là chi tiết tưởng tượng của sa bàn.'}[cardId]):({'ba-dinh':'The fireworks are a game effect.','thap-rua':'The turtle carrying a sword illustrates the legend.','pho-duong-tau':'The train lifts are an imagined diorama mechanism.'}[cardId]))+'</p>':'')+'<h4>'+t('source')+'</h4><div class="sources">'+[...sources.values()].map(s=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(s.url)+'">'+esc(s.publisher)+' ↗</a>').join('')+'</div>';
 }
 if(modalType==='fact'&&trails.find(tr=>tr.id===activeTrail)?.landmarks.includes(cardId))content+=trailButton();
 if(modalType==='help'){title=t('help');cap=t('scene');content='<p>'+t(touchControls.matches?'touchHelp':'guideHelp')+'</p><p>'+t('tip')+'</p>'+actionButton('explore','compass',t('dismiss'))}
 if(modalType==='author'){title='Danny Phan';cap=t('author')+' · Nếp Giấy';content=authorNote(lang)}
 if(modalType==='credits'){title=t('credits');cap='Nếp Giấy';content='<p>'+t('paperNote')+'</p><div class="sources"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap ↗</a><a href="https://github.com/xikhar/papercraft" target="_blank" rel="noopener">Shikhar · papercraft ↗</a><a href="https://fonts.google.com" target="_blank" rel="noopener">Playfair Display · Source Sans 3 ↗</a></div>'}
 if(modalType==='complete'){title=t('complete');cap=t('passport');content=stampPlate('thap-rua',true)+'<p>'+t('finishDetail')+'</p>'+actionButton('passport','book',t('passport'))}
 const tabs:[string,string,keyof typeof vi][]=[['journal','leaf','fieldbook'],['list','list','all'],['map','map','openMap'],['passport','stamp','passport'],['options','sun','options'],['help','help','help']];
 if(touchControls.matches){
  const index=modalType==='journal',progress=stamps.size+' / '+world.landmarks.length+' '+t('stamps');
  if(index){
   const chapters=tabs.slice(1).map(([id,symbol,label])=>'<button class="contents-row" data-nav="'+id+'" data-act="'+id+'">'+icon(symbol,21)+'<strong>'+t(label)+'</strong>'+icon('chevron',14)+'</button>').join('');
   content='<nav class="contents-list" aria-label="'+t('contents')+'">'+chapters+'</nav>'+
    '<button class="journal-destination" data-act="directions">'+stampPlate(selected,true)+'<span><small>'+t('selected')+'</small><strong>'+esc(name(selected))+'</strong><em>'+t('directions')+' →</em></span></button>';
  }
  const back=index?'<span class="pocket-progress">'+icon('stamp',16)+progress+'</span>':
   '<button class="contents-back" data-act="journal">'+icon('chevron',15)+t('contents')+'</button>';
  const typeButton='<button class="type-size" data-act="large-print" aria-label="'+t('largePrint')+'" aria-pressed="'+largePrint+'"><span aria-hidden="true">Aa</span></button>';
  $('.dialogbody').innerHTML='<div class="pocket-book"'+(largePrint?' data-large-print':'')+'><header class="pocket-bar">'+back+typeButton+'<button data-act="close" class="dialog-close" aria-label="'+t('close')+'">'+icon('close',20)+'</button></header>'+
   '<div class="folio-page"><h2 id="dialogtitle">'+esc(title)+'</h2><div class="folio-content'+(modalType==='fact'?' landmark-reading':'')+'">'+content+'</div></div></div>';
  return;
 }
 const contents=tabs.map(([key,sym,label])=>'<button class="chapter" data-nav="'+key+'" data-act="'+key+'" aria-current="'+(key===modalType?'page':'false')+'">'+icon(sym,17)+'<span>'+t(label)+'</span></button>').join('');
 $('.dialogbody').innerHTML='<div class="folio-left"><div class="book-imprint">Nếp Giấy</div><div class="cover-title">'+t('title')+'<br><em>'+t('season')+'</em></div><div class="cover-art">'+illustration('thap-rua')+'</div><nav class="chapters" aria-label="'+t('journal')+'">'+contents+'</nav><div class="book-progress">'+icon('stamp',14)+stamps.size+' / '+world.landmarks.length+' '+t('stamps')+'</div></div><div class="folio-page"><button data-act="close" class="dialog-close" aria-label="'+t('close')+'">'+icon('close',18)+'</button><div class="cap">'+esc(cap)+'</div><h2 id="dialogtitle">'+esc(title)+'</h2><div class="folio-content'+(modalType==='fact'?' landmark-reading':'')+'">'+content+'</div><div class="sprig" aria-hidden="true">'+leafSprig+'</div></div>';

}
function changeLang(value:Lang){manualLang=true;save('language',value);lang=value;if(validLang(urlLang)){const u=new URL(location.href);u.searchParams.set('lang',value);history.replaceState(null,'',u)}paintLabels()}
let studyId:string|null=null,orbit=.30,elevation=.27,studyZoom=1,drag:{x:number;y:number}|null=null;
function poseStudy(){instance?.inspectLandmark?.(studyId,orbit,elevation,studyZoom);}
function startStudy(){if(!instance?.inspectLandmark)return;
 keys.clear();releaseStick();velocity.x=velocity.z=0;
 hideDialog(true);studyId=cardId;orbit=.30;elevation=.27;studyZoom=1;poseStudy();
 document.body.classList.add('studying');const box=$('#study-tools');box.hidden=false;
 const vi=lang==='vi';box.innerHTML='<h2>'+esc(name(cardId))+'</h2><p>'+esc(observations[cardId][lang])+'</p><div>'+
 actionButton('turn-left','chevron',vi?'Trái':'Left','ink-button')+actionButton('turn-right','chevron',vi?'Phải':'Right','ink-button')+
 actionButton('study-zoom','plus',vi?'Cận cảnh':'Close-up','ink-button')+actionButton('end-study','book',vi?'Về thẻ':'Back to card','ink-button')+'</div>';
 box.querySelector<HTMLElement>('button')?.focus();
}
function finishStudy(){if(!studyId)return;studyId=null;drag=null;instance?.inspectLandmark?.(null);document.body.classList.remove('studying');$('#study-tools').hidden=true;
 showDialog('fact',$<HTMLElement>('#scene'));document.querySelector<HTMLElement>('[data-act="study"]')?.focus();}
function act(action:string){
 if(studyId){if(action==='end-study')finishStudy();else if(action==='turn-left'||action==='turn-right'){orbit+=(action==='turn-left'?-1:1)*Math.PI/6;poseStudy();}
 else if(action==='study-zoom'){studyZoom=studyZoom>1?1:1.4;poseStudy();}return;}
 if(ride==='ufo'&&action!=='home'||ride&&(action==='near-read'||action==='read'))return;
 switch(action){
 case 'explore':if(modalType)hideDialog();$('#scene').focus();break;
 case 'study':startStudy();break;
 case 'home':startHome();break;
 case 'view':viewIndex=(viewIndex+1)%views.length;if(!instance?.turnView&&(viewIndex===2||viewIndex===3))viewIndex=4;setGameView();break;
 case 'hail':{const id=$<HTMLSelectElement>('#cab-dest').value;
 const mode=$<HTMLInputElement>('input[name="travel-mode"]:checked').value as keyof typeof travelModes;
 chosenTravel=mode;hideDialog();pin(id);refreshRoute();if(guide.length){auto=true;
 if(mode!=='foot'){
  ride=mode;document.body.dataset.ride=mode;showCab(roadForCab());
  // Only set the initial view. Walking transfers and reboarding keep the player's choice.
  if(instance?.turnView){
   viewIndex=views.indexOf('shoulder');
   setGameView();
  }
  pickupUntil=performance.now()+(reduce.matches?100:720);
  if(mode!=='cyclo')sound.play('horn');
 }
 renderAction();}break;}
 case 'author':showDialog('author',$<HTMLButtonElement>('#author-key'));break;
 case 'phone':case 'journal':case 'options':case 'list':case 'passport':case 'help':case 'credits':case 'map':showDialog(action);break;
 case 'close':hideDialog();break;
 case 'read':openFact(target??selected);break;case 'near-read':if(arrivalId)openFact(arrivalId);break;
 case 'directions':if(modalType)hideDialog();pin(selected);$('#scene').focus();break;
 case 'next-stop':{const id=nextTrailStop();if(id){hideDialog();pin(id);$('#scene').focus();}break;}
 case 'follow':cancelFootPath();if(!target)pin(selected);refreshRoute();auto=guide.length>0;renderAction();$('#scene').focus();break;
 case 'stop':endRide();auto=false;renderAction();break;
 case 'large-print':
  largePrint=!largePrint;save('largePrint',largePrint);
  $('.pocket-book').toggleAttribute('data-large-print',largePrint);
  $('[data-act="large-print"]').setAttribute('aria-pressed',String(largePrint));break;
 case 'low-power':
  lowPower=!lowPower;save('lowPower',lowPower);instance?.setLowPower?.(lowPower);renderModal();$<HTMLElement>('[data-act="low-power"]').focus({preventScroll:true});break;
 case 'clear':clearTarget();break;
 case 'portrait-play':
  setPortraitPlay(!portraitAllowed);
  if(!waitingForRotation()){renderModal();$<HTMLButtonElement>('[data-act="portrait-play"]').focus();}
  break;
 case 'piano':sound.pianoEnabled=!sound.pianoEnabled;save('piano',sound.pianoEnabled);sound.syncMusic();renderModal();$<HTMLButtonElement>('[data-act="piano"]').focus();break;
 case 'sound':sound.muted=!sound.muted;sound.syncMusic();save('muted',sound.muted);paintLabels();if(!sound.muted)sound.play('fold');break;
 case 'zoom-in':case 'zoom-out':zoom=Math.min(1.8,Math.max(.55,zoom+(action==='zoom-in'?.15:-.15)));instance?.setZoom?.(zoom);instance?.setCameraTarget(walker.pos,{zoom});if(modalType==='options')renderModal();break;
 }
}
function pickFromScene(id:string){if(!studyId&&!modalType&&!joystick)pin(id)}
document.addEventListener('click',e=>{
 if((e.target as Element).closest('#play-portrait')){
  setPortraitPlay(true);sound.unlock();return;
 }
 if(waitingForRotation())return;
 const el=(e.target as Element).closest<HTMLElement>('button,[data-pick],a');if(!el)return;sound.unlock();
 if(el.dataset.light&&Object.hasOwn(lightsText,el.dataset.light)){lightMode=el.dataset.light as LightMode;save('daylight',lightMode);updateLight(performance.now());renderModal();return}
 if(el.dataset.lang){changeLang(el.dataset.lang as Lang);return}
 if(el.hasAttribute('data-trail')){activeTrail=el.dataset.trail!;save('trail',activeTrail);renderModal();return}
 if(el.dataset.modalPick||el.dataset.pick){
  const id=(el.dataset.modalPick??el.dataset.pick)!;
  if(modalType==='passport'&&stamps.has(id)){openFact(id,true);return}
  if(modalType)hideDialog();pin(id);return;
 }
 if(el.dataset.act)act(el.dataset.act);
});
document.addEventListener('input',e=>{if((e.target as HTMLElement).id==='search'){listQuery=(e.target as HTMLInputElement).value;$('#listrows').innerHTML=listRows()}});
const movement=['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'];
document.addEventListener('keydown',e=>{
 if(waitingForRotation())return;
 if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey||e.key==='Tab')return;
 sound.unlock();const k=e.key.toLowerCase();if(studyId){if(k==='escape'){e.preventDefault();finishStudy();}if(k==='arrowleft'||k==='arrowright'){e.preventDefault();act(k==='arrowleft'?'turn-left':'turn-right');}return;}if(modalType){if(k==='escape'){e.preventDefault();hideDialog();return;}if((k==='b'||k==='g')&&!e.repeat&&!e.isComposing&&!(e.target as HTMLElement).closest('input,textarea,select,[contenteditable]')){e.preventDefault();hideDialog();return}if((k==='enter'||k===' ')&&!e.repeat&&(e.target as HTMLElement).dataset.pick){e.preventDefault();const id=(e.target as HTMLElement).dataset.pick!;hideDialog();pin(id)}return}
 if(e.ctrlKey||e.metaKey||e.altKey||(e.target as HTMLElement).closest('input,textarea,select,[contenteditable]'))return;
 if(ride==='ufo')return;
 if(k==='shift'){keys.add(k);return}
 if(movement.includes(k)){e.preventDefault();keys.add(k);cancelFootPath();if(streetRide())endRide();if(auto){auto=false;renderAction()}return}
 if(k==='escape'){clearTarget();return}
 if(e.repeat)return;
 if(k==='v'||k==='c'||k==='h'){e.preventDefault();act(k==='v'?'view':k==='c'?'phone':'home');return;}
 if(k==='m'||k==='l'||k==='b'||k==='g'){e.preventDefault();showDialog(k==='m'?'map':k==='l'?'list':'journal')}
 if(k==='i'||k==='enter'&&!((e.target as HTMLElement).closest('button,a'))){updateProgress(true);if(arrivalId&&!ride){e.preventDefault();openFact(arrivalId);}}
});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();releaseStick();velocity.x=velocity.z=0});
let speaking:((listener:Point)=>Point|null)|null=null;
function resize(){const r=$('#scene').getBoundingClientRect();instance?.resize(Math.max(1,r.width),Math.max(1,r.height),Math.min(devicePixelRatio,1.7))}
async function swap(name:string){
 const epoch=++styleEpoch,scene=$('#scene'),layer=document.createElement('div');layer.className='render-layer';scene.append(layer);
 try{const pack=await loadPack(name),view=await pack.mount(layer,world,{onPick:pickFromScene,onGroundPick:pickGround,surface:streets.surface,reducedMotion:reduce.matches||(capture==='1'||capture==='test'),onSound:k=>sound.play(k)});
  if(epoch!==styleEpoch){view.dispose();layer.remove();return}
  savedBearing=instance?.bearing?.()??savedBearing;instance?.dispose();for(const old of Array.from(scene.children))if(old!==layer)old.remove();
  instance=view;if(!instance.turnView&&[2,3].includes(viewIndex))viewIndex=0;instance.setView?.(views[viewIndex]);instance.setRide?.(streetRide()&&!cabVisible?null:ride);instance.setDaylight?.(activeLight);document.body.dataset.light=activeLight;packName=name;resize();instance.setHero(walker.pos,walker.heading,'idle');instance.setCameraTarget(walker.pos,{snap:true,zoom});if(savedBearing!==undefined)instance.restoreBearing?.(savedBearing);for(const l of world.landmarks)instance.placeMarker(l.id,l.id===target?'target':stamps.has(l.id)?'visited':'landmark');if(target)refreshRoute();if(lastFootPoint)instance.setFootTarget?.(lastFootPoint);
  instance.setLowPower?.(touchControls.matches&&lowPower);syncRenderPause();
  document.body.dataset.ready='true';document.body.dataset.style=name;performance.mark('scene-ready');
  revealLakeside($('#loading'),reduce,capture==='1'||capture==='test');
 }catch(err){layer.remove();if(epoch!==styleEpoch)return;console.error(err);if(name!=='_placeholder'){announce(t('fallback'));await swap('_placeholder')}else{const message=$('#loading p');if(message)message.textContent=t('loadError')}}
}
let promptId='',promptLang='',headX=NaN,headY=NaN;
function positionReadPrompt(){
 const button=$<HTMLButtonElement>('#head-read');
 const anchor=!modalType&&!studyId&&!ride&&arrivalId&&instance?.heroLabelAnchor?.();
 button.hidden=!anchor;
 if(!anchor||!arrivalId)return;
 if(arrivalId!==promptId||lang!==promptLang){button.setAttribute('aria-label',t('inspect')+' · '+name(arrivalId));promptId=arrivalId;promptLang=lang;}
 const x=Math.round(anchor.x),y=Math.round(anchor.z);
 if(x!==headX||y!==headY){button.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-100%)';headX=x;headY=y;}
}
function tick(now:number){
 if(waitingForRotation()){lastFrame=now;requestAnimationFrame(tick);return;}
 updateLight(now);const dt=Math.min(.08,(now-lastFrame)/1000);lastFrame=now;
 if(instance&&ride==='ufo'){flyHome(now);}
 else if(instance&&!modalType&&!studyId){
  let dx=(+keys.has('d') + +keys.has('arrowright'))-(+keys.has('a') + +keys.has('arrowleft'))+(joystick?.x??0);
  const dz=(+keys.has('w') + +keys.has('arrowup'))-(+keys.has('s') + +keys.has('arrowdown'))-(joystick?.z??0);
  let moved=false;
  const low=!!instance.turnView&&(views[viewIndex]==='first'||views[viewIndex]==='shoulder');
  if(low){instance.turnView?.(dx*dt*2.45,!!(dx||dz));dx=0;inputBasis=null;}
  if(!low&&(dx||dz)){inputBasis??={...(instance.screenUp?.()??{x:0,z:-1})}}else inputBasis=null;
  const up=inputBasis??instance.screenUp?.()??{x:0,z:-1},m=Math.max(1,Math.hypot(dx,dz));
  const walkSpeed=keys.has('shift')?5.4:3.35;
  const gain=1-Math.exp(-(dx||dz?13:19)*dt);
  velocity.x+=(((-up.z*dx+up.x*dz)/m)*walkSpeed-velocity.x)*gain;
  velocity.z+=(((up.x*dx+up.z*dz)/m)*walkSpeed-velocity.z)*gain;
  const speed=Math.hypot(velocity.x,velocity.z);
  if(!auto&&!footPath.length&&speed>.034){
   moved=walker.advance(speed*dt,{x:velocity.x/speed,z:velocity.z/speed});
   if(target&&now-lastUi>=200)refreshRoute();
  }else if(footPath.length){
   const dest=footPath[footPath.length-1];
   const left=Math.hypot(walker.pos.x-dest.x,walker.pos.z-dest.z);
   const stepSpeed=Math.min(3.6,Math.max(.42,Math.min(1,phase*.15+.22)*3.6),Math.sqrt(16*left));
   moved=walker.advanceWaypoints(stepSpeed*dt,footPath);
   if(target&&now-lastUi>=200)refreshRoute();
   if(!footPath.length||!moved)cancelFootPath();
  }else if(auto&&target){
   if(streetRide()){const road=roadForCab();if(road!==cabVisible)showCab(road);}
   const speeds:Record<StreetRide,number>={taxi:11,motorbike:9,cyclo:5.8};
   const waiting=now<pickupUntil,speed=ride&&ride!=='ufo'&&cabVisible?speeds[ride]:4.5;
   moved=!waiting&&walker.advanceWaypoints(speed*dt*testRate,guide);
   if(!waiting&&(!moved||!guide.length)){auto=false;if(streetRide())endRide();updateProgress(true)}
  }
  if(!speaking&&now>=nextSpeech&&!ride){
   nextSpeech=now+350;
   const speaker=instance.nearbySpeaker?.(walker.pos);
   if(speaker){
    const line=nextBanter(speaker.kind,lang);
    speaking=speaker.anchor;
    speechUntil=now+readingTime(line)+(reduce.matches?0:speechFadeMs);
    npcBubble.textContent=line;
   }
  }
  if(moved){phase++;if(!hasMoved){performance.mark('first-movement');hasMoved=true;$('#place-title').hidden=true;}instance.setHero(walker.pos,walker.heading,'walk');instance.setCameraTarget(walker.pos);if(auto&&target&&now-lastUi>=200)instance.showGuide([walker.pos,...guide],'both');updateProgress()}
  else if(phase>0){instance.setHero(walker.pos,walker.heading,'idle');phase=0;updateProgress(true)}
 }
 if(modalType||studyId||ride)speaking=null;
 const pin=speaking?.(walker.pos);
 const visible=!!pin&&now<speechUntil;
 if(pin)positionSpeech(pin);
 if(npcBubble.ariaHidden!==String(!visible)){
  npcBubble.ariaHidden=String(!visible);
  if(!visible)nextSpeech=now+(reduce.matches?0:speechFadeMs)+2000+Math.random()*1500;
 }
 // Keep tracking the speaker through the fade, including when the camera moves.
 if(!pin||now>=speechUntil+speechFadeMs)speaking=null;
 positionReadPrompt();requestAnimationFrame(tick);
}
initShell();paintLabels();
const npcBubble=$('#npc-line');
let bubbleWidth=0,bubbleHeight=0,lastBubbleX=NaN,lastBubbleY=NaN,lastTail=NaN;
new ResizeObserver(([entry])=>{
 const size=entry.borderBoxSize[0];
 bubbleWidth=size?.inlineSize??npcBubble.offsetWidth;
 bubbleHeight=size?.blockSize??npcBubble.offsetHeight;
}).observe(npcBubble);
function positionSpeech(pin:Point){
 const gap=6,half=bubbleWidth/2;
 const center=Math.max(gap+half,Math.min(innerWidth-gap-half,pin.x));
 const below=pin.z<bubbleHeight+2*gap;
 const x=Math.round(center-half),y=Math.round(below?pin.z+gap:pin.z-bubbleHeight-gap);
 const tail=Math.round(Math.max(8,Math.min(bubbleWidth-8,pin.x-x)));
 if(x!==lastBubbleX||y!==lastBubbleY){
  npcBubble.style.transform='translate3d('+x+'px,'+y+'px,0)';lastBubbleX=x;lastBubbleY=y;
 }
 if(tail!==lastTail){npcBubble.style.setProperty('--tail',tail+'px');lastTail=tail;}
 if(npcBubble.hasAttribute('data-below')!==below)npcBubble.toggleAttribute('data-below',below);
}
npcBubble.style.setProperty('--speech-fade',speechFadeMs+'ms');
const drawing=$('#scene');
drawing.addEventListener('pointerdown',e=>{if(!studyId)return;drag={x:e.clientX,y:e.clientY};drawing.setPointerCapture(e.pointerId);});
drawing.addEventListener('pointermove',e=>{if(!studyId||!drag)return;orbit-=(e.clientX-drag.x)*.011;elevation=Math.max(.04,Math.min(1.23,elevation+(e.clientY-drag.y)*.008));drag={x:e.clientX,y:e.clientY};poseStudy();});
drawing.addEventListener('lostpointercapture',()=>{drag=null;});
releaseStick=bindWalkingStick($('#stick'),()=>{
 if(ride==='ufo'||modalType||studyId||waitingForRotation())return false;
 if(streetRide())endRide();
 sound.unlock();cancelFootPath();if(auto){auto=false;renderAction();}
 return true;
},direction=>{
 joystick=direction;
 if(!direction){velocity.x=velocity.z=0;inputBasis=null;}
});
// Some mobile browsers extend a selection across HUD siblings during a long drag.
// Keep normal caret, selection handles and editing inside the journal search box.
const editable='input, textarea, [contenteditable="true"]';
function editing(target:EventTarget|null){return target instanceof Element&&!!target.closest(editable);}
for(const type of ['selectstart','dragstart','contextmenu']){
 document.addEventListener(type,e=>{
  if(!touchControls.matches||editing(e.target))return;
  if(type==='contextmenu'&&e.target instanceof Element&&e.target.closest('a[href]'))return;
  e.preventDefault();
 },true);
}
function clearPlaySelection(e?:Event){
 if(!touchControls.matches||editing(e?.target??null)||editing(document.activeElement))return;
 const selection=document.getSelection();
 if(selection?.rangeCount&&!selection.isCollapsed)selection.removeAllRanges();
}
document.addEventListener('selectionchange',clearPlaySelection);
document.addEventListener('pointerdown',clearPlaySelection,{capture:true,passive:true});
document.addEventListener('pointerup',clearPlaySelection,{capture:true,passive:true});
const dlg=$<HTMLDialogElement>('#dlg');dlg.addEventListener('cancel',e=>{e.preventDefault();hideDialog()});dlg.addEventListener('click',e=>{if(e.target===dlg)hideDialog()});
new ResizeObserver(resize).observe($('#scene'));
let sceneStarted=false,turnedAt:number|null=null;
function setPortraitPlay(allowed:boolean){
 portraitAllowed=allowed;syncOrientation();
}
function syncOrientation(){
 const now=performance.now();
 releaseStick();
 document.body.toggleAttribute('data-portrait-play',portraitAllowed);
 syncRenderPause();
 sound.gamePaused=waitingForRotation();sound.syncMusic();
 if(waitingForRotation()){
  if(turnedAt===null)turnedAt=now;
  keys.clear();inputBasis=null;velocity.x=velocity.z=0;drag=null;
  showTurnSheet();return;
 }
 hideTurnSheet();
 if(turnedAt!==null){
  if(modalType==='options')renderModal();
  const elapsed=now-turnedAt;
  if(ride==='ufo')flightStart+=elapsed;
  if(pickupUntil>turnedAt)pickupUntil+=elapsed;
  lastFrame=now;turnedAt=null;
 }
 if(!sceneStarted){sceneStarted=true;void swap(packName);requestAnimationFrame(tick);}
 else resize();
}
phonePortrait.addEventListener('change',syncOrientation);syncOrientation();
document.addEventListener('pointerup',()=>{if(!waitingForRotation())sound.unlock();},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();releaseStick();velocity.x=velocity.z=0;}sound.syncMusic();syncRenderPause()});
window.addEventListener('pageshow',()=>sound.syncMusic());
document.addEventListener('change',e=>{const s=e.target as HTMLSelectElement;if(import.meta.env.DEV&&s.id==='dev-style')void swap(s.value)});
window.setTimeout(()=>{$('#place-title').hidden=true},5200);
if(!validLang(urlLang)&&!validLang(savedLang))void countryLanguage(document.querySelector<HTMLMetaElement>('meta[name="country"]')?.content).then(l=>{if(l&&!manualLang&&lang!==l){lang=l;paintLabels()}});
function reviewPosition(id:string,station:'approach'|'gate'|'stamp'){
 const l=landmark(id),route=streets.route(world.spawn,l.arrival).ids;
 const points=route.map(k=>streets.at(k)),end=points.at(-1)!;
 const site=world.sites?.find(s=>s.id===id);
 const extra=id==='long-bien'?(station==='approach'?39:station==='gate'?34:0):station==='approach'?(id==='ngoc-son'?5.7:6.3):station==='gate'?2.1:0;
 let left=extra;
 for(let i=points.length-1;i>0;i--){const a=points[i],b=points[i-1],len=Math.hypot(a.x-b.x,a.z-b.z);if(len>left&&len>1e-6){const t=left/len;return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};}left-=len;}
 return extra?points[0]:site?streets.at(site.arrival):end;
}
if((import.meta.env.MODE==='review'&&qs.has('capture'))||import.meta.env.DEV){
 Object.assign(window,{atlasReview:{view:async(id:string,scale=1,station:'approach'|'gate'|'stamp'='stamp')=>{const l=landmarks.get(id);if(l){walker.reset(l.arrival);walker.standAt(reviewPosition(id,station));selected=id;clearTarget();zoom=scale;instance?.setHero(walker.pos,0,'idle');instance?.setCameraTarget(walker.pos,{snap:true,zoom});renderBook();updateProgress(true)}},stand:(p:Point)=>{const ok=walker.standAt(p);if(ok){instance?.setHero(walker.pos,walker.heading,'idle');instance?.setCameraTarget(walker.pos,{snap:true,zoom});updateProgress(true)}return ok;},alleys:()=>streets.surface.alleys.map(a=>({a:a.a,b:a.b})),project:(p:Point)=>instance?.projectGround?.(p),snapshot:()=>instance?.screenshotHook('review'),state:()=>({pos:walker.pos,stamps:[...stamps],target,selected,auto,ride,view:views[viewIndex],flight:ride==='ufo'?Math.min(1,(performance.now()-flightStart)/(reduce.matches?150:4800)):null,daylight:activeLight,travel:streets.surface.travel(walker.pos),zone:zoneId,arrival:arrivalId,lang,style:packName,remaining:latestRemaining,footTarget:lastFootPoint,heading:walker.heading,bearing:instance?.bearing?.(),screenUp:instance?.screenUp?.()}),swap}});
}
