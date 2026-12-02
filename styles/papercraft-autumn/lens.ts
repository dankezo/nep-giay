import * as T from 'three';

// The sharp band follows the street and tower. A seven-tap lens softens distant roofs
// and foreground cut-outs, without smearing the DOM controls or the interaction targets.
export function paperLens(renderer:T.WebGLRenderer,software:boolean) {
 if(software)return {
  size(_w:number,_h:number,_ratio:number){},
  draw(scene:T.Scene,cam:T.Camera){renderer.setRenderTarget(null);renderer.render(scene,cam);},
  dispose(){},
 };
 const target=new T.WebGLRenderTarget(1,1,{type:T.UnsignedByteType,depthBuffer:true,stencilBuffer:false});
 target.texture.colorSpace=T.SRGBColorSpace;target.samples=Math.min(2,renderer.capabilities.maxSamples);
 const stage=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const shader=new T.ShaderMaterial({uniforms:{frame:{value:target.texture},pixel:{value:new T.Vector2(1,1)}},
 vertexShader:`varying vec2 paperUv;
 void main(){paperUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D frame;uniform vec2 pixel;varying vec2 paperUv;
 void main(){
   vec2 uv=paperUv;
   float rim=pow(smoothstep(.25,.56,abs(uv.y-.49)),1.4);
   vec2 stepSize=pixel*rim*3.3;
   vec3 c=texture2D(frame,uv).rgb*0.36;
   c+=texture2D(frame,uv+stepSize*vec2(1.,0.)).rgb*.107;
   c+=texture2D(frame,uv-stepSize*vec2(1.,0.)).rgb*.107;
   c+=texture2D(frame,uv+stepSize*vec2(.5,.866)).rgb*.107;
   c+=texture2D(frame,uv-stepSize*vec2(.5,.866)).rgb*.107;
   c+=texture2D(frame,uv+stepSize*vec2(-.5,.866)).rgb*.106;
   c+=texture2D(frame,uv-stepSize*vec2(-.5,.866)).rgb*.106;
   float vignette=1.-.11*pow(length((uv-.5)*1.4),1.8);
   c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.08)*vignette;
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 }`,depthTest:false,depthWrite:false,toneMapped:false});
 const plane=new T.PlaneGeometry(2,2);stage.add(new T.Mesh(plane,shader));
 return {size(w:number,h:number,ratio:number){const rw=Math.max(2,Math.round(w*ratio)),rh=Math.max(2,Math.round(h*ratio));target.setSize(rw,rh);shader.uniforms.pixel.value.set(1/rw,1/rh);},
 draw(scene:T.Scene,cam:T.Camera){
  // The sun sees the same poses as the colour pass, including traffic while the player is idle.
  renderer.shadowMap.needsUpdate=true;
  renderer.setRenderTarget(target);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(stage,camera);},
 dispose(){target.dispose();shader.dispose();plane.dispose();}};
}
