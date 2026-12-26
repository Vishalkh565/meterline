import {describe,it,expect} from 'vitest';
import {parseWorkload} from '@/lib/parse';
import {intakeSchema} from '@/lib/schema';

describe('local plain-English parser (no API key)',()=>{
 it('parses the placeholder example',()=>{
  const r=parseWorkload('Support bot on Claude Sonnet, 100k chats/month, 1500 input tokens, long system prompt, 30% can wait overnight');
  expect(r.lines[0].modelId).toBe('claude-sonnet-4');
  expect(r.lines[0].requests).toBe(100000);
  expect(r.lines[0].inputTokens).toBe(1500);
  expect(r.lines[0].waitShare).toBeCloseTo(.3);
  expect(intakeSchema.parse({lines:r.lines,inferred:r.inferred}).lines.length).toBe(1);
 });
 it('parses model, volume and shares',()=>{
  const r=parseWorkload('GPT-4.1 mini classification, 2 million requests per month, 500 input tokens, 50 output tokens, 60% easy, 20% repeated prefix');
  expect(r.lines[0].modelId).toBe('gpt-4.1-mini');
  expect(r.lines[0].requests).toBe(2000000);
  expect(r.lines[0].taskType).toBe('classification');
  expect(r.lines[0].easyShare).toBeCloseTo(.6);
  expect(r.lines[0].prefixShare).toBeCloseTo(.2);
 });
 it('converts per-day volume and marks it inferred',()=>{
  const r=parseWorkload('Gemini Flash summarisation, 10000 requests per day');
  expect(r.lines[0].modelId).toBe('gemini-2.5-flash');
  expect(r.lines[0].requests).toBe(300000);
  expect(r.inferred.join(' ')).toMatch(/requests/);
 });
 it('always returns a schema-valid line and marks guesses',()=>{
  const r=parseWorkload('we use an LLM a lot');
  expect(r.lines.length).toBe(1);
  expect(r.inferred.length).toBeGreaterThan(3);
  expect(()=>intakeSchema.parse({lines:r.lines,inferred:r.inferred})).not.toThrow();
 });
});

describe('parser deep-audit regressions',()=>{
 it('label-first tokens and shorthand',()=>{
  expect(parseWorkload('input tokens: 1500, output tokens: 300, 100k chats').lines[0].outputTokens).toBe(300);
  const r=parseWorkload('Claude Sonnet 100k chats 1500 in 300 out');
  expect(r.lines[0].inputTokens).toBe(1500);expect(r.lines[0].outputTokens).toBe(300);
 });
 it('negation and periods',()=>{
  const r=parseWorkload('no easy requests, nothing can wait, no repeated prefix, 5 chats per year');
  expect(r.lines[0].easyShare).toBe(0);expect(r.lines[0].waitShare).toBe(0);expect(r.lines[0].prefixShare).toBe(0);
  expect(r.lines[0].requests).toBe(0);
  expect(parseWorkload('GPT-4.1 mini 2bn requests per day').lines[0].requests).toBe(1000000000);
 });
});
