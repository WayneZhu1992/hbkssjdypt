import { TableScroll } from '../../common/TableScroll';
import React, { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  AlertTriangle,
  Scale,
  CheckCircle2,
  XCircle,
  FileText
} from 'lucide-react';
import { DeliveryStandardConfig, DeliveryMonitorRecord, DataClassificationLevel } from '../../../types';
import { Modal } from '../../common/Modal';
import { Pagination } from '../../common/Pagination';
import { useToast } from '../../common/Toast';

interface Props {
  standards: DeliveryStandardConfig[];
  records: DeliveryMonitorRecord[];
  onAddStandard: (std: Omit<DeliveryStandardConfig, 'id' | 'updateTime'>) => void;
  onUpdateStandard: (id: string, updated: Partial<DeliveryStandardConfig>) => void;
  onDeleteStandard: (id: string) => void;
  onHandleBreach: (id: string, handleStatus: DeliveryMonitorRecord['handleStatus'], handlerName: string) => void;
}

export const DeliveryComplianceView: React.FC<Props> = ({
  standards,
  records,
  onAddStandard,
  onUpdateStandard,
  onDeleteStandard,
  onHandleBreach
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'records' | 'standards'>('records');

  // Standards state
  const [stdPage, setStdPage] = useState(1);
  const [isAddStdOpen, setIsAddStdOpen] = useState(false);
  const [isEditStdOpen, setIsEditStdOpen] = useState(false);
  const [selectedStd, setSelectedStd] = useState<DeliveryStandardConfig | null>(null);

  const [stdFormData, setStdFormData] = useState({
    productType: 'API服务' as DeliveryStandardConfig['productType'],
    securityLevel: '重要数据' as DataClassificationLevel,
    availabilityRate: 99.9,
    maxResponseTimeMs: 800,
    dataIntegrityRate: 99.5,
    fieldAccuracyRate: 99.8,
    slaTimeoutRule: '单次超过800ms记为超时，连续超时3次记为一般违约',
    status: '启用' as '启用' | '停用'
  });

  // Records state
  const [recordSearch, setRecordSearch] = useState('');
  const [complianceFilter, setComplianceFilter] = useState('全部');
  const [recordPage, setRecordPage] = useState(1);

  const [selectedRecord, setSelectedRecord] = useState<DeliveryMonitorRecord | null>(null);
  const [isRecordDetailOpen, setIsRecordDetailOpen] = useState(false);
  const [isBreachModalOpen, setIsBreachModalOpen] = useState(false);
  const [breachAction, setBreachAction] = useState<DeliveryMonitorRecord['handleStatus']>('已扣罚违约金');
  const [handlerName, setHandlerName] = useState('李振华（履约监察处）');

  const handleOpenAddStd = () => {
    setStdFormData({
      productType: 'API服务',
      securityLevel: '重要数据',
      availabilityRate: 99.9,
      maxResponseTimeMs: 800,
      dataIntegrityRate: 99.5,
      fieldAccuracyRate: 99.8,
      slaTimeoutRule: '单次超过800ms记为超时，单日超时率超过1%记为一般违约',
      status: '启用'
    });
    setIsAddStdOpen(true);
  };

  const handleOpenEditStd = (std: DeliveryStandardConfig) => {
    setSelectedStd(std);
    setStdFormData({
      productType: std.productType,
      securityLevel: std.securityLevel,
      availabilityRate: std.availabilityRate,
      maxResponseTimeMs: std.maxResponseTimeMs,
      dataIntegrityRate: std.dataIntegrityRate,
      fieldAccuracyRate: std.fieldAccuracyRate,
      slaTimeoutRule: std.slaTimeoutRule,
      status: std.status
    });
    setIsEditStdOpen(true);
  };

  const handleSaveAddStd = () => {
    onAddStandard({
      productType: stdFormData.productType,
      securityLevel: stdFormData.securityLevel,
      availabilityRate: Number(stdFormData.availabilityRate),
      maxResponseTimeMs: Number(stdFormData.maxResponseTimeMs),
      dataIntegrityRate: Number(stdFormData.dataIntegrityRate),
      fieldAccuracyRate: Number(stdFormData.fieldAccuracyRate),
      slaTimeoutRule: stdFormData.slaTimeoutRule.trim(),
      status: stdFormData.status
    });
    setIsAddStdOpen(false);
    showToast('交付履约标准规则已成功新增并写入合同约束附件', 'success');
  };

  const handleSaveEditStd = () => {
    if (!selectedStd) return;
    onUpdateStandard(selectedStd.id, {
      productType: stdFormData.productType,
      securityLevel: stdFormData.securityLevel,
      availabilityRate: Number(stdFormData.availabilityRate),
      maxResponseTimeMs: Number(stdFormData.maxResponseTimeMs),
      dataIntegrityRate: Number(stdFormData.dataIntegrityRate),
      fieldAccuracyRate: Number(stdFormData.fieldAccuracyRate),
      slaTimeoutRule: stdFormData.slaTimeoutRule.trim(),
      status: stdFormData.status
    });
    setIsEditStdOpen(false);
    showToast('交付履约标准配置已修改更新', 'success');
  };

  const handleDeleteStd = (id: string) => {
    if (confirm('确认删除该交付履约标准规范？')) {
      onDeleteStandard(id);
      showToast('履约标准配置已成功移除', 'info');
    }
  };

  const handleOpenBreach = (rec: DeliveryMonitorRecord) => {
    setSelectedRecord(rec);
    setBreachAction(rec.complianceStatus === '严重违约' ? '已暂停服务' : '已扣罚违约金');
    setIsBreachModalOpen(true);
  };

  const handleConfirmBreach = () => {
    if (!selectedRecord) return;
    onHandleBreach(selectedRecord.id, breachAction, handlerName);
    setIsBreachModalOpen(false);
    showToast(`违约记录【${selectedRecord.traceId}】处置成功，已变更为【${breachAction}】`, 'success');
  };

  const filteredRecords = records.filter((r) => {
    const matchSearch =
      r.providerOrg.toLowerCase().includes(recordSearch.toLowerCase()) ||
      r.consumerOrg.toLowerCase().includes(recordSearch.toLowerCase()) ||
      r.productName.toLowerCase().includes(recordSearch.toLowerCase()) ||
      r.traceId.toLowerCase().includes(recordSearch.toLowerCase());
    const matchCompliance = complianceFilter === '全部' || r.complianceStatus === complianceFilter;
    return matchSearch && matchCompliance;
  });

  return (
    <div className="space-y-[16px]">
      {/* Title */}
      <div className="content-card">
        <div className="text-[12px] leading-[20px] text-[#8C8C8C]">
          产品定价与交付管理 / 交付履约管控
        </div>
        <h2 className="text-[20px] font-[600] leading-[28px] text-[#262626] mt-1">
          跨省数据交付履约管控中心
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
            履约监测记录
            {activeTab === 'records' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#4C63FF]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('standards')}
            className={`h-[44px] text-[14px] leading-[22px] font-[500] cursor-pointer transition-colors relative ${
              activeTab === 'standards'
                ? 'text-[#4C63FF] font-[600]'
                : 'text-[#595959] hover:text-[#262626]'
            }`}
          >
            交付履约标准配置
            {activeTab === 'standards' && (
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
                  placeholder="检索流水TraceID、供给方、消费方或产品..."
                  value={recordSearch}
                  onChange={(e) => setRecordSearch(e.target.value)}
                  className="input-control w-full pl-9"
                />
              </div>

              <div className="flex items-center gap-3 text-[14px] text-[#595959]">
                <Filter className="w-4 h-4 text-[#8C8C8C]" />
                <span>履约达标状态：</span>
                <select
                  value={complianceFilter}
                  onChange={(e) => setComplianceFilter(e.target.value)}
                  className="input-control w-[140px] cursor-pointer"
                >
                  <option value="全部">全部状态</option>
                  <option value="履约达标">履约达标</option>
                  <option value="轻微违约">轻微违约</option>
                  <option value="一般违约">一般违约</option>
                  <option value="严重违约">严重违约</option>
                </select>
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="content-card">
            <div className="min-w-0">
              <TableScroll columns={11}><table className="w-full text-left text-[14px] leading-[22px] text-[#262626]">
                <thead className="bg-[#FAFAFB] text-[#262626] font-[600] border-b border-[#ECEEF2]">
                  <tr className="h-[48px]">
                    <th className="px-[12px]">调用TraceID</th>
                    <th className="px-[12px]">交付时间</th>
                    <th className="px-[12px]">数据供给主体</th>
                    <th className="px-[12px]">数据消费主体</th>
                    <th className="px-[12px]">关联数据产品</th>
                    <th className="px-[12px] text-right">实际耗时</th><th className="px-[12px]">SLA限额</th>
                    <th className="px-[12px] text-right">准确率</th>
                    <th className="px-[12px]">履约状态</th>
                    <th className="px-[12px]">违约处理进展</th>
                    <th className="px-[12px] text-center w-[120px]">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF2]">
                  {filteredRecords.slice((recordPage - 1) * 6, recordPage * 6).map((r) => (
                    <tr key={r.id} className="h-[52px] hover:bg-[#F7F9FF] transition-colors">
                      <td className="px-[12px] font-mono font-[500] text-[#262626]">{r.traceId}</td>
                      <td className="px-[12px] font-mono text-[#595959]">{r.transTime}</td>
                      <td className="px-[12px] font-[500] text-[#262626] max-w-[130px] truncate" title={r.providerOrg}>
                        {r.providerOrg}
                      </td>
                      <td className="px-[12px] text-[#595959] max-w-[130px] truncate" title={r.consumerOrg}>
                        {r.consumerOrg}
                      </td>
                      <td className="px-[12px] font-[500] text-[#262626] max-w-[140px] truncate" title={r.productName}>
                        {r.productName}
                      </td>
                      <td className="px-[12px] text-right font-mono tabular-nums">
                        <span className={r.latencyMs > r.standardLatencyMs ? 'text-[#CF3D3D] font-[600]' : 'text-[#262626]'}>
                          {r.latencyMs}ms
                        </span>
                        </td><td className="px-[12px]">{r.standardLatencyMs}ms
                      </td>
                      <td className="px-[12px] text-right font-mono tabular-nums font-[500]">
                        <span className={r.accuracyRate < 99 ? 'text-[#AD6800]' : 'text-[#109E89]'}>
                          {r.accuracyRate}%
                        </span>
                      </td>
                      <td className="px-[12px]">
                        {r.complianceStatus === '履约达标' && <span className="tag-success">履约达标</span>}
                        {r.complianceStatus === '轻微违约' && <span className="tag-warning">轻微违约</span>}
                        {r.complianceStatus === '一般违约' && <span className="tag-warning">一般违约</span>}
                        {r.complianceStatus === '严重违约' && <span className="tag-error">严重违约</span>}
                      </td>
                      <td className="px-[12px]">
                        <span className="tag-neutral">
                          {r.handleStatus}
                        </span>
                      </td>
                      <td className="px-[12px] text-center">
                        <div className="flex items-center justify-center gap-[12px]">
                          <button
                            onClick={() => {
                              setSelectedRecord(r);
                              setIsRecordDetailOpen(true);
                            }}
                            className="btn-text"
                          >
                            详情
                          </button>
                          {r.complianceStatus !== '履约达标' && (
                            <button
                              onClick={() => handleOpenBreach(r)}
                              className="btn-text danger"
                            >
                              处置
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredRecords.length === 0 && (
                    <tr>
                      <td colSpan={11} className="px-[12px] py-12 text-center text-[#8C8C8C]">
                        暂无符合条件的履约监测记录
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
        /* Standards Tab */
        <div className="space-y-[16px]">
          <div className="content-card flex justify-end">
            <button onClick={handleOpenAddStd} className="btn-primary">
              <Plus className="w-4 h-4" />
              <span>新增交付履约标准配置</span>
            </button>
          </div>

          <div className="content-card">
            <div className="min-w-0">
              <TableScroll columns={10}><table className="w-full text-left text-[14px] leading-[22px] text-[#262626]">
                <thead className="bg-[#FAFAFB] text-[#262626] font-[600] border-b border-[#ECEEF2]">
                  <tr className="h-[48px]">
                    <th className="px-[12px]">标准编号</th>
                    <th className="px-[12px]">产品类型</th>
                    <th className="px-[12px]">安全等级</th>
                    <th className="px-[12px] text-right">可用性标准</th>
                    <th className="px-[12px] text-right">最大响应时延</th>
                    <th className="px-[12px] text-right">数据完整度</th>
                    <th className="px-[12px] text-right">字段准确率</th>
                    <th className="px-[12px]">SLA超时判定与扣罚规则</th>
                    <th className="px-[12px]">状态</th>
                    <th className="px-[12px] text-center w-[120px]">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF2]">
                  {standards.slice((stdPage - 1) * 6, stdPage * 6).map((std) => (
                    <tr key={std.id} className="h-[52px] hover:bg-[#F7F9FF] transition-colors">
                      <td className="px-[12px] font-mono font-[500] text-[#262626]">{std.id}</td>
                      <td className="px-[12px] font-[500] text-[#262626]">{std.productType}</td>
                      <td className="px-[12px]">
                        <span className="tag-neutral">{std.securityLevel}</span>
                      </td>
                      <td className="px-[12px] text-right font-mono tabular-nums">{std.availabilityRate}%</td>
                      <td className="px-[12px] text-right font-mono tabular-nums font-[500] text-[#262626]">{std.maxResponseTimeMs} ms</td>
                      <td className="px-[12px] text-right font-mono tabular-nums">{std.dataIntegrityRate}%</td>
                      <td className="px-[12px] text-right font-mono tabular-nums font-[600] text-[#109E89]">{std.fieldAccuracyRate}%</td>
                      <td className="px-[12px] max-w-[200px] truncate text-[#595959]" title={std.slaTimeoutRule}>
                        {std.slaTimeoutRule}
                      </td>
                      <td className="px-[12px]">
                        <span className={std.status === '启用' ? 'tag-success' : 'tag-neutral'}>
                          {std.status}
                        </span>
                      </td>
                      <td className="px-[12px] text-center">
                        <div className="flex items-center justify-center gap-[12px]">
                          <button
                            onClick={() => handleOpenEditStd(std)}
                            className="btn-text"
                          >
                            编辑
                          </button>
                          <button
                            onClick={() => handleDeleteStd(std.id)}
                            className="btn-text danger"
                          >
                            删除
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table></TableScroll>
            </div>

            <Pagination
              totalItems={standards.length}
              currentPage={stdPage}
              pageSize={6}
              onPageChange={setStdPage}
            />
          </div>
        </div>
      )}

      {/* Modal: View Record Detail */}
      <Modal
        isOpen={isRecordDetailOpen}
        onClose={() => setIsRecordDetailOpen(false)}
        title={`交付履约探针监测详情 - ${selectedRecord?.traceId || ''}`}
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
                <span className="text-[#8C8C8C]">调用TraceID：</span>
                <span className="font-mono text-[#262626] font-[500]">{selectedRecord.traceId}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">交付时间：</span>
                <span className="font-mono text-[#595959]">{selectedRecord.transTime}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">数据供给方：</span>
                <span className="font-[500] text-[#262626]">{selectedRecord.providerOrg}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">数据消费方：</span>
                <span className="font-[500] text-[#262626]">{selectedRecord.consumerOrg}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">交付产品：</span>
                <span className="font-[500] text-[#262626]">{selectedRecord.productName}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">产品类型：</span>
                <span className="tag-neutral">{selectedRecord.productType}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2]">
                <span className="text-[#8C8C8C] block mb-1">接口响应耗时：</span>
                <div className="text-[18px] font-[600] font-mono text-[#262626]">
                  {selectedRecord.latencyMs} ms
                  <span className="text-[12px] font-normal text-[#8C8C8C] ml-2">（标准限额: {selectedRecord.standardLatencyMs} ms）</span>
                </div>
              </div>
              <div className="p-3.5 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2]">
                <span className="text-[#8C8C8C] block mb-1">字段准确度指标：</span>
                <div className="text-[18px] font-[600] font-mono text-[#109E89]">
                  {selectedRecord.accuracyRate}%
                </div>
              </div>
            </div>

            {selectedRecord.breachReason && (
              <div className="p-3.5 bg-[#FFF1F0] rounded-[4px] border border-[#F05252]/30 text-[#CF3D3D]">
                <span className="font-[600] block mb-1">履约违约判定依据：</span>
                <div>{selectedRecord.breachReason}</div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal: Breach Disposal */}
      <Modal
        isOpen={isBreachModalOpen}
        onClose={() => setIsBreachModalOpen(false)}
        title={`履约违约处理 - ${selectedRecord?.traceId || ''}`}
        maxWidth="md"
        footer={
          <>
            <button onClick={() => setIsBreachModalOpen(false)} className="btn-secondary">
              取消
            </button>
            <button onClick={handleConfirmBreach} className="btn-primary">
              确认处置
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              违约处置措施 <span className="text-[#F05252]">*</span>
            </label>
            <select
              value={breachAction}
              onChange={(e) => setBreachAction(e.target.value as DeliveryMonitorRecord['handleStatus'])}
              className="input-control w-full cursor-pointer"
            >
              <option value="已扣罚违约金">扣除履约保证金并下发警示通报（一般违约）</option>
              <option value="已暂停服务">立即暂停该产品跨省接口服务权限（严重违约）</option>
              <option value="已扣减信用">扣减该经营主体跨省要素市场信用评级10分</option>
              <option value="已达标">复核通过：撤销违约警报归档</option>
            </select>
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              处置执行监察专员 <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="text"
              value={handlerName}
              onChange={(e) => setHandlerName(e.target.value)}
              className="input-control w-full"
            />
          </div>
        </div>
      </Modal>

      {/* Modal: Add/Edit Standard */}
      <Modal
        isOpen={isAddStdOpen || isEditStdOpen}
        onClose={() => {
          setIsAddStdOpen(false);
          setIsEditStdOpen(false);
        }}
        title={isAddStdOpen ? '新增交付履约标准配置' : `修改交付履约标准 - ${selectedStd?.id || ''}`}
        maxWidth="lg"
        footer={
          <>
            <button
              onClick={() => {
                setIsAddStdOpen(false);
                setIsEditStdOpen(false);
              }}
              className="btn-secondary"
            >
              取消
            </button>
            <button
              onClick={isAddStdOpen ? handleSaveAddStd : handleSaveEditStd}
              className="btn-primary"
            >
              保存生效
            </button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              产品类型 <span className="text-[#F05252]">*</span>
            </label>
            <select
              value={stdFormData.productType}
              onChange={(e) => setStdFormData({ ...stdFormData, productType: e.target.value as DeliveryStandardConfig['productType'] })}
              className="input-control w-full cursor-pointer"
            >
              <option value="API服务">API服务</option>
              <option value="加工数据">加工数据</option>
              <option value="原始数据">原始数据</option>
              <option value="数据报告">数据报告</option>
            </select>
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              安全分级 <span className="text-[#F05252]">*</span>
            </label>
            <select
              value={stdFormData.securityLevel}
              onChange={(e) => setStdFormData({ ...stdFormData, securityLevel: e.target.value as DataClassificationLevel })}
              className="input-control w-full cursor-pointer"
            >
              <option value="公开数据">公开数据</option>
              <option value="内部数据">内部数据</option>
              <option value="重要数据">重要数据</option>
              <option value="核心数据">核心数据</option>
            </select>
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              可用性标准指标(%) <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              value={stdFormData.availabilityRate}
              onChange={(e) => setStdFormData({ ...stdFormData, availabilityRate: Number(e.target.value) })}
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              最大响应时间(ms) <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="number"
              value={stdFormData.maxResponseTimeMs}
              onChange={(e) => setStdFormData({ ...stdFormData, maxResponseTimeMs: Number(e.target.value) })}
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              数据完整度指标(%) <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="number"
              step="0.1"
              value={stdFormData.dataIntegrityRate}
              onChange={(e) => setStdFormData({ ...stdFormData, dataIntegrityRate: Number(e.target.value) })}
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              字段准确率指标(%) <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              value={stdFormData.fieldAccuracyRate}
              onChange={(e) => setStdFormData({ ...stdFormData, fieldAccuracyRate: Number(e.target.value) })}
              className="input-control w-full"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              SLA超时判定与违约认定规则 <span className="text-[#F05252]">*</span>
            </label>
            <textarea
              rows={3}
              value={stdFormData.slaTimeoutRule}
              onChange={(e) => setStdFormData({ ...stdFormData, slaTimeoutRule: e.target.value })}
              className="textarea-control w-full"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
