import * as T from 'three';
import {rng} from './paper';

// One repeatable colour print per stock. Detail is baked once, and mipmaps filter the
// aggregate and shallow stone joints at grazing angles and at the diorama camera distance.
const size=512;
type Finish='asphalt'|'paving';
const prints=new Map<Finish,HTMLCanvasElement>();

function grainField(cells:number,random:()=>number){
 const row=cells+1,values=new Float32Array(row*row);
 for(let j=0;j<cells;j++){
  for(let i=0;i<cells;i++)values[j*row+i]=random()-.5;
  values[j*row+cells]=values[j*row];
 }
 values.set(values.subarray(0,row),cells*row);
 const index=new Uint16Array(size),blend=new Float32Array(size);
 for(let px=0;px<size;px++){
  const u=px*cells/size,t=u-Math.floor(u);
  index[px]=Math.floor(u);blend[px]=t*t*(3-2*t);
 }
 return (x:number,y:number)=>{
  const i=index[y]*row+index[x],tx=blend[x],ty=blend[y];
  const a=values[i]+tx*(values[i+1]-values[i]);
  const b=values[i+row]+tx*(values[i+row+1]-values[i+row]);
  return a+ty*(b-a);
 };
}

function print(finish:Finish){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const ctx=canvas.getContext('2d')!,pixels=ctx.createImageData(size,size),rgb=pixels.data;
 const paved=finish==='paving',random=rng(paved?751237:980461);
 const bloom=grainField(5,random),mottle=grainField(24,random),grit=grainField(paved?116:218,random);
 // A staggered bond. Share the first and last stone across the tile boundary.
 const rows=10,cols=6,w=size/cols,h=size/rows;
 const stones=Array.from({length:rows*cols},()=>({
  value:(random()-.5)*14,warmth:(random()-.5)*9,chip:.5+random()*2.7,
 }));
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const cloud=bloom(x,y),speck=mottle(x,y),grain=grit(x,y);
  const fiber=random()-.5;
  let r:number,g:number,b:number;
  if(!paved){
   // Cool binder, small mineral clusters and a few light aggregate faces.
   const mineral=grain*17+speck*7+cloud*10+fiber*11;
   const pebble=grain>.31?(grain-.31)*47:grain<-.33?(grain+.33)*29:0;
   const base=151+mineral+pebble;
   r=base+6+speck*2;g=base+3;b=base-2-cloud*3;
  }else{
   const row=Math.floor(y/h),column=x/w+(row%2)*.5,col=Math.floor(column);
   const stone=stones[row*cols+col%cols],px=(column-col)*w,py=y%h;
   const ex=Math.min(px,w-px),ey=Math.min(py,h-py);
   const corner=(ex+ey-stone.chip)*.707;
   const edge=Math.min(ex,ey,corner)+grain*.75;
   const grainValue=grain*14+speck*11+cloud*6+fiber*7;
   const base=187+stone.value+grainValue;
   const joint=Math.min(1,Math.max(0,(1.05-edge)/.9));
   const lip=Math.max(0,1-Math.abs(edge-1.9)/1.35)*(px<w*.5&&ex<ey||py<h*.5&&ey<=ex?5:-4);
   const tone=base+lip+joint*(145+grain*14-base);
   r=tone+9+stone.warmth*.65;g=tone+5;b=tone-3-stone.warmth;
  }
  const i=(y*size+x)*4;rgb[i]=r;rgb[i+1]=g;rgb[i+2]=b;rgb[i+3]=255;
 }
 ctx.putImageData(pixels,0,0);
 return canvas;
}
export function streetStock(finish:Finish){
 let canvas=prints.get(finish);
 if(!canvas){canvas=print(finish);prints.set(finish,canvas);}
 const texture=new T.CanvasTexture(canvas);
 texture.colorSpace=T.SRGBColorSpace;
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=8;
 return texture;
}
