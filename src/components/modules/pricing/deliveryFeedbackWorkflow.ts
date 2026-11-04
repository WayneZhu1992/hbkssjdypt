import {DeliveryFeedbackApplication} from '../../../types';
import {nodes,now,stamp} from './deliveryWorkflow';
import {DeliveryEvent} from './DeliveryUI';
export const feedbackChecks=['合同与上架描述一致性','数据字段完整性','格式规范性','接口可用性','交易价格','交付数据量','使用范围'];
export type FeedbackCheck={name:string;agreed:string;actual:string;result:'待核验'|'一致'|'异常'|'材料不足';evidence:string};
export type FeedbackRecord={id:string;node:string;nodeTicket:string;order:string;product:string;provider:string;consumer:string;reporter:string;time:string;type:string;rating:number;content:string;contract:string;price:number;volume:number;scope:string;deliveryLog:string;materials:{name:string;content:string}[];checks:FeedbackCheck[];state:'待核验'|'待补充材料'|'待处置'|'待回执'|'办理中'|'待办结'|'已办结';conclusion?:string;checkOpinion?:string;violation?:string;severity?:string;route?:string;measures?:string[];department?:string;document?:string;deadline?:string;disposalOpinion?:string;dispatchNo?:string;receipt?:string;feedback?:string;events:DeliveryEvent[]};
export function seedFeedback(apps:DeliveryFeedbackApplication[]):FeedbackRecord[]{
 const scenes=[{type:'数据质量不符',rating:2,content:'交付数据缺少合同约定的经营状态字段，部分字段格式不符，请核验。'},{type:'疑似非法交易',rating:1,content:'订单实际交付包含超出约定范围的个人信息，疑似违规交易，请核查并转办。'},{type:'满意度评价',rating:5,content:'交付内容与合同一致，接口运行稳定，按时完成交付。'},{type:'虚假交付',rating:1,content:'订单标记完成但业务节点未查询到有效交付文件，请核验。'},{type:'接口频繁超时',rating:2,content:'接口多次超时，影响订单数据调用。'},{type:'超额收费',rating:2,content:'实际结算金额与合同价格不一致，请核对收费依据。'}];
 return scenes.map((scene,i)=>{const old=apps[i];const date=new Date();date.setDate(date.getDate()-i);date.setHours(10,30,0,0);const time=stamp(date);const price=1000+i*600,volume=10000+i*2500;const product=old?.productName||['企业经营基础数据','跨省物流轨迹数据','企业状态核验接口','产业运行分析报告','交通出行核验接口','企业信用分析数据'][i];const contract=`CONTRACT-2026-${1001+i}`;const log=`NODE-DELIVERY-${1001+i}`;const checks:FeedbackCheck[]=feedbackChecks.map((name,index)=>({name,agreed:[`按${contract}及产品上架说明交付`,'包含订单约定的全部字段','JSON / CSV标准格式','可用性不低于99.9%',`${price}元`,`${volume}条`,'限订单约定的业务核验用途'][index],actual:[i===3?'节点未查到有效交付文件':'节点已上报交付清单',i===0?'缺少经营状态字段':'已上报字段核对清单',i===0?'部分日期字段格式不符':'符合约定格式',i===3?'无有效交付调用记录':i===4?'可用性96.5%，存在超时记录':'可用性99.95%',i===5?`${price+500}元`:`${price}元`,i===3?'0条':`${volume}条`,i===1?'节点报告疑似包含超范围个人信息':'上报用途与订单一致'][index],result:'待核验',evidence:`${log}及订单合同附件，第${index+1}项核对记录`}));return {id:old?.complaintNo||`FB-${date.getFullYear()}-${String(i+1).padStart(4,'0')}`,node:nodes[i%nodes.length],nodeTicket:`NODE-FB-${1001+i}`,order:old?.transactionOrderNo||`ORD-${date.getFullYear()}-${1001+i}`,product,provider:old?.respondentOrg||'湖北数联数据服务有限公司',consumer:old?.complainantOrg||'湖北交通数字化运营中心',reporter:`${old?.complainantOrg||'湖北交通数字化运营中心'}（实名主体）`,time,type:scene.type,rating:scene.rating,content:scene.content,contract,price,volume,scope:'订单约定的业务核验用途',deliveryLog:log,materials:[{name:'节点反馈及实名举报记录',content:`来源：${nodes[i%nodes.length]}\n上报时间：${time}\n${scene.content}`},{name:'交易订单与合同摘要',content:`合同编号：${contract}\n产品：${product}\n约定价格：${price}元\n约定交付量：${volume}条\n使用范围：订单约定业务核验`},{name:'节点交付核对日志',content:checks.map(c=>`${c.name}：${c.actual}；依据：${c.evidence}`).join('\n')}],checks,state:'待核验',events:[{time,action:'接收业务节点反馈',operator:'平台受理',note:`接收节点工单NODE-FB-${1001+i}，保留实名主体、订单与交付核对材料。`}]};});
}
export function validateFeedbackReview(checks:FeedbackCheck[],conclusion:string,opinion:string){if(!opinion.trim())return '请填写核验意见';if(checks.some(c=>c.result==='待核验'))return '请完成全部形式核验项目';if(conclusion==='核验通过'&&checks.some(c=>c.result!=='一致'))return '核验通过要求各项均一致';if(conclusion==='确认违规'&&!checks.some(c=>c.result==='异常'))return '确认违规须至少标记一项异常';if(conclusion==='确认违规'&&checks.some(c=>c.result==='材料不足'))return '材料不足时请先要求补充材料';if(conclusion==='需补充材料'&&!checks.some(c=>c.result==='材料不足'))return '请标记需要补充材料的核验项目';return '';}
export const feedbackEvent=(action:string,note:string):DeliveryEvent=>({time:now(),action,note,operator:'李晨阳'});

/** Add missing examples once; preserve all existing records and their processing history. */
export function withClueStatusExamples(records:FeedbackRecord[]):FeedbackRecord[]{
 const bases=seedFeedback([]);
 const scenarios:{source:number;state:FeedbackRecord['state'];violation:string;route:string;severity:string;abnormal:number[]}[]=[
  {source:3,state:'待处置',violation:'虚假交付',route:'平台处置',severity:'严重',abnormal:[0,3,5]},
  {source:5,state:'待回执',violation:'违规收费',route:'平台处置',severity:'一般',abnormal:[4]},
  {source:1,state:'办理中',violation:'疑似非法交易',route:'转办监管部门',severity:'严重',abnormal:[6]},
  {source:0,state:'待办结',violation:'数据质量不符',route:'平台处置',severity:'一般',abnormal:[1,2]}
 ];
 const existing=new Set(records.map(r=>r.id));
 const additions=scenarios.flatMap((scene,index)=>{
  const id=`FB-CLUE-DEMO-${String(index+1).padStart(3,'0')}`;
  if(existing.has(id))return [];
  const base=structuredClone(bases[scene.source]);
  const reported=new Date();reported.setDate(reported.getDate()-index-2);reported.setHours(9,0,0,0);
  const at=(hours:number)=>stamp(new Date(+reported+hours*3600000));
  const due=new Date();due.setDate(due.getDate()+7);
  const contract=`CONTRACT-CLUE-${2001+index}`,deliveryLog=`NODE-DELIVERY-CLUE-${2001+index}`,nodeTicket=`NODE-FB-CLUE-${2001+index}`,order=`ORD-CLUE-${2001+index}`;
  const checks:FeedbackCheck[]=base.checks.map((c,n)=>({...c,agreed:c.agreed.replace(base.contract,contract),evidence:`${deliveryLog}及订单合同附件，第${n+1}项核对记录`,result:scene.abnormal.includes(n)?'异常':'一致'}));
  const checkOpinion=`已核对节点上报订单、合同与交付日志，${checks.filter(c=>c.result==='异常').map(c=>c.name).join('、')}存在异常，确认${scene.violation}线索。`;
  const recipient=scene.route==='转办监管部门'?'省公安厅网安总队':base.node;
  const measures=scene.route==='转办监管部门'?[]:scene.violation==='违规收费'?['责令限期整改']:['责令限期整改','下架数据产品'];
  const disposalOpinion=scene.route==='转办监管部门'?'涉嫌非法数据交易，附送实名举报、订单合同及交付核验材料，转请监管部门核查。':scene.violation==='违规收费'?'实际结算高于合同约定价格，责令退回超收费用并限期整改。':'实际交付字段、格式与合同不一致，责令完成整改并下架不合规产品版本。';
  const dispatchNo=`CLUE-DEMO-${2001+index}`;
  const document=scene.route==='转办监管部门'?`数据线索转办〔${reported.getFullYear()}〕${2001+index}号`:undefined;
  const events:DeliveryEvent[]=[
   {time:at(0),action:'接收业务节点反馈',operator:'平台受理',note:`接收${base.node}上报工单${nodeTicket}及相关材料。`},
   {time:at(1),action:'完成形式核验',operator:'李晨阳',note:checkOpinion}
  ];
  if(scene.state!=='待处置')events.push({time:at(2),action:scene.route==='转办监管部门'?'转办违规线索':'下发平台处置决定',operator:'李晨阳',note:`${dispatchNo}；接收方：${recipient}；${document||measures.join('、')}；${disposalOpinion}；办理期限${stamp(due).slice(0,10)}。`});
  const receipt=['办理中','待办结'].includes(scene.state)?`${recipient}已签收${dispatchNo}，正在办理。`:undefined;
  if(receipt)events.push({time:at(3),action:'接收办理回执',operator:'平台受理',note:receipt});
  const feedback=scene.state==='待办结'?`业务节点反馈已执行${measures.join('、')}，补齐缺失字段并完成格式整改，提交结果说明供平台核对。`:undefined;
  if(feedback)events.push({time:at(4),action:'接收办理结果',operator:'平台受理',note:feedback});
  return [{...base,id,nodeTicket,order,contract,deliveryLog,time:at(0),checks,state:scene.state,conclusion:'确认违规',checkOpinion,violation:scene.violation,severity:scene.severity,
   route:scene.state==='待处置'?undefined:scene.route,measures:scene.state==='待处置'?undefined:measures,department:scene.route==='转办监管部门'?'省公安厅网安总队':undefined,document,
   deadline:scene.state==='待处置'?undefined:stamp(due).slice(0,10),disposalOpinion:scene.state==='待处置'?undefined:disposalOpinion,dispatchNo:scene.state==='待处置'?undefined:dispatchNo,receipt,feedback,events,
   materials:[{name:'节点反馈及实名举报记录',content:`来源：${base.node}\n节点工单：${nodeTicket}\n上报时间：${at(0)}\n${base.content}`},{name:'交易订单与合同摘要',content:`订单：${order}\n合同编号：${contract}\n产品：${base.product}\n约定价格：${base.price}元\n约定交付量：${base.volume}条\n使用范围：${base.scope}`},{name:'节点交付核对日志',content:checks.map(c=>`${c.name}：${c.actual}；依据：${c.evidence}`).join('\n')}]
  }];
 });
 return additions.length?[...additions,...records]:records;
}
