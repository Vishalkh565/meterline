import {leadSchema} from '@/lib/schema';import {rateLimit} from '@/lib/store';
import {clientIp,guard,json,readJson,safeHttpsUrl} from '@/lib/security';
export const runtime='nodejs';
export async function POST(req:Request){
 const blocked=guard(req);if(blocked)return blocked;
 if(!rateLimit(clientIp(req),10,'leads'))return json({error:'Rate limited — try again in a minute.'},429);
 const parsed=leadSchema.safeParse(await readJson(req,8192));
 if(!parsed.success)return json({error:'Invalid lead'},400);
 const data=parsed.data;
 const site=safeHttpsUrl(process.env.NEXT_PUBLIC_SITE_URL)||'https://meterline-umber.vercel.app';
 const url=`${site.replace(/\/$/,'')}/r/${data.reportId||''}`;
 const webhook=safeHttpsUrl(process.env.LEAD_WEBHOOK_URL);
 let stored=false,emailed=false;
 if(webhook){try{const r=await fetch(webhook,{method:'POST',headers:{'content-type':'application/json'},redirect:'manual',body:JSON.stringify({email:data.email,company:data.company,role:data.role,spendBand:data.spendBand,reportId:data.reportId}),signal:AbortSignal.timeout(8000)});stored=r.ok}catch{}}
 if(process.env.RESEND_API_KEY&&data.reportId){try{const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{authorization:`Bearer ${process.env.RESEND_API_KEY}`,'content-type':'application/json'},body:JSON.stringify({from:'Meterline <reports@meterline.example>',to:data.email,subject:'Your Meterline report',text:`Your report: ${url}`}),signal:AbortSignal.timeout(8000)});emailed=r.ok}catch{}}
 return json({ok:true,stored,emailed});
}
