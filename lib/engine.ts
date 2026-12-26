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
 const cheapest=candidates(l)[0]??current;
 // Never present an upgrade to a pricier tier as a "saving": if the cheapest
 // model meeting the required quality costs more than the current model,
 // stay on the current model and say the quality tier is not met.
 const rec=on('downgrade')&&baseCost(cheapest,l)<base?cheapest:current;
 let c=components(rec,l); let total=c.input+c.output;
 const levers={downgrade:base-total,routing:0,caching:0,batch:0,committed:0};
 // Split remaining cost into unrouted (recommended model) and routed
 // (small model) parts so caching/batch use each part's own prices.
 let unrouted={...c}, routed={input:0,output:0}; let routedModel:Model|null=null;
 const small=MODELS.filter(m=>m.tier==='small').sort((a,b)=>baseCost(a,l)-baseCost(b,l))[0];
 const routedShare=Math.min(1,Math.max(0,l.easyShare))*ROUTING_SPLIT;
 if(on('routing')&&small&&routedShare>0&&baseCost(small,l)<baseCost(rec,l)){
  const sc=components(small,l);
  routed={input:sc.input*routedShare,output:sc.output*routedShare};
  unrouted={input:c.input*(1-routedShare),output:c.output*(1-routedShare)};
  routedModel=small;
  const nt=unrouted.input+unrouted.output+routed.input+routed.output;
  levers.routing=total-nt; total=nt; c={input:unrouted.input+routed.input,output:unrouted.output+routed.output};
 }
 const prefix=Math.min(1,Math.max(0,l.prefixShare));
 if(on('caching')&&prefix>0){
  let saving=0;
  if(rec.input>0)saving+=unrouted.input*prefix*(1-rec.cacheRead/rec.input);
  if(routedModel&&routedModel.input>0)saving+=routed.input*prefix*(1-routedModel.cacheRead/routedModel.input);
  levers.caching=Math.max(0,saving); total-=levers.caching;
  unrouted.input-=unrouted.input*prefix*(rec.input>0?(1-rec.cacheRead/rec.input):0);
  if(routedModel&&routedModel.input>0)routed.input-=routed.input*prefix*(1-routedModel.cacheRead/routedModel.input);
 }
 const wait=Math.min(1,Math.max(0,l.waitShare));
 if(on('batch')&&wait>0){
  const unroutedTotal=unrouted.input+unrouted.output, routedTotal=routed.input+routed.output;
  const saving=wait*(unroutedTotal*(1-rec.batchMultiplier)+(routedModel?routedTotal*(1-routedModel.batchMultiplier):0));
  levers.batch=Math.max(0,saving); total-=levers.batch;
 }
 if(on('committed')){levers.committed=total*0.2; total-=levers.committed;}
 const top3=candidates(l).slice(0,3).map((m,i)=>({model:m,cost:baseCost(m,l),tradeoff:i===0?(m.tier===l.quality?'Cheapest model meeting required tier':'Cheapest option, above required tier for extra headroom'):`Option ${i+1} meeting the tier, costs more than option 1`}));
 const reason=!on('downgrade')?`Downgrade is off, so this line stays on ${current.name}; the other levers still apply.`
  :rec.id!==current.id?`${rec.name} meets your ${l.quality} quality tier for ${l.taskType} at a lower cost than ${current.name} on these token counts.`
  :baseCost(cheapest,l)>base?`${current.name} is cheaper than the cheapest model meeting your ${l.quality} quality tier (${cheapest.name}), so no downgrade saving is claimed; raise quality only if you need that tier.`
  :`${current.name} is already the cheapest model that meets your ${l.quality} quality tier for ${l.taskType} on these token counts.`;
 return{current,base,recommended:rec,optimised:total,levers,top3,reason};
}
export function optimise(lines:Line[],enabled?:Partial<Record<LeverKey,boolean>>){const rows=lines.map(l=>optimiseLine(l,enabled));const current=rows.reduce((s,r)=>s+r.base,0);const optimised=rows.reduce((s,r)=>s+r.optimised,0);const levers=rows.reduce((a,r)=>{for(const k of Object.keys(a)as(keyof typeof a)[])a[k]+=r.levers[k];return a},{downgrade:0,routing:0,caching:0,batch:0,committed:0});return{rows,current,optimised,monthlySaving:current-optimised,annualSaving:(current-optimised)*12,levers}}
export function savingsMessage(monthly:number){if(monthly>1000)return'promote-service';if(monthly<50)return'already-efficient';return'self-serve'}
