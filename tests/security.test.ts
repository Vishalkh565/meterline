import {describe,it,expect} from 'vitest';
import {clientIp,sameOrigin,safeHttpsUrl,readJson,REPORT_ID} from '@/lib/security';
import {leadSchema,lineSchema} from '@/lib/schema';
const req=(h:Record<string,string>)=>new Request('https://meterline-umber.vercel.app/api/x',{method:'POST',headers:h});
describe('security helpers',()=>{
 it('parses first forwarded ip, rejects junk',()=>{expect(clientIp(req({'x-forwarded-for':'1.2.3.4, 5.6.7.8'}))).toBe('1.2.3.4');expect(clientIp(req({'x-forwarded-for':'<script>'}))).toBe('unknown')});
 it('blocks cross-origin posts',()=>{expect(sameOrigin(req({host:'a.example',origin:'https://evil.example'}))).toBe(false);expect(sameOrigin(req({host:'a.example',origin:'https://a.example'}))).toBe(true)});
 it('blocks posts with no origin (scripts/curl)',()=>{expect(sameOrigin(req({host:'a.example'}))).toBe(false);expect(sameOrigin(req({host:'a.example','sec-fetch-site':'same-origin'}))).toBe(true);expect(sameOrigin(req({host:'a.example','sec-fetch-site':'cross-site'}))).toBe(false)});
 it('readJson caps streamed body size',async()=>{const big=new Request('https://a.example/api/x',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({x:'a'.repeat(5000)})});expect(await readJson(big,1024)).toBeNull();const ok=new Request('https://a.example/api/x',{method:'POST',headers:{'content-type':'application/json'},body:'{"x":1}'});expect(await readJson(ok,1024)).toEqual({x:1})});
 it('webhook url must be public https',()=>{expect(safeHttpsUrl('http://x.example')).toBeNull();expect(safeHttpsUrl('https://127.0.0.1/hook')).toBeNull();expect(safeHttpsUrl('https://hooks.example.com/x')).toContain('https://');expect(safeHttpsUrl('https://user:pass@hooks.example.com/x')).toBeNull();expect(safeHttpsUrl('https://db.internal/x')).toBeNull()});
 it('report ids are 128-bit hex',()=>{expect(REPORT_ID.test('a'.repeat(32))).toBe(true);expect(REPORT_ID.test('abc123')).toBe(false)});
 it('schemas reject unknown fields and bad models',()=>{
  expect(leadSchema.safeParse({email:'a@b.co',admin:true}).success).toBe(false);
  expect(lineSchema.safeParse({modelId:'not-a-model',requests:1,inputTokens:1,outputTokens:1,taskType:'chat',quality:'mid',prefixShare:0,waitShare:0,easyShare:0}).success).toBe(false);
 });
});

import {encodeReport,decodeReport} from '@/lib/share';
describe('stateless share token',()=>{
 const line={modelId:'claude-sonnet-4',requests:100000,inputTokens:1500,outputTokens:300,taskType:'chat' as const,quality:'mid' as const,prefixShare:.4,waitShare:.3,easyShare:.4};
 it('round-trips and recomputes the default saving',()=>{const r=decodeReport(encodeReport([line]));expect(r?.result.current).toBeCloseTo(900);expect(Math.round(r!.result.annualSaving)).toBe(10350)});
 it('rejects tampered tokens',()=>{expect(decodeReport('AAAA'+encodeReport([line]).slice(4))).toBeUndefined();expect(decodeReport('not-a-token!!')).toBeUndefined()});
});

describe('safeHttpsUrl deep-audit regressions',()=>{
 it('blocks ipv6 private and localhost suffixes',()=>{
  for(const u of ['https://[::]/','https://[::ffff:7f00:1]/','https://[fe80::1]/','https://[fd00:ec2::254]/','https://0.0.0.0/','https://sub.localhost/'])
   expect(safeHttpsUrl(u)).toBeNull();
 });
});
