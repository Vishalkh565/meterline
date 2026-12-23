import './globals.css';import type{Metadata,Viewport} from 'next';
const site=process.env.NEXT_PUBLIC_SITE_URL||'https://meterline-umber.vercel.app';
export const metadata:Metadata={metadataBase:new URL(site),title:{default:'Meterline · LLM Cost Optimizer',template:'%s · Meterline'},description:'See what your LLM workload really costs and what you could save — deterministic maths, published prices, no login.',alternates:{canonical:'/'},robots:{index:true,follow:true},openGraph:{type:'website',siteName:'Meterline',title:'Meterline · LLM Cost Optimizer',description:'Cut LLM spend without cutting quality.',url:'/'},twitter:{card:'summary_large_image',title:'Meterline · LLM Cost Optimizer',description:'Cut LLM spend without cutting quality.'}};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#6b0f1f'};
export default function Layout({children}:{children:React.ReactNode}){return<html lang="en"><body>{children}</body></html>}
