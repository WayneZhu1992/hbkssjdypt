import { useEffect, useState } from 'react';
import { DataDemand, DemandAuditItem } from '../../../types';
import { INITIAL_DEMANDS } from '../../../mock/initialData';

export type TruthStatus = '待核查' | '核查中' | '待补正' | '核查通过' | '核查不通过';
export const CHECK_NAMES = ['需求材料完整性', '主体登记与存续状态', '历史信用记录', '业务逻辑与场景支撑', '历史需求一致性'] as const;
export type Check = { name: string; result: '待核验' | '通过' | '存疑'; evidence: string };
export type Extension = { nodes?: string[]; key: string; type: '文本' | '数字' | '日期' | '枚举'; required: boolean; rule: string; searchable: boolean };
export type DemandRecord = DataDemand & {
  sourceNode: string; reportMode: '实时上报' | '批量导入'; reportId: string; revision: number;
  applicationScope: string; industry: string; usePeriod: string; dataSource: string;
  deliveryType: string; deliveryDate: string; budget: string; background: string; goal: string; functions: string;
  expectedEffect: string; expectedDataType: string; contact: string; phone: string; email: string;
  attachments: string[]; contactConsent: boolean; truthStatus: TruthStatus; checks: Check[]; events: { time: string; action: string; note: string }[];
  complianceStatus: '未流转' | '待审核' | '审核通过' | '审核驳回';
};
export const timestamp = () => new Date().toLocaleString('sv-SE');
export const emptyChecks = (): Check[] => CHECK_NAMES.map(name => ({name, result: '待核验', evidence: ''}));
export function makeRecord(d: DataDemand, index = 0): DemandRecord {
  return {...d, publishStatus: '已发布待审核', sourceNode: `${d.sourceProvince}业务节点`, reportMode: '实时上报', reportId: `NODE-${d.id}`, revision: 1,
    applicationScope: '跨省业务协同', industry: ['汽车服务','生态环境','交通运输','政务服务'][index % 4],
    usePeriod: `${d.createTime.slice(0,10)} 至 ${d.expireTime.slice(0,10)}`, dataSource: `${d.targetProvince}授权数据资源`,
    deliveryType: '接口服务', deliveryDate: '2026-12-01', budget: '固定预算：50,000–100,000元',
    background: d.businessScenario, goal: `支撑${d.title}`, functions: `按授权范围核验${d.dataFields.join('、')}，返回核验结果`,
    expectedEffect: '提高跨省业务协同效率', expectedDataType: '结构化核验数据', contact: '节点经办人（演示）', phone: '138****0000', email: 'demo@example.com',
    attachments: ['需求说明书.pdf', '业务流程与授权支撑材料.pdf'], contactConsent: true, truthStatus: '待核查', checks: emptyChecks(),
    complianceStatus: '未流转', events: [{time: d.createTime, action: '节点需求上报', note: `来自${d.sourceProvince}业务节点，等待真实性核查（演示数据）`}]
  };
}
export function historySignals(record: DemandRecord, records: DemandRecord[]) {
  const previous = records.filter(r => r.id !== record.id && r.demandOrg === record.demandOrg);
  const signals: string[] = [];
  if (record.revision >= 3) signals.push(`该需求已重报${record.revision}个版本，需核实频繁变更原因`);
  if (previous.some(r => r.businessScenario !== record.businessScenario)) signals.push('同主体历史用途存在差异，需核实是否矛盾或属于不同业务');
  if (previous.some(r => r.dataFields.some(x => !record.dataFields.includes(x)) || record.dataFields.some(x => !r.dataFields.includes(x)))) signals.push('同主体历史需求的数据字段范围存在变化，需复核必要性');
  if (previous.some(r => r.title === record.title)) signals.push('发现同主体同名需求，需排查重复上报');
  return signals;
}
const storageKey = 'hbk-demand-workflow-v1';
export function useDemandWorkflow() {
  const [records, setRecords] = useState<DemandRecord[]>(() => {
    try { const saved = JSON.parse(localStorage.getItem(storageKey) || 'null'); if (Array.isArray(saved) && saved.length && saved.every(x => Array.isArray(x.checks) && Array.isArray(x.events))) return saved; } catch {}
    return INITIAL_DEMANDS.map(makeRecord);
  });
  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(records)); } catch {} }, [records]);
  const queue: DemandAuditItem[] = records.filter(r => r.truthStatus === '核查通过' && r.complianceStatus === '待审核').map(r => ({...r,
    truthCheckResult: {businessRegistry:'核验一致', creditStatus:'良好', businessLogicCheck:'通过'}, sensitiveWordHits: ['倒卖','规避监管','未经授权','出境'].filter(word => [r.title,r.businessScenario,r.background,r.functions].join(' ').includes(word)),
    auditLevel: r.securityLevel === '核心数据' ? '跨部门监管联合会审' : r.securityLevel === '重要数据' ? '数据源与管理员人工审核' : '系统自动审核',
    auditTimeLimitHours: r.securityLevel === '核心数据' ? 72 : 24, remainingHours: (r.securityLevel === '核心数据' ? 72 : 24) - Math.floor((Date.now() - new Date([...r.events].reverse().find(e => e.action === '核查通过')?.time || timestamp()).getTime()) / 3600000)
  }));
  const decideCompliance = (id: string, pass: boolean, note: string) => setRecords(rows => rows.map(r => r.id === id && r.truthStatus === '核查通过' && r.complianceStatus === '待审核' ? {...r, complianceStatus: pass ? '审核通过' : '审核驳回', publishStatus: pass ? '已通过' : '已驳回', events: [...r.events,{time:timestamp(),action: pass ? '合规审核通过' : '合规审核驳回',note}]} : r));
  return {records,setRecords,queue,decideCompliance};
}
export const STANDARD_FIELDS = [
  ['title','需求名称 / 需求标题','文本','必填'],['applicationScope','应用范围','文本','必填'],['industry','行业分类','文本','必填'],
  ['businessScenario','使用目的 / 预期业务用途','文本','必填'],['usePeriod','使用期限','文本','必填'],['dataSource','数据来源','文本','必填'],
  ['deliveryType','期望交付形式','文本','必填'],['deliveryDate','期望交付时间','日期','必填'],['budget','需求预算 / 预算区间','文本','必填'],
  ['background','需求背景描述场景 / 详细描述','文本','必填'],['goal','需求目标描述','文本','必填'],['functions','功能描述','文本','必填'],
  ['expectedEffect','预期效果','文本','选填'],['expectedVolume','预计使用频率','文本','选填'],['attachments','附件','文本数组','选填'],
  ['demandOrg','需求主体名称','文本','必填'],['contact','联系人','文本','必填'],['phone','联系电话','文本','必填'],['email','联系邮箱','文本','选填'],
  ['expectedDataType','期望数据类型','文本','必填'],['dataFields','期望数据字段','文本数组','必填'],['securityLevel','数据安全等级','枚举','必填'],
  ['contactConsent','同意通过所填联系方式咨询联络','布尔','选填'],
  ['sourceNode','上报业务节点','文本','必填'],['reportId','节点上报流水号','文本','必填']
];
export function missingFields(r: DemandRecord, extensions: Extension[]) {
  const missing = STANDARD_FIELDS.filter(([key,,,required]) => required === '必填' && (!(r as any)[key] || (Array.isArray((r as any)[key]) && !(r as any)[key].length))).map(([,name]) => name);
  for (const field of extensions.filter(x => !x.nodes || x.nodes.includes(r.sourceNode))) {
    const value = r.customFields?.find(x => x.key === field.key)?.value || '';
    if (field.required && !value) missing.push(field.key);
    if (value && ((field.type === '数字' && !Number.isFinite(Number(value))) || (field.type === '日期' && !/^\d{4}-\d{2}-\d{2}$/.test(value)) || (field.type === '枚举' && !field.rule.split('、').includes(value)) || (field.type === '文本' && field.rule && value.length > Number(field.rule)))) missing.push(`${field.key}格式不符合规则`);
  }
  if (!['公开数据','内部数据','重要数据','核心数据'].includes(r.securityLevel)) missing.push('有效数据安全等级');
  if (r.deliveryDate && !/^\d{4}-\d{2}-\d{2}$/.test(r.deliveryDate)) missing.push('有效期望交付日期');
  return missing;
}
