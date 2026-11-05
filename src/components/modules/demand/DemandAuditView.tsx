import { SearchPanel, SearchField, useSearchFilters } from '../../common/SearchPanel';
import { DemandSupervisionView } from './DemandSupervisionView';
import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download, Plus, RefreshCw, Save, Send, Settings } from 'lucide-react';
import { DemandAuditItem } from '../../../types';
import { DemandRecord, timestamp } from './demandWorkflow';
import { createReviewDemos, Finding, initialRules, remainingHours, ReviewProgress, ReviewRule, reviewRoute, ruleVersion, runReview } from './demandCompliance';
import { TableScroll } from '../../common/TableScroll';
import { Modal } from '../../common/Modal';
import { Pagination } from '../../common/Pagination';
import { useToast } from '../../common/Toast';

interface Props { auditItems: DemandAuditItem[]; workflowRecords?: DemandRecord[]; onAuditApprove:(id:string,opinion:string)=>void; onAuditReject:(id:string,reason:string)=>void; onUrgeAudit:(id:string)=>void; }
const control='ui-control w-full h-8 px-3 text-body border border-outline rounded bg-white focus:outline-none focus:border-brand';
const card='content-card space-y-4';
const emptyProgress=():ReviewProgress=>({comment:'',legal:'待审核',security:'待审核',events:[]});
function readLocal<T,>(key:string,fallback:T):T {try{return JSON.parse(localStorage.getItem(key)||'null')||fallback;}catch{return fallback;}}
function Section({title,children}:{title:string;children:React.ReactNode}){return <section className="space-y-4"><div className="flex items-center gap-2 pb-3 border-b border-separator"><div className="w-1 h-4 bg-brand rounded-sm"/><h2 className="ui-section-title font-semibold">{title}</h2></div>{children}</section>;}
function Value({label,value}:{label:string;value:React.ReactNode}){return <div className="flex gap-3 items-start text-body min-w-0"><span className="w-[126px] shrink-0 text-muted">{label}</span><span className="min-w-0 break-words whitespace-pre-wrap">{value || '—'}</span></div>;}
export function DemandAuditView({auditItems,workflowRecords=[],onAuditApprove,onAuditReject,onUrgeAudit}:Props){
  const {showToast}=useToast();
  const [demos]=useState(()=>{const saved=readLocal<ReturnType<typeof createReviewDemos> | null>('hbk-compliance-demo-data-v1',null);if(saved)return saved;const created=createReviewDemos();localStorage.setItem('hbk-compliance-demo-data-v1',JSON.stringify(created));return created;});
  const [activeTab,setActiveTab]=useState<'processing'|'history'>('processing');
  const [selectedId,setSelectedId]=useState<string|null>(null);
  const [progress,setProgress]=useState<Record<string,ReviewProgress>>(()=>readLocal('hbk-compliance-progress-v1',{}));
  const [rules,setRules]=useState<ReviewRule[]>(()=>readLocal('hbk-compliance-rules-v1',initialRules));
  const [rulesOpen,setRulesOpen]=useState(false);
  const [ruleDraft,setRuleDraft]=useState({dimension:'内容安全' as ReviewRule['dimension'],keyword:'',basis:'',advice:''});
  const [query,setQuery]=useState('');const [level,setLevel]=useState('全部');const [page,setPage]=useState(1);
 const searchFilters=useSearchFilters({query,level});
  const [now,setNow]=useState(Date.now());
  useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),30000);return ()=>clearInterval(timer);},[]);
  useEffect(()=>localStorage.setItem('hbk-compliance-progress-v1',JSON.stringify(progress)),[progress]);
  useEffect(()=>localStorage.setItem('hbk-compliance-rules-v1',JSON.stringify(rules)),[rules]);
  const allRecords=[...workflowRecords,...demos.records];
  const items=[...auditItems,...demos.items];
  const itemById=(id:string)=>items.find(x=>x.id===id);
  const recordById=(id:string)=>allRecords.find(x=>x.id===id);
  const update=(id:string,changes:Partial<ReviewProgress>)=>setProgress(current=>({...current,[id]:{...(current[id]||emptyProgress()),...changes}}));
  const log=(id:string,action:string,note:string)=>setProgress(current=>{const p=current[id]||emptyProgress();return {...current,[id]:{...p,events:[...p.events,{time:timestamp(),action,note}]}};});
  function hours(item:DemandAuditItem){
    const r=recordById(item.id);const event=r?.events.slice().reverse().find(e=>e.action==='核查通过');
    return event ? reviewRoute(item.securityLevel).hours-(now-new Date(event.time).getTime())/3600000 : remainingHours(item);
  }
  // A local notification ledger makes escalation visible and prevents duplicate reminders.
  useEffect(()=>{setProgress(current=>{
    let changed=false;const next={...current};
    for(const item of items){if(current[item.id]?.status)continue;
      const left=hours(item);const stage=left<=-4?4:left<=-1?1:0;const p=next[item.id]||emptyProgress();
      if(stage>(p.reminder||0)){changed=true;const actions=stage===4&&!(p.reminder)?[{time:timestamp(),action:'超时提醒（演示）',note:'超时1小时：站内提醒已登记，接收人：当前审核责任人'}]:[];next[item.id]={...p,reminder:stage,events:[...p.events,...actions,{time:timestamp(),action:stage===4?'升级至审核主管（演示）':'超时提醒（演示）',note:stage===4?'超时4小时：已登记主管升级任务；本地演示不发送真实站内信':'超时1小时：已登记审核人站内提醒；本地演示不发送真实站内信'}]};}
    }return changed?next:current;
  });},[now,auditItems,demos]);
  const selected=itemById(selectedId||'');const source=recordById(selectedId||'');const saved=progress[selectedId||'']||emptyProgress();
  const history=allRecords.filter(r=>progress[r.id]?.status||['审核通过','审核驳回'].includes(r.complianceStatus));
  const pending=items.filter(i=>!progress[i.id]?.status);
  const filter=(item:{title:string;demandNo:string;demandOrg:string;securityLevel:string})=>[item.title,item.demandNo,item.demandOrg].some(x=>x.toLowerCase().includes(searchFilters.applied.query.toLowerCase()))&&(searchFilters.applied.level==='全部'||item.securityLevel===searchFilters.applied.level);
  function check(item:DemandAuditItem){
    const report=runReview(item,recordById(item.id),rules);
    update(item.id,{report,legal:'待审核',security:'待审核'});log(item.id,'执行内容合规检查',`检查规则${rules.filter(r=>r.enabled).length}条；发现${report.findings.filter(f=>f.result!=='通过').length}项待处理问题；审核人：李晨阳（演示）`);
    showToast('已生成检查报告，请核对命中内容与整改建议','success');
  }
  function decide(item:DemandAuditItem,pass:boolean,automatic=false){
    const p=progress[item.id]||emptyProgress();const report=automatic?runReview(item,recordById(item.id),rules):p.report;
    if(p.status){showToast('该需求已处理，请查看已办记录','warning');return;}
    if(!report){showToast('请先执行合规检查','warning');return;}
    if(report.version!==ruleVersion(rules)){showToast('审核规则已变化，请重新执行合规检查','warning');return;}
    if(pass&&report.findings.some(f=>f.result==='不通过')){showToast('存在不通过项，须驳回并明确整改要求','warning');return;}
    const route=reviewRoute(item.securityLevel);
    if(pass&&route.joint&&(p.legal!=='通过'||p.security!=='通过')){showToast('需合规部门与安全部门均通过后才能确认通过','warning');return;}
    if(automatic&&(!route.auto||report.findings.some(f=>f.result!=='通过'))){showToast('该需求不满足自动审核条件，请转人工处理','warning');return;}
    if(!automatic&&!p.comment.trim()){showToast('请填写审核意见；驳回时列明整改要求','warning');return;}
    const note=automatic?'系统自动审核：当前启用规则全部通过，自动生成通过结论。':p.comment.trim();
    update(item.id,{report,status:pass?'审核通过':'审核驳回',comment:note,events:[...p.events,{time:timestamp(),action:pass?'合规审核通过':'合规审核驳回',note:`审核人：${automatic?'系统自动审核':'李晨阳（演示）'}；${route.joint?`合规部门：${p.legal}；安全部门：${p.security}；`:''}${note}`} ]});
    if(!item.id.startsWith('COMPLIANCE-DEMO-')){if(pass)onAuditApprove(item.id,note);else onAuditReject(item.id,note);}
    setSelectedId(null);setActiveTab('history');setQuery('');setLevel('全部');setPage(1);showToast('审核完成，记录已进入合规审查监管记录','success');
  }
  function downloadReport(item:DemandAuditItem,p:ReviewProgress){
    if(!p.report){showToast('请先执行合规检查','warning');return;}
    const text=[`需求合规审核报告\n${item.demandNo} ${item.title}\n生成时间：${p.report.time}\n审核层级：${reviewRoute(item.securityLevel).name}\n当前结论：${p.status||'待处理'}\n`,...p.report.findings.map(f=>`【${f.dimension} / ${f.result}】\n命中内容：${f.content}\n依据：${f.basis}\n整改建议：${f.advice}\n`),`审核意见：${p.comment||'未填写'}`, ...p.events.map(e=>`${e.time} ${e.action} ${e.note}`)].join('\n');
    const url=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`${item.demandNo}-合规审核报告.txt`;a.click();URL.revokeObjectURL(url);
  }
  const visibleHistory=history.find(r=>r.id===selectedId);
  const viewItem=selected || (visibleHistory?{...visibleHistory,auditLevel:'数据源与管理员人工审核',auditTimeLimitHours:reviewRoute(visibleHistory.securityLevel).hours,remainingHours:0,truthCheckResult:{businessRegistry:'核验一致',creditStatus:'良好',businessLogicCheck:'通过'},sensitiveWordHits:[]} as DemandAuditItem:undefined);
  if(viewItem&&source){const done=!!saved.status||['审核通过','审核驳回'].includes(source.complianceStatus);const route=reviewRoute(viewItem.securityLevel);return <div className="space-y-4">
    <div className="flex justify-between items-center"><div className="text-caption text-muted">数据需求管理 / 数据需求合规审核 / <span className="text-emphasis">{done?'审核详情':'合规审查处理'}</span></div><button className="btn-secondary" onClick={()=>setSelectedId(null)}><ArrowLeft size={16}/>返回列表</button></div>
    <div className="content-card"><div className="flex gap-3 justify-between"><h1 className="text-page-title font-semibold">{viewItem.title}</h1><span className={done?'tag-success':'tag-info'}>{saved.status|| (done?source.complianceStatus:'待审核')}</span></div><p className="text-caption text-muted mt-2">{viewItem.demandNo} · {source.sourceNode} · 真实性核查已通过{viewItem.id.startsWith('COMPLIANCE-DEMO-')?' · 模拟需求':''}</p></div>
    <div className={card}>
      <Section title="需求信息"><div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4"><Value label="需求主体" value={viewItem.demandOrg}/><Value label="数据安全等级" value={viewItem.securityLevel==='重要数据'?'敏感（重要数据）':viewItem.securityLevel}/><Value label="业务用途" value={viewItem.businessScenario}/><Value label="期望数据字段" value={viewItem.dataFields.join('、')}/><Value label="需求背景" value={source.background}/><Value label="功能描述" value={source.functions}/><Value label="交付要求" value={viewItem.timeRequirement}/><Value label="预算区间" value={source.budget}/></div><details><summary className="text-brand text-body cursor-pointer">查看前序真实性核查结论</summary><div className="space-y-2 mt-3">{source.checks.map(c=><div key={c.name} className="text-body"><span className="font-semibold">{c.name}：</span><span className="text-status-success">{c.result}</span><p className="text-muted">{c.evidence}</p></div>)}</div></details></Section>
      <Section title="审核分级与时效"><div className="grid md:grid-cols-2 gap-4"><Value label="审核层级" value={route.name}/><Value label="承诺时限" value={`${route.hours}小时`}/><Value label="审核责任人" value={route.joint?'合规部门 / 安全部门（演示）':route.auto?'系统自动审核':'李晨阳 · 初级审核人员（演示）'}/><Value label="办理进度" value={done?'已处理':hours(viewItem)<0?`已超时${Math.abs(hours(viewItem)).toFixed(1)}小时${hours(viewItem)<=-4?'，已升级审核主管':hours(viewItem)<=-1?'，已提醒审核人':''}`:`剩余${hours(viewItem).toFixed(1)}小时`}/></div><p className="text-caption text-muted">公开数据由系统审核，内部数据人工审核，敏感及核心数据由合规与安全部门联合审核；超时1小时提醒、4小时升级。当前提醒仅在本地演示登记。</p></Section>
      <Section title="需求内容合规检查"><div className="flex flex-wrap items-center justify-between gap-3"><span className="text-body text-copy">法律法规、平台规范、内容安全三项检查</span><div className="flex gap-3">{!done&&<button className="btn-secondary" onClick={()=>check(viewItem)}><RefreshCw size={16}/>执行合规检查</button>}<button className="btn-secondary" onClick={()=>downloadReport(viewItem,saved)}><Download size={16}/>下载审核报告</button></div></div><p className="text-caption text-muted">本地规则演示，尚未对接外部法规数据库；未命中不等于真实法律合规结论。检查生成后可按当前规则重新复核。</p>
      {saved.report?<><p className="text-caption text-muted">报告生成时间：{saved.report.time}{saved.report.version!==ruleVersion(rules)?'（规则已更新，请重新检查）':''}</p><div className="border border-outline rounded"><TableScroll columns={5}><table className="w-full text-left text-body"><thead className="bg-surface-subtle border-b border-outline"><tr>{['检查维度','结果','检查内容','审核依据','整改建议'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody className="divide-y divide-separator">{saved.report.findings.map((f,i)=><tr key={i}><td>{f.dimension}</td><td><span className={f.result==='通过'?'tag-success':f.result==='不通过'?'tag-error':'tag-warning'}>{f.result}</span></td><td className={f.result==='不通过'?'text-status-error':''}>{f.content}</td><td>{f.basis}</td><td>{f.advice}</td></tr>)}</tbody></table></TableScroll></div></>:<div className="py-6 text-center text-muted bg-surface-subtle rounded">尚未执行检查，请生成检查报告后处理</div>}</Section>
      <Section title={done?'审核结论':'审查处理'}>{route.joint&&<div className="grid md:grid-cols-2 gap-4">{[['legal','合规部门意见'],['security','安全部门意见']].map(([key,label])=><label key={key} className="text-body">{label}<select disabled={done} aria-label={label} className={`${control} mt-1.5`} value={saved[key as 'legal'|'security']} onChange={e=>{update(viewItem.id,{[key]:e.target.value});log(viewItem.id,`登记${label}`,`${e.target.value}；演示操作人：李晨阳；部门独立账号将在正式接入时实现`)}}>{['待审核','通过','驳回'].map(x=><option key={x}>{x}</option>)}</select></label>)}</div>}
      <label className="block text-body font-semibold">审核意见 {!done&&<span className="text-status-error">*</span>}</label>{done?<p className="text-body whitespace-pre-wrap">{saved.comment || source.events.slice(-1)[0]?.note}</p>:<textarea aria-label="审核意见" rows={4} className="w-full p-2.5 border border-outline rounded text-body" value={saved.comment} placeholder="通过时说明合法依据和授权范围；驳回时列明违规内容、整改建议与重新上报要求。" onChange={e=>update(viewItem.id,{comment:e.target.value})}/>}
      {!done&&<div className="flex justify-end gap-3 flex-wrap border-t border-separator pt-4"><button className="btn-secondary" onClick={()=>{log(viewItem.id,'保存审核草稿',`审核人：李晨阳（演示）；意见：${saved.comment||'暂未填写'}`);showToast('草稿已保存','success')}}><Save size={16}/>保存草稿</button><button className="btn-secondary" onClick={()=>decide(viewItem,false)}>驳回并提出整改要求</button>{route.auto?<button className="btn-primary" onClick={()=>decide(viewItem,true,true)}><RefreshCw size={16}/>执行系统自动审核</button>:<button className="btn-primary" onClick={()=>decide(viewItem,true)}><Send size={16}/>{route.joint?'确认联合审核通过':'审核通过'}</button>}</div>}</Section>
      <Section title="审核操作记录"><div className="space-y-3">{[...source.events,...saved.events].map((e,i)=><div key={i} className="border-l-2 border-brand pl-3"><div className="text-body font-semibold">{e.action}<span className="ml-3 text-caption text-muted">{e.time}</span></div><p className="text-body text-copy whitespace-pre-wrap">{e.note}</p></div>)}</div></Section>
    </div></div>;}
  const rows=activeTab==='processing'?pending.filter(filter):history.filter(filter);
  return <div className="space-y-4">
    <div className="content-card"><div className="flex items-center justify-between"><div><p className="text-caption text-muted">数据需求管理 / 数据需求合规审核</p><h1 className="text-page-title font-semibold mt-1">跨省数据需求合规审核工作台</h1></div><button className="btn-secondary" onClick={()=>setRulesOpen(true)}><Settings size={16}/>敏感词与审核规则</button></div><div className="ui-tabs" role="tablist">{([['processing',`合规审查处理（${pending.length}）`],['history','合规审查监管记录']] as const).map(([key,label])=><button key={key} role="tab" aria-selected={key===activeTab} className={`h-11 text-body ${key===activeTab?'border-b-2 border-brand text-brand font-semibold':'text-copy'}`} onClick={()=>{setActiveTab(key);setPage(1);setQuery('');setLevel('全部');searchFilters.reset()}}>{label}</button>)}</div></div>
    {activeTab === 'history' ? <DemandSupervisionView records={history} progress={progress} rules={rules} onAuditDetails={setSelectedId}/> : <>
    <div className="ui-list-layout"><div className="content-card ui-filter-card"><SearchPanel label="列表筛选" onSearch={()=>{searchFilters.search();setPage(1);}} onReset={()=>{setQuery('');setLevel('全部');searchFilters.reset();setPage(1);}} ><SearchField label="关键词"><input aria-label="检索审核需求" className={`${control} flex-1 min-w-[220px]`} value={query} onChange={e=>{setQuery(e.target.value);}} placeholder="搜索需求编号、名称、申请主体"/></SearchField><SearchField label="数据安全等级"><select aria-label="数据等级筛选" className={`${control} max-w-[200px]`} value={level} onChange={e=>{setLevel(e.target.value);}}>{['全部','公开数据','内部数据','重要数据','核心数据'].map(x=><option value={x} key={x}>{x==='重要数据'?'敏感（重要数据）':x}</option>)}</select></SearchField></SearchPanel></div><div className="content-card ui-list-card space-y-4">
    <div className="border border-outline rounded"><TableScroll columns={activeTab==='processing'?11:8}><table className="w-full text-left text-body"><thead className="bg-surface-subtle border-b border-outline"><tr>{(activeTab==='processing'?['需求编号','需求名称','申请主体','上报节点','数据安全等级','真实性核查','审核层级','办理时限','催办提醒','检查结果','操作']:['需求编号','需求名称','申请主体','上报节点','数据安全等级','审核结论','审核时间','操作']).map(x=><th key={x}>{x}</th>)}</tr></thead><tbody className="divide-y divide-separator">{rows.slice((page-1)*6,page*6).map(row=>{
      const p=progress[row.id]||emptyProgress();const i=itemById(row.id);const r=recordById(row.id);const route=reviewRoute(row.securityLevel);const left=i?hours(i):0;
      return <tr key={row.id} className="hover:bg-surface-muted/60"><td>{row.demandNo}</td><td>{row.title}</td><td>{row.demandOrg}</td><td>{r?.sourceNode}</td><td>{row.securityLevel==='重要数据'?'敏感（重要数据）':row.securityLevel}</td>{activeTab==='processing'?<><td><span className="tag-success">已通过</span></td><td>{route.name}</td><td><span className={left<0?'text-status-error':''}>{left<0?`超时${Math.abs(left).toFixed(1)}小时`:`剩余${left.toFixed(1)}小时`}</span></td><td>{left<=-4?'已升级审核主管':left<=-1?'已提醒审核人':`承诺${route.hours}小时`}</td><td>{p.report?`${p.report.findings.filter(x=>x.result!=='通过').length}项待处理`:'待检查'}</td><td><div className="flex gap-3"><button className="btn-text" onClick={()=>setSelectedId(row.id)}>审查处理</button><button className="btn-text" onClick={()=>{if(!row.id.startsWith('COMPLIANCE-DEMO-'))onUrgeAudit(row.id);log(row.id,'人工催办','已登记审核责任人催办提醒（演示）');showToast('催办已登记','success')}}>催办</button></div></td></>:<><td><span className={(p.status||r?.complianceStatus)==='审核通过'?'tag-success':'tag-error'}>{p.status||r?.complianceStatus}</span></td><td>{p.events.slice(-1)[0]?.time||r?.events.slice(-1)[0]?.time}</td><td><button className="btn-text" onClick={()=>setSelectedId(row.id)}>审核详情</button></td></>}</tr>;
    })}</tbody></table></TableScroll></div>{!rows.length&&<p className="py-8 text-center text-muted">暂无{activeTab==='processing'?'待处理需求':'已办记录'}</p>}<Pagination totalItems={rows.length} currentPage={page} pageSize={6} onPageChange={setPage}/></div></div>
    </>}
    <Modal isOpen={rulesOpen} onClose={()=>setRulesOpen(false)} title="敏感词与审核规则" maxWidth="3xl"><div className="space-y-5"><p className="text-body text-copy">新增或启停规则后，待办需求须重新执行检查。仅在本地演示生效。</p><div className="grid md:grid-cols-2 gap-3"><label className="text-body">检查维度<select className={`${control} mt-1.5`} value={ruleDraft.dimension} onChange={e=>setRuleDraft({...ruleDraft,dimension:e.target.value as ReviewRule['dimension']})}>{['法律法规','平台规范','内容安全'].map(x=><option key={x}>{x}</option>)}</select></label><label className="text-body">触发词 *<input className={`${control} mt-1.5`} value={ruleDraft.keyword} onChange={e=>setRuleDraft({...ruleDraft,keyword:e.target.value})}/></label><label className="text-body">审核依据 *<input className={`${control} mt-1.5`} value={ruleDraft.basis} onChange={e=>setRuleDraft({...ruleDraft,basis:e.target.value})}/></label><label className="text-body">整改建议 *<input className={`${control} mt-1.5`} value={ruleDraft.advice} onChange={e=>setRuleDraft({...ruleDraft,advice:e.target.value})}/></label></div><div className="flex justify-end"><button className="btn-primary" onClick={()=>{if(!ruleDraft.keyword.trim()||!ruleDraft.basis.trim()||!ruleDraft.advice.trim()){showToast('请补全规则字段','warning');return;}if(rules.some(r=>r.keyword===ruleDraft.keyword.trim()&&r.dimension===ruleDraft.dimension)){showToast('相同维度触发词已存在','warning');return;}setRules(current=>[...current,{...ruleDraft,keyword:ruleDraft.keyword.trim(),id:`rule-${Date.now()}`,enabled:true}]);setRuleDraft({...ruleDraft,keyword:'',basis:'',advice:''});showToast('规则已添加','success')}}><Plus size={16}/>添加规则</button></div><div className="space-y-2 max-h-80 overflow-y-auto">{rules.map(r=><div key={r.id} className="p-3 border border-separator rounded flex gap-3 items-start text-body"><input aria-label={`启用规则${r.keyword}`} type="checkbox" checked={r.enabled} onChange={e=>setRules(current=>current.map(x=>x.id===r.id?{...x,enabled:e.target.checked}:x))}/><div><div className="font-semibold">{r.dimension} · {r.keyword}</div><div className="text-muted">{r.basis}</div><div>整改建议：{r.advice}</div></div></div>)}</div></div></Modal>
  </div>;
}
