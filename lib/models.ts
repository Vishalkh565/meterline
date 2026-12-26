export type Tier='flagship'|'mid'|'small';
export interface Model{id:string;name:string;provider:string;tier:Tier;input:number;output:number;cacheRead:number;batchMultiplier:number;source:string}
const S={openai:'https://openai.com/api/pricing/',anthropic:'https://www.anthropic.com/pricing',google:'https://ai.google.dev/gemini-api/docs/pricing',mistral:'https://docs.mistral.ai/inference/pricing',deepseek:'https://api-docs.deepseek.com/quick_start/pricing',groq:'https://groq.com/pricing/'};
export const MODELS:Model[]=[
{id:'gpt-4.1',name:'GPT-4.1',provider:'OpenAI',tier:'flagship',input:2,output:8,cacheRead:.5,batchMultiplier:.5,source:S.openai},
{id:'gpt-4.1-mini',name:'GPT-4.1 mini',provider:'OpenAI',tier:'mid',input:.4,output:1.6,cacheRead:.1,batchMultiplier:.5,source:S.openai},
{id:'gpt-4.1-nano',name:'GPT-4.1 nano',provider:'OpenAI',tier:'small',input:.1,output:.4,cacheRead:.025,batchMultiplier:.5,source:S.openai},
{id:'claude-opus-4',name:'Claude Opus 4',provider:'Anthropic',tier:'flagship',input:15,output:75,cacheRead:1.5,batchMultiplier:.5,source:S.anthropic},
{id:'claude-sonnet-4',name:'Claude Sonnet 4',provider:'Anthropic',tier:'mid',input:3,output:15,cacheRead:.3,batchMultiplier:.5,source:S.anthropic},
{id:'claude-haiku-3.5',name:'Claude Haiku 3.5',provider:'Anthropic',tier:'small',input:.8,output:4,cacheRead:.08,batchMultiplier:.5,source:S.anthropic},
{id:'gemini-2.5-pro',name:'Gemini 2.5 Pro',provider:'Google',tier:'flagship',input:1.25,output:10,cacheRead:.125,batchMultiplier:.5,source:S.google},
{id:'gemini-2.5-flash',name:'Gemini 2.5 Flash',provider:'Google',tier:'mid',input:.3,output:2.5,cacheRead:.03,batchMultiplier:.5,source:S.google},
{id:'gemini-2.5-flash-lite',name:'Gemini 2.5 Flash-Lite',provider:'Google',tier:'small',input:.1,output:.4,cacheRead:.01,batchMultiplier:.5,source:S.google},
{id:'mistral-large',name:'Mistral Large 4',provider:'Mistral',tier:'flagship',input:0.7,output:2.1,cacheRead:0.07,batchMultiplier:.5,source:S.mistral},
{id:'mistral-medium',name:'Mistral Medium 3.5',provider:'Mistral',tier:'mid',input:1.5,output:7.5,cacheRead:.15,batchMultiplier:.5,source:S.mistral},
{id:'mistral-small',name:'Mistral Small 4',provider:'Mistral',tier:'small',input:.15,output:.6,cacheRead:.015,batchMultiplier:.5,source:S.mistral},
{id:'deepseek-reasoner',name:'DeepSeek Reasoner (legacy R1)',provider:'DeepSeek',tier:'flagship',input:.7,output:2.5,cacheRead:.14,batchMultiplier:1,source:S.deepseek},
{id:'deepseek-chat',name:'DeepSeek Chat',provider:'DeepSeek',tier:'mid',input:.27,output:1.1,cacheRead:.07,batchMultiplier:1,source:S.deepseek},
{id:'deepseek-chat-small',name:'DeepSeek Chat (small route)',provider:'DeepSeek',tier:'small',input:.27,output:1.1,cacheRead:.07,batchMultiplier:1,source:S.deepseek},
{id:'llama-3.3-70b-groq',name:'Llama 3.3 70B (Groq)',provider:'Groq (open-weight)',tier:'flagship',input:.59,output:.79,cacheRead:.59,batchMultiplier:1,source:S.groq},
{id:'qwen3-32b-groq',name:'Qwen3 32B (Groq)',provider:'Groq (open-weight)',tier:'mid',input:.29,output:.59,cacheRead:.29,batchMultiplier:1,source:S.groq},
{id:'llama-3.1-8b-groq',name:'Llama 3.1 8B (Groq)',provider:'Groq (open-weight)',tier:'small',input:.05,output:.08,cacheRead:.05,batchMultiplier:1,source:S.groq}];
export const modelById=(id:string)=>MODELS.find(m=>m.id===id)??MODELS[0];
