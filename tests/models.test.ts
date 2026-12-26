import {describe,it,expect} from 'vitest';
import {MODELS} from '@/lib/models';

describe('model catalogue',()=>{
 it('has 18 models: 6 providers x flagship/mid/small',()=>{
  expect(MODELS.length).toBe(18);
  const providers=[...new Set(MODELS.map(m=>m.provider))];
  expect(providers.length).toBe(6);
  for(const p of providers){
   expect(MODELS.filter(m=>m.provider===p).map(m=>m.tier).sort()).toEqual(['flagship','mid','small']);
  }
 });
 it('ids are unique and every price is positive with an https source',()=>{
  expect(new Set(MODELS.map(m=>m.id)).size).toBe(MODELS.length);
  for(const m of MODELS){
   expect(m.input).toBeGreaterThan(0);
   expect(m.output).toBeGreaterThan(0);
   expect(m.cacheRead).toBeGreaterThan(0);
   expect(m.cacheRead).toBeLessThanOrEqual(m.input);
   expect(m.batchMultiplier).toBeGreaterThan(0);
   expect(m.batchMultiplier).toBeLessThanOrEqual(1);
   expect(m.source.startsWith('https://')).toBe(true);
  }
 });
 it('default example model keeps the published $900/month inputs',()=>{
  const sonnet=MODELS.find(m=>m.id==='claude-sonnet-4');
  expect(sonnet).toMatchObject({input:3,output:15});
  // 100k chats x (1500 input + 300 output tokens) = $450 + $450
  expect(100000*(1500*3+300*15)/1e6).toBe(900);
 });
});
