import { TableScroll } from '../../common/TableScroll';
import React, { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  XCircle,
  Share2,
  FileText,
  AlertTriangle,
  Building,
  ShieldAlert,
  SendHorizontal
} from 'lucide-react';
import {
  DeliveryFeedbackApplication,
  DeliveryFeedbackAuditItem
} from '../../../types';
import { Modal } from '../../common/Modal';
import { Pagination } from '../../common/Pagination';
import { useToast } from '../../common/Toast';

interface Props {
  applications: DeliveryFeedbackApplication[];
  auditItems: DeliveryFeedbackAuditItem[];
  onAddApplication: (app: Omit<DeliveryFeedbackApplication, 'id' | 'complaintNo' | 'submitTime' | 'status'>) => void;
  onAuditFeedback: (id: string, conclusion: '形式审查通过' | '已立案核查' | '已驳回') => void;
  onTransferClue: (
    id: string,
    department: DeliveryFeedbackAuditItem['transferDepartment'],
    transferDocNo: string
  ) => void;
}

export const DeliveryFeedbackView: React.FC<Props> = ({
  applications,
  auditItems,
  onAddApplication,
  onAuditFeedback,
  onTransferClue
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'audit' | 'apply'>('audit');

  // Apply state
  const [applyPage, setApplyPage] = useState(1);
  const [isAddApplyOpen, setIsAddApplyOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState<DeliveryFeedbackApplication | null>(null);
  const [isAppDetailOpen, setIsAppDetailOpen] = useState(false);

  const [applyFormData, setApplyFormData] = useState({
    complainantOrg: '',
    respondentOrg: '',
    transactionOrderNo: '',
    productName: '',
    complaintType: '数据质量不符' as DeliveryFeedbackApplication['complaintType'],
    complaintDesc: '',
    evidenceFilesInput: '测试抓包报文.pcap, 合同指标附件.pdf'
  });

  // Audit state
  const [auditSearch, setAuditSearch] = useState('');
  const [auditPage, setAuditPage] = useState(1);
  const [selectedAudit, setSelectedAudit] = useState<DeliveryFeedbackAuditItem | null>(null);
  const [isAuditDetailOpen, setIsAuditDetailOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

  const [transferDept, setTransferDept] = useState<DeliveryFeedbackAuditItem['transferDepartment']>('省委网信办');
  const [transferMemo, setTransferMemo] = useState('');

  const handleOpenAddApply = () => {
    setApplyFormData({
      complainantOrg: '',
      respondentOrg: '',
      transactionOrderNo: `ORD-20261027-${Math.floor(1000 + Math.random() * 9000)}`,
      productName: '',
      complaintType: '数据质量不符',
      complaintDesc: '',
      evidenceFilesInput: '接口错误返回码抓包日志.pcap, 跨省服务指标协议SLA.pdf'
    });
    setIsAddApplyOpen(true);
  };

  const handleSaveApply = () => {
    if (!applyFormData.complainantOrg.trim() || !applyFormData.respondentOrg.trim() || !applyFormData.productName.trim()) {
      showToast('请完整填写投诉方、被投诉方及关联数据产品', 'warning');
      return;
    }
    const files = applyFormData.evidenceFilesInput
      .split(/[,，]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    onAddApplication({
      complainantOrg: applyFormData.complainantOrg.trim(),
      respondentOrg: applyFormData.respondentOrg.trim(),
      transactionOrderNo: applyFormData.transactionOrderNo.trim(),
      productName: applyFormData.productName.trim(),
      complaintType: applyFormData.complaintType,
      evidenceFiles: files,
      complaintDesc: applyFormData.complaintDesc.trim() || '申请对交付数据质量及接口指标进行复查核实。'
    });
    setIsAddApplyOpen(false);
    showToast('交付结果反馈投诉工单已提交，进入形式审核队列', 'success');
  };

  const handleAuditAction = (item: DeliveryFeedbackAuditItem, status: '形式审查通过' | '已立案核查' | '已驳回') => {
    onAuditFeedback(item.id, status);
    showToast(`工单【${item.complaintNo}】审查完成：状态变更为【${status}】`, 'success');
  };

  const handleOpenTransfer = (item: DeliveryFeedbackAuditItem) => {
    setSelectedAudit(item);
    setTransferDept('省委网信办');
    setTransferMemo('');
    setIsTransferModalOpen(true);
  };

  const handleConfirmTransfer = () => {
    if (!selectedAudit) return;
    const docNo = `跨省数据违规移送字[2026]第${Math.floor(100 + Math.random() * 900)}号`;
    onTransferClue(selectedAudit.id, transferDept, docNo);
    setIsTransferModalOpen(false);
    showToast(`违规线索已移交【${transferDept}】，公函编号【${docNo}】`, 'success');
  };

  const filteredAuditItems = auditItems.filter((i) => {
    return (
      i.complaintNo.toLowerCase().includes(auditSearch.toLowerCase()) ||
      i.complainantOrg.toLowerCase().includes(auditSearch.toLowerCase()) ||
      i.respondentOrg.toLowerCase().includes(auditSearch.toLowerCase()) ||
      i.productName.toLowerCase().includes(auditSearch.toLowerCase())
    );
  });

  return (
    <div className="space-y-[16px]">
      {/* Title */}
      <div className="content-card">
        <div className="text-[12px] leading-[20px] text-[#8C8C8C]">
          产品定价与交付管理 / 交付结果反馈
        </div>
        <h2 className="text-[20px] font-[600] leading-[28px] text-[#262626] mt-1">
          跨省交付结果反馈与线索转办中枢
        </h2>

        {/* Clean Underline Tabs */}
        <div className="flex items-center gap-[32px] border-b border-[#ECEEF2] mt-4">
          <button
            onClick={() => setActiveTab('audit')}
            className={`h-[44px] text-[14px] leading-[22px] font-[500] cursor-pointer transition-colors relative ${
              activeTab === 'audit'
                ? 'text-[#4C63FF] font-[600]'
                : 'text-[#595959] hover:text-[#262626]'
            }`}
          >
            交付结果反馈审核
            {activeTab === 'audit' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#4C63FF]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('apply')}
            className={`h-[44px] text-[14px] leading-[22px] font-[500] cursor-pointer transition-colors relative ${
              activeTab === 'apply'
                ? 'text-[#4C63FF] font-[600]'
                : 'text-[#595959] hover:text-[#262626]'
            }`}
          >
            交付结果反馈申请
            {activeTab === 'apply' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#4C63FF]" />
            )}
          </button>
        </div>
      </div>

      {activeTab === 'audit' ? (
        <div className="space-y-[16px]">
          {/* Action & Filter Zone */}
          <div className="content-card">
            <div className="flex flex-wrap items-center justify-between gap-[16px]">
              <div className="relative w-[300px]">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8C8C8C]" />
                <input
                  type="text"
                  placeholder="检索举报单号、主体或产品..."
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  className="input-control w-full pl-9"
                />
              </div>

              <div className="text-[14px] text-[#8C8C8C]">
                支持一键核验交易探针日志与违约证据链，涉黑产违法线索支持一键转办监管部门
              </div>
            </div>
          </div>

          {/* Table Container */}
          <div className="content-card">
            <div className="min-w-0">
              <TableScroll columns={9}><table className="w-full text-left text-[14px] leading-[22px] text-[#262626]">
                <thead className="bg-[#FAFAFB] text-[#262626] font-[600] border-b border-[#ECEEF2]">
                  <tr className="h-[48px]">
                    <th className="px-[12px]">投诉工单号</th>
                    <th className="px-[12px]">投诉举报主体</th>
                    <th className="px-[12px]">被投诉对象</th>
                    <th className="px-[12px]">涉案数据产品</th>
                    <th className="px-[12px]">投诉问题类型</th>
                    <th className="px-[12px]">合同与日志核验</th>
                    <th className="px-[12px]">审核结论</th>
                    <th className="px-[12px]">监管转办状态</th>
                    <th className="px-[12px] text-center w-[160px]">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF2]">
                  {filteredAuditItems.slice((auditPage - 1) * 6, auditPage * 6).map((item) => (
                    <tr key={item.id} className="h-[52px] hover:bg-[#F7F9FF] transition-colors">
                      <td className="px-[12px] font-mono font-[500] text-[#262626]">{item.complaintNo}</td>
                      <td className="px-[12px] font-[500] text-[#262626] max-w-[140px] truncate" title={item.complainantOrg}>
                        {item.complainantOrg}
                      </td>
                      <td className="px-[12px] text-[#CF3D3D] font-[500] max-w-[140px] truncate" title={item.respondentOrg}>
                        {item.respondentOrg}
                      </td>
                      <td className="px-[12px] font-[500] text-[#262626] max-w-[140px] truncate" title={item.productName}>
                        {item.productName}
                      </td>
                      <td className="px-[12px]">
                        {item.complaintType === '数据倒卖黑产' ? (
                          <span className="tag-error">{item.complaintType}</span>
                        ) : (
                          <span className="tag-warning">{item.complaintType}</span>
                        )}
                      </td>
                      <td className="px-[12px]">
                        <div className="text-[12px] leading-[18px]">
                          <div className="text-[#262626]">{item.contractCheckResult}</div>
                          <div className="text-[#8C8C8C]">{item.logVerifiedStatus}</div>
                        </div>
                      </td>
                      <td className="px-[12px]">
                        <span className="font-[500] text-[#262626]">{item.status}</span>
                      </td>
                      <td className="px-[12px]">
                        {item.transferStatus === '已转办监管部门' ? (
                          <span className="tag-info">已移交{item.transferDepartment}</span>
                        ) : item.transferStatus === '待转办' ? (
                          <span className="tag-error">待转办执法部门</span>
                        ) : (
                          <span className="tag-neutral">内部闭环处置</span>
                        )}
                      </td>
                      <td className="px-[12px] text-center">
                        <div className="flex items-center justify-center gap-[12px]">
                          <button
                            onClick={() => {
                              setSelectedAudit(item);
                              setIsAuditDetailOpen(true);
                            }}
                            className="btn-text"
                          >
                            核验卷宗
                          </button>

                          {item.transferStatus !== '已转办监管部门' && (
                            <button
                              onClick={() => handleOpenTransfer(item)}
                              className="btn-text"
                            >
                              转办
                            </button>
                          )}

                          {item.status !== '已立案核查' && (
                            <button
                              onClick={() => handleAuditAction(item, '已立案核查')}
                              className="btn-text"
                            >
                              立案
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredAuditItems.length === 0 && (
                    <tr>
                      <td colSpan={9} className="px-[12px] py-12 text-center text-[#8C8C8C]">
                        暂无符合条件的交付反馈工单
                      </td>
                    </tr>
                  )}
                </tbody>
              </table></TableScroll>
            </div>

            <Pagination
              totalItems={filteredAuditItems.length}
              currentPage={auditPage}
              pageSize={6}
              onPageChange={setAuditPage}
            />
          </div>
        </div>
      ) : (
        /* Applications Tab */
        <div className="space-y-[16px]">
          <div className="content-card flex justify-end">
            <button onClick={handleOpenAddApply} className="btn-primary">
              <Plus className="w-4 h-4" />
              <span>发起交付结果反馈投诉</span>
            </button>
          </div>

          <div className="content-card">
            <div className="min-w-0">
              <TableScroll columns={9}><table className="w-full text-left text-[14px] leading-[22px] text-[#262626]">
                <thead className="bg-[#FAFAFB] text-[#262626] font-[600] border-b border-[#ECEEF2]">
                  <tr className="h-[48px]">
                    <th className="px-[12px]">投诉工单号</th>
                    <th className="px-[12px]">提交时间</th>
                    <th className="px-[12px]">投诉举报机构</th>
                    <th className="px-[12px]">被投诉机构</th>
                    <th className="px-[12px]">涉案订单号</th>
                    <th className="px-[12px]">涉及产品</th>
                    <th className="px-[12px]">投诉事由分类</th>
                    <th className="px-[12px]">当前状态</th>
                    <th className="px-[12px] text-center w-[100px]">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF2]">
                  {applications.slice((applyPage - 1) * 6, applyPage * 6).map((app) => (
                    <tr key={app.id} className="h-[52px] hover:bg-[#F7F9FF] transition-colors">
                      <td className="px-[12px] font-mono font-[500] text-[#262626]">{app.complaintNo}</td>
                      <td className="px-[12px] font-mono text-[#595959]">{app.submitTime}</td>
                      <td className="px-[12px] font-[500] text-[#262626] max-w-[150px] truncate">{app.complainantOrg}</td>
                      <td className="px-[12px] text-[#595959] max-w-[150px] truncate">{app.respondentOrg}</td>
                      <td className="px-[12px] font-mono text-[#595959]">{app.transactionOrderNo}</td>
                      <td className="px-[12px] font-[500] text-[#262626] max-w-[150px] truncate">{app.productName}</td>
                      <td className="px-[12px]">
                        <span className="tag-neutral">{app.complaintType}</span>
                      </td>
                      <td className="px-[12px]">
                        <span className="tag-info">
                          {app.status}
                        </span>
                      </td>
                      <td className="px-[12px] text-center">
                        <button
                          onClick={() => {
                            setSelectedApp(app);
                            setIsAppDetailOpen(true);
                          }}
                          className="btn-text"
                        >
                          查看
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table></TableScroll>
            </div>

            <Pagination
              totalItems={applications.length}
              currentPage={applyPage}
              pageSize={6}
              onPageChange={setApplyPage}
            />
          </div>
        </div>
      )}

      {/* Modal: View Audit Detail */}
      <Modal
        isOpen={isAuditDetailOpen}
        onClose={() => setIsAuditDetailOpen(false)}
        title={`交付反馈审查与证据核对 - ${selectedAudit?.complaintNo || ''}`}
        maxWidth="lg"
        footer={
          <button onClick={() => setIsAuditDetailOpen(false)} className="btn-secondary">
            返回
          </button>
        }
      >
        {selectedAudit && (
          <div className="space-y-4 text-[14px] leading-[22px]">
            <div className="grid grid-cols-2 gap-3 bg-[#FAFAFB] p-4 rounded-[4px] border border-[#ECEEF2]">
              <div>
                <span className="text-[#8C8C8C]">投诉举报主体：</span>
                <span className="font-[600] text-[#262626]">{selectedAudit.complainantOrg}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">被投诉涉嫌违规方：</span>
                <span className="font-[600] text-[#CF3D3D]">{selectedAudit.respondentOrg}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">交易订单号：</span>
                <span className="font-mono text-[#262626]">{selectedAudit.transactionOrderNo}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">数据产品：</span>
                <span className="font-[500] text-[#262626]">{selectedAudit.productName}</span>
              </div>
            </div>

            <div>
              <div className="font-[600] text-[#262626] mb-1.5 flex items-center gap-2">
                <span className="w-[3px] h-[14px] bg-[#4C63FF]"></span>
                <span>投诉详细情况与举报事实陈述</span>
              </div>
              <p className="p-3 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2] text-[#262626] leading-[22px]">
                {selectedAudit.complaintDesc}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2]">
                <span className="text-[#8C8C8C] block mb-1">形式审查结果：</span>
                <div className="font-[600] text-[#262626]">{selectedAudit.contractCheckResult}</div>
              </div>
              <div className="p-3.5 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2]">
                <span className="text-[#8C8C8C] block mb-1">交付探针日志核验：</span>
                <div className="font-[600] text-[#109E89]">{selectedAudit.logVerifiedStatus}</div>
              </div>
            </div>

            {selectedAudit.transferDocNo && (
              <div className="p-3.5 bg-[#EAF3FF] rounded-[4px] border border-[#1677FF]/30 text-[#1677FF]">
                <div className="font-[600] mb-1">行政司法移交公函存证：</div>
                <div>已依法转办：{selectedAudit.transferDepartment}（移送公函编号：{selectedAudit.transferDocNo}）</div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal: Transfer Clue to Government Authority */}
      <Modal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        title="违规违法线索依法转办监管部门"
        maxWidth="lg"
        footer={
          <>
            <button onClick={() => setIsTransferModalOpen(false)} className="btn-secondary">
              取消
            </button>
            <button onClick={handleConfirmTransfer} className="btn-primary">
              生成移交公函并转办
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="p-3.5 bg-[#FFF7E6] rounded-[4px] border border-[#FAAD14]/30 text-[#AD6800] text-[14px] leading-[22px]">
            对于涉嫌黑产倒卖、非法盗取国家核心数据、伪造官方身份等严重违法犯罪线索，系统将自动汇总完整证据链、交付日志及数字签名，向对应行政执法与司法监管部门发送正式转办函。
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              转办移送主管机关 <span className="text-[#F05252]">*</span>
            </label>
            <select
              value={transferDept}
              onChange={(e) => setTransferDept(e.target.value as DeliveryFeedbackAuditItem['transferDepartment'])}
              className="input-control w-full cursor-pointer"
            >
              <option value="省委网信办">省委网信办（网络安全与数据安全监管局）</option>
              <option value="省公安厅网安总队">省公安厅网安总队（涉嫌侵犯公民个人信息与数据黑产）</option>
              <option value="省市场监督管理局">省市场监督管理局（不正当竞争与价格垄断调查处）</option>
            </select>
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              移交办理意见与证据链提要 <span className="text-[#F05252]">*</span>
            </label>
            <textarea
              rows={3}
              value={transferMemo}
              onChange={(e) => setTransferMemo(e.target.value)}
              placeholder="请阐明移交依据、核查发现的实质违法事实、随附的存证哈希数据包..."
              className="textarea-control w-full"
            />
          </div>
        </div>
      </Modal>

      {/* Modal: Add Apply */}
      <Modal
        isOpen={isAddApplyOpen}
        onClose={() => setIsAddApplyOpen(false)}
        title="发起跨省交付结果反馈投诉"
        maxWidth="lg"
        footer={
          <>
            <button onClick={() => setIsAddApplyOpen(false)} className="btn-secondary">
              取消
            </button>
            <button onClick={handleSaveApply} className="btn-primary">
              提交投诉
            </button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              投诉举报机构名称 <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="text"
              value={applyFormData.complainantOrg}
              onChange={(e) => setApplyFormData({ ...applyFormData, complainantOrg: e.target.value })}
              placeholder="例：浙江海创商业保理有限公司"
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              被投诉机构名称 <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="text"
              value={applyFormData.respondentOrg}
              onChange={(e) => setApplyFormData({ ...applyFormData, respondentOrg: e.target.value })}
              placeholder="例：上海数通信息科技服务部"
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              跨省交易订单编号 <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="text"
              value={applyFormData.transactionOrderNo}
              onChange={(e) => setApplyFormData({ ...applyFormData, transactionOrderNo: e.target.value })}
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              涉案数据产品名称 <span className="text-[#F05252]">*</span>
            </label>
            <input
              type="text"
              value={applyFormData.productName}
              onChange={(e) => setApplyFormData({ ...applyFormData, productName: e.target.value })}
              placeholder="例：跨省企业纳税评级及社保参保"
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              投诉问题分类 <span className="text-[#F05252]">*</span>
            </label>
            <select
              value={applyFormData.complaintType}
              onChange={(e) => setApplyFormData({ ...applyFormData, complaintType: e.target.value as DeliveryFeedbackApplication['complaintType'] })}
              className="input-control w-full cursor-pointer"
            >
              <option value="数据质量不符">数据质量不符（准确度/完整度未达标）</option>
              <option value="接口频繁超载">接口频繁超载（严重超时或宕机断流）</option>
              <option value="超额加收费用">超额加收费用（隐性捆绑搭售）</option>
              <option value="数据倒卖黑产">数据倒卖黑产（涉嫌非法转售公民信息）</option>
              <option value="虚假交付">虚假交付（无实质数据回传）</option>
            </select>
          </div>

          <div className="col-span-2">
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">举证材料清单</label>
            <input
              type="text"
              value={applyFormData.evidenceFilesInput}
              onChange={(e) => setApplyFormData({ ...applyFormData, evidenceFilesInput: e.target.value })}
              className="input-control w-full"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              投诉详情说明 <span className="text-[#F05252]">*</span>
            </label>
            <textarea
              rows={3}
              value={applyFormData.complaintDesc}
              onChange={(e) => setApplyFormData({ ...applyFormData, complaintDesc: e.target.value })}
              placeholder="请明确阐述交付异常的具体时间、异常现象及造成的经济或业务损失..."
              className="textarea-control w-full"
            />
          </div>
        </div>
      </Modal>

      {/* Modal: View App Detail */}
      <Modal
        isOpen={isAppDetailOpen}
        onClose={() => setIsAppDetailOpen(false)}
        title={`投诉工单详情 - ${selectedApp?.complaintNo || ''}`}
        maxWidth="lg"
        footer={
          <button onClick={() => setIsAppDetailOpen(false)} className="btn-secondary">
            关闭
          </button>
        }
      >
        {selectedApp && (
          <div className="space-y-4 text-[14px] leading-[22px]">
            <div className="grid grid-cols-2 gap-3 bg-[#FAFAFB] p-4 rounded-[4px] border border-[#ECEEF2]">
              <div>
                <span className="text-[#8C8C8C]">投诉工单：</span>
                <span className="font-mono text-[#262626] font-[500]">{selectedApp.complaintNo}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">提交时间：</span>
                <span className="font-mono text-[#595959]">{selectedApp.submitTime}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">投诉方：</span>
                <span className="font-[500] text-[#262626]">{selectedApp.complainantOrg}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">被投诉方：</span>
                <span className="font-[500] text-[#262626]">{selectedApp.respondentOrg}</span>
              </div>
            </div>

            <div>
              <div className="font-[600] text-[#262626] mb-1.5 flex items-center gap-2">
                <span className="w-[3px] h-[14px] bg-[#4C63FF]"></span>
                <span>投诉陈述</span>
              </div>
              <p className="p-3 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2] text-[#262626] leading-[22px]">
                {selectedApp.complaintDesc}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
