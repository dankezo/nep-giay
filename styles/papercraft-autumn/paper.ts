import * as T from 'three';

import colours from './tokens/palette.json';
import stock from './tokens/materials.json';
export const ink=colours;
export function rng(seed:number) { return () => {seed = (Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}; }
export function shade(c:string,a:number) {return '#'+new T.Color(c).multiplyScalar(a).getHexString();}
export const skin={plain:0,plaster:1,tile:2,wood:3,leaf:4,water:5,ground:6,brick:7,cloth:8};
export function printAtlas() {
  const c=document.createElement('canvas');c.width=stock.atlasWidth;c.height=stock.atlasHeight;
  const g=c.getContext('2d')!;const random=rng(1987);const s=stock.cellSize;
  for(let i=0;i<8;i++) {
    const x=(i%4)*s,y=Math.floor(i/4)*s;g.save();g.translate(x,y);g.beginPath();g.rect(0,0,s,s);g.clip();
    g.fillStyle='#fffefa';g.fillRect(0,0,s,s);
    const stroke=(x1:number,y1:number,x2:number,y2:number,alpha:number,w:number=1) => {
      g.strokeStyle='rgba(89,65,39,'+alpha+')';g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();};
    for(let j=0;j<stock.fibresPerCell;j++){const px=random()*s,py=random()*s;
      stroke(px,py,px+1+random()*5,py+random()*2-1,0.025+random()*0.12);}
    if(i===skin.plaster || i===skin.ground)for(let j=0;j<65;j++){const px=random()*s,py=random()*s,rad=3+random()*16;
      g.fillStyle='rgba(128,98,52,'+(0.008+random()*0.022)+')';g.beginPath();g.ellipse(px,py,rad,rad*.55,random()*3,0,6.29);g.fill();}
    if(i===skin.plaster){
      const wash=g.createLinearGradient(0,0,0,s);
      wash.addColorStop(0,'rgba(101,77,65,.27)');wash.addColorStop(.13,'rgba(158,130,98,.03)');
      wash.addColorStop(.72,'rgba(165,141,112,.02)');wash.addColorStop(1,'rgba(107,101,80,.24)');
      g.fillStyle=wash;g.fillRect(0,0,s,s);
      for(let k=0;k<90;k++){
        const x=random()*s,y=random()*s,r=4+random()*24;
        const brush=g.createRadialGradient(x,y,0,x,y,r);
        brush.addColorStop(0,'rgba(130,103,73,.082)');brush.addColorStop(1,'rgba(130,103,73,0)');
        g.fillStyle=brush;g.fillRect(x-r,y-r,r*2,r*2);
      }
    }
    if(i===skin.tile)for(let r=0;r<8;r++){const y=r*34;for(let k=-1;k<9;k++){const x=k*34+(r%2)*17;const tint=random();g.fillStyle=tint>.5?'rgba(122,64,37,.19)':'rgba(255,248,211,.32)';g.fillRect(x+2,y+3,29,26);stroke(x,y,x+2,y+27,.32,2.8);stroke(x+2,y+27,x+16,y+30,.34,2.5);stroke(x+16,y+30,x+32,y+26,.3,2.5);}}
    if(i===skin.tile){
      for(let row=0;row<8;row++)for(let col=-1;col<8;col++){
        const x=col*34+(row%2)*17,y=row*34;
        const roll=g.createLinearGradient(x,y,x+32,y);
        roll.addColorStop(0,'rgba(79,45,43,.39)');roll.addColorStop(.25,'rgba(103,64,46,.13)');
        roll.addColorStop(.68,'rgba(255,231,182,.09)');roll.addColorStop(1,'rgba(102,61,45,.18)');
        g.fillStyle=roll;g.fillRect(x+2,y+3,29,22);
      }
      // A pale folded lip just above the printed shadow gives each course a cut edge.
      g.strokeStyle='rgba(255,245,220,.66)';g.lineWidth=1.6;
      for(let row=0;row<8;row++)for(let col=-1;col<8;col++){
        const x=col*34+(row%2)*17,y=row*34;g.beginPath();g.moveTo(x+3,y+25);
        g.quadraticCurveTo(x+15,y+29.5,x+31,y+24.5);g.stroke();
      }
    }
    if(i===skin.leaf){
      g.fillStyle='rgba(89,86,64,.21)';g.beginPath();g.moveTo(s*.49,0);g.lineTo(s*.53,s);
      g.lineTo(s,s);g.lineTo(s,0);g.closePath();g.fill();
      for(let j=1;j<7;j++){
        const y=s*j/8;
        stroke(s*.51,y,s*.14,y-s*.18,.16,1.4);
        stroke(s*.51,y,s*.91,y-s*.21,.14,1.4);
      }
      g.strokeStyle='rgba(255,245,197,.68)';g.lineWidth=2;
      g.beginPath();g.moveTo(s*.49,0);g.lineTo(s*.53,s);g.stroke();
    }
    if(i===skin.wood){
      for(let j=0;j<52;j++){
        const y=random()*s,drift=random()*13,weight=.06+random()*.22;
        g.strokeStyle='rgba(91,62,40,'+weight+')';g.lineWidth=.6+random()*2;g.beginPath();g.moveTo(0,y);
        g.bezierCurveTo(s*.31,y+drift,s*.64,y-drift,s,y+2);g.stroke();
      }
      for(const [xx,yy] of [[.28,.31],[.77,.81]])for(let k=1;k<4;k++){
        g.strokeStyle='rgba(99,72,48,.21)';g.lineWidth=1;
        g.beginPath();g.ellipse(xx*s,yy*s,k*7,k*1.35,.045,0,Math.PI*2);g.stroke();
      }
    }
    if(i===skin.water)for(let j=0;j<70;j++){const px=random()*s,py=random()*s;stroke(px,py,px+2+random()*22,py-.4,.034,1);}
    if(i===skin.water){
      g.fillStyle='#f5f1e5';g.fillRect(0,0,s,s/2);
      for(let k=0;k<s;k+=4)stroke(k,0,k+1,s/2,.12,1.2);
      for(let k=0;k<s/2;k+=3)stroke(0,k,s,k+1,.10,.9);
      const pleat=g.createLinearGradient(0,0,s,0);
      pleat.addColorStop(0,'rgba(71,63,52,.23)');pleat.addColorStop(.34,'rgba(255,251,233,.12)');
      pleat.addColorStop(.85,'rgba(255,251,233,.05)');pleat.addColorStop(1,'rgba(93,84,57,.18)');
      g.fillStyle=pleat;g.fillRect(0,0,s,s/2);
    }
    if(i===skin.ground)for(let j=0;j<1350;j++){
      const xx=random()*s,yy=random()*s,r=random();g.strokeStyle=r>.5?'rgba(74,88,43,.13)':'rgba(246,222,155,.30)';g.lineWidth=.6+r;
      g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+1.4,yy-.8,xx+1.7+r*2,yy-1-r*3);g.stroke();
    }
    if(i===skin.brick)for(let j=0;j<12;j++){
      for(let k=-1;k<7;k++){
        const xx=k*44+(j%2)*22,yy=j*22;
        g.fillStyle='rgba(133,85,60,'+(.035+random()*.18)+')';g.fillRect(xx+1,yy+1,42,20);
        stroke(xx,yy,xx+44,yy,.31,1.7);stroke(xx,yy,xx,yy+22,.26,1.5);
        g.fillStyle='rgba(255,242,202,.60)';g.fillRect(xx+2,yy+2,39,1.1);
      }
    }
    g.restore();
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=stock.anisotropy;return tex;
}

const boxGeometry=new T.BoxGeometry(1,1,1), prismCache=new Map<string,T.BufferGeometry>();
const dummy=new T.Object3D();const p3=new T.Vector3(),n3=new T.Vector3(),nmat=new T.Matrix3(),color=new T.Color();
type Pt = [number,number];
export class Card {
  hinges:{start:number;end:number;y:number;z:number;sign:number}[]=[];
  positions:number[]=[];normals:number[]=[];colors:number[]=[];uvs:number[]=[];
  add(geo:T.BufferGeometry,x:number,y:number,z:number,sx:number,sy:number,sz:number,col:string,tile=0,rx=0,ry=0,rz=0) {
    dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();nmat.getNormalMatrix(dummy.matrix);color.set(col);
    const pos=geo.attributes.position,norm=geo.attributes.normal,uv=geo.attributes.uv,index=geo.index;
    const n=index?index.count:pos.count;
    for(let i=0;i<n;i++){const k=index?index.getX(i):i;
      p3.fromBufferAttribute(pos,k).applyMatrix4(dummy.matrix);this.positions.push(p3.x,p3.y,p3.z);
      n3.fromBufferAttribute(norm,k).applyMatrix3(nmat).normalize();this.normals.push(n3.x,n3.y,n3.z);
      // Bake subtle contact tone into printed vertical walls. It remains stable as the camera moves.
      const baseTone=tile===skin.plaster&&Math.abs(n3.y)<.35?1-.10*Math.max(0,1-Math.max(0,p3.y)/1.1):1;
      this.colors.push(color.r*baseTone,color.g*baseTone,color.b*baseTone);
      const u=uv?uv.getX(k):0,v=uv?uv.getY(k):0;
      const cell=tile===skin.cloth?skin.water:tile;
      const vv=Math.max(0,Math.min(1,v));
      const printedV=tile===skin.cloth?.516+vv*.47:tile===skin.water?.014+vv*.47:.014+vv*.972;
      this.uvs.push(((cell%4)+.014+Math.max(0,Math.min(1,u))*.972)/4,(1-Math.floor(cell/4)+printedV)/2);
    }
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,c:string,t=0,rx=0,ry=0,rz=0){this.add(boxGeometry,x,y,z,w,h,d,c,t,rx,ry,rz);}
  cyl(x:number,y:number,z:number,top:number,base:number,h:number,c:string,n=8,stretch=1,ry=0) {
    const key=[top,base,h,n].join(':');let geo=prismCache.get(key);
    if(!geo){geo=new T.CylinderGeometry(top,base,h,n,1);prismCache.set(key,geo);}
    this.add(geo,x,y,z,1,1,stretch,c,0,0,ry);
  }
  beam(a:[number,number,number],b:[number,number,number],w:number,c:string,d=w) {
    const aa=new T.Vector3(...a),bb=new T.Vector3(...b),v=bb.clone().sub(aa);const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()));
    this.box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,v.length(),d,c,skin.wood,rot.x,rot.y,rot.z);
  }

  /** Append both printed faces and their bevel-tinted cut edge as one tapered folded limb. */
  branch(a:T.Vector3,b:T.Vector3,wide:number,narrow:number,col:string) {
    const delta=b.clone().sub(a),length=delta.length();
    if(length===0)return;
    const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));
    const ratio=Math.round(narrow/wide*8)/8,key='branch'+ratio;
    let geo=prismCache.get(key);
    if(!geo){geo=new T.CylinderGeometry(ratio,1,1,7,1);prismCache.set(key,geo);}
    this.add(geo,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,wide,length,wide,col,skin.wood,rot.x,rot.y,rot.z);
  }
  cut(points:Pt[],x:number,y:number,z:number,depth:number,col:string,rot=0,tile=0){
    const shape=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:2});
    this.add(geo,x,y,z,1,1,1,col,tile,0,rot);geo.dispose();
  }
  leaf(x:number,y:number,z:number,w:number,h:number,c:string,ry=0,rz=0) {
    const geo=leafGeometry;this.add(geo,x,y,z,w,h,.03,c,skin.leaf,0,ry,rz);
  }
  geometry(){const geo=new T.BufferGeometry();
    if(this.hinges.length){
     const values=new Float32Array(this.positions.length);
     for(const part of this.hinges)for(let i=part.start;i<part.end;i+=3){values[i]=part.y;values[i+1]=part.z;values[i+2]=part.sign;}
     geo.setAttribute('paperHinge',new T.BufferAttribute(values,3));
    }
    for(const [label,arr,size] of [['position',this.positions,3],['normal',this.normals,3],['color',this.colors,3],['uv',this.uvs,2]] as const)
      geo.setAttribute(label,new T.Float32BufferAttribute(arr,size));geo.computeBoundingSphere();return geo;}
}
/** A folded sheet with a single ridge. The cut ends meet exactly at its crease. */
export function pitchedRoof(m:Card,y:number,w:number,half:number,rise:number,thickness:number,c:string,z=0){
 const pos:number[]=[],uv:number[]=[];
 for(const side of [-1,1]){
  const quad=(points:number[][])=>{
   for(const i of (side===1?[0,1,2,0,2,3]:[0,2,1,0,3,2])){
    pos.push(...points[i]);uv.push(i>=2?1:0,i===0||i===3?1:0);
   }
  };
  const x=w/2,eave=z+side*half,ridge=y+rise,low=y-thickness;
  quad([[-x,ridge,z],[-x,y,eave],[x,y,eave],[x,ridge,z]]);
  quad([[x,ridge-thickness,z],[x,low,eave],[-x,low,eave],[-x,ridge-thickness,z]]);
  quad([[-x,y,eave],[-x,low,eave],[x,low,eave],[x,y,eave]]);
  quad([[-x,ridge,z],[-x,ridge-thickness,z],[-x,low,eave],[-x,y,eave]]);
  quad([[x,y,eave],[x,low,eave],[x,ridge-thickness,z],[x,ridge,z]]);
 }
 const sheet=new T.BufferGeometry();
 sheet.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 sheet.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 sheet.computeVertexNormals();m.add(sheet,0,0,0,1,1,1,c,skin.tile);sheet.dispose();
}
export function nationalFlag(card:Card,x:number,y:number,z:number,width:number){
 const h=width*2/3;card.box(x,y,z,width,h,.024,'#ad4032');
 const points:[number,number][]=[];
 for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=h*(i%2?.119:.30);points.push([Math.cos(a)*r,Math.sin(a)*r]);}
 card.cut(points,x,y,z+.013,.003,'#efc963');card.cut(points,x,y,z-.013,.003,'#efc963',Math.PI);
}
const leafShape=new T.Shape();leafShape.moveTo(0,0);leafShape.quadraticCurveTo(-.52,.24,-.49,.54);leafShape.quadraticCurveTo(-.25,.87,.07,1);leafShape.quadraticCurveTo(.46,.73,.46,.42);leafShape.quadraticCurveTo(.43,.17,0,0);
const leafGeometry=new T.ExtrudeGeometry(leafShape,{depth:1,bevelEnabled:false,curveSegments:2});

type Palette = {wall:string;trim:string;shutter:string;roof:string};
const streetside:Palette[]=[
 {wall:'#e6aa44',trim:'#f0d292',shutter:'#345947',roof:'#ae603b'},
 {wall:'#e5e5db',trim:'#f4f1e8',shutter:'#3e6250',roof:'#9c573c'},
 {wall:'#e4b957',trim:'#e5cb91',shutter:'#506949',roof:'#b66a43'},
 {wall:'#c9d5cb',trim:'#ecebe0',shutter:'#3c6658',roof:'#925a3e'},
 {wall:'#ece9da',trim:'#f7f4e9',shutter:'#366559',roof:'#94503b'},
 {wall:'#b8c4c4',trim:'#e7e8de',shutter:'#345e4c',roof:'#86523b'},
 {wall:'#d8b09d',trim:'#f1e5d8',shutter:'#406653',roof:'#995037'},
];
function moulding(m:Card,w:number,d:number,y:number,h:number,depth:number,col:string){
  m.box(0,y,0,w+depth,h,d+depth,col,skin.plaster);
}
function windowPair(m:Card,x:number,y:number,z:number,s:number,w:number,h:number,paint:Palette,dim:boolean) {
  const front=(v:number)=>z+s*v,straight=h*.86;
  const curve:Pt[]=[[-w*.54,0],[-w*.54,straight],[-w*.37,h*.97],[0,h*1.025],[w*.37,h*.97],[w*.54,straight],[w*.54,0]];
  m.cut(curve,x,y,front(.013),.028,paint.trim,s<0?Math.PI:0,skin.plaster);
  m.box(x,y+h*.46,front(.035),w*.89,h*.89,.026,dim?'#313f34':'#544a39',skin.wood);
  m.box(x,y+h*.48,front(.056),.016,h*.85,.019,ink.bone);
  m.box(x,y+h*.38,front(.061),w*.80,.017,.021,'#a99b76');
  for(const side of [-1,1]) {
    const sx=x+side*w*.51;
    m.box(sx,y+h*.455,front(.060),w*.25,h*.88,.044,paint.shutter,skin.wood);
    m.box(sx,y+h*.455,front(.084),w*.158,h*.75,.009,shade(paint.shutter,.74),skin.wood);
    for(let k=0;k<7;k++)m.box(sx,y+h*(.13+.105*k),front(.092),w*.178,.014,.018,shade(paint.shutter,1.48),0,s*.25);
  }
  m.box(x,y-.012,front(.05),w*1.35,.032,.145,paint.trim);
}
function potted(m:Card,x:number,z:number,y:number,size:number,flowers=false){
  m.cyl(x,y+.11*size,z,.13*size,.093*size,.22*size,'#986042',8);
  m.cyl(x,y+.22*size,z,.143*size,.143*size,.040*size,'#b27b52',10);
  for(let j=0;j<7;j++){const angle=j*2.40;
    m.add(leafGeometry,x+Math.cos(angle)*.035*size,y+.234*size,z+Math.sin(angle)*.035*size,.10*size,(.19+(j%3)*.056)*size,.019*size,['#536a38','#849342','#768a41'][j%3],skin.leaf,-.43,angle,(j%3-1)*.25);
    if(flowers && j%2===0)m.cyl(x+Math.cos(angle)*.075*size,y+(.43+(j%3)*.04)*size,z+Math.sin(angle)*.075*size,.039*size,.032*size,.023*size,'#c98751',6);
  }
}
function shopfront(m:Card,w:number,d:number,h:number,sgn:number,paint:Palette,variant:number){
 const z=sgn*d/2,front=(offset:number)=>z+sgn*offset;
 const y=.17, openingW=w*.73, openingH=.64;
 // A dark back, floor, shelves and jambs make the shop readable while walking past its side.
 m.box(0,y+openingH*.51,front(-.035),openingW,.64,.035,'#594634',skin.wood);
 m.box(0,y+openingH*.54,front(.003),openingW*.86,.56,.044,'#493e30',skin.wood);
 for(const x of [-1,1])m.box(x*openingW*.5,y+.31,front(.040),.087,.68,.14,paint.shutter,skin.wood);
 m.box(0,y+.644,front(.052),openingW+.10,.089,.16,paint.trim,skin.plaster);
 for(let k=0;k<2;k++){m.box(0,y+.11+k*.24,front(.06),openingW*.83,.022,.15,ink.wood,skin.wood);
   for(let j=0;j<3;j++){const gx=(j-1)*openingW*.19;
     if((j+k+variant)%3===0)m.cyl(gx,y+.18+k*.24,front(.086),.068,.048,.11,ink.mustard,8);
     else m.box(gx,y+.17+k*.24,front(.055),.106+(j%2)*.05,.085,.09,[ink.rust,ink.ochre,ink.sand][(j+variant)%3],skin.wood);}}
 m.box(0,.095,front(.13),w*.97,.11,.39,'#d7c5a4',skin.brick);
 if(variant%3===0){const start=m.positions.length,width=w*.92,cols=9,awn=paint.shutter;
   for(let j=0;j<cols;j++){const x=(j+.5-cols/2)*width/cols,color=j%2===0?awn:'#f4deb0';
     m.box(x,.862,front(.21),width/cols-.0005,.033,.445,color,skin.cloth,sgn*.34);
     m.cut([[-.5*width/cols,0],[-.5*width/cols,-.063],[-.32*width/cols,-.096],[.30*width/cols,-.096],[.5*width/cols,-.062],[.5*width/cols,0]],x,.795,front(.405),.026,color,sgn<0?Math.PI:0);}
   m.hinges.push({start,end:m.positions.length,y:.926,z:front(.015),sign:sgn});}
 else if(variant%3===1)potted(m,-w*.39,front(.30),.145,.61,true);
 const balcony=variant%3!==0;
 for(const x of [-.235,.235])windowPair(m,x*w,1.055,z,sgn,w*.32,.60,paint,variant%2===0);
 m.box(0,1.026,front(.085),w*.96,.075,.27,paint.trim,skin.plaster);
 if(balcony){const c=variant%2===0?paint.shutter:paint.trim;
   m.box(0,1.235,front(.21),w*.85,.032,.044,c);
   for(let k=0;k<9;k++){const x=w*(k-4)*.102;m.box(x,1.135,front(.20),.026,.182,.032,c);}
   if(variant%2===1){m.box(w*.18,1.11,front(.226),w*.34,.095,.12,ink.wood);
     for(let j=0;j<9;j++){const x=w*(.03+.043*j),py=1.147+(j%3)*.042; m.leaf(x,py,front(.256),.086,.12,['#6a843b','#7c9146','#506b3a'][j%3],j*.67);
       if(j%2===0)m.cyl(x,py+.067,front(.284),.036,.028,.036,'#bc6d77',6);}}}
 if(variant%4===1){
  const r=rng(74+variant);
  for(let i=0;i<52;i++){const x=w*(r()-.5)*.88,y=1.23+.07*Math.sin(x*8)+r()*.12;
   m.leaf(x,y-(i%8===0?.185:0),front(.27+r()*.05),.046+r()*.043,.062+r()*.06,['#6f793a','#829049','#526d46'][i%3],r()*.55,(r()-.5)*1.4);
   if(i%3!==0)m.cyl(x+.012,y+.041,front(.32),.022,.014,.032,['#b65768','#cc6d87','#dd8da0'][i%3],5);
  }
 }
 m.box(0,h-.098,front(.037),w+.02,.044,.10,paint.trim);
 if(variant%3!==2){m.box(0,h+.085,front(.025),w*.97,.047,.089,paint.trim);
   for(let k=0;k<11;k++){const x=w*(k-5)*.087; m.box(x,h+.013,front(.029),.032,.12,.068,paint.trim);}
   for(const s of [-1,1]){m.box(s*w*.49,h+.01,front(.025),.075,.21,.092,paint.trim);m.box(s*w*.49,h+.124,front(.025),.108,.038,.121,'#ead5ad');}}
}
export function house(seed:number){
 const r=rng(seed),m=new Card(),w=1.25+r()*.32,d=1.51+r()*.37,h=1.78+((Math.round((seed-991)/439)*7)%5)*.105+r()*.12;
 const variant=Math.round((seed-991)/439),paint=streetside[(variant+4)%streetside.length];
 m.box(0,-.011,0,w+.145,.131,d+.33,'#aa9e84',skin.brick);
 m.box(0,.048,0,w+.15,.040,d+.34,'#d4c5a9',skin.plaster);
 m.box(0,.414,0,w-.12,.828,d-.14,paint.wall,skin.plaster);
 // Recesses under the lintels are open to the front and back on the lower storey.
 m.box(0,(h+.84)*.5,0,w,h-.84,d,paint.wall,skin.plaster);
 for(const side of [-1,1]){m.box(side*w*.456,.42,0,w*.091,.84,d,paint.wall,skin.plaster);
   m.box(side*(w*.5-.026),(h-.018)*.50,0,.064,h-.018,d+.043,paint.trim,skin.plaster);}
 moulding(m,w,d,.079,.133,.064,ink.stone);moulding(m,w,d,.941,.063,.081,paint.trim);
 // The unbleached edge of a folded cornice and its shaded return read in raking light.
 for(const side of [-1,1]){
  m.box(0,.895,side*(d*.5+.038),w+.055,.025,.046,shade(paint.wall,.72),skin.plaster);
  m.box(0,h-.056,side*(d*.5+.033),w+.075,.026,.046,paint.trim,skin.plaster);
 }
 for(const s of [-1,1])shopfront(m,w,d,h,s,paint,variant+(s<0?1:0));
 const rise=.32,half=d*.51+.033;
 pitchedRoof(m,h+.023,w+.13,half,rise,.057,paint.roof);
 for(const side of [-1,1]){
   // Close the attic where the gable wall meets the underside of the tiles.
   m.cut([[-d/2,0],[0,rise+.002],[d/2,0]],side*(w/2-.054),h,0,.053,paint.wall,side*Math.PI/2,skin.plaster);
   m.box(0,h-.031,side*(half-.012),w+.15,.04,.055,shade(paint.roof,.72),skin.wood);
 }
 m.box(0,h+rise+.048,0,w+.14,.082,.080,shade(paint.roof,1.34),skin.tile);
 if(variant===2||variant===6){
   for(const side of [-1,1]){m.box(side*w*.51,h+.1,0,.076,.29,d+.09,paint.trim,skin.plaster);
    for(let j=0;j<3;j++)m.box(side*w*.512,h+.26,(j-1)*d*.41,.096,.074,.116,paint.trim);}
   m.box(0,h+.37,-.12,w*.63,.09,d*.70,paint.roof,skin.tile);
 }else if(variant===1||variant===7){
  m.box(w*.22,h+.42,-.18,.32,.41,.35,paint.wall,skin.plaster);
  m.box(w*.22,h+.65,-.18,.40,.08,.42,paint.trim,skin.brick);
 }else if(variant===5){
  m.cut([[-w*.50,0],[-w*.50,.19],[-w*.29,.19],[-w*.29,.31],[0,.47],[w*.29,.31],[w*.29,.19],[w*.50,.19],[w*.50,0]],0,h,d*.51,.09,paint.wall);
  m.box(0,h+.20,d*.51+.076,w*.38,.10,.041,paint.trim);
 }
  if(variant>=9){
    const theme=variant%3;
    if(theme===0){m.box(0,h+.34,0,w+.11,.21,d+.08,paint.trim,skin.plaster);for(let j=0;j<5;j++)m.box((j-2)*w*.21,h+.52,d*.50,.13,.23,.14,paint.wall);}
    if(theme===1){for(const s of [-1,1]){m.box(0,h*.74,s*(d*.51+.13),w*1.03,.065,.36,paint.trim);for(let j=0;j<8;j++)m.box((j-3.5)*w*.125,h*.74+.123,s*(d*.51+.30),.027,.23,.035,paint.shutter);m.box(0,h*.74+.25,s*(d*.51+.30),w*.98,.04,.05,paint.shutter);}}
    if(theme===2){
     const cx=-w*.22,cz=-.25,platform=h+.385;
     for(const sx of [-1,1])for(const sz of [-1,1]){
      const z=cz+sz*.165,foot=h+.023+rise*(1-Math.abs(z)/half);
      m.box(cx+sx*.16,(foot+platform)/2,z,.031,platform-foot,.031,'#5c655d');
     }
     m.box(cx,platform,cz,.445,.034,.44,'#6f7970');
     m.cyl(cx,platform+.217,cz,.24,.25,.40,'#92a4a0',14);
     m.cyl(cx,platform+.431,cz,.20,.255,.032,'#657a78',14);
    }
  }
 // Printed ageing is an irregular veneer within the wall, below the cornice and near the skirting.
 for(let j=0;j<18;j++){const side=j%2===0?1:-1,y=j%3===0?h-.12-r()*.19:.15+r()*.35,z=(Math.floor(j/2)-4+(r()-.5)*.12)*d*.09;
   m.box(side*(w*.5+.008),y,z,.011,.018+r()*.033,.035+r()*.12,['#c89459','#cfb98b','#bdac8e'][j%3],skin.plaster);}
 return m;
}

const clusterOut:Pt[]=[[-.51,.07],[-.48,.19],[-.35,.24],[-.32,.34],[-.18,.39],[-.08,.33],[.03,.45],[.15,.37],[.23,.38],[.26,.29],[.42,.28],[.46,.19],[.52,.16],[.46,.06],[.33,.03],[.30,-.05],[.12,-.07],[.04,-.13],[-.05,-.08],[-.20,-.10],[-.30,-.024],[-.44,-.048]];
const palmateOut:Pt[]=[[0,-.03],[-.19,.18],[-.40,.24],[-.30,.34],[-.53,.48],[-.36,.52],[-.42,.67],[-.22,.60],[-.19,.74],[-.085,.68],[.015,1],[.13,.73],[.23,.79],[.22,.61],[.43,.72],[.38,.55],[.54,.53],[.35,.36],[.43,.31],[.19,.19]];
function wafer(outline:Pt[]) {
 const points=outline.map(([x,y])=>new T.Vector2(x,y));
 const indices=T.ShapeUtils.triangulateShape(points,[]),pos:number[]=[],uv:number[]=[];
 const append=(x:number,y:number,z:number)=>{pos.push(x,y,z);uv.push(.5+x,.04+y*.91);};
 for(const tri of indices)for(const id of tri)append(points[id].x,points[id].y,0);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return geo;
}
const clustered=wafer(clusterOut),palmate=wafer(palmateOut);
const sauLeaf=wafer([[0,0],[-.19,.28],[-.17,.61],[.02,.93],[.15,.54],[.14,.23]]);
const bangLeaf=wafer([[0,0],[-.21,.25],[-.36,.61],[-.28,.85],[0,.96],[.28,.84],[.34,.61],[.17,.23]]);
// The silhouette is built into each reusable mesh. A willow has long pendent shoots,
// hoa sữa has a narrow whorled crown and phượng has a low, spreading canopy.
function avenueTree(seed:number){
 const m=new Card(),random=rng(1475+seed),willow=seed===4,milk=seed===8;
 const bark=willow?'#756148':milk?'#797665':'#695443';
 const inks=willow?['#617746','#829652','#a9af60']:milk?['#365c4d','#54775a','#78946c']:['#546f45','#789459','#9ba75d'];
 const trunk=milk?1.71:willow?1.04:.95,arms=milk?10:8;
 m.branch(new T.Vector3(0,-.015,0),new T.Vector3(.03,trunk,0),.12,.066,bark);
 for(let i=0;i<arms;i++){
  const a=i*2.4+random()*.22,t=i/(arms-1),reach=milk?.74-.46*t:willow?.73+.20*random():1.04-.34*t;
  const dx=Math.cos(a),dz=Math.sin(a),y=milk?1.38+t*1.32:willow?1.92+.30*random():1.52+.43*t;
  const start=new T.Vector3(.02,milk?.80+1.06*t:trunk*(.74+.24*t),0);
  const elbow=new T.Vector3(dx*reach*.43,y-.32,dz*reach*.43),tip=new T.Vector3(dx*reach,y,dz*reach);
  m.branch(start,elbow,.071,.046,bark);m.branch(elbow,tip,.045,.017,bark);
  for(let j=0;j<4;j++){
   const theta=a+j*1.82,px=tip.x+Math.cos(theta)*.14,pz=tip.z+Math.sin(theta)*.14;
   m.add(clustered,px,y+.04*j,pz,milk?.70:.91,willow?.47:milk?.69:.38,1,inks[j%3],skin.leaf,-.86,theta,.12);
   if(willow){
    const len=.51+random()*.55,ex=px+.11*dx,ez=pz+.11*dz;
    m.beam([px,y,pz],[ex,y-len,ez],.012,inks[0]);
    for(let k=0;k<6;k++){
     const u=(k+.5)/6;m.add(sauLeaf,px+.11*dx*u,y-len*u,pz+.11*dz*u,.11,.21,1,inks[k%3],skin.leaf,.4,theta+k,2.72);
    }
   }else{
    for(let k=0;k<6;k++){
     const b=k*1.05+theta;m.add(sauLeaf,px+.14*Math.cos(b),y+.10,pz+.14*Math.sin(b),milk?.27:.17,milk?.31:.22,1,inks[(j+k)%3],skin.leaf,-1.05,b,.27);
    }
    if(milk&&j===1)for(let k=0;k<4;k++)m.leaf(px+.06*Math.cos(k*1.57),y+.19,pz+.06*Math.sin(k*1.57),.065,.073,'#e3dfb7',theta+k,.7);
   }
  }
 }
 return m;
}
export function tree(seed:number){
 if(seed===4||seed===8||seed===9)return avenueTree(seed);
 const m=new Card(),r=rng(8218+seed),height=1.57+r()*.30;
 const palettes=[['#8f993e','#d7b84c','#dac151','#9b9e43'],['#ae8533','#d8a03a','#e9ae46','#c48533'],['#957234','#d38530','#ed993b','#e4aa45'],['#556c36','#8b9846','#acaa52','#a7953d'],['#967736','#cb9b3d','#eac256','#cd9f45']];
 const sau=seed%5===0,bang=seed%5===3;
 const pal=sau?['#496d4b','#668955','#87994f','#739554']:bang?['#596f40','#96a154','#bd9951','#9a6b43']:palettes[seed%palettes.length];
 const leaf=sau?sauLeaf:bang?bangLeaf:palmate,leafCount=sau||bang?22:28;
 const wood=['#694b34','#745539','#775a39'][seed%3];
 const scale=height/1.65,V=(x:number,y:number,z:number)=>new T.Vector3(x*scale,y*scale,z*scale);
 const foot=V(0,.02,0),bent=V(-.105,.58,.04),fork=V(.08,1.03,-.025);
 m.branch(foot,bent,.134,.11,wood);m.branch(bent,fork,.109,.078,wood);
 for(let j=0;j<5;j++){const a=j*1.257+r()*.31;
   m.branch(V(0,.22,0),V(.235*Math.cos(a),.02,.235*Math.sin(a)),.082,.022,wood);}
 for(let arm=0;arm<9;arm++){const a=arm*2.40+r()*.19,rad=.62+r()*.22;
   const start=arm%2?bent:fork,elbow=V(Math.cos(a)*rad*.52,1.19+r()*.28,Math.sin(a)*rad*.52);
   const reach=bang?rad*(arm<6?1.11:.65):rad;
   const crownHeight=bang?(arm<6?1.64:2.12)+r()*.12:(arm<6?1.7:2.09)+r()*.38;
   const tip=V(Math.cos(a)*reach,crownHeight,Math.sin(a)*reach);
   m.branch(start,elbow,arm%2?.070:.088,.052,wood);m.branch(elbow,tip,.054,.020,wood);
   const twig=tip.clone().add(V(Math.cos(a+.82)*.29,.17,Math.sin(a+.82)*.29));m.branch(tip,twig,.028,.009,wood);
   const yaw=-a+Math.PI/2,span=.63+r()*.17;
   m.add(clustered,tip.x,tip.y,tip.z,span*1.46,span*1.25,1,pal[0],skin.leaf,-.49,yaw,(r()-.5)*.31);
   for(let tier=0;tier<3;tier++){
    const turn=yaw+tier*2.13,puff=span*(1.20-.14*tier);
    m.add(clustered,tip.x+.10*Math.cos(turn),tip.y+.08*tier,tip.z+.12*Math.sin(turn),puff*1.43,puff,1,pal[tier],skin.leaf,-.91+.11*tier,turn,.22);
   }
   for(let j=0;j<leafCount;j++){const theta=j*2.399+r()*.41,rad=Math.sqrt((j+.35)/leafCount)*span*.79,dx=Math.cos(theta)*rad,dz=Math.sin(theta)*rad;
     const x=tip.x+dx,y=tip.y+.30*(1-rad/span)+(r()-.5)*.15,z=tip.z+dz,sz=.14+r()*.17;
     const rot=-theta+Math.PI/2,rz=(r()-.5)*1.05;
     m.add(leaf,x,y,z,sz*(sau?.74:1),sz*(bang?1.15:1),1,pal[1+Math.floor(r()*3)],skin.leaf,-.48-r()*.82,rot,rz);
     if(j%11===0)m.beam([x,y,z],[x+.044*Math.cos(theta),y+.073,z+.044*Math.sin(theta)],.009,pal[0]);
   }
 }
 return m;
}
