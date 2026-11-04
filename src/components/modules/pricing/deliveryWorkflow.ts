import type { BreachRules } from './deliveryBreach';
import { DeliveryStandardConfig, DeliveryMonitorRecord } from '../../../types';
export const nodes=['湖北省武汉市业务节点','湖北省宜昌市业务节点','湖北省襄阳市业务节点','湖北省荆州市业务节点'];
export const productTypes=['原始数据','加工数据','分析报告','API服务'];
export const levels=['公开','内部','敏感','核心'];
export const metrics=[{key:'availability',name:'可用性',unit:'%',direction:'min'},{key:'response',name:'接口响应时间',unit:'ms',direction:'max'},{key:'freshness',name:'数据新鲜度',unit:'小时',direction:'max'},{key:'accuracy',name:'字段准确率',unit:'%',direction:'min'},{key:'integrity',name:'数据完整性',unit:'%',direction:'min'},{key:'format',name:'格式规范性',unit:'%',direction:'min'}] as const;
export type MetricKey=typeof metrics[number]['key'];
export type Values=Record<MetricKey,number>;
export type Standard={breachRules?:BreachRules;id:string;name:string;nodes:string[];types:string[];level:string;values:Values;rule:string;remark:string;version:number;state:'草稿'|'待生效'|'生效中'|'已停用';receipts:{node:string;state:'待接收'|'已生效';time:string}[];published?:string;updated:string;events:{time:string;action:string;note:string}[]};
export type Log={id:string;batch:string;node:string;provider:string;consumer:string;product:string;type:string;level:string;start:string;end:string;amount:number;updated:string;values:Values;standard:{breachRules?:BreachRules;id:string;name:string;version:number;values:Values};errors:string;handle:string;events:{time:string;action:string;note:string}[]};
export const now=()=>new Date().toLocaleString('sv-SE');
export const stamp=(d:Date)=>d.toLocaleString('sv-SE');
export function preset(type:string,level:string):Values {const risk=levels.indexOf(level);return {availability:[99,99.5,99.9,99.99][risk],response:(type==='API服务'?1000:10000)/(risk+1),freshness:[72,48,24,6][risk],accuracy:[98,99,99.5,99.9][risk],integrity:[98,99,99.5,100][risk],format:100};}
export function metricPass(log:Log,key:MetricKey){const m=metrics.find(m=>m.key===key)!;return m.direction==='min'?log.values[key]>=log.standard.values[key]:log.values[key]<=log.standard.values[key];}
export function failed(log:Log){return metrics.filter(m=>!metricPass(log,m.key));}
export function seed(legacy:DeliveryStandardConfig[],records:DeliveryMonitorRecord[]){
 const standards:Standard[]=productTypes.map((type,i)=>{const old=legacy.find(s=>(s.productType==='数据报告'?'分析报告':s.productType)===type);const level=type==='API服务'?'核心':type==='原始数据'?'公开':'敏感';const established=new Date();established.setDate(established.getDate()-15);established.setHours(9,0,0,0);const time=stamp(established);return {id:old?.id||'STD-REPORT-05',name:`${type}${level}级交付履约标准`,nodes:[...nodes],types:[type],level,values:preset(type,level),rule:'任一核心指标未达到合同附件约定值，标记异常并登记核查；复核后记录处置结果。',remark:'演示标准，供业务节点公示及交易合同附件引用。',version:1,state:'生效中',receipts:nodes.map(node=>({node,state:'已生效',time})),published:time,updated:time,events:[{time,action:'节点生效',note:'初始化演示标准，四个业务节点已确认生效'}]};});
 const logs:Log[]=Array.from({length:20},(_,i)=>{const s=standards[i%4],date=new Date();date.setDate(date.getDate()-Math.floor(i/2));date.setHours(9+i%8,10,0,0);const val={...s.values,response:Math.round(s.values.response*.7),freshness:Number((s.values.freshness*.6).toFixed(2)),accuracy:100,integrity:100};if(i%3===1)val.response=Math.round(s.values.response*1.8);if(i%5===2)val.accuracy=92;if(i%7===3)val.format=95;if(i%8===4)val.availability=90;if(i%9===5)val.freshness=s.values.freshness*2;if(i%10===6)val.integrity=90;const original=records[i%records.length];return {id:`DELIVERY-DEMO-${i+1}`,batch:`BATCH-${stamp(date).slice(0,10).replaceAll('-','')}-${i%2+1}`,node:nodes[i%4],provider:original?.providerOrg||'湖北数联数据服务有限公司',consumer:original?.consumerOrg||'跨省数据应用服务中心',product:`${['企业经营基础数据','跨省物流轨迹加工数据','产业运行分析报告','跨省企业经营状态核验接口'][i%4]}`,type:s.types[0],level:s.level,start:stamp(date),end:stamp(new Date(+date+120000)),amount:1000+i*250,updated:stamp(new Date(+date-val.freshness*3600000)),values:val,standard:{id:s.id,name:s.name,version:s.version,values:{...s.values}},errors:val.response>s.values.response?'接口响应超时':val.accuracy<99?'字段校验异常':val.format<100?'格式校验异常':'无',handle:i%3===1?'待处理':'未处置',events:[]};});return {standards,logs};
}
export function download(name:string,content:string,type='text/plain'){const url=URL.createObjectURL(new Blob(['\ufeff'+content],{type:`${type};charset=utf-8`}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export function csv(rows:(string|number)[][]){return rows.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n');}

// Three historical daily reports illustrate a sustained breach without changing existing records.
export function withContinuousReports(data:{standards:Standard[];logs:Log[]}){
 if(data.logs.some(l=>l.id==='DELIVERY-DEMO-CONTINUOUS-1'))return data;
 const source=data.logs.find(l=>l.type==='加工数据');if(!source)return data;
 const extra:Log[]=Array.from({length:3},(_,i)=>{const date=new Date();date.setDate(date.getDate()-12+i);date.setHours(10,0,0,0);const values={...source.standard.values,response:source.standard.values.response*.7,freshness:source.standard.values.freshness*2,accuracy:100,integrity:100,format:100};return {...structuredClone(source),id:`DELIVERY-DEMO-CONTINUOUS-${i+1}`,batch:`BATCH-CONTINUOUS-${i+1}`,product:'企业经营数据每日交付产品',start:stamp(date),end:stamp(new Date(+date+120000)),updated:stamp(new Date(+date-values.freshness*3600000)),values,amount:3000,errors:'数据更新延迟',handle:'未处置',events:[]};});
 return {...data,logs:[...data.logs,...extra]};
}
