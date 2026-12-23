import {MODELS} from './models';
import type {Line,TaskType,Quality} from './engine';

/** Deterministic plain-English parser: no API key, no network, no AI.
 *  Extracts what it can, marks every guessed field in `inferred`, and the
 *  user reviews/edits all numbers before trusting the maths. Used when no
 *  LLM key is configured and as fallback when the LLM call fails. */

const ALIASES:[RegExp,string][]=[
 [/opus/i,'claude-opus-4'],[/sonnet/i,'claude-sonnet-4'],[/haiku/i,'claude-haiku-3.5'],
 [/gpt[-\s]?4\.1\s*nano/i,'gpt-4.1-nano'],[/gpt[-\s]?4\.1\s*mini/i,'gpt-4.1-mini'],
 [/gpt[-\s]?4\.1/i,'gpt-4.1'],[/gpt[-\s]?4o\s*mini/i,'gpt-4.1-mini'],[/gpt[-\s]?4o/i,'gpt-4.1'],
 [/gemini[^.]*flash[-\s]?lite/i,'gemini-2.5-flash-lite'],[/gemini[^.]*flash/i,'gemini-2.5-flash'],
 [/gemini[^.]*pro/i,'gemini-2.5-pro'],[/gemini/i,'gemini-2.5-flash'],
 [/mistral[^.]*large/i,'mistral-large'],[/mistral[^.]*medium/i,'mistral-medium'],
 [/mistral[^.]*small/i,'mistral-small'],[/mistral/i,'mistral-medium'],
 [/deepseek[^.]*reason/i,'deepseek-reasoner'],[/deepseek/i,'deepseek-chat'],
 [/llama[^.]*70b/i,'llama-3.3-70b-groq'],[/llama[^.]*8b/i,'llama-3.1-8b-groq'],
 [/qwen/i,'qwen3-32b-groq'],[/claude/i,'claude-sonnet-4'],[/openai|chatgpt/i,'gpt-4.1-mini'],
];

function num(raw:string):number{
 const m=raw.replace(/,/g,'').match(/([\d.]+)\s*(k|m|million|thousand|lakh)?/i);
 if(!m)return NaN;
 let v=parseFloat(m[1]);const s=(m[2]||'').toLowerCase();
 if(s==='k'||s==='thousand')v*=1e3; else if(s==='m'||s==='million')v*=1e6; else if(s==='lakh')v*=1e5;
 return v;
}
function find(text:string,patterns:RegExp[]):number{
 for(const p of patterns){const m=text.match(p);if(m){const v=num(m[1]+(m[2]||''));if(Number.isFinite(v))return v}}
 return NaN;
}
function pct(text:string,patterns:RegExp[]):number{
 for(const p of patterns){const m=text.match(p);if(m){const v=parseFloat(m[1]);if(Number.isFinite(v))return Math.min(1,Math.max(0,v/100))}}
 return NaN;
}

export function parseWorkload(textRaw:string):{lines:Line[];inferred:string[];source:'local'}{
 const text=' '+textRaw.toLowerCase()+' ';
 const inferred:string[]=[];
 const guess=(field:string)=>{if(!inferred.includes(field))inferred.push(field)};

 let modelId='';for(const[re,id]of ALIASES){if(re.test(text)){modelId=id;break}}
 if(!modelId){modelId='claude-sonnet-4';guess('modelId')}
 const model=MODELS.find(m=>m.id===modelId)!;

 let requests=NaN;
 const perDay=find(text,[/([\d.,]+)\s*(k|m|million|thousand|lakh)?\s*(?:requests?|chats?|calls?|queries|messages?)?\s*(?:per|\/)\s*day/]);
 if(Number.isFinite(perDay)){requests=perDay*30;guess('requests (per-day × 30)')}
 if(!Number.isFinite(requests))requests=find(text,[
  /([\d.,]+)\s*(k|m|million|thousand|lakh)?\s*(?:requests?|chats?|calls?|queries|messages?|users?|completions?)\s*(?:per|\/)\s*(?:month|mo\b)/,
  /([\d.,]+)\s*(k|m|million|thousand|lakh)?\s*(?:requests?|chats?|calls?|queries|messages?)\b/,
 ]);
 if(!Number.isFinite(requests)){requests=100000;guess('requests')}

 let inputTokens=find(text,[
  /([\d.,]+)\s*(k)?\s*(?:input|prompt)\s*tokens?/,
  /(?:input|prompt)[^.]{0,20}?([\d.,]+)\s*(k)?\s*tokens?/,
 ]);
 if(!Number.isFinite(inputTokens)){inputTokens=/long (?:system )?prompt|big context|rag|documents?/.test(text)?4000:1500;guess('inputTokens')}

 let outputTokens=find(text,[
  /([\d.,]+)\s*(k)?\s*(?:output|completion|response)\s*tokens?/,
  /(?:output|completion|response)[^.]{0,20}?([\d.,]+)\s*(k)?\s*tokens?/,
 ]);
 if(!Number.isFinite(outputTokens)){outputTokens=300;guess('outputTokens')}

 let prefixShare=pct(text,[/([\d.]+)\s*%\s*(?:repeated|prefix|same prompt|cached|cache)/,/(?:prefix|repeated|cache)[^.]{0,25}?([\d.]+)\s*%/]);
 if(!Number.isFinite(prefixShare)){prefixShare=/long (?:system )?prompt|same prompt|repeated/.test(text)?.6:.4;guess('prefixShare')}

 let waitShare=pct(text,[/([\d.]+)\s*%\s*(?:can wait|wait|overnight|batch|async|delay)/,/(?:can wait|overnight|batch)[^.]{0,25}?([\d.]+)\s*%/]);
 if(!Number.isFinite(waitShare)){waitShare=/overnight|can wait|batch|not urgent/.test(text)?.5:.3;guess('waitShare')}

 let easyShare=pct(text,[/([\d.]+)\s*%\s*(?:easy|simple|basic|routable)/,/(?:easy|simple)[^.]{0,25}?([\d.]+)\s*%/]);
 if(!Number.isFinite(easyShare)){easyShare=.4;guess('easyShare')}

 let taskType:TaskType='chat';
 if(/classif|categor|label|sentiment|triage/.test(text))taskType='classification';
 else if(/summar/.test(text))taskType='summarisation';
 else if(/code|coding|developer|programming/.test(text))taskType='code';
 else if(/\brag\b|retrieval|documents?|knowledge base|search over/.test(text))taskType='rag';
 else if(/agent|agentic|multi[-\s]?step|tool[-\s]?use/.test(text))taskType='agentic';
 else guess('taskType');

 let quality:Quality=model.tier;
 if(/flagship|best quality|highest quality|top quality/.test(text))quality='flagship';
 else if(/small model|cheap(?:est)?|basic quality|low quality/.test(text))quality='small';
 else if(/mid|balanced/.test(text))quality='mid';
 else guess('quality');

 const clamp=(v:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,Math.round(v)));
 return{source:'local',inferred,lines:[{
  modelId,requests:clamp(requests,0,1e9),inputTokens:clamp(inputTokens,0,1e6),
  outputTokens:clamp(outputTokens,0,1e6),taskType,quality,prefixShare,waitShare,easyShare,
 }]};
}
