import type { FullChainAuditLog, DataTransmissionLog, PurposeReviewRecord, VerificationExceptionRecord, CallBehaviorRecord, CallBehaviorRule } from '../../../types';
import type { DemandRecord } from '../demand/demandWorkflow';
import type { ReviewProgress } from '../demand/demandCompliance';
import type { Strategy, Case } from '../pricing/pricingWorkflow';
import type { Log, Standard } from '../pricing/deliveryWorkflow';
import type { Breach } from '../pricing/deliveryBreach';
import type { FeedbackRecord } from '../pricing/deliveryFeedbackWorkflow';
import { metrics, failed } from '../pricing/deliveryWorkflow';

export type AuditEntry = {
  id:string; time:string; module:string; category:'访问日志'|'操作日志'|'数据日志'|'交易日志';
  node:string; actor:string; action:string; object:string; result:string; summary:string;
  refs:string[]; ip:string; terminal:string; sensitivity:string; permanent:boolean; source:string;
  payload:unknown; hash?:string; received?:string;
};
export type AuditSources = { transmissions:DataTransmissionLog[]; purposes:PurposeReviewRecord[]; exceptions:VerificationExceptionRecord[]; demands:DemandRecord[]; calls:CallBehaviorRecord[] };
export type ContractReport = {id:string;node:string;product:string;contract:string;order:string;stage:string;amount:string;status:string;quality:string;exception:string;outcome:string;time:string;mode:string;refs:string[];extensions:Record<string,string>};
export const auditNow=()=>new Date().toLocaleString('sv-SE');
export function readAuditLocal<T>(key:string,fallback:T):T {try {return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch{return fallback;}}
export const tier=(time:string)=>{const age=(Date.now()-new Date(time.replace(' ','T')).getTime())/86400000;return age<=90?'热日志':age<=365?'温日志':'归档日志';};
export const retention=(e:AuditEntry)=>e.permanent?'永久留存':'按适用法定最低期限留存';
export async function digest(payload:unknown){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(payload)));return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');}
export function protectedContent(e:AuditEntry){const {hash,received,...content}=e;return content;}
export async function sealAuditEntries(entries:AuditEntry[]):Promise<AuditEntry[]>{
  return Promise.all(entries.map(async entry=>{
    const fingerprint=await digest(protectedContent(entry));
    const version={...entry,id:`${entry.id}~${fingerprint.slice(0,12)}`};
    return {...version,hash:await digest(protectedContent(version)),received:auditNow()};
  }));
}
export function mergeAuditEntries(previous:AuditEntry[],incoming:AuditEntry[]){
  const known=new Set(previous.map(e=>e.id));const next=[...previous];
  for(const entry of incoming)if(!known.has(entry.id)){known.add(entry.id);next.push(entry);}
  return next;
}
export function relatedEntries(entries:AuditEntry[],entry:AuditEntry){
  // Link only through exact business identifiers. Product/subject names never imply a shared transaction.
  const refs=new Set(entry.refs);let changed=true;
  while(changed){changed=false;for(const e of entries)if(e.refs.some(r=>refs.has(r)))for(const r of e.refs)if(!refs.has(r)){refs.add(r);changed=true;}}
  return entries.filter(e=>e.id===entry.id||e.refs.some(r=>refs.has(r))).sort((a,b)=>a.time.localeCompare(b.time)||a.id.localeCompare(b.id));
}
type Event={time:string;action:string;note:string;operator?:string};
export function collectAudit(logs:FullChainAuditLog[],sources:AuditSources){
  const entries:AuditEntry[]=[];
  const add=(id:string,patch:Partial<AuditEntry>)=>entries.push({id,time:'',module:'',category:'操作日志',node:'跨省数据调用平台',actor:'平台受理',action:'接收上报',object:id,result:'已记录',summary:'',refs:[id],ip:'未上报',terminal:'未上报',sensitivity:'未标注',permanent:false,source:'业务记录',payload:null,...patch});
  const history=(id:string,events:Event[],context:Partial<AuditEntry>)=>events?.forEach((e,i)=>add(`${id}-EVENT-${i}`,{...context,module:context.module==='数据需求真实性核查'&&/审核|合规|监管/.test(e.action)?'数据需求合规审核':context.module,time:e.time,action:e.action,actor:e.operator||'平台经办（原记录未区分人员）',summary:e.note,payload:e}));
  logs.forEach(l=>add(l.id,{time:l.timestamp,module:l.actionModule,category:l.category==='产品交付日志'?'交易日志':'操作日志',actor:l.operator,action:l.actionType,object:l.actionModule,result:'已记录',summary:l.contentSummary,ip:l.sourceIp,refs:[l.id,...Array.from(l.contentSummary.matchAll(/【([^】]+)】/g),m=>m[1]).filter(s=>/^[A-Z]+[-\w]+$/.test(s))],source:'平台操作记录',payload:l}));
  sources.transmissions.forEach(l=>add(l.id,{time:l.checkTime,module:'数据范围边界管控',category:'数据日志',node:l.reportPlatform,actor:'resourceName'in l?l.applicantOrg||'未上报':l.subscriberOrg||'未上报',action:l.checkType,object:'resourceName'in l?l.resourceName:l.productName,result:l.checkResult,summary:l.exceptionDetail||l.actionTaken,refs:[l.id,l.orderNo].filter(Boolean),ip:l.sourceIp||'未上报',permanent:l.checkResult!=='合规通过',source:'边界管控核验记录',payload:l}));
  sources.purposes.forEach(l=>add(l.id,{time:l.reviewTime,module:'数据用途合规审查',category:'数据日志',actor:l.applicantOrg,action:l.stage,object:l.productName,result:l.breachLevel,summary:`申报用途：${l.declaredPurpose}；实际行为：${l.actualBehavior}；处置：${l.actionTaken}；${l.disposalRemark||''}`,source:'用途合规审查记录',permanent:l.breachLevel!=='合规通过',payload:l}));
  sources.exceptions.forEach(l=>add(l.id,{time:l.occurTime,module:'数据核验异常处置',category:'数据日志',node:'未上报（核验异常记录）',actor:l.subjectOrg,action:l.actionTaken,object:l.productName,result:l.handleStatus,summary:l.exceptionDetail,refs:[l.id,l.exceptionCode],permanent:true,source:'核验异常处置记录',payload:l}));
  const demos=readAuditLocal<{records:DemandRecord[]}>('hbk-compliance-demo-data-v1',{records:[]});
  const supervisionDemos=readAuditLocal<{records:DemandRecord[]}>('hbk-supervision-demos-v1',{records:[]});
  const demands=[...new Map([...sources.demands,...demos.records,...(Array.isArray(supervisionDemos)?supervisionDemos:supervisionDemos.records||[])].map(d=>[d.id,d])).values()];
  const progress=readAuditLocal<Record<string,ReviewProgress>>('hbk-compliance-progress-v1',{});
  const supervision=readAuditLocal<Record<string,{events:Event[]}>>('hbk-demand-supervision-v1',{});
  demands.forEach(d=>{const context:Partial<AuditEntry>={module:'数据需求真实性核查',node:d.sourceNode,object:d.title,refs:[d.id,d.demandNo,d.reportId].filter(Boolean),sensitivity:d.securityLevel,source:'需求核查处理记录'};history(d.id,d.events,context);history(`${d.id}-COMPLIANCE`,progress[d.id]?.events,{...context,module:'数据需求合规审核',source:'需求合规审核记录'});history(`${d.id}-SUPERVISION`,supervision[d.id]?.events,{...context,module:'数据需求合规审核',source:'需求发布后监管记录'});});
  const pricing=readAuditLocal<{strategies:Strategy[];cases:Case[]}>('hbk-pricing-supervision-v2',{strategies:[],cases:[]});
  pricing.strategies.forEach(s=>add(s.id,{time:s.reported,module:'定价机制合规监管',category:'交易日志',node:s.node,actor:s.provider,action:'上报定价策略',object:s.name,result:'已接收',summary:s.basis,source:'节点定价信息',payload:s}));
  pricing.cases.forEach(c=>{const s=pricing.strategies.find(s=>s.id===c.strategyId),p=s?.products.find(p=>p.id===c.productId);history(c.id,c.events,{module:'定价机制合规监管',category:'交易日志',node:s?.node,object:p?.name||c.productId,refs:[c.id],permanent:c.risk!=='正常',source:'定价合理性处置记录'});});
  const delivery=readAuditLocal<{standards:Standard[];logs:Log[]}>('hbk-delivery-workflow-v1',{standards:[],logs:[]});
  delivery.standards.forEach(s=>history(s.id,s.events,{module:'交付履约管控',object:s.name,refs:[s.id],source:'履约标准操作记录'}));
  const reports:ContractReport[]=[];
  delivery.logs.forEach(l=>{const refs=[l.id];const quality=metrics.map(m=>`${m.name}：${l.values[m.key]}${m.unit}`).join('；');add(l.id,{time:l.end,module:'交付履约管控',category:'交易日志',node:l.node,actor:l.provider,action:'上报交付结果',object:l.product,result:failed(l).length?'指标异常':'指标达标',summary:`交付量${l.amount}条；${quality}；异常：${l.errors}`,refs,sensitivity:l.level,permanent:l.level==='核心'||!!failed(l).length,source:'业务节点交付监测记录',payload:l});history(l.id,l.events,{module:'交付履约管控',category:'交易日志',node:l.node,object:l.product,refs,permanent:true,source:'交付监测处置历史'});reports.push({id:l.id,node:l.node,product:l.product,contract:'未上报',order:'未上报',stage:'交付完成',amount:`${l.amount}条`,status:failed(l).length?'质量异常':'交付完成',quality,exception:l.errors,outcome:l.handle,time:l.end,mode:'关键事件上报',refs,extensions:{交易批次:l.batch,关联标准:`${l.standard.name} V${l.standard.version}`}});});
  readAuditLocal<Breach[]>('hbk-delivery-breaches-v1',[]).forEach(b=>history(b.id,b.events,{module:'交付履约管控',category:'交易日志',node:b.node,object:b.product,refs:[b.id,...b.sourceIds],permanent:true,source:'履约违约及节点回执'}));
  readAuditLocal<FeedbackRecord[]>('hbk-delivery-feedback-v2',[]).forEach(f=>{const refs=[f.id,f.order,f.contract,f.deliveryLog,f.nodeTicket].filter(Boolean);history(f.id,f.events,{module:'交付结果反馈',category:'交易日志',node:f.node,object:f.product,refs,permanent:true,source:'交付反馈核验及线索处置'});reports.push({id:f.nodeTicket,node:f.node,product:f.product,contract:f.contract,order:f.order,stage:'结果反馈',amount:`${f.volume}条（合同约定量）`,status:f.state,quality:f.checks.map(c=>`${c.name}：${c.result}`).join('；'),exception:f.violation||f.type,outcome:f.feedback||f.disposalOpinion||f.checkOpinion||'待核验',time:f.events.at(-1)?.time||f.time,mode:'关键事件上报',refs,extensions:{反馈编号:f.id,交付日志编号:f.deliveryLog}});});
  sources.calls.forEach(c=>add(c.id,{time:c.callTime,module:'调用行为审查管理',category:'访问日志',node:'未上报（调用行为记录）',actor:c.callerOrg,action:'调用数据产品',object:c.productName,result:c.interceptResult,summary:`归属地域${c.callerProvince}；风险评分${c.riskScore}；${c.handlingRemark||''}`,ip:c.callIp,permanent:c.riskScore>70,source:'调用行为分析记录',payload:c}));
  readAuditLocal<CallBehaviorRule[]>('hbk-call-rules-v1',[]).forEach(r=>add(`${r.id}-SNAPSHOT`,{time:r.updateTime,module:'调用行为审查管理',object:r.ruleName,action:'留存调用行为规则版本',refs:[r.id],result:r.status,source:'调用行为规则快照',payload:r}));
  const callCases=readAuditLocal<Record<string,{events:Event[]}>>('hbk-call-cases-v1',{});
  Object.entries(callCases).forEach(([id,c])=>history(`${id}-HANDLING`,c.events,{module:'调用行为审查管理',category:'操作日志',object:sources.calls.find(r=>r.id===id)?.productName||id,refs:[id],permanent:true,source:'调用行为风险处置及复核'}));
  reports.unshift({id:'REPORT-DEMO-001',node:'湖北省武汉市业务节点',product:'跨省企业经营状态核验接口',contract:'CONTRACT-DEMO-001',order:'ORDER-DEMO-001',stage:'交付完成',amount:'10000条',status:'交付完成',quality:'可用性99.99%；响应120ms；新鲜度1小时；准确率99.99%；完整性100%；格式规范性100%',exception:'无',outcome:'验收通过',time:'2026-11-03 11:15:00',mode:'每日批量（演示）',refs:['TRACE-DEMO-001','ORDER-DEMO-001','CONTRACT-DEMO-001'],extensions:{行业:'交通运输',业务用途:'企业经营状态核验',数据来源:'全链路关联演示样例'}});
  return {entries,reports};
}
export function traceDemo():AuditEntry[]{
 const stages=[['数据需求真实性核查','操作日志','真实性核查通过','主体、业务场景及支撑材料核验通过'],['数据需求合规审核','操作日志','合规审核通过','授权用途与必要字段审核通过'],['定价机制合规监管','交易日志','价格核查通过','定价依据已核对，按官方清单成交'],['交付履约管控','交易日志','合约签订','节点上报订单、合同及适用履约标准'],['调用行为审查管理','访问日志','调用放行','已授权主体于约定时段调用；频率低于阈值'],['数据用途合规审查','数据日志','用途审查通过','实际用途与合同约定一致'],['数据范围边界管控','数据日志','传输核验通过','传输地域和字段范围符合授权'],['交付履约管控','交易日志','交付完成','实际交付10000条；六项质量指标达标'],['交付结果反馈','交易日志','反馈办结','业务节点上报满意度及验收结果，形式核验通过']];
 return stages.map(([module,category,action,summary],i)=>({id:`AUDIT-DEMO-CHAIN-${i+1}`,time:`2026-11-03 ${String(9+Math.floor(i/3)).padStart(2,'0')}:${String(i%3*15).padStart(2,'0')}:00`,module,category:category as AuditEntry['category'],action,summary,node:'湖北省武汉市业务节点',actor:i===4?'湖北交通数字化运营中心':'节点经办人（演示）',object:'跨省企业经营状态核验接口',result:'通过',refs:['TRACE-DEMO-001','DEMAND-DEMO-001','ORDER-DEMO-001','CONTRACT-DEMO-001'],ip:'192.0.2.10',terminal:'节点连接器（演示）',sensitivity:'内部',permanent:category==='交易日志',source:'全链路关联演示样例',payload:{stage:i+1,summary}}));
}
