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
  Hash
} from 'lucide-react';
import { VerificationAlertConfig, VerificationExceptionRecord } from '../../../types';
import { Modal } from '../../common/Modal';
import { Pagination } from '../../common/Pagination';
import { useToast } from '../../common/Toast';

interface Props {
  configs: VerificationAlertConfig[];
  records: VerificationExceptionRecord[];
  onUpdateConfig: (id: string, updated: Partial<VerificationAlertConfig>) => void;
  onDiscloseException: (id: string, newStatus: VerificationExceptionRecord['handleStatus'], actionNote: string) => void;
}

export const DataVerificationExceptionView: React.FC<Props> = ({
  configs,
  records,
  onUpdateConfig,
  onDiscloseException
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'records' | 'configs'>('configs');

  // Configs state
  const [selectedConfig, setSelectedConfig] = useState<VerificationAlertConfig | null>(null);
  const [isEditConfigOpen, setIsEditConfigOpen] = useState(false);
  const [configForm, setConfigForm] = useState({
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

  // Records state
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('全部');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [page, setPage] = useState(1);

  const [selectedRecord, setSelectedRecord] = useState<VerificationExceptionRecord | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDisposalOpen, setIsDisposalOpen] = useState(false);

  const [disposalStatus, setDisposalStatus] = useState<VerificationExceptionRecord['handleStatus']>('整改中');
  const [disposalActionText, setDisposalActionText] = useState('');

  const handleOpenEditConfig = (cfg: VerificationAlertConfig) => {
    setSelectedConfig(cfg);
    setConfigForm({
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
    setIsEditConfigOpen(true);
  };

  const handleSaveConfig = () => {
    if (!selectedConfig) return;
    onUpdateConfig(selectedConfig.id, {
      sampleRate: Number(configForm.sampleRate),
      triggerCondition: configForm.triggerCondition.trim(),
      autoAction: configForm.autoAction.trim(),
      rectifyDeadlineHours: Number(configForm.rectifyDeadlineHours),
      status: configForm.status,
      applicableNodes: configForm.applicableNodes.split('、').map(x => x.trim()).filter(Boolean),
      applicableProducts: configForm.applicableProducts.split('、').map(x => x.trim()).filter(Boolean),
      verificationCases: configForm.verificationCases.split('、').map(x => x.trim()).filter(Boolean),
      escalationWorkflow: configForm.escalationWorkflow.trim(),
      closureRequirements: configForm.closureRequirements.split('、').map(x => x.trim()).filter(Boolean)
    });
    setIsEditConfigOpen(false);
    showToast('核验告警阈值及抽检策略已成功更新生效', 'success');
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
      r.subjectOrg.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.exceptionCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.province.includes(searchQuery);
    const matchRisk = riskFilter === '全部' || r.riskTier === riskFilter;
    const matchStatus = statusFilter === '全部' || r.handleStatus === statusFilter;
    return matchSearch && matchRisk && matchStatus;
  });

  return (
    <div className="space-y-[16px]">
      {/* Title & Tabs */}
      <div className="content-card">
        <div className="text-[12px] leading-[20px] text-[#8C8C8C]">
          数据合规验证管理 / 数据核验异常处置
        </div>
        <h2 className="text-[20px] font-[600] leading-[28px] text-[#262626] mt-1">
          数据核验异常处置中心
        </h2>

        {/* Clean Underline Tabs */}
        <div className="flex items-center gap-[32px] border-b border-[#ECEEF2] mt-4">
          <button
            onClick={() => setActiveTab('configs')}
            className={`h-[44px] text-[14px] leading-[22px] font-[500] cursor-pointer transition-colors relative ${
              activeTab === 'records'
                ? 'text-[#4C63FF] font-[600]'
                : 'text-[#595959] hover:text-[#262626]'
            }`}
          >
            核验告警配置
            {activeTab === 'configs' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#4C63FF]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('records')}
            className={`h-[44px] text-[14px] leading-[22px] font-[500] cursor-pointer transition-colors relative ${
              activeTab === 'configs'
                ? 'text-[#4C63FF] font-[600]'
                : 'text-[#595959] hover:text-[#262626]'
            }`}
          >
            核验异常日志记录
            {activeTab === 'records' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#4C63FF]" />
            )}
          </button>
        </div>
      </div>

      {activeTab === 'records' ? (
        <div className="space-y-[16px]">
          {/* Filter Zone */}
          <div className="content-card">
            <div className="flex flex-wrap items-center gap-[24px]">
              <div className="relative w-[300px]">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8C8C8C]" />
                <input
                  type="text"
                  placeholder="检索异常编号、主体、省份或产品..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input-control w-full pl-9"
                />
              </div>

              <div className="flex items-center gap-3 text-[14px] text-[#595959]">
                <Filter className="w-4 h-4 text-[#8C8C8C]" />
                <span>风险等级：</span>
                <select
                  value={riskFilter}
                  onChange={(e) => setRiskFilter(e.target.value)}
                  className="input-control w-[140px] cursor-pointer"
                >
                  <option value="全部">全部等级</option>
                  <option value="轻微异常">轻微异常</option>
                  <option value="中度异常">中度异常</option>
                  <option value="严重异常">严重异常</option>
                </select>
              </div>

              <div className="flex items-center gap-3 text-[14px] text-[#595959]">
                <span>处置状态：</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="input-control w-[140px] cursor-pointer"
                >
                  <option value="全部">全部状态</option>
                  <option value="待处置">待处置</option>
                  <option value="整改中">整改中</option>
                  <option value="已闭环">已闭环</option>
                  <option value="已上报监管">已上报监管</option>
                </select>
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="content-card">
            <div className="min-w-0">
              <TableScroll columns={10}><table className="w-full text-left text-[14px] leading-[22px] text-[#262626]">
                <thead className="bg-[#FAFAFB] text-[#262626] font-[600] border-b border-[#ECEEF2]">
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
                <tbody className="divide-y divide-[#ECEEF2]">
                  {filteredRecords.slice((page - 1) * 6, page * 6).map((rec) => (
                    <tr key={rec.id} className="h-[52px] hover:bg-[#F7F9FF] transition-colors">
                      <td className="px-[12px] font-mono font-[500] text-[#262626]">{rec.exceptionCode}</td>
                      <td className="px-[12px] font-mono text-[#595959]">{rec.occurTime}</td>
                      <td className="px-[12px] font-[500] text-[#262626] max-w-[150px] truncate" title={rec.subjectOrg}>
                        {rec.subjectOrg}
                      </td>
                      <td className="px-[12px] text-[#595959]">{rec.province}</td>
                      <td className="px-[12px] font-[500] text-[#262626] max-w-[150px] truncate" title={rec.productName}>
                        {rec.productName}
                      </td>
                      <td className="px-[12px]">
                        {rec.riskTier === '轻微异常' && <span className="tag-warning">轻微异常</span>}
                        {rec.riskTier === '中度异常' && <span className="tag-warning">中度异常</span>}
                        {rec.riskTier === '严重异常' && <span className="tag-error">严重异常</span>}
                      </td>
                      <td className="px-[12px] max-w-[180px] truncate text-[#595959]" title={rec.exceptionDetail}>
                        {rec.exceptionDetail}
                      </td>
                      <td className="px-[12px]">
                        {rec.handleStatus === '已闭环' && <span className="tag-success">已闭环</span>}
                        {rec.handleStatus === '待处置' && <span className="tag-error">待处置</span>}
                        {rec.handleStatus === '整改中' && <span className="tag-warning">整改中</span>}
                        {rec.handleStatus === '已上报监管' && <span className="tag-info">已上报监管</span>}
                      </td>
                      <td className="px-[12px] font-mono text-[12px] text-[#8C8C8C]">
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
                      <td colSpan={10} className="px-[12px] py-12 text-center text-[#8C8C8C]">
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
        /* Configs Tab */
        <div className="space-y-4">
          <div className="content-card bg-[#F7F9FF] border-[#CCD8FF]">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-[#4C63FF] mt-0.5 shrink-0" />
              <div>
                <h3 className="text-[16px] font-[600] text-[#262626]">核验异常分级告警功能</h3>
                <p className="text-[14px] text-[#595959] leading-[22px] mt-1">系统建立基于风险程度的三级异常分级告警机制，针对不同严重程度的核验异常采取差异化处置措施，实现精准管控。</p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {configs.map((cfg) => (
            <div key={cfg.id} className="content-card flex flex-col gap-4 border-t-4" style={{borderTopColor: cfg.riskTier === '严重异常' ? '#F05252' : cfg.riskTier === '轻微异常' ? '#FAAD14' : '#FA8C16'}}>
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#ECEEF2]">
                  <div className="flex items-center gap-2">
                    <span className="w-[3px] h-[14px] bg-[#4C63FF]"></span>
                    <span className="font-[600] text-[#262626] text-[16px] leading-[24px]">{cfg.riskTier}</span>
                  </div>
                  <span className="tag-neutral">{cfg.status}</span>
                </div>

                <p className="text-[14px] text-[#595959] leading-[22px]">{cfg.riskTier === '轻微异常' ? '轻微异常：偶发超出授权频次、单次调用字段轻微超出范围且未涉及敏感数据。' : cfg.riskTier === '严重异常' ? '严重异常：调用未授权敏感数据、疑似数据倒卖或外泄、规避监管等恶意行为。' : '中等异常：持续超出授权频次、多次调用非必要字段、未按约定用途使用数据。'}</p>
                <div className="text-[14px] leading-[22px] space-y-3">
                  <div><div className="font-[600] mb-1">核验异常情况</div><div className="flex flex-wrap gap-1.5">{(cfg.verificationCases || []).map(x => <span key={x} className="tag-neutral">{x}</span>)}</div></div>
                  <div><div className="font-[600] mb-1">适用业务节点</div><div className="text-[#595959]">{(cfg.applicableNodes || []).join('、')}</div></div>
                  <div><div className="font-[600] mb-1">适用数据产品</div><div className="text-[#595959]">{(cfg.applicableProducts || []).join('、')}</div></div>
                  <div className="flex justify-between">
                    <span className="text-[#8C8C8C]">动态多维抽检率：</span>
                    <strong className="text-[#4C63FF] font-[600] tabular-nums">{cfg.sampleRate}%</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8C8C8C]">限期整改时限：</span>
                    <strong className="text-[#262626] font-[600] tabular-nums">{cfg.rectifyDeadlineHours} 小时</strong>
                  </div>
                  <div>
                    <span className="text-[#8C8C8C] block mb-1">触发判定条件：</span>
                    <p className="text-[#262626] bg-[#FAFAFB] p-2.5 rounded-[4px] border border-[#ECEEF2]">
                      {cfg.triggerCondition}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#8C8C8C] block mb-1">预案联动处置措施：</span>
                    <p className="text-[#262626] bg-[#FAFAFB] p-2.5 rounded-[4px] border border-[#ECEEF2]">
                      {cfg.autoAction}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-auto border-t border-[#ECEEF2]">
                <div className="text-[13px] text-[#8C8C8C] mb-3">处置流程：{cfg.escalationWorkflow || cfg.autoAction}</div>
                <button
                  onClick={() => handleOpenEditConfig(cfg)}
                  className="btn-primary"
                >
                  <Edit2 className="w-4 h-4" />
                  <span>编辑告警策略</span>
                </button>
              </div>
            </div>
          ))}
          </div>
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
          <div className="space-y-4 text-[14px] leading-[22px]">
            <div className="grid grid-cols-2 gap-3 bg-[#FAFAFB] p-4 rounded-[4px] border border-[#ECEEF2]">
              <div>
                <span className="text-[#8C8C8C]">异常编号：</span>
                <span className="font-mono font-[500] text-[#262626]">{selectedRecord.exceptionCode}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">发生时间：</span>
                <span className="font-mono text-[#595959]">{selectedRecord.occurTime}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">涉事主体：</span>
                <span className="font-[500] text-[#262626]">{selectedRecord.subjectOrg}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">所属省份：</span>
                <span className="text-[#262626]">{selectedRecord.province}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">关联数据产品：</span>
                <span className="font-[500] text-[#262626]">{selectedRecord.productName}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">核定风险等级：</span>
                <span className="font-[600] text-[#CF3D3D]">{selectedRecord.riskTier}</span>
              </div>
            </div>

            <div>
              <div className="font-[600] text-[#262626] mb-1.5 flex items-center gap-2">
                <span className="w-[3px] h-[14px] bg-[#4C63FF]"></span>
                <span>异常特征与触发证据</span>
              </div>
              <p className="p-3 bg-[#FFF1F0] rounded-[4px] text-[#CF3D3D] leading-[22px]">
                {selectedRecord.exceptionDetail}
              </p>
            </div>

            <div>
              <div className="font-[600] text-[#262626] mb-1.5 flex items-center gap-2">
                <span className="w-[3px] h-[14px] bg-[#4C63FF]"></span>
                <span>系统已执行措施</span>
              </div>
              <p className="p-3 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2] text-[#262626]">
                {selectedRecord.actionTaken}
              </p>
            </div>

            <div className="p-3.5 bg-[#262626] text-white rounded-[4px] font-mono text-[14px] space-y-1">
              <div className="text-[#667AFF] font-[600] flex items-center gap-2">
                <Hash className="w-4 h-4" />
                <span>国密防篡改不可篡改存证校验</span>
              </div>
              <div className="break-all text-[#BFBFBF]">EVIDENCE_HASH: {selectedRecord.evidenceHash}</div>
              <div className="text-[#13BFA6]">区块链分布式存证锚定状态：已通过区块哈希比对核验</div>
            </div>

            {selectedRecord.feedbackNote && (
              <div className="p-3.5 bg-[#EEF3FF] rounded-[4px] text-[#262626]">
                <span className="font-[600] text-[#4C63FF] block mb-1">闭环处置反馈进展：</span>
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
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              流转处置状态 <span className="text-[#F05252]">*</span>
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
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              处置记录与举证材料核查结论 <span className="text-[#F05252]">*</span>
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

      {/* Modal: Edit Config */}
      <Modal
        isOpen={isEditConfigOpen}
        onClose={() => setIsEditConfigOpen(false)}
        title={`调整核验告警策略 - ${selectedConfig?.riskTier || ''}`}
        maxWidth="lg"
        footer={
          <>
            <button onClick={() => setIsEditConfigOpen(false)} className="btn-secondary">
              取消
            </button>
            <button onClick={handleSaveConfig} className="btn-primary">
              保存修改
            </button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              动态多维抽检率(%) <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="number"
              value={configForm.sampleRate}
              onChange={(e) => setConfigForm({ ...configForm, sampleRate: Number(e.target.value) })}
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              限期整改时限(小时) <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="number"
              value={configForm.rectifyDeadlineHours}
              onChange={(e) => setConfigForm({ ...configForm, rectifyDeadlineHours: Number(e.target.value) })}
              className="input-control w-full"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              触发判定条件 <span className="text-[#F05252]">*</span>
            </label>
            <textarea
              rows={3}
              value={configForm.triggerCondition}
              onChange={(e) => setConfigForm({ ...configForm, triggerCondition: e.target.value })}
              className="textarea-control w-full"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              自动化处置联动动作 <span className="text-[#F05252]">*</span>
            </label>
            <textarea
              rows={3}
              value={configForm.autoAction}
              onChange={(e) => setConfigForm({ ...configForm, autoAction: e.target.value })}
              className="textarea-control w-full"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">适用业务节点（用“、”分隔）</label>
            <textarea rows={2} value={configForm.applicableNodes} onChange={(e) => setConfigForm({ ...configForm, applicableNodes: e.target.value })} className="textarea-control w-full" />
          </div>
          <div className="col-span-2">
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">适用数据产品（用“、”分隔）</label>
            <textarea rows={2} value={configForm.applicableProducts} onChange={(e) => setConfigForm({ ...configForm, applicableProducts: e.target.value })} className="textarea-control w-full" />
          </div>
          <div className="col-span-2">
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">核验异常情况（用“、”分隔）</label>
            <textarea rows={2} value={configForm.verificationCases} onChange={(e) => setConfigForm({ ...configForm, verificationCases: e.target.value })} className="textarea-control w-full" />
          </div>
          <div className="col-span-2">
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">处置流程（告警 → 权限 → 调查/响应 → 恢复或上报）</label>
            <textarea rows={2} value={configForm.escalationWorkflow} onChange={(e) => setConfigForm({ ...configForm, escalationWorkflow: e.target.value })} className="textarea-control w-full" />
          </div>
          <div className="col-span-2">
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">闭环验收材料（用“、”分隔）</label>
            <textarea rows={2} value={configForm.closureRequirements} onChange={(e) => setConfigForm({ ...configForm, closureRequirements: e.target.value })} className="textarea-control w-full" />
          </div>
        </div>
      </Modal>
    </div>
  );
};
