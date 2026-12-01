import type {Lang} from '../render/contract';
export function read<T>(key:string,otherwise:T):T{
 try{const value=localStorage.getItem('nepgiay.'+key);return value===null?otherwise:JSON.parse(value)}catch{return otherwise}
}
export function save(key:string,value:unknown){try{localStorage.setItem('nepgiay.'+key,JSON.stringify(value))}catch{/* session state stays active */}}
export const validLang=(value:unknown):value is Lang=>value==='en'||value==='vi';
export function initialLang(query:string|null,saved:unknown,browser:string):Lang{
 return validLang(query)?query:validLang(saved)?saved:browser.toLowerCase().startsWith('vi')?'vi':'en';
}
export async function countryLanguage(serverCountry:string|undefined,fetcher:typeof fetch=fetch):Promise<Lang|null>{
 if(serverCountry&&/^[a-z]{2}$/i.test(serverCountry))return serverCountry.toUpperCase()==='VN'?'vi':'en';
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),1500);
 try{const response=await fetcher('https://api.country.is/',{signal:abort.signal,credentials:'omit',referrerPolicy:'no-referrer'});
 if(!response.ok)return null;const {country}=await response.json();return typeof country==='string'&&/^[a-z]{2}$/i.test(country)?country.toUpperCase()==='VN'?'vi':'en':null;
 }catch{return null}finally{clearTimeout(timer)}
}
export function cleanStamps(input:unknown,ids:Set<string>):Set<string>{return new Set(Array.isArray(input)?input.filter(id=>typeof id==='string'&&ids.has(id)):[])}
export function foldText(s:string){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase()}
