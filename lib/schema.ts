import {z} from 'zod';
import {MODELS} from './models';
const modelIds=MODELS.map(m=>m.id) as [string,...string[]];
export const lineSchema=z.object({modelId:z.enum(modelIds),requests:z.number().finite().min(0).max(1e9),inputTokens:z.number().finite().min(0).max(1e6),outputTokens:z.number().finite().min(0).max(1e6),taskType:z.enum(['chat','classification','summarisation','code','rag','agentic']),quality:z.enum(['flagship','mid','small']),prefixShare:z.number().finite().min(0).max(1),waitShare:z.number().finite().min(0).max(1),easyShare:z.number().finite().min(0).max(1)}).strict();
export const intakeSchema=z.object({lines:z.array(lineSchema).min(1).max(10),inferred:z.array(z.string().max(60)).max(30).default([])}).strict();
export const leadSchema=z.object({email:z.string().trim().toLowerCase().email().max(254),company:z.string().trim().max(120).optional(),role:z.string().trim().max(120).optional(),spendBand:z.string().trim().max(40).optional(),reportId:z.string().regex(/^[A-Za-z0-9_-]{20,4000}$/).optional(),summary:z.string().trim().max(4000).optional(),website:z.string().max(0).optional()}).strict();
