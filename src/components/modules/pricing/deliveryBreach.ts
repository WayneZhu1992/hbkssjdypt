import { Log, metrics, failed, now } from './deliveryWorkflow';
import type { DeliveryEvent } from './DeliveryUI';
export type BreachRules={cycles:number;minDrop:number;maxMultiple:number};
export const defaultBreachRules:BreachRules={cycles:3,minDrop:5,maxMultiple:3};
export type Breach={id:string;sourceIds:string[];node:string;provider:string;product:string;type:string;standardName:string;standardId:string;version:number;rules:BreachRules;severity:'轻微违约'|'一般违约'|'严重违约';reason:string;detected:string;evidence:Log[];state:'待处置'|'待下发'|'待节点回执'|'待复核'|'待整改'|'已办结';measure?:string;deadline?:string;deposit?:number;compensation?:number;opinion?:string;dispatchNo?:string;receipt?:string;credit?:string;events:DeliveryEvent[]};
const dateNumber=(time:string)=>Math.floor(Date.parse(time.slice(0,10)+'T00:00:00Z')/86400000);
function code(text:string){let hash=2166136261;for(const char of text)hash=Math.imul(hash^char.charCodeAt(0),16777619);return (hash>>>0).toString(16).toUpperCase().padStart(8,'0');}
export function detectBreaches(logs:Log[]):Breach[]{
 const result:Breach[]=[];const covered=new Set<string>();
 const make=(items:Log[],severity:Breach['severity'],reason:string)=>{const sorted=[...items].sort((a,b)=>a.start.localeCompare(b.start));const l=sorted[sorted.length-1];const id=`BREACH-${l.start.slice(0,10).replaceAll('-','')}-${code(sorted.map(l=>l.id).join('_'))}`;result.push({id,sourceIds:sorted.map(l=>l.id),node:l.node,provider:l.provider,product:l.product,type:l.type,standardName:l.standard.name,standardId:l.standard.id,version:l.standard.version,rules:{...(l.standard.breachRules||defaultBreachRules)},severity,reason,detected:l.end,evidence:structuredClone(sorted),state:'待处置',events:[{time:l.end,action:'识别履约违约',operator:'平台监测',note:reason+'；已登记供给主体信用档案，待监管处置。'}]});sorted.forEach(l=>covered.add(l.id));};
 const severe=(l:Log)=>{const r=l.standard.breachRules||defaultBreachRules;return failed(l).some(m=>m.direction==='min'?l.standard.values[m.key]-l.values[m.key]>=r.minDrop:l.values[m.key]>=l.standard.values[m.key]*r.maxMultiple);};
 const groups=new Map<string,Log[]>();logs.forEach(l=>{const key=[l.node,l.provider,l.product,l.standard.id,l.standard.version].join('|');groups.set(key,[...(groups.get(key)||[]),l]);});
 groups.forEach(items=>{const rules=items[0].standard.breachRules||defaultBreachRules;for(const metric of metrics){const days=new Map<number,Log[]>();items.forEach(l=>{const key=dateNumber(l.start);days.set(key,[...(days.get(key)||[]),l]);});let run:Log[]=[];let previous=-Infinity;const flush=()=>{const count=new Set(run.map(l=>dateNumber(l.start))).size;if(count>=rules.cycles&&!run.some(l=>covered.has(l.id))){make(run,run.some(severe)?'严重违约':'一般违约',`${metric.name}连续${count}个日监测周期不达标，达到连续${rules.cycles}日的违约识别条件`);}run=[];};[...days.entries()].sort((a,b)=>a[0]-b[0]).forEach(([day,dayLogs])=>{if(day!==previous+1)flush();if(dayLogs.every(l=>failed(l).some(m=>m.key===metric.key)))run.push(...dayLogs);else flush();previous=day;});flush();}});
 logs.filter(l=>failed(l).length&&!covered.has(l.id)).forEach(l=>make([l],severe(l)?'严重违约':'轻微违约',`${failed(l).map(m=>m.name).join('、')}未达到约定值${severe(l)?'，达到单次严重偏离阈值':'，登记单次指标违约'}`));
 return result.sort((a,b)=>b.detected.localeCompare(a.detected));
}
export function breachEvent(action:string,note:string):DeliveryEvent{return {time:now(),action,note,operator:'李晨阳'};}
