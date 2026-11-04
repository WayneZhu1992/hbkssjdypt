import { PriceComplianceLog } from '../../../types';
export const nowText=()=>new Date().toLocaleString('sv-SE');
export const dateAfter=(days:number)=>{const d=new Date();d.setDate(d.getDate()+days);return d.toLocaleDateString('sv-SE');};
export const money=(n:number)=>`¥${n.toFixed(2)}`;
export type Risk='异常高价'|'异常低价'|'疑似价格协同'|'疑似捆绑销售'|'市场集中度预警'|'正常';
export type Product={region?:string;catalogType?:string;reportPlatform?:string;productStatus?:string;id:string;name:string;domain:string;type:string;level:string;unit:string;price:number;previous:number;cost:number;market:number;threshold:number;referenceKind?:string;quality:string;service:string;history:{time:string;before:number;after:number;reason:string}[]};
export type Strategy={id:string;name:string;node:string;provider:string;cycle:string;period:string;reported:string;basis:string;method:string;version:string;products:Product[]};
export type Evidence={name:string;content:string};
export type Case={id:string;strategyId:string;productId:string;time:string;trigger:string;before:number;after:number;risk:Risk;clue:string;status:'待核查'|'待补充材料'|'待评估'|'待整改'|'待验收'|'持续督办'|'已闭环';notice?:string;materialDeadline?:string;materials?:{time:string;basis:string;cost:number;quality:string;service:string;files:Evidence[]};assessment?:{conclusion:string;opinion:string;market:string;quality:string;service:string;cost:string};rectify?:{notice?:string;deadline:string;min:number;max:number;requirement:string};feedback?:{time:string;price:number;description:string;files:Evidence[]};restriction?:string;events:{time:string;action:string;note:string}[]};
export function seedPricing(logs:PriceComplianceLog[]):{strategies:Strategy[];cases:Case[]}{
 const t=nowText();
 const rows=[['湖北省武汉市业务节点','武汉数联信息服务有限公司','企业经营','企业经营状态核验接口',0.60,0.55,0.32,0.58],['湖北省宜昌市业务节点','宜昌数据运营有限公司','交通物流','货运车辆通行核验接口',0.08,0.12,0.15,0.22],['湖北省襄阳市业务节点','襄阳数商科技有限公司','企业经营','企业跨域信用核验接口',1.20,0.65,0.36,0.60],['湖北省荆州市业务节点','荆州数据服务有限公司','企业经营','企业登记有效性核验接口',0.72,0.60,0.34,0.59],['湖北省黄石市业务节点','黄石数据运营有限公司','交通物流','物流运行状态核验接口',0.23,0.22,0.14,0.22]] as const;
 const strategies:Strategy[]=rows.map(([node,provider,domain,name,price,previous,cost,market],i)=>({id:`PRICE-POLICY-${i+1}`,name:`${node.replace('业务节点','')}数据产品定价策略`,node,provider,cycle:'每月上报；价格变动及时补报',period:t.slice(0,7),reported:t,basis:'以数据治理、合规审核、接口运营与服务保障成本为基础，结合同类产品市场价格及合理收益确定价格。',method:i===1?'成本加成定价':'市场比较定价',version:'V1.0',products:[{id:`PRICE-PRODUCT-${i+1}-1`,name,domain,type:'API服务',level:'标准服务',unit:'元/次',price,previous,cost,market,threshold:25,quality:'字段准确率≥99.5%；日更新',service:'可用性99.5%；工作日技术支持',history:[{time:dateAfter(-30),before:previous,after:previous,reason:'上一期官方价格'},{time:t,before:previous,after:price,reason:i===0?'服务保障成本调整':'节点价格更新上报'}]},{id:`PRICE-PRODUCT-${i+1}-2`,name:`${domain}统计分析月报`,domain,type:'数据报告',level:'标准服务',unit:'元/份',price:80+i*5,previous:80+i*5,cost:50,market:90,threshold:25,quality:'按月更新；汇总脱敏数据',service:'电子报告交付；提供内容说明',history:[{time:t,before:80+i*5,after:80+i*5,reason:'本期价格清单上报'}]}]}));
 const risks:Risk[]=['市场集中度预警','异常低价','异常高价','疑似价格协同','疑似捆绑销售'];
 const clues=['企业经营核验细分市场前四位供给主体份额合计82%，超过演示警戒线80%；本期价格偏离未超阈值，需结合市场结构进一步评估。','当前价格低于上报单位成本，近30天持续低价销售；存在排挤竞争风险线索，尚未形成认定结论。','同领域、同类型、同服务等级产品市场参考价0.60元/次，价格偏离100%，超过演示阈值±25%。','荆州与另一供给主体在同一日均由0.60元调整至0.72元，涨幅20%，节点暂未提交共同成本变化说明。','节点同步销售说明：购买物流核验接口须同时购买无关营销服务，附加300元/月；疑似强制捆绑，待核实。'];
 const cases:Case[]=strategies.map((s,i)=>({id:`PRICE-CASE-${i+1}`,strategyId:s.id,productId:s.products[0].id,time:t,trigger:i===4?'销售方案更新':i===0?'定期市场监测':'产品价格更新',before:s.products[0].previous,after:s.products[0].price,risk:risks[i],clue:clues[i],status:'待核查',events:[{time:t,action:'生成监测线索',note:'来自业务节点产品发布、更新及定期监测数据（演示）；风险线索不代表违法认定。'}]}));
 const normalProduct=strategies[0].products[1];
 cases.push({id:'PRICE-CASE-PUBLISH',strategyId:strategies[0].id,productId:normalProduct.id,time:t,trigger:'产品发布',before:0,after:normalProduct.price,risk:'正常',clue:'产品首次发布，价格位于同类同服务等级报告产品参考区间内，未命中价格异常规则。',status:'已闭环',events:[{time:t,action:'产品发布价格监测',note:'价格与定价策略一致，未发现异常；自动保留正常监测记录（演示）。'}]});
 // Preserve existing monitoring records as separate historical leads.
 logs.forEach((l,i)=>{const id=`LEGACY-PRICE-${l.id}`;const s:Strategy={id,name:`${l.province}历史上报定价策略`,node:`${l.province}业务节点`,provider:l.nodeOrg,cycle:'每月上报',period:l.reportTime.slice(0,7),reported:l.reportTime,basis:'历史价格清单；完整定价依据待节点补充。',method:'节点自主定价',version:'历史版本',products:[{...strategies[0].products[0],id:`LEGACY-PRODUCT-${l.id}`,name:l.productName,domain:i===1?'交通物流':'企业经营',level:'待核实',quality:'历史质量口径待核实',service:'历史服务范围待核实',referenceKind:'历史官方清单',price:l.actualAvgPrice,previous:l.officialPrice,market:l.officialPrice,cost:0,history:[{time:l.reportTime,before:l.officialPrice,after:l.actualAvgPrice,reason:'历史监测记录迁入'}]}]};strategies.push(s);cases.push({id:l.id,strategyId:id,productId:s.products[0].id,time:l.reportTime,trigger:'历史监测记录',before:l.officialPrice,after:l.actualAvgPrice,risk:l.monitorConclusion==='价格合规'?'正常':l.monitorConclusion==='非理性低价'?'异常低价':l.monitorConclusion==='搭售捆绑嫌疑'?'疑似捆绑销售':'异常高价',clue:'沿用原监测结论，市场参考与成本材料需进一步核实。',status:l.monitorConclusion==='价格合规'?'已闭环':'待核查',notice:l.disposalNoticeNo,events:[{time:l.updateTime,action:'迁入历史监测记录',note:`原处置状态：${l.disposalResult}；历史风险线索需复核。`}]});});
 return {strategies,cases};
}
export function downloadPricing(name:string,content:string){const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}

export function productBasics(strategy:Strategy, product:Product){
 const provinceCity=strategy.node.match(/^(.+?省)(.+?市)/);
 const municipality=strategy.node.match(/^(北京市|上海市|天津市|重庆市)/)?.[1];
 const province=strategy.node.match(/^(.+?省)/)?.[1];
 return {
  region:product.region||(provinceCity?`${provinceCity[1]}-${provinceCity[2]}`:municipality?`${municipality}-${municipality}`:province?`${province}-待上报`:'待节点上报'),
  catalogType:product.catalogType||(product.type==='API服务'?'数据服务':'数据产品'),
  reportPlatform:product.reportPlatform||strategy.node.replace('业务节点','数据平台'),
  productStatus:product.productStatus||'已上架'
 };
}
