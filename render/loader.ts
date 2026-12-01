import type {StylePack} from './contract';
const packs=import.meta.glob<{default:StylePack}>('../styles/*/index.ts');
export function styles(){return Object.keys(packs).map(path=>path.split('/')[2]).sort()}
export async function loadPack(name:string){const loader=packs['../styles/'+name+'/index.ts'];if(!loader)throw Error('Unknown style '+name);return (await loader()).default}
