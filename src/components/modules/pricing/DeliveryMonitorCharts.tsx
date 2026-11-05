import React, { useState } from 'react';
import { Log, failed, metricPass, metrics } from './deliveryWorkflow';
import './delivery-monitor.css';

function ChartCard({title,caption,children}:{title:string;caption:string;children:React.ReactNode}) {
  return <section className="delivery-chart-card"><h3 className="text-body font-semibold text-emphasis">{title}</h3><p className="text-caption text-muted mt-1 mb-4">{caption}</p>{children}</section>;
}
function rate(logs:Log[]) {return logs.length?logs.filter(l=>!failed(l).length).length/logs.length*100:0;}
type SeriesPoint={label:string;value:number;detail:string};
function TimelineChart({points,unit,kind='line'}:{points:SeriesPoint[];unit:string;kind?:'line'|'bar'}) {
  const width=Math.max(480,points.length*70),height=240,left=58,top=20,bottom=54;
  const maximum=Math.max(1,...points.map(p=>p.value));
  const ceiling=Math.ceil(maximum/4)*4;
  const chartHeight=height-top-bottom,plotWidth=width-left-22;
  const x=(i:number)=>left+(i+.5)*plotWidth/points.length;
  const y=(value:number)=>top+(1-value/ceiling)*chartHeight;
  return <div className="delivery-trend-scroll"><svg viewBox={`0 0 ${width} ${height}`} style={{minWidth:width,width:'100%',height}} role="img" aria-label={`${kind==='bar'?'柱状图':'折线图'}，单位${unit}，共${points.length}个统计周期`}>
    <title>按所选周期统计，单位：{unit}</title>
    {[0,1,2,3,4].map(i=>{const value=ceiling*i/4;return <g key={i}><line x1={left} x2={width-22} y1={y(value)} y2={y(value)} stroke="var(--color-divider)"/><text x={left-8} y={y(value)+4} textAnchor="end" fill="var(--color-text-secondary)" fontSize="12">{value>=10000?`${Number((value/10000).toFixed(1))}万`:Number(value.toFixed(1))}</text></g>;})}
    {kind==='line'&&<polyline fill="none" stroke="var(--color-primary)" strokeWidth="2.5" points={points.map((p,i)=>`${x(i)},${y(p.value)}`).join(' ')}/>}
    {points.map((p,i)=><g key={p.label}>{kind==='bar'?<rect x={x(i)-Math.min(28,plotWidth/points.length*.55)/2} y={y(p.value)} width={Math.min(28,plotWidth/points.length*.55)} height={Math.max(0,top+chartHeight-y(p.value))} rx="3" fill="var(--color-primary)" tabIndex={0} aria-label={p.detail}><title>{p.detail}</title></rect>:<circle cx={x(i)} cy={y(p.value)} r="5" fill="var(--color-primary)" stroke="white" strokeWidth="2" tabIndex={0} aria-label={p.detail}><title>{p.detail}</title></circle>}<text x={x(i)} y={height-27} textAnchor="middle" fill="var(--color-text-secondary)" fontSize="12">{p.label.replace('当周','').slice(5)}</text><text x={x(i)} y={height-12} textAnchor="middle" fill="var(--color-text-secondary)" fontSize="12">{p.label.slice(0,4)}{p.label.endsWith('当周')?'当周':''}</text></g>)}
  </svg></div>;
}
export function DeliveryMonitorCharts({logs,cycle,dimension,periodKey}:{logs:Log[];cycle:string;dimension:string;periodKey:(time:string,cycle:string)=>string}) {
  const [comparisonPage,setComparisonPage]=useState(1);
  const [timing,setTiming]=useState('response');
  if(!logs.length)return <div className="py-12 text-center text-body text-muted border border-separator rounded">当前筛选范围暂无交付数据，请调整筛选条件。</div>;
  const timeGroups=new Map<string,Log[]>();const dimensionGroups=new Map<string,Log[]>();
  logs.forEach(l=>{const period=periodKey(l.start,cycle);timeGroups.set(period,[...(timeGroups.get(period)||[]),l]);const name=dimension==='供给主体'?l.provider:dimension==='产品类型'?l.type:dimension==='业务节点'?l.node:dimension==='数据产品'?l.product:l.batch;dimensionGroups.set(name,[...(dimensionGroups.get(name)||[]),l]);});
  const timeline=[...timeGroups.entries()].sort(([a],[b])=>a.localeCompare(b));
  const comparisons=[...dimensionGroups.entries()].sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0]));
  const pages=Math.ceil(comparisons.length/5);const page=Math.min(comparisonPage,pages);const visible=comparisons.slice((page-1)*5,page*5);
  const passed=logs.filter(l=>!failed(l).length).length;const percent=rate(logs);const circumference=2*Math.PI*62;
  const width=Math.max(480,timeline.length*70);const height=240;const left=48,right=22,top=20,bottom=54;const plotWidth=width-left-right;const plotHeight=height-top-bottom;
  const point=(index:number,value:number)=>({x:left+(timeline.length===1?plotWidth/2:index*plotWidth/(timeline.length-1)),y:top+(100-value)/100*plotHeight});
  const timingName=timing==='response'?'平均接口响应时长':timing==='duration'?'平均交付耗时':'平均数据更新间隔';
  const timingUnit=timing==='response'?'ms':timing==='duration'?'秒':'小时';
  const timingValue=(l:Log)=>timing==='response'?l.values.response:timing==='freshness'?l.values.freshness:Math.max(0,(new Date(l.end.replace(' ','T')).getTime()-new Date(l.start.replace(' ','T')).getTime())/1000);
  const anomalies=metrics.map(m=>({name:m.name,value:logs.filter(l=>!metricPass(l,m.key)).length}));
  const errorCounts=new Map<string,number>();logs.forEach(l=>{if(l.errors&&l.errors!=='无')errorCounts.set(l.errors,(errorCounts.get(l.errors)||0)+1);});
  const countBars=(items:{name:string;value:number}[],unit:string)=>{const max=Math.max(1,...items.map(i=>i.value));return <div className="space-y-4">{items.map(item=><div key={item.name}><div className="flex justify-between gap-3 text-caption mb-1.5"><span className="truncate" title={item.name}>{item.name}</span><strong className="shrink-0 font-semibold">{item.value}{unit}</strong></div><div className="delivery-chart-track" role="img" aria-label={`${item.name}：${item.value}${unit}`} title={`${item.name}：${item.value}${unit}`}><div style={{width:`${item.value/max*100}%`,background:'var(--color-primary)'}}/></div></div>)}</div>;};
  return <div className="delivery-chart-grid">
    <ChartCard title="履约达标率趋势" caption={`按${cycle}汇总，展示六项指标全部达标的交付比例；悬停数据点查看明细。`}>
      <div className="delivery-trend-scroll"><svg role="img" aria-label={`按${cycle}履约达标率趋势，共${timeline.length}个统计周期`} viewBox={`0 0 ${width} ${height}`} style={{minWidth:width,width:'100%',height:240}}>
        <title>履约达标率趋势，纵轴为百分比，横轴为统计周期</title>
        {[0,25,50,75,100].map(v=>{const y=point(0,v).y;return <g key={v}><line x1={left} x2={width-right} y1={y} y2={y} stroke="var(--color-divider)"/><text x={left-8} y={y+4} textAnchor="end" fill="var(--color-text-secondary)" fontSize="12">{v}%</text></g>;})}
        <polyline fill="none" stroke="var(--color-primary)" strokeWidth="2.5" points={timeline.map(([,items],i)=>{const p=point(i,rate(items));return `${p.x},${p.y}`;}).join(' ')}/>
        {timeline.map(([period,items],i)=>{const p=point(i,rate(items));const label=`${period}：${items.length}笔交付，${items.filter(l=>!failed(l).length).length}笔达标，履约率${rate(items).toFixed(1)}%`;return <g key={period}><circle cx={p.x} cy={p.y} r="5" fill="var(--color-primary)" stroke="white" strokeWidth="2" tabIndex={0} aria-label={label}><title>{label}</title></circle><text x={p.x} y={height-27} textAnchor="middle" fill="var(--color-text-secondary)" fontSize="12">{period.replace('当周','').slice(5)}</text><text x={p.x} y={height-12} textAnchor="middle" fill="var(--color-text-secondary)" fontSize="12">{period.slice(0,4)}{cycle==='周'?'当周':''}</text></g>;})}
      </svg></div>
    </ChartCard>
    <ChartCard title="交付结果分布" caption="按交付笔数展示达标与异常占比。">
      <div className="delivery-donut-content"><svg viewBox="0 0 180 180" role="img" aria-label={`达标${passed}笔，异常${logs.length-passed}笔，达标率${percent.toFixed(1)}%`} className="delivery-donut"><title>达标{passed}笔，异常{logs.length-passed}笔</title><circle cx="90" cy="90" r="62" fill="none" stroke="var(--color-error)" strokeWidth="20"/><circle cx="90" cy="90" r="62" fill="none" stroke="var(--color-success)" strokeWidth="20" strokeDasharray={`${circumference*percent/100} ${circumference}`} transform="rotate(-90 90 90)"/><text x="90" y="88" textAnchor="middle" fontSize="24" fontWeight="600" fill="var(--color-text-strong)">{percent.toFixed(1)}%</text><text x="90" y="111" textAnchor="middle" fontSize="12" fill="var(--color-text-secondary)">履约达标率</text></svg><div className="space-y-4 text-body"><p><span className="delivery-legend-dot" style={{background:'var(--color-success)'}}/>达标 <strong>{passed}</strong> 笔</p><p><span className="delivery-legend-dot" style={{background:'var(--color-error)'}}/>异常 <strong>{logs.length-passed}</strong> 笔</p><p className="text-muted">合计 {logs.length} 笔交付</p></div></div>
    </ChartCard>
    <ChartCard title="六项核心指标达标率" caption="各指标分别与本次交付约定的履约标准对标。">
      <div className="delivery-metric-bars">{metrics.map(m=>{const count=logs.filter(l=>metricPass(l,m.key)).length;const value=count/logs.length*100;return <div key={m.key} className="delivery-metric-row"><span>{m.name}</span><div className="delivery-chart-track" role="img" aria-label={`${m.name}达标率${value.toFixed(1)}%，达标${count}笔，共${logs.length}笔`} title={`${m.name}：${count}/${logs.length}笔达标（${value.toFixed(1)}%）`}><div style={{width:`${value}%`,background:'var(--color-primary)'}}/></div><strong>{value.toFixed(1)}%</strong></div>;})}<div className="delivery-metric-axis"><span>0%</span><span>50%</span><span>100%</span></div></div>
    </ChartCard>
    <ChartCard title={`${dimension}交付情况对比`} caption={`按${dimension}汇总交付量，以堆叠条形图区分达标与异常笔数。`}>
      <div className="text-caption text-copy flex gap-4 mb-4"><span><span className="delivery-legend-dot" style={{background:'var(--color-success)'}}/>达标</span><span><span className="delivery-legend-dot" style={{background:'var(--color-error)'}}/>异常</span></div>
      <div className="space-y-4">{visible.map(([name,items])=>{const good=items.filter(l=>!failed(l).length).length;const max=Math.max(...comparisons.map(([,g])=>g.length));return <div key={name}><div className="flex justify-between gap-3 text-caption mb-1.5"><span className="truncate" title={name}>{name}</span><span className="shrink-0 text-copy">{items.length}笔 · 达标{rate(items).toFixed(1)}%</span></div><div className="delivery-chart-track" role="img" aria-label={`${name}：达标${good}笔，异常${items.length-good}笔`} title={`${name}：达标${good}笔，异常${items.length-good}笔`}><div style={{display:'flex',width:`${items.length/max*100}%`}}><span style={{width:`${good/items.length*100}%`,background:'var(--color-success)'}}/><span style={{width:`${(items.length-good)/items.length*100}%`,background:'var(--color-error)'}}/></div></div></div>;})}</div>
      {pages>1&&<div className="flex justify-end items-center gap-3 text-caption mt-4"><button className="btn-text" disabled={page===1} onClick={()=>setComparisonPage(page-1)}>上一组</button><span>{page}/{pages}</span><button className="btn-text" disabled={page===pages} onClick={()=>setComparisonPage(page+1)}>下一组</button></div>}
    </ChartCard>
    <ChartCard title="实际交付数据量趋势" caption={`按${cycle}累计实际交付数据量（条），悬停查看交付笔数与数据量。`}>
      <TimelineChart unit="条" kind="bar" points={timeline.map(([label,items])=>{const value=items.reduce((sum,l)=>sum+l.amount,0);return {label,value,detail:`${label}：${items.length}笔交付，实际交付${value.toLocaleString()}条`};})}/>
    </ChartCard>
    <ChartCard title="交付时效与数据新鲜度" caption={`按${cycle}展示平均值；数据更新间隔越短，数据越新鲜。`}>
      <div className="flex items-center justify-between gap-3 mb-3 text-caption"><select aria-label="交付时效统计指标" className="ui-control h-8 border border-outline rounded px-3 text-body bg-white" value={timing} onChange={e=>setTiming(e.target.value)}><option value="response">平均接口响应时长</option><option value="duration">平均交付耗时</option><option value="freshness">平均数据更新间隔</option></select><span className="shrink-0 text-muted">单位：{timingUnit}</span></div>
      <TimelineChart unit={timingUnit} points={timeline.map(([label,items])=>{const value=items.reduce((sum,l)=>sum+timingValue(l),0)/items.length;return {label,value,detail:`${label}：${timingName}${Number(value.toFixed(2))}${timingUnit}，共${items.length}笔交付`};})}/>
    </ChartCard>
    <ChartCard title="异常指标分布" caption="按未达标指标统计交付笔数；一笔交付可能涉及多项异常。">{countBars(anomalies,'笔')}</ChartCard>
    <ChartCard title="错误日志分布" caption="汇总业务节点上报的错误日志；未上报错误的交付不计入。">{errorCounts.size?countBars([...errorCounts].map(([name,value])=>({name,value})),'笔'):<p className="py-12 text-center text-body text-muted">当前筛选范围暂无错误日志</p>}</ChartCard>
  </div>;
}
