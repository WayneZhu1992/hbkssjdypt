import { TableScroll } from '../../common/TableScroll';
import React, { useState } from 'react';
import {
  Search,
  Filter,
  Eye,
  CheckCircle2,
  XCircle,
  BellRing,
  Building2,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Clock,
  Sparkles
} from 'lucide-react';
import { DemandAuditItem } from '../../../types';
import { Modal } from '../../common/Modal';
import { Pagination } from '../../common/Pagination';
import { useToast } from '../../common/Toast';

interface Props {
  auditItems: DemandAuditItem[];
  onAuditApprove: (id: string, opinion: string) => void;
  onAuditReject: (id: string, reason: string) => void;
  onUrgeAudit: (id: string) => void;
}

export const DemandAuditView: React.FC<Props> = ({
  auditItems,
  onAuditApprove,
  onAuditReject,
  onUrgeAudit
}) => {
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('全部');
  const [page, setPage] = useState(1);

  const [selectedItem, setSelectedItem] = useState<DemandAuditItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [auditDecision, setAuditDecision] = useState<'通过' | '驳回'>('通过');
  const [auditComment, setAuditComment] = useState('');

  const handleOpenAudit = (item: DemandAuditItem, decision: '通过' | '驳回') => {
    setSelectedItem(item);
    setAuditDecision(decision);
    setAuditComment(decision === '通过' ? '经依法对标核验，工商背景真实，业务用途符合最小必要原则，准予挂牌调用。' : '');
    setIsAuditModalOpen(true);
  };

  const handleConfirmAudit = () => {
    if (!selectedItem) return;
    if (auditDecision === '驳回' && !auditComment.trim()) {
      showToast('审核驳回时必须详细填写退回修改依据与理由', 'warning');
      return;
    }
    if (auditDecision === '通过') {
      onAuditApprove(selectedItem.id, auditComment.trim());
      showToast(`需求编号【${selectedItem.demandNo}】已完成合规审核并正式通过`, 'success');
    } else {
      onAuditReject(selectedItem.id, auditComment.trim());
      showToast(`需求编号【${selectedItem.demandNo}】已被合规驳回`, 'info');
    }
    setIsAuditModalOpen(false);
  };

  const handleUrge = (item: DemandAuditItem) => {
    onUrgeAudit(item.id);
    showToast(`已向【${item.auditLevel}】审核责任人发送加急催办督办令`, 'warning');
  };

  const filteredItems = auditItems.filter((item) => {
    const matchSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.demandOrg.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.demandNo.toLowerCase().includes(searchQuery.toLowerCase());
    const matchLevel = levelFilter === '全部' || item.auditLevel === levelFilter;
    return matchSearch && matchLevel;
  });

  return (
    <div className="space-y-[16px]">
      {/* Title */}
      <div className="content-card flex items-center justify-between">
        <div>
          <div className="text-[12px] leading-[20px] text-[#8C8C8C]">
            数据需求管理 / 数据需求合规审核
          </div>
          <h2 className="text-[20px] font-[600] leading-[28px] text-[#262626] mt-1">
            跨省数据需求合规审核工作台
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="tag-info">
            待复审需求：<strong className="font-[600] tabular-nums ml-1">{auditItems.length}</strong> 项
          </span>
        </div>
      </div>

      {/* Filter Zone */}
      <div className="content-card">
        <div className="flex flex-wrap items-center gap-[24px]">
          <div className="relative w-[300px]">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8C8C8C]" />
            <input
              type="text"
              placeholder="检索需求编号、申请机构或标题..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-control w-full pl-9"
            />
          </div>

          <div className="flex items-center gap-3 text-[14px] text-[#595959]">
            <Filter className="w-4 h-4 text-[#8C8C8C]" />
            <span>审核层级：</span>
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="input-control w-[200px] cursor-pointer"
            >
              <option value="全部">全部审核层级</option>
              <option value="系统自动审核">系统自动审核</option>
              <option value="数据源与管理员人工审核">数据源与管理员人工审核</option>
              <option value="跨部门监管联合会审">跨部门监管联合会审</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="content-card">
        <div className="min-w-0">
          <TableScroll columns={9}><table className="w-full text-left text-[14px] leading-[22px] text-[#262626]">
            <thead className="bg-[#FAFAFB] text-[#262626] font-[600] border-b border-[#ECEEF2]">
              <tr className="h-[48px]">
                <th className="px-[12px]">需求编号</th>
                <th className="px-[12px]">需求标题</th>
                <th className="px-[12px]">申请主体机构</th>
                <th className="px-[12px]">流向省份</th>
                <th className="px-[12px]">审核层级机制</th>
                <th className="px-[12px]">真实性自动核验</th>
                <th className="px-[12px]">敏感词扫描</th>
                <th className="px-[12px]">承诺时限</th>
                <th className="px-[12px] text-center w-[160px]">审核操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEF2]">
              {filteredItems.slice((page - 1) * 6, page * 6).map((item) => (
                <tr key={item.id} className="h-[52px] hover:bg-[#F7F9FF] transition-colors">
                  <td className="px-[12px] font-mono font-[500] text-[#262626]">{item.demandNo}</td>
                  <td className="px-[12px] font-[500] text-[#262626] max-w-[200px] truncate" title={item.title}>
                    {item.title}
                  </td>
                  <td className="px-[12px] text-[#595959] max-w-[150px] truncate" title={item.demandOrg}>
                    {item.demandOrg}
                  </td>
                  <td className="px-[12px] font-[500] text-[#262626] whitespace-nowrap">
                    {item.sourceProvince} → {item.targetProvince}
                  </td>
                  <td className="px-[12px]">
                    <span className="tag-neutral">
                      {item.auditLevel}
                    </span>
                  </td>
                  <td className="px-[12px]">
                    <div className="flex items-center gap-1.5 text-[12px]">
                      <span className="text-[#109E89]">工商{item.truthCheckResult.businessRegistry}</span>
                      <span className="text-[#D9DDE5]">/</span>
                      <span className="text-[#1677FF]">信用{item.truthCheckResult.creditStatus}</span>
                    </div>
                  </td>
                  <td className="px-[12px]">
                    {item.sensitiveWordHits.length > 0 ? (
                      <span className="tag-error">
                        检出敏感词({item.sensitiveWordHits.length})
                      </span>
                    ) : (
                      <span className="text-[#109E89] text-[12px] font-[500]">未检出违规词</span>
                    )}
                  </td>
                  <td className="px-[12px]">
                    <div className="flex items-center gap-1 font-mono tabular-nums text-[#AD6800] text-[14px] font-[500]">
                      <Clock className="w-3.5 h-3.5 text-[#FAAD14]" />
                      <span>剩 {item.remainingHours}h / {item.auditTimeLimitHours}h</span>
                    </div>
                  </td>
                  <td className="px-[12px] text-center">
                    <div className="flex items-center justify-center gap-[12px]">
                      <button
                        onClick={() => {
                          setSelectedItem(item);
                          setIsDetailOpen(true);
                        }}
                        className="btn-text"
                      >
                        详情
                      </button>
                      <button
                        onClick={() => handleUrge(item)}
                        className="btn-text"
                      >
                        催办
                      </button>
                      <button
                        onClick={() => handleOpenAudit(item, '通过')}
                        className="btn-text"
                      >
                        通过
                      </button>
                      <button
                        onClick={() => handleOpenAudit(item, '驳回')}
                        className="btn-text danger"
                      >
                        驳回
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredItems.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-[12px] py-12 text-center text-[#8C8C8C]">
                    当前暂无待审核的跨省数据需求
                  </td>
                </tr>
              )}
            </tbody>
          </table></TableScroll>
        </div>

        <Pagination
          totalItems={filteredItems.length}
          currentPage={page}
          pageSize={6}
          onPageChange={setPage}
        />
      </div>

      {/* Modal: View Full Verification Card */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title={`需求真实性与合规审核卷宗 - ${selectedItem?.demandNo || ''}`}
        maxWidth="3xl"
        footer={
          <button onClick={() => setIsDetailOpen(false)} className="btn-secondary">
            返回
          </button>
        }
      >
        {selectedItem && (
          <div className="space-y-4 text-[14px] leading-[22px]">
            {/* Subject Info */}
            <div className="grid grid-cols-2 gap-3 bg-[#FAFAFB] p-4 rounded-[4px] border border-[#ECEEF2]">
              <div className="col-span-2">
                <span className="text-[#8C8C8C]">需求标题：</span>
                <span className="font-[600] text-[#262626] text-[16px]">{selectedItem.title}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">申报机构：</span>
                <span className="font-[500] text-[#262626]">{selectedItem.demandOrg}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">流向省份：</span>
                <span className="text-[#262626]">{selectedItem.sourceProvince} → {selectedItem.targetProvince}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">安全等级：</span>
                <span className="tag-neutral">{selectedItem.securityLevel}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">审核流转：</span>
                <span className="text-[#262626]">{selectedItem.auditLevel}</span>
              </div>
            </div>

            {/* Truth Check */}
            <div>
              <div className="font-[600] text-[#262626] mb-2 flex items-center gap-2">
                <span className="w-[3px] h-[14px] bg-[#4C63FF]"></span>
                <span>主体真实性多维核验结果</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2]">
                  <div className="text-[#8C8C8C] text-[12px] mb-1">国家工商登记核验</div>
                  <div className="font-[600] text-[#109E89]">{selectedItem.truthCheckResult.businessRegistry}</div>
                </div>
                <div className="p-3 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2]">
                  <div className="text-[#8C8C8C] text-[12px] mb-1">企业信用风险评定</div>
                  <div className="font-[600] text-[#1677FF]">{selectedItem.truthCheckResult.creditStatus}</div>
                </div>
                <div className="p-3 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2]">
                  <div className="text-[#8C8C8C] text-[12px] mb-1">业务实质逻辑关联</div>
                  <div className="font-[600] text-[#262626]">{selectedItem.truthCheckResult.businessLogicCheck}</div>
                </div>
              </div>
            </div>

            {/* Sensitive Words */}
            <div>
              <div className="font-[600] text-[#262626] mb-2 flex items-center gap-2">
                <span className="w-[3px] h-[14px] bg-[#4C63FF]"></span>
                <span>合规敏感词扫描检测结果</span>
              </div>
              {selectedItem.sensitiveWordHits.length > 0 ? (
                <div className="p-3 bg-[#FFF1F0] rounded-[4px] border border-[#F05252]/30 text-[#CF3D3D]">
                  <span className="font-[600] block mb-1">检测到以下重点监管敏感词：</span>
                  <div className="flex flex-wrap gap-2">
                    {selectedItem.sensitiveWordHits.map((w) => (
                      <span key={w} className="tag-error font-[600]">
                        {w}
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-[#E8FAF5] rounded-[4px] border border-[#13BFA6]/30 text-[#109E89]">
                  系统词库扫描完成，未发现违规违禁词及敏感越权字段。
                </div>
              )}
            </div>

            {/* Fields */}
            <div>
              <div className="font-[600] text-[#262626] mb-2 flex items-center gap-2">
                <span className="w-[3px] h-[14px] bg-[#4C63FF]"></span>
                <span>申请调取字段列表</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedItem.dataFields.map((f) => (
                  <span key={f} className="tag-info">
                    {f}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Audit Action */}
      <Modal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        title={auditDecision === '通过' ? '审核通过确认' : '审核驳回确认'}
        maxWidth="md"
        footer={
          <>
            <button onClick={() => setIsAuditModalOpen(false)} className="btn-secondary">
              取消
            </button>
            <button
              onClick={handleConfirmAudit}
              className={auditDecision === '通过' ? 'btn-primary' : 'h-[36px] px-4 rounded-[4px] text-white bg-[#F05252] hover:bg-[#cf3d3d] text-[14px] font-[500] cursor-pointer'}
            >
              确认{auditDecision}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="p-3.5 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2] text-[14px]">
            <span className="text-[#8C8C8C]">正在审核：</span>
            <span className="font-[500] text-[#262626] ml-1">{selectedItem?.demandNo} - {selectedItem?.title}</span>
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              {auditDecision === '通过' ? '合规审核批复意见' : '驳回依据与修改建议'} <span className="text-[#F05252]">*</span>
            </label>
            <textarea
              rows={3}
              value={auditComment}
              onChange={(e) => setAuditComment(e.target.value)}
              placeholder={auditDecision === '通过' ? '请填写核定结论...' : '请明确指出不符合规定的条款或需补充的证明材料...'}
              className="textarea-control w-full"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
