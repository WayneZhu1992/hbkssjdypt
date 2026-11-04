import { TableScroll } from '../../common/TableScroll';
import React, { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  Ban,
  Activity,
  Layers,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { CallBehaviorRule, CallBehaviorRecord } from '../../../types';
import { Modal } from '../../common/Modal';
import { Pagination } from '../../common/Pagination';
import { useToast } from '../../common/Toast';

interface Props {
  rules: CallBehaviorRule[];
  records: CallBehaviorRecord[];
  onAddRule: (rule: Omit<CallBehaviorRule, 'id' | 'updateTime'>) => void;
  onUpdateRule: (id: string, updated: Partial<CallBehaviorRule>) => void;
  onDeleteRule: (id: string) => void;
  onInterceptRecord: (id: string, result: CallBehaviorRecord['interceptResult'], note: string) => void;
}

export const CallBehaviorView: React.FC<Props> = ({
  rules,
  records,
  onAddRule,
  onUpdateRule,
  onDeleteRule,
  onInterceptRecord
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'records' | 'rules'>('records');

  // Rules state
  const [ruleSearch, setRuleSearch] = useState('');
  const [rulePage, setRulePage] = useState(1);
  const [isAddRuleOpen, setIsAddRuleOpen] = useState(false);
  const [isEditRuleOpen, setIsEditRuleOpen] = useState(false);
  const [selectedRule, setSelectedRule] = useState<CallBehaviorRule | null>(null);

  const [ruleFormData, setRuleFormData] = useState({
    ruleName: '',
    targetOrg: '全网主体默认通用',
    productName: '跨省企业纳税评级及社保参保',
    unitLimitCalls: 100,
    unitTimeWindow: '每分钟' as CallBehaviorRule['unitTimeWindow'],
    singleRecordLimit: 100,
    dailyCumulativeLimit: 50000,
    allowedTimeRange: '08:00 - 20:00',
    ipWhiteListInput: '10.158.*.*, 172.16.*.*',
    geoFencingInput: '广东省, 上海市, 浙江省, 江苏省',
    status: '启用' as '启用' | '停用'
  });

  // Records state
  const [recordSearch, setRecordSearch] = useState('');
  const [resultFilter, setResultFilter] = useState('全部');
  const [recordPage, setRecordPage] = useState(1);

  const [selectedRecord, setSelectedRecord] = useState<CallBehaviorRecord | null>(null);
  const [isRecordDetailOpen, setIsRecordDetailOpen] = useState(false);
  const [isManualBlockOpen, setIsManualBlockOpen] = useState(false);
  const [blockAction, setBlockAction] = useState<CallBehaviorRecord['interceptResult']>('熔断阻断');
  const [blockReason, setBlockReason] = useState('');

  const handleOpenAddRule = () => {
    setRuleFormData({
      ruleName: '',
      targetOrg: '全网主体默认通用',
      productName: '跨省企业纳税评级及社保参保',
      unitLimitCalls: 100,
      unitTimeWindow: '每分钟',
      singleRecordLimit: 100,
      dailyCumulativeLimit: 50000,
      allowedTimeRange: '08:00 - 20:00',
      ipWhiteListInput: '10.158.*.*, 172.16.*.*',
      geoFencingInput: '广东省, 上海市, 浙江省, 江苏省',
      status: '启用'
    });
    setIsAddRuleOpen(true);
  };

  const handleOpenEditRule = (rule: CallBehaviorRule) => {
    setSelectedRule(rule);
    setRuleFormData({
      ruleName: rule.ruleName,
      targetOrg: rule.targetOrg,
      productName: rule.productName,
      unitLimitCalls: rule.unitLimitCalls,
      unitTimeWindow: rule.unitTimeWindow,
      singleRecordLimit: rule.singleRecordLimit,
      dailyCumulativeLimit: rule.dailyCumulativeLimit,
      allowedTimeRange: rule.allowedTimeRange,
      ipWhiteListInput: rule.ipWhiteList.join(', '),
      geoFencingInput: rule.geoFencing.join(', '),
      status: rule.status
    });
    setIsEditRuleOpen(true);
  };

  const handleSaveAddRule = () => {
    if (!ruleFormData.ruleName.trim() || !ruleFormData.productName.trim()) {
      showToast('请完整填写调用行为规则名称与适用数据产品', 'warning');
      return;
    }
    const ips = ruleFormData.ipWhiteListInput.split(/[,，\s]+/).filter(Boolean);
    const geos = ruleFormData.geoFencingInput.split(/[,，\s]+/).filter(Boolean);

    onAddRule({
      ruleName: ruleFormData.ruleName.trim(),
      targetOrg: ruleFormData.targetOrg.trim(),
      productName: ruleFormData.productName.trim(),
      unitLimitCalls: Number(ruleFormData.unitLimitCalls),
      unitTimeWindow: ruleFormData.unitTimeWindow,
      singleRecordLimit: Number(ruleFormData.singleRecordLimit),
      dailyCumulativeLimit: Number(ruleFormData.dailyCumulativeLimit),
      allowedTimeRange: ruleFormData.allowedTimeRange,
      ipWhiteList: ips,
      geoFencing: geos,
      status: ruleFormData.status
    });
    setIsAddRuleOpen(false);
    showToast('调用行为审查规则配置已下发至实时流引擎', 'success');
  };

  const handleSaveEditRule = () => {
    if (!selectedRule) return;
    const ips = ruleFormData.ipWhiteListInput.split(/[,，\s]+/).filter(Boolean);
    const geos = ruleFormData.geoFencingInput.split(/[,，\s]+/).filter(Boolean);

    onUpdateRule(selectedRule.id, {
      ruleName: ruleFormData.ruleName.trim(),
      targetOrg: ruleFormData.targetOrg.trim(),
      productName: ruleFormData.productName.trim(),
      unitLimitCalls: Number(ruleFormData.unitLimitCalls),
      unitTimeWindow: ruleFormData.unitTimeWindow,
      singleRecordLimit: Number(ruleFormData.singleRecordLimit),
      dailyCumulativeLimit: Number(ruleFormData.dailyCumulativeLimit),
      allowedTimeRange: ruleFormData.allowedTimeRange,
      ipWhiteList: ips,
      geoFencing: geos,
      status: ruleFormData.status
    });
    setIsEditRuleOpen(false);
    showToast('调用行为规则已成功更新', 'success');
  };

  const handleDeleteRule = (id: string) => {
    if (confirm('确认删除该调用行为审查规则？')) {
      onDeleteRule(id);
      showToast('规则已成功删除', 'info');
    }
  };

  const handleOpenBlock = (rec: CallBehaviorRecord) => {
    setSelectedRecord(rec);
    setBlockAction('熔断阻断');
    setBlockReason('检测到恶意攻击或非授权批量抓取行为，执行手动紧急阻断');
    setIsManualBlockOpen(true);
  };

  const handleConfirmBlock = () => {
    if (!selectedRecord) return;
    onInterceptRecord(selectedRecord.id, blockAction, blockReason);
    setIsManualBlockOpen(false);
    showToast(`已对主体【${selectedRecord.callerOrg}】执行【${blockAction}】并下发黑名单`, 'warning');
  };

  const filteredRules = rules.filter(
    (r) =>
      r.ruleName.toLowerCase().includes(ruleSearch.toLowerCase()) ||
      r.productName.toLowerCase().includes(ruleSearch.toLowerCase()) ||
      r.targetOrg.toLowerCase().includes(ruleSearch.toLowerCase())
  );

  const filteredRecords = records.filter((rec) => {
    const matchSearch =
      rec.callerOrg.toLowerCase().includes(recordSearch.toLowerCase()) ||
      rec.productName.toLowerCase().includes(recordSearch.toLowerCase()) ||
      rec.callIp.includes(recordSearch);
    const matchResult = resultFilter === '全部' || rec.interceptResult === resultFilter;
    return matchSearch && matchResult;
  });

  return (
    <div className="space-y-[16px]">
      {/* Title */}
      <div className="content-card">
        <div className="text-[12px] leading-[20px] text-[#8C8C8C]">
          全链路审计管理 / 调用行为审查管理
        </div>
        <h2 className="text-[20px] font-[600] leading-[28px] text-[#262626] mt-1">
          跨省数据调用行为审查中枢
        </h2>

        {/* Clean Underline Tabs */}
        <div className="flex items-center gap-[32px] border-b border-[#ECEEF2] mt-4">
          <button
            onClick={() => setActiveTab('records')}
            className={`h-[44px] text-[14px] leading-[22px] font-[500] cursor-pointer transition-colors relative ${
              activeTab === 'records'
                ? 'text-[#4C63FF] font-[600]'
                : 'text-[#595959] hover:text-[#262626]'
            }`}
          >
            调用行为实时审查记录
            {activeTab === 'records' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#4C63FF]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`h-[44px] text-[14px] leading-[22px] font-[500] cursor-pointer transition-colors relative ${
              activeTab === 'rules'
                ? 'text-[#4C63FF] font-[600]'
                : 'text-[#595959] hover:text-[#262626]'
            }`}
          >
            调用行为规则配置
            {activeTab === 'rules' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#4C63FF]" />
            )}
          </button>
        </div>
      </div>

      {activeTab === 'records' ? (
        <div className="space-y-[16px]">
          {/* Action & Filter Zone */}
          <div className="content-card">
            <div className="flex flex-wrap items-center justify-between gap-[16px]">
              <div className="flex flex-wrap items-center gap-[24px]">
                <div className="relative w-[300px]">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8C8C8C]" />
                  <input
                    type="text"
                    placeholder="检索调用主体、产品名称或IP地址..."
                    value={recordSearch}
                    onChange={(e) => setRecordSearch(e.target.value)}
                    className="input-control w-full pl-9"
                  />
                </div>

                <div className="flex items-center gap-3 text-[14px] text-[#595959]">
                  <Filter className="w-4 h-4 text-[#8C8C8C]" />
                  <span>审查处置结果：</span>
                  <select
                    value={resultFilter}
                    onChange={(e) => setResultFilter(e.target.value)}
                    className="input-control w-[160px] cursor-pointer"
                  >
                    <option value="全部">全部处置</option>
                    <option value="正常放行">正常放行</option>
                    <option value="二次身份核验">二次身份核验</option>
                    <option value="熔断阻断">熔断阻断</option>
                    <option value="已封禁账户">已封禁账户</option>
                  </select>
                </div>
              </div>

              <div className="text-[14px] text-[#8C8C8C]">
                毫秒级流式计算比对基线模型，偏离异常即刻分级熔断
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="content-card">
            <div className="min-w-0">
              <TableScroll columns={11}><table className="w-full text-left text-[14px] leading-[22px] text-[#262626]">
                <thead className="bg-[#FAFAFB] text-[#262626] font-[600] border-b border-[#ECEEF2]">
                  <tr className="h-[48px]">
                    <th className="px-[12px]">调用时间</th>
                    <th className="px-[12px]">调用方主体机构</th>
                    <th className="px-[12px]">省份</th>
                    <th className="px-[12px]">调取数据产品</th>
                    <th className="px-[12px]">调用IP</th>
                    <th className="px-[12px] text-right">调用速率（次/分）</th><th className="px-[12px]">速率阈值（次/分）</th>
                    <th className="px-[12px] text-right">基线偏离度</th>
                    <th className="px-[12px] text-right">风险分</th>
                    <th className="px-[12px]">审查处置结果</th>
                    <th className="px-[12px] text-center w-[120px]">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF2]">
                  {filteredRecords.slice((recordPage - 1) * 6, recordPage * 6).map((rec) => (
                    <tr key={rec.id} className="h-[52px] hover:bg-[#F7F9FF] transition-colors">
                      <td className="px-[12px] font-mono text-[#595959]">{rec.callTime}</td>
                      <td className="px-[12px] font-[500] text-[#262626] max-w-[140px] truncate" title={rec.callerOrg}>
                        {rec.callerOrg}
                      </td>
                      <td className="px-[12px] text-[#595959]">{rec.callerProvince}</td>
                      <td className="px-[12px] font-[500] text-[#262626] max-w-[140px] truncate" title={rec.productName}>
                        {rec.productName}
                      </td>
                      <td className="px-[12px] font-mono text-[#595959]">{rec.callIp}</td>
                      <td className="px-[12px] text-right font-mono tabular-nums">
                        <span className={rec.currentRate > rec.limitRate ? 'text-[#CF3D3D] font-[600]' : 'text-[#262626]'}>
                          {rec.currentRate}
                        </span>
                        </td><td className="px-[12px]">{rec.limitRate}
                      </td>
                      <td className="px-[12px] text-right font-mono tabular-nums">
                        <span className={rec.baselineDeviation > 100 ? 'text-[#CF3D3D] font-[600]' : 'text-[#595959]'}>
                          +{rec.baselineDeviation}%
                        </span>
                      </td>
                      <td className="px-[12px] text-right font-mono tabular-nums font-[600]">
                        <span className={rec.riskScore > 70 ? 'text-[#CF3D3D]' : rec.riskScore > 30 ? 'text-[#AD6800]' : 'text-[#109E89]'}>
                          {rec.riskScore}
                        </span>
                      </td>
                      <td className="px-[12px]">
                        {rec.interceptResult === '正常放行' && <span className="tag-success">正常放行</span>}
                        {rec.interceptResult === '二次身份核验' && <span className="tag-warning">二次身份核验</span>}
                        {rec.interceptResult === '熔断阻断' && <span className="tag-error">熔断阻断</span>}
                        {rec.interceptResult === '已封禁账户' && <span className="tag-error">已封禁账户</span>}
                      </td>
                      <td className="px-[12px] text-center">
                        <div className="flex items-center justify-center gap-[12px]">
                          <button
                            onClick={() => {
                              setSelectedRecord(rec);
                              setIsRecordDetailOpen(true);
                            }}
                            className="btn-text"
                          >
                            画像
                          </button>
                          {rec.interceptResult !== '熔断阻断' && rec.interceptResult !== '已封禁账户' && (
                            <button
                              onClick={() => handleOpenBlock(rec)}
                              className="btn-text danger"
                            >
                              强阻断
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredRecords.length === 0 && (
                    <tr>
                      <td colSpan={11} className="px-[12px] py-12 text-center text-[#8C8C8C]">
                        暂无符合条件的实时调用流水记录
                      </td>
                    </tr>
                  )}
                </tbody>
              </table></TableScroll>
            </div>

            <Pagination
              totalItems={filteredRecords.length}
              currentPage={recordPage}
              pageSize={6}
              onPageChange={setRecordPage}
            />
          </div>
        </div>
      ) : (
        /* Rules Tab */
        <div className="space-y-[16px]">
          {/* Action & Filter Zone */}
          <div className="content-card">
            <div className="flex flex-wrap items-center justify-between gap-[16px]">
              <div className="relative w-[300px]">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8C8C8C]" />
                <input
                  type="text"
                  placeholder="搜索规则名称、主体或数据产品..."
                  value={ruleSearch}
                  onChange={(e) => setRuleSearch(e.target.value)}
                  className="input-control w-full pl-9"
                />
              </div>

              <button onClick={handleOpenAddRule} className="btn-primary">
                <Plus className="w-4 h-4" />
                <span>新建调用行为规则配置</span>
              </button>
            </div>
          </div>

          {/* Table Container */}
          <div className="content-card">
            <div className="min-w-0">
              <TableScroll columns={10}><table className="w-full text-left text-[14px] leading-[22px] text-[#262626]">
                <thead className="bg-[#FAFAFB] text-[#262626] font-[600] border-b border-[#ECEEF2]">
                  <tr className="h-[48px]">
                    <th className="px-[12px]">规则名称</th>
                    <th className="px-[12px]">适用主体对象</th>
                    <th className="px-[12px]">受限数据产品</th>
                    <th className="px-[12px] text-right">单位时间限额</th>
                    <th className="px-[12px] text-right">单次记录上限</th>
                    <th className="px-[12px] text-right">日累计上限</th>
                    <th className="px-[12px]">允许时段</th>
                    <th className="px-[12px]">跨省地理围栏</th>
                    <th className="px-[12px]">状态</th>
                    <th className="px-[12px] text-center w-[120px]">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF2]">
                  {filteredRules.slice((rulePage - 1) * 6, rulePage * 6).map((rule) => (
                    <tr key={rule.id} className="h-[52px] hover:bg-[#F7F9FF] transition-colors">
                      <td className="px-[12px] font-[600] text-[#262626]">{rule.ruleName}</td>
                      <td className="px-[12px] text-[#595959]">{rule.targetOrg}</td>
                      <td className="px-[12px] font-[500] text-[#262626] max-w-[140px] truncate" title={rule.productName}>
                        {rule.productName}
                      </td>
                      <td className="px-[12px] text-right font-mono tabular-nums font-[500] text-[#262626]">
                        {rule.unitLimitCalls} 次/{rule.unitTimeWindow.replace('每', '')}
                      </td>
                      <td className="px-[12px] text-right font-mono tabular-nums text-[#595959]">{rule.singleRecordLimit} 条</td>
                      <td className="px-[12px] text-right font-mono tabular-nums text-[#595959]">{rule.dailyCumulativeLimit.toLocaleString()} 次</td>
                      <td className="px-[12px] font-mono text-[#595959]">{rule.allowedTimeRange}</td>
                      <td className="px-[12px] max-w-[140px] truncate text-[#595959]" title={rule.geoFencing.join('、')}>
                        {rule.geoFencing.join('、')}
                      </td>
                      <td className="px-[12px]">
                        <span className={rule.status === '启用' ? 'tag-success' : 'tag-neutral'}>
                          {rule.status}
                        </span>
                      </td>
                      <td className="px-[12px] text-center">
                        <div className="flex items-center justify-center gap-[12px]">
                          <button
                            onClick={() => handleOpenEditRule(rule)}
                            className="btn-text"
                          >
                            编辑
                          </button>
                          <button
                            onClick={() => handleDeleteRule(rule.id)}
                            className="btn-text danger"
                          >
                            删除
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredRules.length === 0 && (
                    <tr>
                      <td colSpan={10} className="px-[12px] py-12 text-center text-[#8C8C8C]">
                        暂无配置的调用行为审查规则
                      </td>
                    </tr>
                  )}
                </tbody>
              </table></TableScroll>
            </div>

            <Pagination
              totalItems={filteredRules.length}
              currentPage={rulePage}
              pageSize={6}
              onPageChange={setRulePage}
            />
          </div>
        </div>
      )}

      {/* Modal: View Record Profile Detail */}
      <Modal
        isOpen={isRecordDetailOpen}
        onClose={() => setIsRecordDetailOpen(false)}
        title={`实时调用行为特征画像 - ${selectedRecord?.callerOrg || ''}`}
        maxWidth="lg"
        footer={
          <button onClick={() => setIsRecordDetailOpen(false)} className="btn-secondary">
            返回
          </button>
        }
      >
        {selectedRecord && (
          <div className="space-y-4 text-[14px] leading-[22px]">
            <div className="grid grid-cols-2 gap-3 bg-[#FAFAFB] p-4 rounded-[4px] border border-[#ECEEF2]">
              <div>
                <span className="text-[#8C8C8C]">调用主体：</span>
                <span className="font-[600] text-[#262626]">{selectedRecord.callerOrg}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">归属省份：</span>
                <span className="text-[#262626]">{selectedRecord.callerProvince}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">目标数据产品：</span>
                <span className="font-[500] text-[#262626]">{selectedRecord.productName}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">请求源IP：</span>
                <span className="font-mono text-[#262626]">{selectedRecord.callIp}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2]">
                <span className="text-[#8C8C8C] text-[12px] block mb-1">瞬时调用频次：</span>
                <div className="font-mono text-[16px] font-[600] text-[#262626]">
                  {selectedRecord.currentRate} <span className="text-[12px] font-normal text-[#8C8C8C]">/ {selectedRecord.limitRate}次</span>
                </div>
              </div>
              <div className="p-3 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2]">
                <span className="text-[#8C8C8C] text-[12px] block mb-1">历史基线偏离度：</span>
                <div className="font-mono text-[16px] font-[600] text-[#AD6800]">
                  +{selectedRecord.baselineDeviation}%
                </div>
              </div>
              <div className="p-3 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2]">
                <span className="text-[#8C8C8C] text-[12px] block mb-1">综合安全风险评分：</span>
                <div className={`font-mono text-[16px] font-[600] ${selectedRecord.riskScore > 70 ? 'text-[#CF3D3D]' : 'text-[#109E89]'}`}>
                  {selectedRecord.riskScore} 分
                </div>
              </div>
            </div>

            {selectedRecord.handlingRemark && (
              <div className="p-3.5 bg-[#EEF3FF] rounded-[4px] text-[#262626]">
                <span className="font-[600] text-[#4C63FF] block mb-1">流引擎审查判定依据：</span>
                <div>{selectedRecord.handlingRemark}</div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal: Manual Intercept/Block */}
      <Modal
        isOpen={isManualBlockOpen}
        onClose={() => setIsManualBlockOpen(false)}
        title="紧急调用行为强制干预与熔断"
        maxWidth="md"
        footer={
          <>
            <button onClick={() => setIsManualBlockOpen(false)} className="btn-secondary">
              取消
            </button>
            <button
              onClick={handleConfirmBlock}
              className="h-[36px] px-4 rounded-[4px] text-white bg-[#F05252] hover:bg-[#cf3d3d] text-[14px] font-[500] cursor-pointer"
            >
              立即执行阻断
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              干预处置动作 <span className="text-[#F05252]">*</span>
            </label>
            <select
              value={blockAction}
              onChange={(e) => setBlockAction(e.target.value as CallBehaviorRecord['interceptResult'])}
              className="input-control w-full cursor-pointer"
            >
              <option value="熔断阻断">即刻熔断切断该链路（封锁当前访问令牌）</option>
              <option value="二次身份核验">降级为二次身份核验（要求短信验证码）</option>
              <option value="已封禁账户">永久封禁该主体接入账户并加入跨省失信名单</option>
            </select>
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              处置原因与督办依据 <span className="text-[#F05252]">*</span>
            </label>
            <textarea
              rows={3}
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="请明确阐述执行紧急阻断的事实依据与安全风险等级..."
              className="textarea-control w-full"
            />
          </div>
        </div>
      </Modal>

      {/* Modal: Add/Edit Rule */}
      <Modal
        isOpen={isAddRuleOpen || isEditRuleOpen}
        onClose={() => {
          setIsAddRuleOpen(false);
          setIsEditRuleOpen(false);
        }}
        title={isAddRuleOpen ? '新建调用行为规则配置' : `修改调用行为规则 - ${selectedRule?.ruleName || ''}`}
        maxWidth="3xl"
        footer={
          <>
            <button
              onClick={() => {
                setIsAddRuleOpen(false);
                setIsEditRuleOpen(false);
              }}
              className="btn-secondary"
            >
              取消
            </button>
            <button
              onClick={isAddRuleOpen ? handleSaveAddRule : handleSaveEditRule}
              className="btn-primary"
            >
              保存下发
            </button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              规则名称 <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="text"
              value={ruleFormData.ruleName}
              onChange={(e) => setRuleFormData({ ...ruleFormData, ruleName: e.target.value })}
              placeholder="例：重点危化品跨省轨迹实时频控规则"
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              适用主体对象 <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="text"
              value={ruleFormData.targetOrg}
              onChange={(e) => setRuleFormData({ ...ruleFormData, targetOrg: e.target.value })}
              placeholder="输入特定主体名称，或填写'全网主体默认通用'"
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              适用数据产品 <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="text"
              value={ruleFormData.productName}
              onChange={(e) => setRuleFormData({ ...ruleFormData, productName: e.target.value })}
              placeholder="例：跨省企业纳税评级及社保参保"
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              单位时间上限(次) <span className="text-[#F05252]">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={ruleFormData.unitLimitCalls}
                onChange={(e) => setRuleFormData({ ...ruleFormData, unitLimitCalls: Number(e.target.value) })}
                className="input-control w-2/3"
              />
              <select
                value={ruleFormData.unitTimeWindow}
                onChange={(e) => setRuleFormData({ ...ruleFormData, unitTimeWindow: e.target.value as CallBehaviorRule['unitTimeWindow'] })}
                className="input-control w-1/3 cursor-pointer"
              >
                <option value="每分钟">每分钟</option>
                <option value="每小时">每小时</option>
                <option value="每日">每日</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              单次调用最大记录数 <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="number"
              value={ruleFormData.singleRecordLimit}
              onChange={(e) => setRuleFormData({ ...ruleFormData, singleRecordLimit: Number(e.target.value) })}
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              单日累计调用上限(次) <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="number"
              value={ruleFormData.dailyCumulativeLimit}
              onChange={(e) => setRuleFormData({ ...ruleFormData, dailyCumulativeLimit: Number(e.target.value) })}
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              允许调用时段 <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="text"
              value={ruleFormData.allowedTimeRange}
              onChange={(e) => setRuleFormData({ ...ruleFormData, allowedTimeRange: e.target.value })}
              placeholder="例：08:00 - 20:00 或 全天24小时"
              className="input-control w-full"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              IP白名单范围（以逗号分隔，支持通配符*） <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="text"
              value={ruleFormData.ipWhiteListInput}
              onChange={(e) => setRuleFormData({ ...ruleFormData, ipWhiteListInput: e.target.value })}
              placeholder="例：10.158.42.*, 172.16.50.*"
              className="input-control w-full"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              跨省地理围栏白名单（以逗号分隔） <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="text"
              value={ruleFormData.geoFencingInput}
              onChange={(e) => setRuleFormData({ ...ruleFormData, geoFencingInput: e.target.value })}
              placeholder="例：广东省, 上海市, 浙江省, 江苏省"
              className="input-control w-full"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
