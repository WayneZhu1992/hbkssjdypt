import { DemandAuditItem } from '../../../types';
import { DemandRecord, makeRecord, timestamp } from './demandWorkflow';
import { INITIAL_DEMANDS } from '../../../mock/initialData';

export type ReviewRule = { id: string; dimension: '法律法规' | '平台规范' | '内容安全'; keyword: string; basis: string; advice: string; enabled: boolean };
export type Finding = { dimension: string; result: '通过' | '需复核' | '不通过'; content: string; basis: string; advice: string };
export type ReviewReport = { time: string; findings: Finding[]; version: string };
export type ReviewProgress = { report?: ReviewReport; comment: string; legal: string; security: string; events: {time:string;action:string;note:string}[]; status?: '审核通过' | '审核驳回'; reminder?: number; ruleVersion?: string };
export const initialRules: ReviewRule[] = [
  {id:'law-1',dimension:'法律法规',keyword:'国家秘密',basis:'《数据安全法》：涉及国家秘密的数据应依法管理',advice:'移除涉密数据需求，补充合法数据来源与授权证明',enabled:true},
  {id:'law-2',dimension:'法律法规',keyword:'未经授权',basis:'《个人信息保护法》：处理个人信息应具备合法基础',advice:'说明合法处理依据，提供授权证明并缩减字段范围',enabled:true},
  {id:'law-3',dimension:'法律法规',keyword:'商业秘密',basis:'《数据安全法》及商业秘密保护要求',advice:'补充权利人授权与用途证明，不得超范围获取商业秘密',enabled:true},
  {id:'law-4',dimension:'法律法规',keyword:'倒卖',basis:'《数据安全法》：不得非法买卖数据',advice:'移除非法买卖用途并重新申报合法业务目的',enabled:true},
  {id:'content-1',dimension:'内容安全',keyword:'暴力',basis:'平台内容安全规范',advice:'核实上下文并清理不当内容',enabled:true},
  {id:'content-2',dimension:'内容安全',keyword:'色情',basis:'平台内容安全规范',advice:'移除违法不当表述',enabled:true},
  {id:'content-3',dimension:'内容安全',keyword:'歧视',basis:'平台内容安全规范',advice:'修改歧视性表述并明确合法业务场景',enabled:true},
  {id:'platform-1',dimension:'平台规范',keyword:'用途待定',basis:'需求发布规范：用途应清晰且可量化',advice:'明确业务场景、字段用途与预期效果',enabled:true}
];
export function reviewRoute(level: string) {
  if(level==='公开数据')return {name:'系统自动审核',hours:24,joint:false,auto:true};
  if(level==='内部数据')return {name:'初级审核人员人工审核',hours:24,joint:false,auto:false};
  return {name:'合规部门与安全部门联合审核',hours:72,joint:true,auto:false};
}
export function remainingHours(item: DemandAuditItem) {return item.remainingHours;}
export function ruleVersion(rules: ReviewRule[]) { return JSON.stringify(rules); }
export function runReview(item: DemandAuditItem, record: DemandRecord | undefined, rules: ReviewRule[]): ReviewReport {
  const text=[item.title,item.businessScenario,...item.dataFields,record?.background,record?.goal,record?.functions].filter(Boolean).join('；');
  const findings:Finding[]=[];
  const missing=[!item.title && '需求标题',!item.businessScenario && '业务用途',!item.dataFields.length && '数据字段',!item.demandOrg && '需求主体',!item.timeRequirement && '交付要求',!item.securityLevel && '安全等级',record && !record.budget && '预算区间'].filter(Boolean);
  findings.push({dimension:'平台规范',result:missing.length?'不通过':'通过',content:missing.length?`必填信息缺失：${missing.join('、')}`:'需求标题、主体、业务用途、数据字段、预算与交付要求已完成完整性检查',basis:'平台标准需求字段模板',advice:missing.length?'补齐缺失信息后重新上报':'保持需求内容与节点上报版本一致'});
  if(record){
    const formatIssues=[record.deliveryDate && (!/^\d{4}-\d{2}-\d{2}$/.test(record.deliveryDate)||Number.isNaN(Date.parse(record.deliveryDate))) ? '期望交付时间格式错误' : '',record.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email) ? '联系邮箱格式错误' : ''].filter(Boolean);
    if(formatIssues.length)findings.push({dimension:'平台规范',result:'不通过',content:formatIssues.join('；'),basis:'需求发布格式规范',advice:'更正日期或联系方式后重新上报'});
  }
  if(item.businessScenario.trim().length<8)findings.push({dimension:'平台规范',result:'不通过',content:'业务用途描述过短，无法明确业务场景',basis:'需求用途清晰度规范',advice:'补充实际业务流程、具体用途及字段使用说明'});
  for(const rule of rules.filter(r=>r.enabled))if(text.includes(rule.keyword))findings.push({dimension:rule.dimension,result:rule.dimension==='法律法规'?'不通过':'需复核',content:`命中“${rule.keyword}”：${text.slice(Math.max(0,text.indexOf(rule.keyword)-20),text.indexOf(rule.keyword)+50)}`,basis:rule.basis,advice:rule.advice});
  if(!findings.some(f=>f.dimension==='法律法规'))findings.push({dimension:'法律法规',result:reviewRoute(item.securityLevel).joint?'需复核':'通过',content:reviewRoute(item.securityLevel).joint?'涉及敏感或核心范围，需复核授权、最小必要性及合法用途':'当前规则未命中涉密、非法获取或违规用途风险',basis:'《数据安全法》《个人信息保护法》及平台授权范围',advice:reviewRoute(item.securityLevel).joint?'由合规部门与安全部门分别复核合法依据、字段范围与安全措施':'按授权范围使用，不得扩大用途'});
  if(!findings.some(f=>f.dimension==='内容安全'))findings.push({dimension:'内容安全',result:'通过',content:'当前敏感词规则未命中不当表述',basis:'平台内容安全规范及当前启用词库',advice:'发布内容应客观、明确，不包含不当表述'});
  return {time:timestamp(),findings,version:ruleVersion(rules)};
}
export function createReviewDemos(): {items:DemandAuditItem[];records:DemandRecord[]} {
  const definitions=[
    {id:'COMPLIANCE-DEMO-01',title:'跨省公开气象观测数据统计需求',purpose:'使用公开气象观测指标进行区域降水统计分析',fields:['观测日期','地区编码','日降水量'],level:'公开数据',age:2},
    {id:'COMPLIANCE-DEMO-02',title:'跨省船舶电子证照有效性核验需求',purpose:'对已授权船员电子证照进行有效性核验，返回核验结果',fields:['证照编号','有效期','核验状态'],level:'内部数据',age:26},
    {id:'COMPLIANCE-DEMO-03',title:'跨省异地就医结算信息核验需求',purpose:'在患者授权下核验异地就医结算资格，不提供原始病历',fields:['授权凭证编号','医保参保状态','结算资格'],level:'重要数据',age:77},
    {id:'COMPLIANCE-DEMO-04',title:'跨省个人信息商业分析需求（风险示例）',purpose:'获取未经授权的个人敏感信息用于商业分析',fields:['身份证号码','个人消费记录'],level:'核心数据',age:5}
  ];
  const records=definitions.map((d,i)=>{
    const time=new Date(Date.now()-d.age*3600000).toLocaleString('sv-SE');
    const r=makeRecord({...INITIAL_DEMANDS[i],id:d.id,demandNo:`REQ-DEMO-20261030-00${i+1}`,title:d.title,sourceProvince:['湖北省','江苏省','浙江省','四川省'][i],demandOrg:['湖北省气象服务中心（演示）','江苏省交通运输证照核验中心（演示）','浙江省医保结算服务中心（演示）','四川省示例数据分析企业（演示）'][i],businessScenario:d.purpose,dataFields:d.fields,securityLevel:d.level as DemandAuditItem['securityLevel'],createTime:time},i);
    return {...r,truthStatus:'核查通过' as const,complianceStatus:'待审核' as const,checks:r.checks.map(c=>({...c,result:'通过' as const,evidence:'演示数据：前序真实性核查已完成；内容合法性留待合规审核'})),events:[...r.events,{time,action:'核查通过',note:'演示前序核查：主体与业务需求真实，已流转合规审核；不代表需求内容已合规'}]};
  });
  const items:DemandAuditItem[]=records.map((r,i)=>({...r,truthCheckResult:{businessRegistry:'核验一致',creditStatus:'良好',businessLogicCheck:'通过'},sensitiveWordHits:i===3?['未经授权']:[],auditLevel:reviewRoute(r.securityLevel).auto?'系统自动审核':r.securityLevel==='内部数据'?'数据源与管理员人工审核':'跨部门监管联合会审',auditTimeLimitHours:reviewRoute(r.securityLevel).hours,remainingHours:reviewRoute(r.securityLevel).hours-definitions[i].age}));
  return {items,records};
}
