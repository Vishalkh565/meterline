import {z} from 'zod';import {lineSchema} from '@/lib/schema';import {optimise} from '@/lib/engine';import {saveReport,rateLimit} from '@/lib/store';import {encodeReport} from '@/lib/share';
import {clientIp,guard,json,readJson} from '@/lib/security';
export const runtime='nodejs';
const bodySchema=z.object({lines:z.array(lineSchema).min(1).max(10)}).strict();
export async function POST(req:Request){
 const blocked=guard(req);if(blocked)return blocked;
 if(!rateLimit(clientIp(req),20,'reports'))return json({error:'Rate limited — try again in a minute.'},429);
 const parsed=bodySchema.safeParse(await readJson(req,32768));
 if(!parsed.success)return json({error:'Invalid workload'},400);
 const r=optimise(parsed.data.lines);
 const id=encodeReport(parsed.data.lines); saveReport({id:id.slice(0,32),createdAt:new Date().toISOString(),lines:parsed.data.lines,result:{current:r.current,optimised:r.optimised,annualSaving:r.annualSaving}});
 return json({id,url:`/r/${id}`});
}
