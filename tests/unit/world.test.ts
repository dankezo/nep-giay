import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';

const json = path => JSON.parse(readFileSync(new URL('../../'+path,import.meta.url),'utf8'));
const world = json('data/world.json');
const quests = json('data/quests.json');
const nodes = new Map(world.nodes.map(n => [n.id,n]));
const landmarks = new Map(world.landmarks.map(p => [p.id,p]));

function contains(point, polygon) {
  let inside = false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const a=polygon[i], b=polygon[j];
    if((a.z>point.z)!==(b.z>point.z) && point.x<(b.x-a.x)*(point.z-a.z)/(b.z-a.z)+a.x)inside=!inside;
  }
  return inside;
}

describe('Hanoi world pipeline', () => {
  it('validates the deployed world, trails and cards', () => {
    const ajv=new Ajv2020({allErrors:true,formats:{uri:/^https?:\/\/[^\s]+$/}});
    for(const [file, data] of [['world',world],['quests',quests]]){
      const validate=ajv.compile(json('data/schema/'+file+'.schema.json'));
      expect(validate(data), JSON.stringify(validate.errors)).toBe(true);
    }
    const factSchema=ajv.compile(json('data/schema/fact.schema.json'));
    for(const id of landmarks.keys()){
      const fact=json('data/facts/'+id+'.json');
      expect(factSchema(fact),id+' '+JSON.stringify(factSchema.errors)).toBe(true);
      expect(fact.id).toBe(id);
    }
  });
  it('preserves measured street lengths and reaches every unique attraction', () => {
    const adjacency=new Map([...nodes.keys()].map(id=>[id,[]]));
    const edges=new Set();
    for(const {a,b,meters} of world.edges){
      expect(a).not.toBe(b);
      const key=[a,b].sort().join('/');
      expect(edges.has(key)).toBe(false);
      edges.add(key);
      adjacency.get(a).push(b); adjacency.get(b).push(a);
      const p=nodes.get(a),q=nodes.get(b);
      expect(meters).toBeGreaterThanOrEqual(19.90*Math.hypot(p.x-q.x,p.z-q.z)-0.1);
    }
    const visited=new Set([world.spawn]);
    for(const id of visited) for(const next of adjacency.get(id)) visited.add(next);
    expect(visited.size).toBe(nodes.size);
    expect(landmarks.size).toBe(world.landmarks.length);
    expect(landmarks.size).toBeGreaterThanOrEqual(16);
    for(const landmark of world.landmarks)expect(visited.has(landmark.arrival)).toBe(true);
    for(const trail of quests.trails)for(const id of trail.landmarks)expect(landmarks.has(id)).toBe(true);
  });
  it('places the Turtle Tower stamp and spawn on land beside the island', () => {
    const lake=world.waters.find(l=>l.id==='hoan-kiem').points;
    const tower=landmarks.get('thap-rua');
    const shore=nodes.get(tower.arrival);
    expect(contains(tower,lake)).toBe(true);
    expect(contains(shore,lake)).toBe(false);
    expect(contains(nodes.get(world.spawn),lake)).toBe(false);
    expect(Math.hypot(shore.x-tower.x,shore.z-tower.z)).toBeLessThan(9);
    expect(tower.arrival).not.toBe(world.spawn);
  });
});
