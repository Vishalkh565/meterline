import {NextResponse} from 'next/server';
export function clientIp(req:Request):string{
 // Vercel sets x-real-ip / x-forwarded-for at the edge; prefer x-real-ip.
 const real=(req.headers.get('x-real-ip')||'').trim();
 if(/^[0-9a-fA-F:.]{3,45}$/.test(real))return real;
 const raw=(req.headers.get('x-forwarded-for')||'').split(',')[0].trim();
 return /^[0-9a-fA-F:.]{3,45}$/.test(raw)?raw:'unknown';
}
export function sameOrigin(req:Request):boolean{
 // POST APIs are browser-only: require a same-origin Origin header, or a
 // same-origin Sec-Fetch-Site. Requests with neither (curl/scripts trying to
 // burn the LLM cap or trigger lead emails) are blocked.
 const origin=req.headers.get('origin');
 if(origin){try{return new URL(origin).host===req.headers.get('host')}catch{return false}}
 return req.headers.get('sec-fetch-site')==='same-origin';
}
export async function readJson(req:Request,maxBytes=16384):Promise<unknown|null>{
 const ct=req.headers.get('content-type')||'';
 if(!ct.toLowerCase().includes('application/json'))return null;
 const len=Number(req.headers.get('content-length')||0);
 if(len>maxBytes)return null;
 // Stream with a hard byte cap so an oversized/chunked body is cut off
 // instead of being buffered whole before the size check.
 if(!req.body)return null;
 const reader=req.body.getReader();const chunks:Uint8Array[]=[];let total=0;
 try{
  for(;;){const{done,value}=await reader.read();if(done)break;
   total+=value.byteLength;if(total>maxBytes){await reader.cancel().catch(()=>{});return null}
   chunks.push(value);}
 }catch{return null}
 const buf=new Uint8Array(total);let off=0;
 for(const c of chunks){buf.set(c,off);off+=c.byteLength}
 const text=new TextDecoder().decode(buf);
 if(!text)return null;
 try{return JSON.parse(text)}catch{return null}
}
export function json(body:unknown,status=200,extra:Record<string,string>={}){
 return NextResponse.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}});
}
export function guard(req:Request):NextResponse|null{
 if(!sameOrigin(req))return json({error:'Cross-origin request blocked'},403);
 return null;
}
export function safeHttpsUrl(raw:string|undefined):string|null{
 if(!raw)return null;
 try{const u=new URL(raw);
  if(u.protocol!=='https:')return null;
  if(u.username||u.password)return null;
  const h=u.hostname.toLowerCase().replace(/^\[|\]$/g,'');
  if(h==='localhost'||h.endsWith('.localhost')||h==='::'||h==='::1'||h.startsWith('fe8')||h.startsWith('fe9')||h.startsWith('fea')||h.startsWith('feb')||h.startsWith('fc')||h.startsWith('fd')||h.startsWith('::ffff:')||/^(0\.|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(h))return null;
  if(/\.(local|internal|lan|home)$/i.test(u.hostname))return null;
  return u.toString();
 }catch{return null}
}
export const REPORT_ID=/^[a-f0-9]{32}$/;
