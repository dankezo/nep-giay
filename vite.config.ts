import {defineConfig,type Plugin} from 'vite';

// Fetch the selected 3D pack and street textures during the opening illustration.
// Portrait phones still wait for the player's orientation choice.
const preloadScene:Plugin={
 name:'preload-walking-scene',
 apply:'build',
 transformIndexHtml:{order:'post',handler(_html,ctx){
  const files=Object.keys(ctx.bundle??{});
  const pack=files.find(f=>/\/papercraft-autumn-[\w-]+\.js$/.test(f));
  const prints=files.filter(f=>/\/(?:paving|asphalt)(?:-normal)?-[\w-]+\.webp$/.test(f));
  if(!pack)return [];
  const urls=JSON.stringify([pack,...prints]);
  return [{tag:'script',injectTo:'head-prepend',children:
   "if(!matchMedia('(pointer: coarse) and (max-width: 600px) and (orientation: portrait)').matches&&"+
   "(!location.search.includes('style=')||new URLSearchParams(location.search).get('style')==='papercraft-autumn')){"+
   urls+".forEach((f,i)=>{const l=document.createElement('link');l.rel=i?'preload':'modulepreload';"+
   "if(i)l.as='image';l.crossOrigin='anonymous';l.href='./'+f;document.head.append(l)})}"}];
 }}
};
export default defineConfig({plugins:[preloadScene],base:'./',build:{sourcemap:false,chunkSizeWarningLimit:710},server:{host:'127.0.0.1',port:5173},preview:{host:'127.0.0.1',port:4173}});

