import fs from 'node:fs';import path from 'node:path';
const dir=path.join(process.cwd(),'.data');const file=path.join(dir,'reports.json');
type Rec={id:string;createdAt:string;lines:unknown;result:{current:number;optimised:number;annualSaving:number}};
function read():Rec[]{try{return JSON.parse(fs.readFileSync(file,'utf8'))}catch{return[]}}
export function saveReport(r:Rec){try{fs.mkdirSync(dir,{recursive:true});const a=read();a.push(r);while(a.length>1000)a.shift();fs.writeFileSync(file,JSON.stringify(a))}catch{} return r}
export function getReport(id:string){return read().find(r=>r.id===id)}
const hits=new Map<string,{n:number;reset:number}>();
export function rateLimit(ip:string,limit=20,bucket='api'){const now=Date.now();const key=bucket+':'+ip;
 if(hits.size>5000){for(const[k,v]of hits)if(now>v.reset)hits.delete(k)}
 const h=hits.get(key);if(!h||now>h.reset){hits.set(key,{n:1,reset:now+60000});return true}h.n++;return h.n<=limit}
let spent=0;let day='';
export function llmCapOk(est=0.01){const today=new Date().toISOString().slice(0,10);if(day!==today){day=today;spent=0}const rawCap=Number(process.env.LLM_DAILY_CAP_USD||5);const cap=Number.isFinite(rawCap)&&rawCap>=0?rawCap:5;if(spent+est>cap)return false;spent+=est;return true}
