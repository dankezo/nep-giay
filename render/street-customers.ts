import type {Point, StreetSurface} from './contract';
import {clearsWays, rootRadius} from './green-spaces';
import type {Placement} from './settlement';

const menu:Record<string,string>={stall1:'rice',stall2:'skewer',stall3:'roll',stall4:'bread'};
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);

// Seat diners to one side. Keep the standing spot in front of the counter free for the player.
export function streetCustomers(lots:Placement[], surface:StreetSurface, spawn:Point, safeFront:(p:Point)=>boolean){
 const food=lots.filter(l=>Object.hasOwn(menu,l.key)).sort((a,b)=>gap(a,spawn)-gap(b,spawn));
 const guests:Placement[]=[],occupied:Point[]=[];
 const first=new Set<string>();
 for(const cart of food){
  const hash=Math.imul(Math.round(cart.x*31),7477)^Math.imul(Math.round(cart.z*29),1999);
  const seed=Math.imul(hash^(hash>>>16),0x85ebca6b)>>>0,flavour=menu[cart.key];
  const nearby=!first.has(flavour);
  if((!nearby&&seed%100>=48)||occupied.some(other=>gap(other,cart)<5.8))continue;
  const c=Math.cos(cart.rot),s=Math.sin(cart.rot);
  const front={x:cart.x+s*1.12,z:cart.z+c*1.12};
  if(!surface.contains(front)||surface.isWater(front))continue;
  const neighbours=lots.filter(l=>l!==cart&&gap(l,cart)<4);
  const sides=seed%2?[1,-1]:[-1,1];
  // Rice is eaten from a leaf packet on a stool. Bread and skewers can be eaten standing.
  const pair=nearby||(seed>>>16)%3===0;
  const activities=pair?[flavour,'order']:[(seed>>>11)%5===0?'order':flavour];
  let customers=0;
  for(const activity of activities){
   const seated=activity==='rice'||activity==='roll',radius=seated?.34:.24;
   let guest:Placement|undefined;
   for(const side of sides){
    for(const [across,depth] of [[.78,.44],[1.01,.32],[.85,.68],[1.18,.53],[1.16,.16],[.90,.12],[1.23,.70]]){
     const x=cart.x+side*across*c+depth*s,z=cart.z-side*across*s+depth*c,p={x,z};
     // Shallow frontage recesses can share the adjoining sidewalk with a stool.
     const pavement=surface.isSidewalk?.(p)||[.32,.60].some(step=>
      surface.isSidewalk?.({x:x+step*s,z:z+step*c}));
     if(!safeFront(p)||!pavement||surface.isWater(p)
        ||!clearsWays(surface,p,radius+.16)||gap(p,front)<radius+.30)continue;
     if(guests.some(g=>gap(g,p)<.85)||neighbours.some(l=>{
      if(l.key.startsWith('house')){
       const dx=x-l.x,dz=z-l.z,co=Math.cos(l.rot),si=Math.sin(l.rot);
       return Math.abs(dx*co-dz*si)<.85*l.size+radius&&Math.abs(dx*si+dz*co)<1.04*l.size+radius;
      }
      const footprint=l.key.startsWith('tree')?rootRadius(l.size):l.key==='sanitation'?1.9:.52*l.size;
      return gap(p,l)<radius+footprint;
     }))continue;
     const facing=Math.atan2(cart.x-x,cart.z-z);
     guest={key:'guest-'+activity,x,z,rot:facing+(seated?side*.85:activity==='order'?0:side*.4),size:.96};
     break;
    }
    if(guest)break;
   }
   if(guest){guests.push(guest);customers++;}
  }
  if(customers){occupied.push(cart);first.add(flavour);}
 }
 return guests;
}
