import {describe,it,expect} from 'vitest';
import {ATLAS} from '@/lib/atlas';

describe('model atlas',()=>{
 it('has 20 stops, one per model',()=>{
  expect(ATLAS.length).toBe(20);
  expect(new Set(ATLAS.map(s=>s.model)).size).toBe(20);
 });
 it('every stop names its model, maker and place',()=>{
  for(const s of ATLAS){
   expect(s.model.trim()).not.toBe('');
   expect(s.maker.trim()).not.toBe('');
   expect(s.place.trim()).not.toBe('');
   expect(s.country.trim()).not.toBe('');
  }
 });
 it('coordinates are valid latitude/longitude',()=>{
  for(const s of ATLAS){
   expect(s.lat).toBeGreaterThanOrEqual(-90);
   expect(s.lat).toBeLessThanOrEqual(90);
   expect(s.lon).toBeGreaterThanOrEqual(-180);
   expect(s.lon).toBeLessThanOrEqual(180);
  }
 });
 it('map x/y match the equirectangular projection of lat/lon',()=>{
  // Pins are stored rounded to 2dp, so allow half a hundredth of slack.
  for(const s of ATLAS){
   expect(Math.abs(s.x-((s.lon+180)/360)*100)).toBeLessThanOrEqual(0.01);
   expect(Math.abs(s.y-((90-s.lat)/180)*100)).toBeLessThanOrEqual(0.01);
  }
 });
});
