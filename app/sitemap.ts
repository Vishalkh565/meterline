import type{MetadataRoute} from 'next';
export default function sitemap():MetadataRoute.Sitemap{const site=process.env.NEXT_PUBLIC_SITE_URL||'https://meterline-umber.vercel.app';return['','/privacy','/terms'].map(p=>({url:`${site}${p}`,lastModified:new Date(),changeFrequency:'monthly' as const,priority:p?0.5:1}))}
