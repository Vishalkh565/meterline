(()=>{const b=document.getElementById('emailBtn');if(!b)return;const msg=document.getElementById('saveMsg');
b.addEventListener('click',async()=>{const email=document.getElementById('leadEmail').value.trim();
if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){msg.textContent='Enter a valid email first.';return}
if(typeof lines==='undefined'||!Array.isArray(lines)||!lines.length||lines.length>10){msg.textContent='Workload is not ready — check the lines above (maximum 10).';return}
b.disabled=true;msg.textContent='Sending report…';
const timeout=ms=>{const c=window.AbortController?new AbortController():null;const t=c?setTimeout(()=>c.abort(),ms):null;return{signal:c?c.signal:undefined,done:()=>t&&clearTimeout(t)}};
try{let reportId;const t1=timeout(10000);
try{const rr=await fetch('/api/reports',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({lines}),signal:t1.signal});if(rr.ok)reportId=(await rr.json()).id;else throw new Error('report '+rr.status)}finally{t1.done()}
if(!reportId)throw new Error('no report');
const t2=timeout(20000);
try{const r=await fetch('/api/leads',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,company:document.getElementById('leadCompany').value.slice(0,120),role:document.getElementById('leadRole').value.slice(0,120),spendBand:document.getElementById('leadBand').value,reportId,website:document.getElementById('leadWebsite').value}),signal:t2.signal});
const d=await r.json().catch(()=>({}));
msg.textContent=r.ok&&d.emailed?'Report emailed — check your inbox (and spam).':r.status===429?'Too many requests — wait a minute and try again.':r.ok?'Email is not configured yet — use Download report or Copy summary.':'Email failed ('+r.status+') — use Download report or Copy summary.';
}catch(e){msg.textContent='Email failed — use Download report or Copy summary.'}finally{t2.done()}
}catch(e){msg.textContent='Could not create the report link — check workload values (maximum 10 lines) or use Download report.'}
finally{b.disabled=false}})})();
