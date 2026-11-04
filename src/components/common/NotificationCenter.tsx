import React, { useEffect, useRef, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { SubMenuKey } from '../../types';
import { DemandRecord } from '../modules/demand/demandWorkflow';
import { ReviewProgress } from '../modules/demand/demandCompliance';
import type { Case, Strategy } from '../modules/pricing/pricingWorkflow';

export type PlatformNotice = {id:string; type:'告警通知'|'待办提醒'|'监管提醒'; module:string; target:SubMenuKey; content:string; time:string};
export interface NotificationProps {notifications:PlatformNotice[]; demands:DemandRecord[]; onNavigate:(target:SubMenuKey)=>void;}
function readLocal<T,>(key:string,fallback:T):T {try{return JSON.parse(localStorage.getItem(key)||'null')||fallback;}catch{return fallback;}}
function demandNotices(demands:DemandRecord[]):PlatformNotice[]{
  const result:PlatformNotice[]=[];
  const demo=readLocal<{records:DemandRecord[]}>('hbk-compliance-demo-data-v1',{records:[]});
  const progress=readLocal<Record<string,ReviewProgress>>('hbk-compliance-progress-v1',{});
  for(const r of [...demands,...(demo.records||[])]){
    const time=r.events.at(-1)?.time||r.createTime;
    if(['待核查','核查中','待补正'].includes(r.truthStatus))result.push({id:`truth-${r.id}-${r.truthStatus}-${time}`,type:r.truthStatus==='待补正'?'告警通知':'待办提醒',module:'数据需求真实性核查',target:'demand-authenticity',content:`${r.title}：${r.truthStatus}`,time});
    if(r.truthStatus==='核查通过'&&r.complianceStatus==='待审核'&&!progress[r.id]?.status){
      const findings=progress[r.id]?.report?.findings.filter(x=>x.result!=='通过');
      result.push({id:`audit-${r.id}-${progress[r.id]?.report?.time||time}`,type:findings?.length?'告警通知':'待办提醒',module:'数据需求合规审核',target:'demand-audit',content:`${r.title}：${findings?.length?'合规检查发现风险，待人工复核':'真实性核查通过，待合规审核'}`,time:progress[r.id]?.report?.time||time});
    }
  }
  const supervision=readLocal<Record<string,{reports:{id:string;result?:string;received:string}[];change?:{id:string;status:string;received:string}}>>('hbk-demand-supervision-v1',{});
  const supervisionDemos=readLocal<DemandRecord[]>('hbk-supervision-demos-v1',[]);
  const all=[...demands,...(demo.records||[]),...supervisionDemos];
  for(const [id,s] of Object.entries(supervision)){
    const r=all.find(x=>x.id===id);if(!r)continue;
    for(const report of s.reports||[])if(!report.result)result.push({id:`report-${report.id}`,type:'监管提醒',module:'数据需求合规审核',target:'demand-audit',content:`${r.title}：收到业务节点举报，请及时核查反馈`,time:report.received});
    if(s.change?.status==='待复审')result.push({id:`change-${s.change.id}`,type:'监管提醒',module:'数据需求合规审核',target:'demand-audit',content:`${r.title}：实质性变更待重新合规审查`,time:s.change.received});
  }
  const pricing=readLocal<{strategies:Strategy[];cases:Case[]}>('hbk-pricing-supervision-v2',{strategies:[],cases:[]});
  for(const c of pricing.cases||[]){
    if(c.risk==='正常'||c.status==='已闭环')continue;
    const strategy=pricing.strategies.find(s=>s.id===c.strategyId);
    const product=strategy?.products.find(p=>p.id===c.productId);
    const latest=c.events.at(-1);
    result.push({id:`pricing-${c.id}-${c.status}-${latest?.time||c.time}`,type:c.status==='待核查'?'告警通知':'监管提醒',module:'定价机制合规监管',target:'pricing-supervision',content:`${product?.name||c.productId}：${c.risk}；${c.status}`,time:latest?.time||c.time});
  }
  return result;
}
export function NotificationCenter({notifications,demands,onNavigate}:NotificationProps){
  const [open,setOpen]=useState(false);const [type,setType]=useState('全部类型');const [unreadOnly,setUnreadOnly]=useState(false);
  const [read,setRead]=useState<string[]>(()=>readLocal('hbk-notification-read-v1',[]));
  const [extra,setExtra]=useState<PlatformNotice[]>(()=>demandNotices(demands));
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{const refresh=()=>{const next=demandNotices(demands);setExtra(old=>JSON.stringify(old)===JSON.stringify(next)?old:next);};refresh();const timer=setInterval(refresh,2000);window.addEventListener('storage',refresh);return()=>{clearInterval(timer);window.removeEventListener('storage',refresh);};},[demands]);
  useEffect(()=>{localStorage.setItem('hbk-notification-read-v1',JSON.stringify(read));},[read]);
  useEffect(()=>{if(!open)return;const outside=(e:MouseEvent)=>{if(!ref.current?.contains(e.target as Node))setOpen(false);};const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false);};document.addEventListener('mousedown',outside);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('mousedown',outside);document.removeEventListener('keydown',escape);};},[open]);
  const all=[...new Map([...notifications,...extra].map(n=>[n.id,n])).values()].sort((a,b)=>b.time.localeCompare(a.time));
  const unread=all.filter(n=>!read.includes(n.id)).length;
  const filtered=all.filter(n=>(type==='全部类型'||n.type===type)&&(!unreadOnly||!read.includes(n.id)));
  const markRead=(ids:string[])=>setRead(old=>[...new Set([...old,...ids])]);
  return <div className="relative" ref={ref}>
    <button type="button" aria-label={`消息通知，${unread}条未读`} aria-expanded={open} aria-controls="platform-notifications" onClick={()=>setOpen(!open)} className="relative flex items-center gap-2 h-9 px-3.5 rounded border border-white/30 text-white text-[14px] bg-white/15 hover:bg-white/25"><Bell size={18}/><span className="hidden sm:inline">消息通知</span>{unread>0&&<span className="min-w-5 h-5 px-1 rounded-full bg-[#F05252] text-white text-[12px] leading-5 text-center">{unread>99?'99+':unread}</span>}</button>
    {open&&<section id="platform-notifications" role="dialog" aria-label="消息通知" className="absolute right-0 top-[46px] w-[440px] max-w-[calc(100vw-32px)] bg-white text-[#262626] border border-[#D9DDE5] rounded shadow-xl overflow-hidden z-50 select-text">
      <div className="px-4 py-3 flex items-center justify-between border-b border-[#ECEEF2]"><h2 className="text-[16px] font-semibold">消息通知 <span className="text-[12px] text-[#8C8C8C] font-normal">{unread} 条未读</span></h2><div className="flex items-center gap-3"><button className="text-[14px] text-[#4C63FF] disabled:text-[#BFBFBF]" disabled={!unread} onClick={()=>markRead(all.map(n=>n.id))}>全部已读</button><button aria-label="关闭消息通知" onClick={()=>setOpen(false)} className="text-[#8C8C8C] p-1"><X size={16}/></button></div></div>
      <div className="px-4 py-3 flex items-center justify-between gap-3 bg-[#FAFAFB] border-b border-[#ECEEF2]"><select aria-label="通知类型" className="h-9 px-3 rounded border border-[#D9DDE5] text-[14px] bg-white" value={type} onChange={e=>setType(e.target.value)}>{['全部类型','告警通知','待办提醒','监管提醒'].map(x=><option key={x}>{x}</option>)}</select><label className="text-[14px] flex items-center gap-2"><input type="checkbox" checked={unreadOnly} onChange={e=>setUnreadOnly(e.target.checked)}/>仅看未读</label></div>
      <div className="max-h-[420px] overflow-y-auto divide-y divide-[#ECEEF2]">{filtered.map(n=><article key={n.id} className={`p-4 space-y-2 ${read.includes(n.id)?'bg-white':'bg-[#F7F9FF]'}`}><div className="flex items-center gap-2 text-[12px]"><span className={`rounded px-2 py-0.5 ${n.type==='告警通知'?'bg-[#FFF1F0] text-[#CF3D3D]':n.type==='监管提醒'?'bg-[#FFF7E6] text-[#D48806]':'bg-[#EEF3FF] text-[#4C63FF]'}`}>{n.type}</span><span className="text-[#595959]">{n.module}</span>{!read.includes(n.id)&&<span className="w-1.5 h-1.5 rounded-full bg-[#4C63FF]" aria-label="未读"/>}</div><p className="text-[14px] leading-[22px] break-words">{n.content}</p><div className="flex justify-between items-center text-[12px]"><time className="text-[#8C8C8C]">{n.time}</time><div className="flex gap-3">{!read.includes(n.id)&&<button className="text-[#595959] hover:text-[#4C63FF]" onClick={()=>markRead([n.id])}>标记已读</button>}<button className="text-[#4C63FF]" onClick={()=>{markRead([n.id]);setOpen(false);onNavigate(n.target);}}>前往模块</button></div></div></article>)}{!filtered.length&&<p className="py-12 text-center text-[14px] text-[#8C8C8C]">暂无{unreadOnly?'未读':''}通知</p>}</div>
    </section>}
  </div>;
}
