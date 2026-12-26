import {leadSchema} from '@/lib/schema';import {decodeReport} from '@/lib/share';import {rateLimit} from '@/lib/store';
import {clientIp,guard,json,readJson,safeHttpsUrl} from '@/lib/security';
export const runtime='nodejs';
export async function POST(req:Request){
 const blocked=guard(req);if(blocked)return blocked;
 if(!rateLimit(clientIp(req),10,'leads'))return json({error:'Rate limited — try again in a minute.'},429,{'Retry-After':'60'});
 const raw=await readJson(req,8192) as {website?:unknown}|null;
 if(raw&&typeof raw.website==='string'&&raw.website.length>0)return json({ok:true,stored:false,emailed:false});
 const parsed=leadSchema.safeParse(raw);
 if(!parsed.success)return json({error:'Invalid lead'},400);
 const data=parsed.data;
 if(!rateLimit(data.email,3,'lead-email'))return json({error:'Too many emails for this address — try again in a minute.'},429,{'Retry-After':'60'});
 const site=(safeHttpsUrl(process.env.NEXT_PUBLIC_SITE_URL)||'https://meterline-umber.vercel.app').replace(/\/$/,'');
 // Never email client-supplied free text (spam/phishing relay): derive the
 // summary server-side from a validated report token, or send a plain link.
 const report=data.reportId?decodeReport(data.reportId):undefined;
 if(data.reportId&&!report)return json({error:'Invalid report'},400);
 const reportUrl=report?`${site}/r/${data.reportId}`:site;
 const summary=report?`Current monthly: $${Math.round(report.result.current).toLocaleString('en-US')}\nOptimised monthly: $${Math.round(report.result.optimised).toLocaleString('en-US')}\nAnnual savings: $${Math.round(report.result.annualSaving).toLocaleString('en-US')}`:'Open your report:';
 const text=`Your Meterline report\n\n${summary}\n\nReport: ${reportUrl}\n\nMeterline — deterministic maths from published prices. Verify prices before switching models.`;
 const webhook=safeHttpsUrl(process.env.LEAD_WEBHOOK_URL);
 let stored=false,emailed=false;
 if(webhook){try{const r=await fetch(webhook,{method:'POST',headers:{'content-type':'application/json'},redirect:'manual',body:JSON.stringify({email:data.email,company:data.company,role:data.role,spendBand:data.spendBand,reportId:data.reportId}),signal:AbortSignal.timeout(8000)});stored=r.ok}catch{}}
 // Free route: Google Apps Script web app under the owner's Google account
 // (apps-script/Code.gs). Secret lives only in Vercel env + Script Properties.
 const emailHook=safeHttpsUrl(process.env.EMAIL_WEBHOOK_URL);
 if(emailHook&&process.env.EMAIL_WEBHOOK_SECRET){try{const r=await fetch(emailHook,{method:'POST',headers:{'content-type':'text/plain;charset=utf-8'},redirect:'follow',body:JSON.stringify({secret:process.env.EMAIL_WEBHOOK_SECRET,to:data.email,subject:'Your Meterline report',text,company:data.company||'',role:data.role||'',spendBand:data.spendBand||''}),signal:AbortSignal.timeout(15000)});const d=await r.json().catch(()=>({}));emailed=r.ok&&d.ok===true}catch{}}
 if(!emailed&&process.env.RESEND_API_KEY&&process.env.RESEND_FROM){try{const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{authorization:`Bearer ${process.env.RESEND_API_KEY}`,'content-type':'application/json'},body:JSON.stringify({from:process.env.RESEND_FROM,to:data.email,subject:'Your Meterline report',text}),signal:AbortSignal.timeout(8000)});emailed=r.ok}catch{}}
 return json({ok:true,stored,emailed});
}
