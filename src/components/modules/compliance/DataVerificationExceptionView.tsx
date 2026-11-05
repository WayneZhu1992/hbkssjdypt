import { SearchPanel, SearchField, useSearchFilters } from '../../common/SearchPanel';
import { TableScroll } from '../../common/TableScroll';
import React, { useState } from 'react';
import {
  Search,
  Filter,
  Eye,
  Edit2,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Send,
  FileCheck,
  Hash,
  ArrowLeft,
  Building2,
  ChevronDown,
  X,
  Save
} from 'lucide-react';
import { VerificationAlertConfig, VerificationExceptionRecord } from '../../../types';
import { Modal } from '../../common/Modal';
import { Pagination } from '../../common/Pagination';
import { useToast } from '../../common/Toast';

interface Props {
  configs: VerificationAlertConfig[];
  records: VerificationExceptionRecord[];
  onAddConfig: (config: VerificationAlertConfig) => void;
  onUpdateConfig: (id: string, updated: Partial<VerificationAlertConfig>) => void;
  onDiscloseException: (id: string, newStatus: VerificationExceptionRecord['handleStatus'], actionNote: string) => void;
}

export const DataVerificationExceptionView: React.FC<Props> = ({
  configs,
  records,
  onUpdateConfig,
  onAddConfig,
  onDiscloseException
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'records' | 'configs'>('configs');

  // Configs state
  const [selectedConfig, setSelectedConfig] = useState<VerificationAlertConfig | null>(null);
  const [isConfigDetail, setIsConfigDetail] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [isCreateConfigPage, setIsCreateConfigPage] = useState(false);
  const [nodesOpen, setNodesOpen] = useState(false);
  const [strategyRows, setStrategyRows] = useState([{ id: 1, category: '产品下载超频', constraint: '', severity: '轻微异常', action: '告警通知' }]);
  const updateStrategy = (id: number, changes: Partial<(typeof strategyRows)[number]>) => setStrategyRows(rows => rows.map(row => row.id === id ? { ...row, ...changes } : row));
  const constraintHints: Record<string, string> = {
    '产品下载超频': '例如：每小时下载超过 10 次',
    '产品接口调用次数超限': '例如：每分钟接口调用超过 100 次',
    '非必要字段调用超限': '例如：单次非必要字段超过 2 个',
    '超出约定用途调用': '例如：调用用途不在授权用途范围内',
    '敏感数据调用': '例如：调用未授权敏感字段数量大于 0'
  };

  const [configForm, setConfigForm] = useState({
    policyName: '',
    sampleRate: 10,
    triggerCondition: '',
    autoAction: '',
    rectifyDeadlineHours: 24,
    status: '生效中' as '生效中' | '已暂停',
    applicableNodes: '',
    applicableProducts: '',
    verificationCases: '',
    escalationWorkflow: '',
    closureRequirements: ''
  });

  const [configQuery,setConfigQuery]=useState('');
  const [configNode,setConfigNode]=useState('全部');
  const [configStatus,setConfigStatus]=useState('全部');
  const configFilters=useSearchFilters({configQuery,configNode,configStatus});
  const filteredConfigs=configs.filter(cfg=>{
    const f=configFilters.applied;
    return [cfg.policyName||`${cfg.riskTier}核验告警策略`,cfg.id,...(cfg.applicableProducts||[])].join(' ').toLowerCase().includes(f.configQuery.toLowerCase())
      &&(f.configNode==='全部'||cfg.applicableNodes?.includes(f.configNode))
      &&(f.configStatus==='全部'||(cfg.publicationStatus==='草稿'?'草稿':cfg.status)===f.configStatus);
  });

  // Records state
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('全部');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [page, setPage] = useState(1);


 const searchFilters=useSearchFilters({searchQuery,riskFilter,statusFilter});
  const [selectedRecord, setSelectedRecord] = useState<VerificationExceptionRecord | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDisposalOpen, setIsDisposalOpen] = useState(false);

  const [disposalStatus, setDisposalStatus] = useState<VerificationExceptionRecord['handleStatus']>('整改中');
  const [disposalActionText, setDisposalActionText] = useState('');

  const handleOpenEditConfig = (cfg: VerificationAlertConfig, detail = false) => {
    setSelectedConfig(cfg);
    setConfigForm({
      policyName: cfg.policyName || `${cfg.riskTier}核验告警策略`,
      sampleRate: cfg.sampleRate,
      triggerCondition: cfg.triggerCondition,
      autoAction: cfg.autoAction,
      rectifyDeadlineHours: cfg.rectifyDeadlineHours,
      status: cfg.status,
      applicableNodes: (cfg.applicableNodes || []).join('、'),
      applicableProducts: (cfg.applicableProducts || []).join('、'),
      verificationCases: (cfg.verificationCases || []).join('、'),
      escalationWorkflow: cfg.escalationWorkflow || '',
      closureRequirements: (cfg.closureRequirements || []).join('、')
    });
    setIsConfigDetail(detail);
    setRemarks(cfg.remarks || '');
    setSelectedProducts(cfg.applicableProducts || []);
    setStrategyRows(cfg.strategyRows?.length ? cfg.strategyRows : [{ id: 1, category: (cfg.verificationCases || []).find(x => x in constraintHints) || '产品下载超频', constraint: cfg.triggerCondition, severity: cfg.riskTier === '中度异常' ? '中等异常' : cfg.riskTier, action: ['告警通知','上报审查报告','阻止产品交付','冻结主体账号'].find(x => cfg.autoAction.includes(x)) || '告警通知' }]);
    setNodesOpen(false);
    setIsCreateConfigPage(true);
  };

  const handleSaveConfig = (publicationStatus: '草稿' | '已发布') => {
    if (!configForm.policyName.trim() || !configForm.applicableNodes) {
      showToast('请填写策略名称并选择应用业务节点', 'warning'); return;
    }
    if (publicationStatus === '已发布' && (!selectedProducts.length || strategyRows.some(row => !row.constraint.trim()))) {
      showToast('请完善约束条件并选择关联数据产品', 'warning'); return;
    }
    const config: VerificationAlertConfig = {
      id: selectedConfig?.id || `alert-${Date.now()}`,
      policyName: configForm.policyName.trim(), sampleRate: configForm.sampleRate,
      riskTier: strategyRows[0].severity === '中等异常' ? '中度异常' : strategyRows[0].severity as VerificationAlertConfig['riskTier'],
      triggerCondition: strategyRows.map(row => row.constraint).join('；'),
      autoAction: [...new Set(strategyRows.map(row => row.action))].join('、'),
      rectifyDeadlineHours: configForm.rectifyDeadlineHours, status: publicationStatus === '已发布' ? '生效中' : '已暂停',
      applicableNodes: configForm.applicableNodes.split('、').filter(Boolean),
      applicableProducts: selectedProducts, verificationCases: strategyRows.map(row => row.category),
      strategyRows, remarks: remarks.trim(), publicationStatus
    };
    if (selectedConfig) onUpdateConfig(selectedConfig.id, config); else onAddConfig(config);
    setIsCreateConfigPage(false);
    showToast(publicationStatus === '草稿' ? '策略已保存为草稿' : '告警规则已发布', 'success');
  };

  const handleOpenDisposal = (record: VerificationExceptionRecord) => {
    setSelectedRecord(record);
    setDisposalStatus(record.handleStatus === '待处置' ? '整改中' : record.handleStatus);
    setDisposalActionText('');
    setIsDisposalOpen(true);
  };

  const handleConfirmDisposal = () => {
    if (!selectedRecord) return;
    if (!disposalActionText.trim()) {
      showToast('请填写具体的核验处置动作与反馈结论', 'warning');
      return;
    }
    onDiscloseException(selectedRecord.id, disposalStatus, disposalActionText.trim());
    setIsDisposalOpen(false);
    showToast(`异常处置状态已更新为【${disposalStatus}】，全链条审计哈希已重新封签`, 'success');
  };

  const filteredRecords = records.filter((r) => {
    const matchSearch =
      r.subjectOrg.toLowerCase().includes(searchFilters.applied.searchQuery.toLowerCase()) ||
      r.exceptionCode.toLowerCase().includes(searchFilters.applied.searchQuery.toLowerCase()) ||
      r.productName.toLowerCase().includes(searchFilters.applied.searchQuery.toLowerCase()) ||
      r.province.includes(searchFilters.applied.searchQuery);
    const matchRisk = searchFilters.applied.riskFilter === '全部' || r.riskTier === searchFilters.applied.riskFilter;
    const matchStatus = searchFilters.applied.statusFilter === '全部' || r.handleStatus === searchFilters.applied.statusFilter;
    return matchSearch && matchRisk && matchStatus;
  });

  if (isCreateConfigPage) {
    const products = [
      ['DP-001', '企业纳税评级及社保参保产品', '数据产品', '湖北数据交易平台', '已上架'],
      ['DP-002', '跨省异地就医结算核验产品', '数据产品', '国家数据基础设施平台', '已上架'],
      ['DP-003', '政务通办身份信息比对产品', '数据服务', '湖北省政务数据平台', '审核中'],
      ['DP-004', '高风险物流车次轨迹产品', '数据产品', '交通运输数据专区', '已上架']
    ];
    selectedProducts.filter(value => !products.some(product => product[0] === value || product[1] === value)).forEach(value => products.push([value === '全部数据产品' ? '全部' : '—', value, '—', '—', '—']));
    return <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-caption text-muted"><span>数据合规验证管理</span><span>/</span><span className="hover:text-brand cursor-pointer" onClick={() => setIsCreateConfigPage(false)}>数据核验异常处置</span><span>/</span><span className="text-emphasis font-semibold">{isConfigDetail ? '策略详情' : selectedConfig ? '编辑数据核验告警规则' : '新增数据核验告警规则'}</span></div>
        <div className="flex items-center gap-2">{isConfigDetail && <button className="ui-button flex items-center gap-1.5 px-3 py-1.5 text-body text-white bg-brand rounded hover:bg-brand-hover transition-colors shadow-xs" onClick={() => setIsConfigDetail(false)}><Edit2 className="w-3.5 h-3.5"/>编辑此策略</button>}<button className="ui-button flex items-center gap-1.5 px-3 py-1.5 text-body text-copy bg-white border border-outline rounded hover:bg-surface-muted transition-colors" onClick={() => setIsCreateConfigPage(false)}><ArrowLeft className="w-3.5 h-3.5"/>返回列表</button></div>
      </div>
      <div className="content-card"><h1 className="text-page-title font-semibold text-emphasis">{isConfigDetail ? configForm.policyName : selectedConfig ? '编辑数据核验告警规则' : '新增数据核验告警规则'}</h1>{!isConfigDetail && <p className="text-caption text-muted mt-1">配置业务节点的数据产品调用核验异常规则、分级及处置措施。</p>}</div>
      <div className="content-card space-y-6 verification-policy-page">
        <div className="space-y-6 min-w-0">
        <div className="space-y-4"><div className="flex items-center gap-2 pb-3 border-b border-separator mb-5"><div className="w-1 h-4 bg-brand rounded-sm"/><h2 className="ui-section-title font-semibold text-emphasis">基本策略定义</h2></div>
        <div><label className="block text-body font-semibold text-emphasis mb-1.5">数据核验告警策略名称 <span className="text-status-error">*</span></label>{isConfigDetail ? <div className="p-3 bg-surface-subtle border border-separator rounded text-body text-emphasis">{configForm.policyName || '—'}</div> : <input className="ui-control w-full h-8 px-3 text-body border border-outline rounded focus:outline-none focus:border-brand transition-colors" placeholder="请输入告警策略名称" value={configForm.policyName || ''} onChange={e=>setConfigForm({...configForm,policyName:e.target.value})}/>}</div>
        <div className="relative"><label className="block text-body font-semibold text-emphasis mb-1.5">应用的业务节点 <span className="text-status-error">*</span></label>
          {isConfigDetail ? <div className="p-3 bg-surface-subtle border border-separator rounded flex flex-wrap gap-1.5">{configForm.applicableNodes.split('、').filter(Boolean).map(node => <span key={node} className="ui-status inline-flex items-center gap-1 bg-white text-emphasis px-2 py-0.5 rounded border border-outline"><Building2 className="w-3 h-3 text-brand"/>{node}</span>)}</div> : <div onClick={() => setNodesOpen(!nodesOpen)} className="cursor-pointer w-full min-h-8 p-1.5 text-body border border-outline rounded bg-white flex flex-wrap items-center justify-between gap-1 hover:border-brand transition-colors">
            <div className="flex flex-wrap items-center gap-1.5 flex-1">{configForm.applicableNodes ? configForm.applicableNodes.split('、').filter(Boolean).map(node => <span key={node} className="ui-status inline-flex items-center gap-1 bg-brand-subtle text-brand text-body px-2 py-0.5 rounded border border-brand/20"><Building2 className="w-3 h-3"/>{node}<button type="button" aria-label={`移除${node}`} onClick={e => { e.stopPropagation(); setConfigForm({...configForm, applicableNodes: configForm.applicableNodes.split('、').filter(x => x !== node).join('、')}); }}><X className="w-3 h-3"/></button></span>) : <span className="text-disabled px-1.5">请选择业务节点（可多选）</span>}</div>
            <button type="button" aria-label="选择业务节点" aria-expanded={nodesOpen} aria-haspopup="listbox" className="self-stretch px-1 cursor-pointer" onClick={e => {e.stopPropagation(); setNodesOpen(!nodesOpen);}}><ChevronDown className={`w-4 h-4 text-muted transition-transform ${nodesOpen ? 'rotate-180' : ''}`}/></button>
          </div>}

          {nodesOpen && <><div className="fixed inset-0 z-10" onClick={() => setNodesOpen(false)} /><div role="listbox" aria-multiselectable="true" className="absolute left-0 right-0 z-20 mt-1 rounded border border-outline bg-white shadow-lg p-2">{[...new Set(['楚数智联湖北省数据基础设施节点','广东省政务服务数据节点','浙江省大数据协同枢纽','国家数据基础设施直连中枢', ...configForm.applicableNodes.split('、').filter(Boolean)])].map(node => {
            const selected = configForm.applicableNodes.split('、').filter(Boolean);
            return <label key={node} className="flex items-center gap-2 p-2 hover:bg-brand-subtle cursor-pointer text-body"><input type="checkbox" checked={selected.includes(node)} onChange={e => setConfigForm({...configForm, applicableNodes: (e.target.checked ? [...selected, node] : selected.filter(x => x !== node)).join('、')})}/>{node}</label>;
          })}<div className="border-t pt-2 flex justify-end"><button type="button" className="btn-text" onClick={() => setNodesOpen(false)}>完成</button></div></div></>}
        </div>
        </div><div><div className="flex items-center justify-between pb-3 border-b border-separator mb-5"><div className="flex items-center gap-2"><div className="w-1 h-4 bg-brand rounded-sm"/><h2 className="ui-section-title font-semibold text-emphasis">核验异常策略配置 <span className="text-status-error">*</span></h2></div>{!isConfigDetail && <button type="button" className="btn-secondary" onClick={() => setStrategyRows(rows => [...rows, {id: Date.now(), category: '产品下载超频', constraint: '', severity: '轻微异常', action: '告警通知'}])}>＋ 添加异常策略</button>}</div>
          <div className="border border-outline rounded min-w-0"><TableScroll columns={5}><table className="w-full text-body verification-form-table"><thead className="bg-surface-subtle border-b border-outline text-emphasis font-semibold"><tr><th>产品调用异常类别</th><th>约束条件</th><th>异常分级</th><th>处置措施</th>{!isConfigDetail && <th>操作</th>}</tr></thead><tbody className="divide-y divide-separator">{strategyRows.map(row => <tr key={row.id} className="hover:bg-surface-muted/60">
            <td>{isConfigDetail ? <span>{row.category}</span> : <select className="ui-control w-full h-8 px-3 text-body border border-outline rounded focus:outline-none focus:border-brand transition-colors" value={row.category} onChange={e => updateStrategy(row.id, {category: e.target.value, constraint: ''})}>{Object.keys(constraintHints).map(category => <option key={category}>{category}</option>)}</select>}</td>
            <td>{isConfigDetail ? <span>{row.constraint || '—'}</span> : <input className="ui-control w-full h-8 px-3 text-body border border-outline rounded focus:outline-none focus:border-brand transition-colors" value={row.constraint} onChange={e => updateStrategy(row.id, {constraint: e.target.value})} placeholder={constraintHints[row.category]} title={constraintHints[row.category]}/>}</td>
            <td>{isConfigDetail ? <span>{row.severity}</span> : <select className="ui-control w-full h-8 px-3 text-body border border-outline rounded focus:outline-none focus:border-brand transition-colors" value={row.severity} onChange={e => updateStrategy(row.id, {severity: e.target.value})}>{['轻微异常','中等异常','严重异常'].map(x => <option key={x}>{x}</option>)}</select>}</td>
            <td>{isConfigDetail ? <span>{row.action}</span> : <select className="ui-control w-full h-8 px-3 text-body border border-outline rounded focus:outline-none focus:border-brand transition-colors" value={row.action} onChange={e => updateStrategy(row.id, {action: e.target.value})}>{['告警通知','上报审查报告','阻止产品交付','冻结主体账号'].map(x => <option key={x}>{x}</option>)}</select>}</td>
            {!isConfigDetail && <td><button type="button" className="btn-text" disabled={strategyRows.length === 1} onClick={() => setStrategyRows(rows => rows.filter(x => x.id !== row.id))}>删除</button></td>}
          </tr>)}</tbody></table></TableScroll></div></div>
        <div><div className="flex items-center gap-2 pb-3 border-b border-separator mb-5"><div className="w-1 h-4 bg-brand rounded-sm"/><h2 className="ui-section-title font-semibold text-emphasis">关联的数据产品 <span className="text-status-error">*</span></h2></div><div className="border border-outline rounded min-w-0"><TableScroll columns={6}><table className="w-full text-body"><thead className="bg-surface-subtle border-b border-outline text-emphasis font-semibold"><tr>{!isConfigDetail && <th>选择</th>}<th>产品标识</th><th>产品名称</th><th>产品类型</th><th>上报平台</th><th>产品状态</th></tr></thead><tbody className="divide-y divide-separator">{products.filter(p => !isConfigDetail || selectedProducts.includes(p[0]) || selectedProducts.includes(p[1])).map(p=><tr key={p[1]} className="hover:bg-surface-muted/60">{!isConfigDetail && <td><input type="checkbox" checked={selectedProducts.includes(p[0]) || selectedProducts.includes(p[1])} onChange={e => setSelectedProducts(values => e.target.checked ? [...values, p[0] === '—' || p[0] === '全部' ? p[1] : p[0]] : values.filter(x => x !== p[0] && x !== p[1]))}/></td>}{p.map((x,i)=><td key={i}>{x}</td>)}</tr>)}</tbody></table></TableScroll></div></div>
        <div><div className="flex items-center gap-2 pb-3 border-b border-separator mb-5"><div className="w-1 h-4 bg-brand rounded-sm"/><h2 className="ui-section-title font-semibold text-emphasis">备注说明</h2></div><label className="block text-body font-semibold text-emphasis mb-1.5">备注说明</label>{isConfigDetail ? <div className="p-3 bg-surface-subtle border border-separator rounded text-body whitespace-pre-wrap">{remarks || '—'}</div> : <textarea rows={4} className="w-full p-2.5 text-body border border-outline rounded focus:outline-none focus:border-brand transition-colors resize-none" value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="请输入备注说明（非必填）"/>}</div>
        </div>
        {!isConfigDetail && <div className="pt-4 border-t border-separator flex items-center justify-end gap-3"><button className="btn-secondary" onClick={()=>setIsCreateConfigPage(false)}>取消</button><button className="ui-button px-4 py-2 text-body font-semibold text-brand bg-brand-subtle border border-brand/30 rounded hover:bg-brand-subtle/80 transition-colors flex items-center gap-1.5" onClick={()=>handleSaveConfig('草稿')}><Save className="w-3.5 h-3.5"/>保存草稿</button><button className="ui-button px-5 py-2 text-body font-semibold text-white bg-brand rounded hover:bg-brand-hover active:bg-brand-active transition-colors shadow-xs flex items-center gap-1.5" onClick={()=>handleSaveConfig('已发布')}><Send className="w-3.5 h-3.5"/>直接发布</button></div>}

      </div>
    </div>;
  }

  return (
    <div className="space-y-[16px]">
      {/* Title & Tabs */}
      <div className="content-card ui-page-heading">
        <div className="text-caption leading-[20px] text-muted">
          数据合规验证管理 / 数据核验异常处置
        </div>
        <h2 className="text-page-title font-semibold leading-[28px] text-emphasis mt-1">
          数据核验异常处置中心
        </h2>

        {/* Clean Underline Tabs */}
        <div className="ui-tabs" role="tablist">
          <button
            role="tab" aria-selected={activeTab === 'configs'}
            onClick={() => setActiveTab('configs')}
            className={`h-[44px] text-body leading-[22px] font-semibold cursor-pointer transition-colors relative ${
              activeTab === 'configs'
                ? 'text-brand font-semibold'
                : 'text-copy hover:text-emphasis'
            }`}
          >
            核验告警配置
            {activeTab === 'configs' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand" />
            )}
          </button>
          <button
            role="tab" aria-selected={activeTab === 'records'}
            onClick={() => setActiveTab('records')}
            className={`h-[44px] text-body leading-[22px] font-semibold cursor-pointer transition-colors relative ${
              activeTab === 'records'
                ? 'text-brand font-semibold'
                : 'text-copy hover:text-emphasis'
            }`}
          >
            核验异常日志记录
            {activeTab === 'records' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand" />
            )}
          </button>
        </div>
      </div>

      {activeTab === 'records' ? (
        <div className="space-y-[16px]">
          {/* Filter Zone */}
          <div className="content-card ui-filter-card"><SearchPanel label="列表筛选" onSearch={()=>{searchFilters.search();setPage(1);}} onReset={()=>{setSearchQuery('');setRiskFilter('全部');setStatusFilter('全部');searchFilters.reset();setPage(1);}} ><SearchField label="日志检索"><input
                  type="text"
                  placeholder="检索异常编号、主体、省份或产品..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-control w-full pl-9"
                /></SearchField><SearchField label="风险等级"><select
                  value={riskFilter}
                  onChange={(e) => setRiskFilter(e.target.value)}
                  className="input-control w-[140px] cursor-pointer"
                >
                  <option value="全部">全部等级</option>
                  <option value="轻微异常">轻微异常</option>
                  <option value="中度异常">中度异常</option>
                  <option value="严重异常">严重异常</option>
                </select></SearchField><SearchField label="处置状态"><select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="input-control w-[140px] cursor-pointer"
                >
                  <option value="全部">全部状态</option>
                  <option value="待处置">待处置</option>
                  <option value="整改中">整改中</option>
                  <option value="已闭环">已闭环</option>
                  <option value="已上报监管">已上报监管</option>
                </select></SearchField></SearchPanel></div>

          {/* Table Container */}
          <div className="content-card ui-list-card">
            <div className="min-w-0">
              <TableScroll columns={10}><table className="w-full text-left text-body leading-[22px] text-emphasis">
                <thead className="bg-surface-subtle text-emphasis font-semibold border-b border-separator">
                  <tr className="h-[48px]">
                    <th className="px-[12px]">异常编号</th>
                    <th className="px-[12px]">发生时间</th>
                    <th className="px-[12px]">涉及主体机构</th>
                    <th className="px-[12px]">省份</th>
                    <th className="px-[12px]">关联数据产品</th>
                    <th className="px-[12px]">风险等级</th>
                    <th className="px-[12px]">异常详细特征</th>
                    <th className="px-[12px]">当前状态</th>
                    <th className="px-[12px]">存证哈希</th>
                    <th className="px-[12px] text-center w-[120px]">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-separator">
                  {filteredRecords.slice((page - 1) * 6, page * 6).map((rec) => (
                    <tr key={rec.id} className="h-[52px] hover:bg-brand-subtle transition-colors">
                      <td className="px-[12px] font-mono font-semibold text-emphasis">{rec.exceptionCode}</td>
                      <td className="px-[12px] font-mono text-copy">{rec.occurTime}</td>
                      <td className="px-[12px] font-semibold text-emphasis max-w-[150px] truncate" title={rec.subjectOrg}>
                        {rec.subjectOrg}
                      </td>
                      <td className="px-[12px] text-copy">{rec.province}</td>
                      <td className="px-[12px] font-semibold text-emphasis max-w-[150px] truncate" title={rec.productName}>
                        {rec.productName}
                      </td>
                      <td className="px-[12px]">
                        {rec.riskTier === '轻微异常' && <span className="tag-warning">轻微异常</span>}
                        {rec.riskTier === '中度异常' && <span className="tag-warning">中度异常</span>}
                        {rec.riskTier === '严重异常' && <span className="tag-error">严重异常</span>}
                      </td>
                      <td className="px-[12px] max-w-[180px] truncate text-copy" title={rec.exceptionDetail}>
                        {rec.exceptionDetail}
                      </td>
                      <td className="px-[12px]">
                        {rec.handleStatus === '已闭环' && <span className="tag-success">已闭环</span>}
                        {rec.handleStatus === '待处置' && <span className="tag-error">待处置</span>}
                        {rec.handleStatus === '整改中' && <span className="tag-warning">整改中</span>}
                        {rec.handleStatus === '已上报监管' && <span className="tag-info">已上报监管</span>}
                      </td>
                      <td className="px-[12px] font-mono text-caption text-muted">
                        {rec.evidenceHash.substring(0, 8)}...
                      </td>
                      <td className="px-[12px] text-center">
                        <div className="flex items-center justify-center gap-[12px]">
                          <button
                            onClick={() => {
                              setSelectedRecord(rec);
                              setIsDetailOpen(true);
                            }}
                            className="btn-text"
                          >
                            查看
                          </button>
                          <button
                            onClick={() => handleOpenDisposal(rec)}
                            className="btn-text"
                          >
                            处置
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredRecords.length === 0 && (
                    <tr>
                      <td colSpan={10} className="px-[12px] py-12 text-center text-muted">
                        暂无符合条件的核验异常记录
                      </td>
                    </tr>
                  )}
                </tbody>
              </table></TableScroll>
            </div>

            <Pagination
              totalItems={filteredRecords.length}
              currentPage={page}
              pageSize={6}
              onPageChange={setPage}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="content-card bg-brand-subtle border-info-outline"><div className="flex items-start gap-3"><ShieldAlert className="w-5 h-5 text-brand"/><div><h3 className="text-body-large font-semibold">核验异常分级告警功能</h3><p className="text-body text-copy mt-1">系统建立基于风险程度的三级异常分级告警机制，针对不同严重程度的核验异常采取差异化处置措施，实现精准管控。</p></div></div></div>
          <div className="ui-list-layout"><div className="content-card ui-filter-card"><SearchPanel label="核验告警配置筛选" onSearch={configFilters.search} onReset={()=>{setConfigQuery('');setConfigNode('全部');setConfigStatus('全部');configFilters.reset();}}>
<SearchField label="关键词"><input aria-label="告警策略检索" placeholder="策略名称、编号或关联产品" className="ui-control w-full" value={configQuery} onChange={e=>setConfigQuery(e.target.value)}/></SearchField>
<SearchField label="应用业务节点"><select aria-label="告警策略业务节点" className="ui-control w-full" value={configNode} onChange={e=>setConfigNode(e.target.value)}>{['全部',...new Set(configs.flatMap(c=>c.applicableNodes||[]))].map(x=><option key={x}>{x}</option>)}</select></SearchField>
<SearchField label="策略状态"><select aria-label="告警策略状态" className="ui-control w-full" value={configStatus} onChange={e=>setConfigStatus(e.target.value)}>{['全部','草稿','生效中','已暂停'].map(x=><option key={x}>{x}</option>)}</select></SearchField>
</SearchPanel></div><div className="content-card ui-list-card space-y-4">
          <div className="ui-list-toolbar"><div className="text-body text-muted">共检索到 <span className="text-brand font-semibold">{filteredConfigs.length}</span> 条告警策略</div><button className="btn-primary" onClick={() => { setSelectedConfig(null); setIsConfigDetail(false); setRemarks(''); setSelectedProducts([]); setConfigForm({...configForm, policyName:'', triggerCondition:'',autoAction:'',applicableNodes:'',applicableProducts:'',verificationCases:'',escalationWorkflow:'',closureRequirements:''}); setStrategyRows([{id: 1, category: '产品下载超频', constraint: '', severity: '轻微异常', action: '告警通知'}]); setNodesOpen(false); setIsCreateConfigPage(true); }}>＋ 新增数据核验告警规则</button></div>
          <div className="border border-outline rounded min-w-0"><TableScroll columns={5}><table className="w-full text-left text-body"><thead className="bg-surface-subtle border-b border-outline text-emphasis font-semibold"><tr><th>告警策略名称</th><th>应用业务节点</th><th>关联数据产品</th><th>策略状态</th><th>操作</th></tr></thead><tbody className="divide-y divide-separator">{filteredConfigs.map(cfg=><tr key={cfg.id} className="hover:bg-surface-muted/60 transition-colors"><td className="font-semibold">{cfg.policyName || `${cfg.riskTier}核验告警策略`}</td><td>{(cfg.applicableNodes||[]).join('、') || '—'}</td><td>{(cfg.applicableProducts||[]).join('、') || '—'}</td><td><span className={cfg.publicationStatus === '草稿' ? 'tag-warning' : 'tag-success'}>{cfg.publicationStatus === '草稿' ? '草稿' : cfg.status}</span></td><td><div className="flex gap-3"><button className="btn-text" onClick={()=>handleOpenEditConfig(cfg, true)}>详情</button><button className="btn-text" onClick={()=>handleOpenEditConfig(cfg)}>编辑</button></div></td></tr>)}{filteredConfigs.length === 0 && <tr><td colSpan={5} className="py-12 text-center text-muted">暂无核验告警策略</td></tr>}</tbody></table></TableScroll></div>
          </div></div>
        </div>
      )}

      {/* Modal: View Exception Detail */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title={`核验异常全链条追溯详情 - ${selectedRecord?.exceptionCode || ''}`}
        maxWidth="lg"
        footer={
          <button onClick={() => setIsDetailOpen(false)} className="btn-secondary">
            返回
          </button>
        }
      >
        {selectedRecord && (
          <div className="space-y-4 text-body leading-[22px]">
            <div className="grid grid-cols-2 gap-3 bg-surface-subtle p-4 rounded-[4px] border border-separator">
              <div>
                <span className="text-muted">异常编号：</span>
                <span className="font-mono font-semibold text-emphasis">{selectedRecord.exceptionCode}</span>
              </div>
              <div>
                <span className="text-muted">发生时间：</span>
                <span className="font-mono text-copy">{selectedRecord.occurTime}</span>
              </div>
              <div>
                <span className="text-muted">涉事主体：</span>
                <span className="font-semibold text-emphasis">{selectedRecord.subjectOrg}</span>
              </div>
              <div>
                <span className="text-muted">所属省份：</span>
                <span className="text-emphasis">{selectedRecord.province}</span>
              </div>
              <div>
                <span className="text-muted">关联数据产品：</span>
                <span className="font-semibold text-emphasis">{selectedRecord.productName}</span>
              </div>
              <div>
                <span className="text-muted">核定风险等级：</span>
                <span className="font-semibold text-status-error">{selectedRecord.riskTier}</span>
              </div>
            </div>

            <div>
              <div className="font-semibold text-emphasis mb-1.5 flex items-center gap-2">
                <span className="w-[3px] h-[14px] bg-brand"></span>
                <span>异常特征与触发证据</span>
              </div>
              <p className="p-3 bg-error-subtle rounded-[4px] text-status-error leading-[22px]">
                {selectedRecord.exceptionDetail}
              </p>
            </div>

            <div>
              <div className="font-semibold text-emphasis mb-1.5 flex items-center gap-2">
                <span className="w-[3px] h-[14px] bg-brand"></span>
                <span>系统已执行措施</span>
              </div>
              <p className="p-3 bg-surface-subtle rounded-[4px] border border-separator text-emphasis">
                {selectedRecord.actionTaken}
              </p>
            </div>

            <div className="p-3.5 bg-emphasis text-white rounded-[4px] font-mono text-body space-y-1">
              <div className="text-brand-hover font-semibold flex items-center gap-2">
                <Hash className="w-4 h-4" />
                <span>国密防篡改不可篡改存证校验</span>
              </div>
              <div className="break-all text-disabled">EVIDENCE_HASH: {selectedRecord.evidenceHash}</div>
              <div className="text-status-success">区块链分布式存证锚定状态：已通过区块哈希比对核验</div>
            </div>

            {selectedRecord.feedbackNote && (
              <div className="p-3.5 bg-brand-subtle rounded-[4px] text-emphasis">
                <span className="font-semibold text-brand block mb-1">闭环处置反馈进展：</span>
                <div>{selectedRecord.feedbackNote}</div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal: Disposal */}
      <Modal
        isOpen={isDisposalOpen}
        onClose={() => setIsDisposalOpen(false)}
        title={`异常处置处理 - ${selectedRecord?.exceptionCode || ''}`}
        maxWidth="lg"
        footer={
          <>
            <button onClick={() => setIsDisposalOpen(false)} className="btn-secondary">
              取消
            </button>
            <button onClick={handleConfirmDisposal} className="btn-primary">
              提交处置结论
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-body text-copy font-semibold mb-2">
              流转处置状态 <span className="text-status-error">*</span>
            </label>
            <select
              value={disposalStatus}
              onChange={(e) => setDisposalStatus(e.target.value as VerificationExceptionRecord['handleStatus'])}
              className="input-control w-full cursor-pointer"
            >
              <option value="整改中">整改中（下达整改督办指令）</option>
              <option value="已闭环">已闭环（已完成合规复核归档）</option>
              <option value="已上报监管">已上报监管（移送国家网信办/公安部）</option>
            </select>
          </div>

          <div>
            <label className="block text-body text-copy font-semibold mb-2">
              处置记录与举证材料核查结论 <span className="text-status-error">*</span>
            </label>
            <textarea
              rows={3}
              value={disposalActionText}
              onChange={(e) => setDisposalActionText(e.target.value)}
              placeholder="请详述核验处置过程、主体提交的说明材料、复核结论及责任人意见..."
              className="textarea-control w-full"
            />
          </div>
        </div>
      </Modal>

    </div>
  );
};
