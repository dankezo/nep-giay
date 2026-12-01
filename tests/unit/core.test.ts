import {expect,it,vi} from 'vitest';
import {Streets,Walker} from '../../core/navigation';
import {initialLang,countryLanguage,cleanStamps,foldText} from '../../core/preferences';
import type {World,Fact} from '../../render/contract';
import dictionaryVI from '../../core/i18n/vi.json';import dictionaryEN from '../../core/i18n/en.json';
import raw from '../../data/world.json';
const tiny:World={spawn:'a',nodes:[{id:'a',x:0,z:0},{id:'b',x:2,z:0},{id:'c',x:2,z:2}],edges:[{a:'a',b:'b',meters:40},{a:'b',b:'c',meters:40},{a:'a',b:'c',meters:120}],landmarks:[],waters:[]};
it('walks along the shortest real-distance route and reverses mid-edge',()=>{
 const w=new Walker(new Streets(tiny),'a');expect(w.route('c')).toEqual({ids:['a','b','c'],meters:80});
 w.advance(1,{x:1,z:0});expect(w.pos).toEqual({x:1,z:0});expect(w.route('a').meters).toBe(20);
 w.advance(4,null,w.route('c').ids);expect(w.pos).toEqual({x:2,z:2});
 w.advance(4,null,w.route('a').ids);expect(w.pos).toEqual({x:0,z:0});
});
it('keeps the real graph connected to each stamp',()=>{const world=raw as World;const w=new Walker(new Streets(world),world.spawn);for(const l of world.landmarks){const path=w.route(l.arrival);expect(path.meters).toBeLessThan(Infinity);w.advance(1e6,null,path.ids);expect(w.a).toBe(l.arrival);expect(w.b).toBe(l.arrival)}expect(world.landmarks.length).toBeGreaterThanOrEqual(16)});
it('respects language precedence and handles network or storage loss',async()=>{
 expect(initialLang('vi','en','en-US')).toBe('vi');expect(initialLang(null,'en','vi')).toBe('en');expect(initialLang(null,null,'vi-VN')).toBe('vi');
 const fail=vi.fn().mockRejectedValue(new Error());expect(await countryLanguage('VN',fail)).toBe('vi');expect(fail).not.toHaveBeenCalled();expect(await countryLanguage(undefined,fail)).toBeNull();
 expect(cleanStamps(['x','a','a'],new Set(['a']))).toEqual(new Set(['a']));expect(foldText('Đền Ngọc Sơn')).toBe('den ngoc son');
});
it('synchronizes locale keys and checks sourced card lengths in both languages',()=>{expect(Object.keys(dictionaryVI).sort()).toEqual(Object.keys(dictionaryEN).sort());const facts=Object.values(import.meta.glob<Fact>('../../data/facts/*.json',{import:'default',eager:true}));for(const place of raw.landmarks){const f=facts.find(f=>f.id===place.id)!;expect(f).toBeDefined();expect(f.claims.length).toBeGreaterThan(0);for(const lang of ['vi','en'] as const){expect(f.tagline[lang].split(/\s+/).length).toBeLessThanOrEqual(12);expect(f.body[lang].split(/\s+/).length).toBeLessThanOrEqual(55);expect(f.wow[lang].split(/\s+/).length).toBeLessThanOrEqual(30)}}});
