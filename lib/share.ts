import {lineSchema} from './schema';
import {optimise,type Line} from './engine';
import {z} from 'zod';
// Stateless share token: the workload itself, base64url-encoded. Serverless
// instances share no filesystem, so a file-backed id breaks across instances;
// encoding the (non-sensitive) workload in the URL makes share links work
// everywhere with no database. Email/company are never included.
const payloadSchema=z.object({v:z.literal(1),lines:z.array(lineSchema).min(1).max(10)}).strict();
export function encodeReport(lines:Line[]):string{
 return Buffer.from(JSON.stringify({v:1,lines}),'utf8').toString('base64url');
}
export function decodeReport(token:string){
 if(!/^[A-Za-z0-9_-]{20,4000}$/.test(token))return undefined;
 try{
  const parsed=payloadSchema.safeParse(JSON.parse(Buffer.from(token,'base64url').toString('utf8')));
  if(!parsed.success)return undefined;
  const r=optimise(parsed.data.lines);
  return{lines:parsed.data.lines,result:{current:r.current,optimised:r.optimised,annualSaving:r.annualSaving}};
 }catch{return undefined}
}
