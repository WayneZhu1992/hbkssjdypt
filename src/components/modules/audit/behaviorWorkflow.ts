import type { CallBehaviorRecord } from '../../../types';
// Demonstrate medium-risk verification without resetting any locally processed records.
export function withBehaviorExamples(records:CallBehaviorRecord[]):CallBehaviorRecord[]{
 const examples:CallBehaviorRecord[]=[
  {id:'REC-CALL-DEMO-905',callTime:'2026-11-03 15:25:00',callerOrg:'湖北交通数字化运营中心（演示）',callerProvince:'湖北省',productName:'省际干线高风险物流车次轨迹',callIp:'192.0.2.25',currentRate:320,limitRate:300,baselineDeviation:32,riskScore:55,interceptResult:'二次身份核验',handlingRemark:'节点上报：频次轻度超限，需进行二次身份核验；统计窗口为每分钟。'},
  {id:'REC-CALL-DEMO-906',callTime:'2026-11-03 16:10:00',callerOrg:'湖北企业数据协同服务中心（演示）',callerProvince:'湖北省',productName:'跨省企业纳税评级及社保参保',callIp:'192.0.2.26',currentRate:145,limitRate:120,baselineDeviation:45,riskScore:62,interceptResult:'二次身份核验',handlingRemark:'节点上报：调用频次与历史基线偏离，等待身份验证回执；统计窗口为每分钟。'}
 ];
 const existing=new Set(records.map(r=>r.id));return [...records,...examples.filter(r=>!existing.has(r.id))];
}
