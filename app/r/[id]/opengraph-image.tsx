import {ImageResponse} from 'next/og';import {getReport} from '@/lib/store';import {decodeReport} from '@/lib/share';
export const size={width:1200,height:630};export const contentType='image/png';
export default async function Img({params}:{params:Promise<{id:string}>}){
 const{id}=await params;const r=decodeReport(id)||(/^[a-f0-9]{32}$/.test(id)?getReport(id):undefined);
 if(!r)return new Response('Report not found',{status:404,headers:{'Cache-Control':'no-store'}});
 const saving=Math.round(r.result.annualSaving);
 const label=saving>0?`Meterline saves $${saving.toLocaleString('en-US')}/year`:'Meterline report';
 return new ImageResponse(<div style={{fontSize:72,background:'#f7efe1',color:'#6b0f1f',width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center'}}>{label}</div>,{...size,headers:{'Cache-Control':'public, max-age=3600'}});
}
