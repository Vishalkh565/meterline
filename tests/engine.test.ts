import {describe,it,expect} from 'vitest';import {candidates,optimise,optimiseLine,savingsMessage,Line} from '@/lib/engine';import {intakeSchema} from '@/lib/schema';import {MODELS} from '@/lib/models';
const base:Line={modelId:'claude-sonnet-4',requests:100000,inputTokens:1500,outputTokens:300,taskType:'chat',quality:'mid',prefixShare:.4,waitShare:.3,easyShare:.4};
describe('engine',()=>{
 it('six providers x3 tiers',()=>{expect(new Set(MODELS.map(m=>m.provider)).size).toBe(6);expect(MODELS.length).toBe(18)});
 it('base cost',()=>{expect(optimiseLine(base).base).toBeCloseTo(900)});
 it('optimised below base',()=>{expect(optimiseLine(base).optimised).toBeLessThan(900)});
 it('levers sum equals saving, no double count',()=>{const r=optimiseLine(base);const sum=Object.values(r.levers).reduce((a,b)=>a+b,0);expect(sum).toBeCloseTo(r.base-r.optimised,6)});
 it('zero requests zero cost',()=>{expect(optimise([{...base,requests:0}]).current).toBe(0)});
 it('caching only with prefix',()=>{expect(optimiseLine({...base,prefixShare:0}).levers.caching).toBe(0)});
 it('batch only waitable',()=>{expect(optimiseLine({...base,waitShare:0}).levers.batch).toBe(0)});
 it('annual = monthly x12',()=>{const r=optimise([base]);expect(r.annualSaving).toBeCloseTo(r.monthlySaving*12)});
 it('savings message thresholds',()=>{expect(savingsMessage(1001)).toBe('promote-service');expect(savingsMessage(10)).toBe('already-efficient')});
 it('intake schema valid',()=>{expect(intakeSchema.parse({lines:[base],inferred:['requests']}).lines.length).toBe(1)});
 it('intake schema rejects bad share',()=>{expect(()=>intakeSchema.parse({lines:[{...base,prefixShare:2}]})).toThrow()});
 it('candidates respect the required quality tier, cheapest first',()=>{
  const flagship=candidates({...base,quality:'flagship'});
  expect(flagship.every(m=>m.tier==='flagship')).toBe(true);
  const costs=flagship.map(m=>optimiseLine({...base,modelId:m.id}).base);
  expect(costs).toEqual([...costs].sort((a,b)=>a-b));
 });
 it('out-of-range shares are clamped, never inflating savings',()=>{
  const over=optimiseLine({...base,easyShare:5,prefixShare:5,waitShare:5});
  const atMax=optimiseLine({...base,easyShare:1,prefixShare:1,waitShare:1});
  expect(over.optimised).toBeCloseTo(atMax.optimised,6);
  expect(over.optimised).toBeGreaterThanOrEqual(0);
  const under=optimiseLine({...base,easyShare:-1,prefixShare:-1,waitShare:-1});
  const atZero=optimiseLine({...base,easyShare:0,prefixShare:0,waitShare:0});
  expect(under.optimised).toBeCloseTo(atZero.optimised,6);
 });
 it('multi-line totals aggregate without double counting',()=>{
  const second:Line={...base,modelId:'gpt-4.1',requests:50000,quality:'flagship'};
  const r=optimise([base,second]);
  expect(r.current).toBeCloseTo(optimiseLine(base).base+optimiseLine(second).base,6);
  const leverSum=Object.values(r.levers).reduce((a,b)=>a+b,0);
  expect(leverSum).toBeCloseTo(r.monthlySaving,6);
 });
 it('savings message boundaries are inclusive of self-serve',()=>{
  expect(savingsMessage(1000)).toBe('self-serve');
  expect(savingsMessage(50)).toBe('self-serve');
  expect(savingsMessage(49.99)).toBe('already-efficient');
 });
});

describe('lever toggles',()=>{
 it('disabling all levers keeps base cost',()=>{
  const r=optimise([base],{downgrade:false,routing:false,caching:false,batch:false,committed:false});
  expect(r.optimised).toBeCloseTo(r.current,6);
  expect(Object.values(r.levers).every(v=>v===0)).toBe(true);
 });
 it('disabling one lever never increases saving',()=>{
  const all=optimise([base]);const noBatch=optimise([base],{batch:false});
  expect(noBatch.levers.batch).toBe(0);
  expect(noBatch.monthlySaving).toBeLessThanOrEqual(all.monthlySaving+1e-9);
 });
});

describe('deep-audit regressions',()=>{
 it('never claims saving when current model is below required quality',()=>{
  const r=optimiseLine({...base,modelId:'llama-3.1-8b-groq',quality:'mid'});
  expect(r.optimised).toBeLessThanOrEqual(r.base+1e-9);
  const sum=Object.values(r.levers).reduce((a,b)=>a+b,0);
  expect(sum).toBeCloseTo(r.base-r.optimised,6);
  expect(r.reason).not.toMatch(/lower cost than Llama 3.1 8B/);
 });
 it('lever sum invariant across all models and qualities',()=>{
  for(const m of MODELS)for(const quality of ['flagship','mid','small'] as const){
   const r=optimiseLine({...base,modelId:m.id,quality,prefixShare:1,waitShare:1,easyShare:1});
   const sum=Object.values(r.levers).reduce((a,b)=>a+b,0);
   expect(Math.abs(sum-(r.base-r.optimised))).toBeLessThan(Math.max(1e-6,r.base*1e-9));
   expect(r.optimised).toBeLessThanOrEqual(r.base+1e-9);
  }
 });
 it('top3 wording only first is cheapest',()=>{
  const r=optimiseLine(base);
  expect(r.top3[0].tradeoff).toMatch(/Cheapest/);
  expect(r.top3[1].tradeoff).not.toMatch(/Cheapest/);
 });
});
