import {MODELS,modelById,Model,Tier} from './models';
export type TaskType='chat'|'classification'|'summarisation'|'code'|'rag'|'agentic';
export type Quality='flagship'|'mid'|'small';
export interface Line{modelId:string;requests:number;inputTokens:number;outputTokens:number;taskType:TaskType;quality:Quality;prefixShare:number;waitShare:number;easyShare:number}
export const ROUTING_SPLIT=0.7; // route 70% of easy requests; keep 30% for quality safety
const rank:Record<Tier,number>={small:0,mid:1,flagship:2};
export function baseCost(m:Model,l:Line){return l.requests*(l.inputTokens*m.input+l.outputTokens*m.output)/1e6}
function components(m:Model,l:Line){return{input:l.requests*l.inputTokens*m.input/1e6,output:l.requests*l.outputTokens*m.output/1e6}}
export function candidates(l:Line){return MODELS.filter(m=>rank[m.tier]>=rank[l.quality]).sort((a,b)=>baseCost(a,l)-baseCost(b,l))}
export type LeverKey='downgrade'|'routing'|'caching'|'batch'|'committed';
export const LEVER_KEYS:LeverKey[]=['downgrade','routing','caching','batch','committed'];
export function optimiseLine(l:Line,enabled?:Partial<Record<LeverKey,boolean>>){
 const on=(k:LeverKey)=>enabled?.[k]!==false;
 const current=modelById(l.modelId); const base=baseCost(current,l);
 const rec=on('downgrade')?(candidates(l)[0]??current):current;
 // 1 downgrade
 let c=components(rec,l); let total=c.input+c.output; const levers={downgrade:Math.max(0,base-total),routing:0,caching:0,batch:0,committed:0};
 // 2 routing: 70% of easy share to cheapest small model
 const small=MODELS.filter(m=>m.tier==='small').sort((a,b)=>baseCost(a,l)-baseCost(b,l))[0];
 const routedShare=Math.min(1,Math.max(0,l.easyShare))*ROUTING_SPLIT;
 if(on('routing')&&small&&routedShare>0){const sc=components(small,l);const ni=c.input*(1-routedShare)+sc.input*routedShare;const no=c.output*(1-routedShare)+sc.output*routedShare;levers.routing=Math.max(0,total-(ni+no));c={input:ni,output:no};total=ni+no;}
 // 3 caching on repeated prefix of remaining input, at recommended model's cache price ratio
 const prefix=Math.min(1,Math.max(0,l.prefixShare));
 if(on('caching')&&prefix>0&&rec.input>0){const saving=c.input*prefix*(1-rec.cacheRead/rec.input);levers.caching=Math.max(0,saving);c.input-=levers.caching;total-=levers.caching;}
 // 4 batch on waitable share of remaining cost
 const wait=Math.min(1,Math.max(0,l.waitShare));
 if(on('batch')&&wait>0){const saving=total*wait*(1-rec.batchMultiplier);levers.batch=Math.max(0,saving);total-=levers.batch;}
 // 5 committed 20% on remainder only
 if(on('committed')){levers.committed=total*0.2; total-=levers.committed;}
 const top3=candidates(l).slice(0,3).map(m=>({model:m,cost:baseCost(m,l),tradeoff:m.tier===l.quality?'Meets required tier at lowest cost':`Above required tier (${m.tier}) for extra headroom`}));
 return{current,base,recommended:rec,optimised:total,levers,top3,reason:`${rec.name} meets your ${l.quality} quality tier for ${l.taskType} at a lower token price than ${current.name}.`};
}
export function optimise(lines:Line[],enabled?:Partial<Record<LeverKey,boolean>>){const rows=lines.map(l=>optimiseLine(l,enabled));const current=rows.reduce((s,r)=>s+r.base,0);const optimised=rows.reduce((s,r)=>s+r.optimised,0);const levers=rows.reduce((a,r)=>{for(const k of Object.keys(a)as(keyof typeof a)[])a[k]+=r.levers[k];return a},{downgrade:0,routing:0,caching:0,batch:0,committed:0});return{rows,current,optimised,monthlySaving:current-optimised,annualSaving:(current-optimised)*12,levers}}
export function savingsMessage(monthly:number){if(monthly>1000)return'promote-service';if(monthly<50)return'already-efficient';return'self-serve'}
