import type{MetadataRoute} from 'next';
export default function robots():MetadataRoute.Robots{const site=process.env.NEXT_PUBLIC_SITE_URL||'https://meterline-umber.vercel.app';return{rules:{userAgent:'*',allow:'/',disallow:['/api/','/r/']},sitemap:`${site}/sitemap.xml`}}
