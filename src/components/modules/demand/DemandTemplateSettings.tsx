import React, { useState } from 'react';
import { ChevronDown, Download, Plus, Save, X } from 'lucide-react';
import { Extension, STANDARD_FIELDS } from './demandWorkflow';
import { TableScroll } from '../../common/TableScroll';
import { useToast } from '../../common/Toast';

const control = 'ui-control w-full h-9 px-3 text-[14px] border border-[#D9DDE5] rounded bg-white focus:outline-none focus:border-[#4C63FF]';
const card = 'bg-white p-6 border border-[#ECEEF2] rounded space-y-5';
const emptyField: Extension = { key: '', type: '文本', required: false, rule: '', searchable: true };

interface Props {
  nodes: string[];
  extensions: Extension[];
  onChange: (fields: Extension[]) => void;
}

export function DemandTemplateSettings({nodes, extensions, onChange}: Props) {
  const {showToast} = useToast();
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [field, setField] = useState<Extension>(emptyField);
  const [applied, setApplied] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('hbk-demand-template-nodes-v1') || '[]'); } catch { return []; }
  });
  const allNodes = [...new Set([...nodes, ...applied, ...extensions.flatMap(x => x.nodes || [])])];
  const toggle = (node: string) => setSelected(values => values.includes(node) ? values.filter(x => x !== node) : [...values, node]);
  const saveField = () => {
    if (!selected.length) { showToast('请先选择扩展字段适用的业务节点', 'warning'); return; }
    if (selected.some(node => !applied.includes(node))) { showToast('请先为所选节点应用标准需求字段模板', 'warning'); return; }
    const name = field.key.trim();
    if (!name || STANDARD_FIELDS.some(x => x[0] === name || x[1].includes(name)) || extensions.some(x => x.key === name && (!x.nodes || x.nodes.some(n => selected.includes(n))))) {
      showToast('字段名称不能为空、覆盖标准字段或在同一业务节点重复', 'warning'); return;
    }
    if ((field.type === '枚举' && !field.rule.split('、').every(x => x.trim())) || (field.type === '文本' && field.rule && (!/^\d+$/.test(field.rule) || Number(field.rule) < 1))) {
      showToast('请填写有效校验规则：文本为最大字符数，枚举选项用“、”分隔', 'warning'); return;
    }
    onChange([...extensions, {...field, key: name, nodes: [...selected]}]);
    setField(emptyField);
    showToast('扩展字段已添加，仅对所选业务节点生效', 'success');
  };
  const download = () => {
    // Quote all cells so commas and line breaks survive spreadsheet import.
    const rows = [['字段标识','字段名称','数据类型','是否必填','校验规则'], ...STANDARD_FIELDS.map(([key,name,type,required]) => [key,name,type,required,''])];
    const csv = '\uFEFF' + rows.map(row => row.map(value => `"${value.replaceAll('"','""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
    const link = document.createElement('a'); link.href = url; link.download = '标准需求发布字段模板.csv'; link.click(); URL.revokeObjectURL(url);
  };
  return <div className="space-y-4">
    <div className={card}>
      <div className="flex items-center justify-between gap-3 border-b border-[#ECEEF2] pb-3"><div className="flex gap-2 items-center"><div className="w-1 h-4 bg-[#4C63FF] rounded-sm"/><h2 className="ui-section-title font-semibold">标准需求字段模板</h2></div><button className="btn-secondary" onClick={download}><Download size={16}/>下载标准字段模板</button></div>
      <p className="text-[14px] text-[#595959]">选择业务节点应用统一的需求发布字段模板，并为对应节点配置专属扩展字段。</p>
      <div>
        <label className="block text-[14px] font-medium mb-1.5">应用的业务节点 <span className="text-[#F05252]">*</span></label>
        <div className="relative">
          <div className="min-h-9 w-full flex items-center gap-2 border border-[#D9DDE5] rounded p-1.5 bg-white">
            <div className="flex flex-wrap flex-1 gap-1.5">{selected.length ? selected.map(node => <span key={node} className="inline-flex items-center gap-1 text-[14px] rounded border border-[#4C63FF]/20 bg-[#EEF3FF] text-[#4C63FF] px-2 py-0.5">{node}<button aria-label={`移除${node}`} onClick={() => toggle(node)}><X size={12}/></button></span>) : <span className="text-[#BFBFBF] text-[14px] px-1.5">请选择业务节点（可多选）</span>}</div>
            <button aria-label="选择模板业务节点" aria-expanded={open} className="px-2 self-stretch" onClick={() => setOpen(!open)}><ChevronDown size={16}/></button>
          </div>
          {open && <><div className="fixed inset-0 z-10" onClick={() => setOpen(false)}/><div className="absolute left-0 right-0 mt-1 bg-white border border-[#D9DDE5] rounded shadow-lg p-2 z-20 max-h-64 overflow-y-auto"><div className="flex justify-between border-b border-[#ECEEF2] pb-2 mb-1 text-[12px]"><span className="text-[#8C8C8C]">业务节点</span><div className="flex gap-3"><button className="text-[#4C63FF]" onClick={() => setSelected(allNodes)}>全选</button><button onClick={() => setSelected([])}>清空</button></div></div>{allNodes.map(node => <label key={node} className="flex items-center gap-2 p-2 text-[14px] hover:bg-[#F5F7FF] cursor-pointer"><input type="checkbox" checked={selected.includes(node)} onChange={() => toggle(node)}/>{node}</label>)}<div className="text-right border-t pt-2"><button className="btn-text" onClick={() => setOpen(false)}>完成</button></div></div></>}
        </div>
      </div>
      <div className="flex justify-end"><button className="btn-primary" onClick={() => {
        if (!selected.length) {showToast('请至少选择一个业务节点', 'warning'); return;}
        const next = [...new Set([...applied,...selected])];
        setApplied(next); localStorage.setItem('hbk-demand-template-nodes-v1',JSON.stringify(next));
        showToast(`标准需求字段模板已应用至${selected.length}个业务节点`, 'success');
      }}><Save size={16}/>应用标准模板</button></div>
      <details><summary className="text-[14px] text-[#4C63FF] cursor-pointer">查看标准字段（{STANDARD_FIELDS.length}项）</summary><div className="mt-3 border border-[#D9DDE5] rounded"><TableScroll columns={4}><table className="w-full text-left text-[14px]"><thead className="bg-[#FAFAFB] border-b"><tr>{['字段标识','字段名称','数据类型','必填规则'].map(x => <th key={x} className="px-4 py-3">{x}</th>)}</tr></thead><tbody className="divide-y divide-[#ECEEF2]">{STANDARD_FIELDS.map(([key,name,type,required]) => <tr key={key}><td className="px-4 py-2">{key}</td><td className="px-4 py-2">{name}</td><td className="px-4 py-2">{type}</td><td className="px-4 py-2">{required}</td></tr>)}</tbody></table></TableScroll></div></details>
    </div>
    <div className={card}>
      <div className="flex gap-2 items-center pb-3 border-b border-[#ECEEF2]"><div className="w-1 h-4 bg-[#4C63FF] rounded-sm"/><h2 className="ui-section-title font-semibold">业务节点专属扩展字段</h2></div>
      <p className="text-[14px] text-[#595959]">扩展字段应用于上方选中的业务节点；其他节点继续使用各自的字段配置。</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="text-[14px]">字段名称 <span className="text-[#F05252]">*</span><input className={`${control} mt-1.5`} placeholder="如：行业许可编号" value={field.key} onChange={e => setField({...field,key:e.target.value})}/></label>
        <label className="text-[14px]">数据类型<select className={`${control} mt-1.5`} value={field.type} onChange={e => setField({...field,type:e.target.value as Extension['type'],rule:''})}>{['文本','数字','日期','枚举'].map(x => <option key={x}>{x}</option>)}</select></label>
        <label className="text-[14px]">校验规则<input className={`${control} mt-1.5`} value={field.rule} disabled={['数字','日期'].includes(field.type)} onChange={e => setField({...field,rule:e.target.value})} placeholder={field.type === '文本' ? '最大字符数（选填）' : field.type === '枚举' ? '选项用“、”分隔（必填）' : field.type === '数字' ? '有效数字' : 'YYYY-MM-DD'}/></label>
      </div>
      <div className="flex justify-between gap-4 flex-wrap"><div className="flex gap-5 text-[14px]"><label className="flex items-center gap-2"><input type="checkbox" checked={field.required} onChange={e => setField({...field,required:e.target.checked})}/>必填字段</label><label className="flex items-center gap-2"><input type="checkbox" checked={field.searchable} onChange={e => setField({...field,searchable:e.target.checked})}/>支持检索</label></div><button className="btn-primary" onClick={saveField}><Plus size={16}/>添加扩展字段</button></div>
      <div className="border border-[#D9DDE5] rounded"><TableScroll columns={6}><table className="w-full text-left text-[14px]"><thead className="bg-[#FAFAFB] border-b"><tr>{['扩展字段名称','适用业务节点','数据类型','校验规则','必填','可检索'].map(x => <th key={x}>{x}</th>)}</tr></thead><tbody className="divide-y divide-[#ECEEF2]">{extensions.map((x,i) => <tr key={`${x.key}-${i}`}><td>{x.key}</td><td>{(x.nodes || nodes).join('、')}</td><td>{x.type}</td><td>{x.rule || (x.type === '数字' ? '有效数字' : x.type === '日期' ? 'YYYY-MM-DD' : '不限长度')}</td><td>{x.required ? '是' : '否'}</td><td>{x.searchable ? '是' : '否'}</td></tr>)}</tbody></table></TableScroll></div>
      {!extensions.length && <p className="text-center text-[#8C8C8C] py-4">暂无扩展字段</p>}
    </div>
    <div className={card}>
      <div className="flex gap-2 items-center pb-3 border-b border-[#ECEEF2]"><div className="w-1 h-4 bg-[#4C63FF] rounded-sm"/><h2 className="ui-section-title font-semibold">模板应用记录</h2></div>
      <div className="border border-[#D9DDE5] rounded"><TableScroll columns={3}><table className="w-full text-left text-[14px]"><thead className="bg-[#FAFAFB] border-b"><tr><th className="px-4 py-3">业务节点</th><th className="px-4 py-3">标准模板</th><th className="px-4 py-3">扩展字段数</th></tr></thead><tbody className="divide-y divide-[#ECEEF2]">{applied.map(node => <tr key={node}><td className="px-4 py-3">{node}</td><td className="px-4 py-3"><span className="tag-success">已应用（{STANDARD_FIELDS.length}项）</span></td><td className="px-4 py-3">{extensions.filter(x => !x.nodes || x.nodes.includes(node)).length}</td></tr>)}</tbody></table></TableScroll></div>
      {!applied.length && <p className="text-center text-[#8C8C8C] py-4">暂无应用记录，请选择业务节点并应用标准模板</p>}
    </div>
  </div>;
}
