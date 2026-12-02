import * as T from 'three';
import asphalt from './stock/asphalt.webp';
import asphaltNormal from './stock/asphalt-normal.webp';
import paving from './stock/paving.webp';
import pavingNormal from './stock/paving-normal.webp';

export async function loadStreetStock(){
 const loader=new T.ImageLoader();
 return Promise.all([asphalt,asphaltNormal,paving,pavingNormal].map(url=>loader.loadAsync(url)));
}

export function streetMaterial(image:HTMLImageElement,normal:HTMLImageElement,stone:boolean){
 const map=new T.Texture(image),normalMap=new T.Texture(normal);
 map.colorSpace=T.SRGBColorSpace;
 for(const t of [map,normalMap]){
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;
 }
 const material=new T.MeshPhongMaterial({
  map,normalMap,normalScale:new T.Vector2().setScalar(stone?.72:.52),
  specular:stone?0x222526:0x151617,shininess:stone?13:7,side:stone?T.DoubleSide:T.FrontSide,
 });
 return {map,normalMap,material};
}

// Print the flat drainage course on the asphalt side of the kerb. Its own UVs
// run along each street, independently of the slab bond across the pavement.
export function gutterPrint(){
 const c=document.createElement('canvas');c.width=384;c.height=64;
 const g=c.getContext('2d')!;let seed=1995;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(const [i,x] of [0,99,183,290].entries()){
  const w=[99,84,107,94][i];
  g.fillStyle=['#97978b','#a3a297','#91978f','#a19e90'][i];g.fillRect(x,0,w,64);
  g.fillStyle='#777b71';g.fillRect(x,0,2,64);g.fillStyle='#b3b2a0';g.fillRect(x+2,0,2,64);
 }
 for(let i=0;i<2800;i++){
  g.fillStyle=random()<.5?'rgba(41,56,50,.12)':'rgba(245,235,215,.18)';
  g.fillRect(random()*384,random()*64,random()*2+1,1);
 }
 const rim=g.createLinearGradient(0,0,0,64);
 rim.addColorStop(0,'rgba(49,53,43,.65)');rim.addColorStop(.13,'rgba(181,177,156,.12)');
 rim.addColorStop(.87,'rgba(176,174,149,.02)');rim.addColorStop(1,'rgba(58,63,57,.44)');
 g.fillStyle=rim;g.fillRect(0,0,384,64);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=T.RepeatWrapping;texture.anisotropy=4;
 return texture;
}
