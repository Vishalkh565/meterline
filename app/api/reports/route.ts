import {z} from 'zod';import {lineSchema} from '@/lib/schema';import {optimise} from '@/lib/engine';import {rateLimit} from '@/lib/store';import {encodeReport} from '@/lib/share';
import {clientIp,guard,json,readJson} from '@/lib/security';
export const runtime='nodejs';
const bodySchema=z.object({lines:z.array(lineSchema).min(1).max(10)}).strict();
export async function POST(req:Request){
 const blocked=guard(req);if(blocked)return blocked;
 if(!rateLimit(clientIp(req),20,'reports'))return json({error:'Rate limited — try again in a minute.'},429,{'Retry-After':'60'});
 const parsed=bodySchema.safeParse(await readJson(req,32768));
 if(!parsed.success)return json({error:'Invalid workload'},400);
 optimise(parsed.data.lines);
 const id=encodeReport(parsed.data.lines); // stateless: nothing stored server-side
 return json({id,url:`/r/${id}`});
}
