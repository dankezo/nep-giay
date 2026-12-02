import type {BufferGeometry} from 'three';

// Sample overhangs once when a house prefab is made. All its instances share
// the vertex tint, including the low-power renderer without shadow maps.
export function shadeRecesses(g:BufferGeometry){
 const pos=g.getAttribute('position'),norm=g.getAttribute('normal'),original=g.getAttribute('color');
 const cell=.08,heights=new Map<number,number[]>(),cellID=(a:number,b:number)=>(a+256)*512+b+256;
 for(let i=0;i+2<pos.count;i+=3){
  const a=[pos.getX(i),pos.getZ(i)],b=[pos.getX(i+1),pos.getZ(i+1)],c=[pos.getX(i+2),pos.getZ(i+2)];
  const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
  if(Math.abs(den)<.001)continue;
  for(let ix=Math.floor(Math.min(a[0],b[0],c[0])/cell);ix<=Math.floor(Math.max(a[0],b[0],c[0])/cell);ix++)
   for(let iz=Math.floor(Math.min(a[1],b[1],c[1])/cell);iz<=Math.floor(Math.max(a[1],b[1],c[1])/cell);iz++){
    const x=(ix+.5)*cell,z=(iz+.5)*cell,u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(z-c[1]))/den;
    const v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(z-c[1]))/den,w=1-u-v;
    if(u<0||v<0||w<0)continue;
    const k=cellID(ix,iz),ys=heights.get(k)||[];ys.push(u*pos.getY(i)+v*pos.getY(i+1)+w*pos.getY(i+2));heights.set(k,ys);
   }
 }
 for(let i=0;i<pos.count;i++){
  const nx=norm.getX(i),ny=norm.getY(i),nz=norm.getZ(i);
  if(ny>.55)continue;
  let amount=0;
  for(const step of [.065,.14,.24]){
   const k=cellID(Math.floor((pos.getX(i)+nx*step)/cell),Math.floor((pos.getZ(i)+nz*step)/cell));
   let fraction=0;
   for(const y of heights.get(k)||[]){const d=y-pos.getY(i);if(d>.035&&d<.48)fraction=Math.max(fraction,1-d/.48);}
   amount+=fraction/3;
  }
  const gain=1-.23*amount;original.setXYZ(i,original.getX(i)*gain,original.getY(i)*gain,original.getZ(i)*gain);
 }
}
