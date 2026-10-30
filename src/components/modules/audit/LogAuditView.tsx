import { TableScroll } from '../../common/TableScroll';
import React, { useState } from 'react';
import {
  ScrollText,
  Search,
  Filter,
  Eye,
  Download,
  ShieldCheck,
  CheckCircle2,
  Hash,
  Database,
  Calendar
} from 'lucide-react';
import { FullChainAuditLog, AuditLogCategory } from '../../../types';
import { Modal } from '../../common/Modal';
import { Pagination } from '../../common/Pagination';
import { useToast } from '../../common/Toast';

interface Props {
  logs: FullChainAuditLog[];
}

export const LogAuditView: React.FC<Props> = ({ logs }) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<AuditLogCategory>('合规验证日志');

  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('全部');
  const [tierFilter, setTierFilter] = useState('全部');
  const [page, setPage] = useState(1);

  const [selectedLog, setSelectedLog] = useState<FullChainAuditLog | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const handleExport = () => {
    showToast(`已成功导出【${activeTab}】全链路不可篡改审计数据包（JSON/CSV）`, 'success');
  };

  const filteredLogs = logs.filter((log) => {
    const matchTab = log.category === activeTab;
    const matchSearch =
      log.operator.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.contentSummary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.sourceIp.includes(searchQuery) ||
      log.actionModule.toLowerCase().includes(searchQuery.toLowerCase());
    const matchAction = actionFilter === '全部' || log.actionType === actionFilter;
    const matchTier = tierFilter === '全部' || log.storageTier === tierFilter;
    return matchTab && matchSearch && matchAction && matchTier;
  });

  return (
    <div className="space-y-[16px]">
      {/* Title */}
      <div className="content-card">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[12px] leading-[20px] text-[#8C8C8C]">
              全链路审计管理 / 日志管理
            </div>
            <h2 className="text-[20px] font-[600] leading-[28px] text-[#262626] mt-1">
              全链路合规审计与不可篡改存证日志
            </h2>
          </div>

          <button onClick={handleExport} className="btn-secondary">
            <Download className="w-4 h-4 text-[#8C8C8C]" />
            <span>导出审计存证</span>
          </button>
        </div>

        {/* Clean Underline Tabs (Height 44px, Gap 32px) */}
        <div className="flex items-center gap-[32px] border-b border-[#ECEEF2] mt-4">
          {(['合规验证日志', '需求管理日志', '产品交付日志', '系统操作日志'] as AuditLogCategory[]).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setPage(1);
              }}
              className={`h-[44px] text-[14px] leading-[22px] font-[500] cursor-pointer transition-colors relative ${
                activeTab === tab
                  ? 'text-[#4C63FF] font-[600]'
                  : 'text-[#595959] hover:text-[#262626]'
              }`}
            >
              {tab}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#4C63FF]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Zone */}
      <div className="content-card">
        <div className="flex flex-wrap items-center gap-[24px]">
          <div className="relative w-[300px]">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8C8C8C]" />
            <input
              type="text"
              placeholder="检索操作专员、IP、模块或内容摘要..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-control w-full pl-9"
            />
          </div>

          <div className="flex items-center gap-3 text-[14px] text-[#595959]">
            <Filter className="w-4 h-4 text-[#8C8C8C]" />
            <span>动作类型：</span>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="input-control w-[140px] cursor-pointer"
            >
              <option value="全部">全部动作</option>
              <option value="新增">新增</option>
              <option value="修改">修改</option>
              <option value="删除">删除</option>
              <option value="审核">审核</option>
              <option value="阻断">阻断</option>
              <option value="转办">转办</option>
              <option value="规则变更">规则变更</option>
            </select>
          </div>

          <div className="flex items-center gap-3 text-[14px] text-[#595959]">
            <Database className="w-4 h-4 text-[#8C8C8C]" />
            <span>分层存储：</span>
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="input-control w-[140px] cursor-pointer"
            >
              <option value="全部">全部分层</option>
              <option value="热存(实时)">热存(实时)</option>
              <option value="温存(近期)">温存(近期)</option>
              <option value="归档冷存">归档冷存</option>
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
                <th className="px-[12px]">日志流水号</th>
                <th className="px-[12px]">发生时间戳</th>
                <th className="px-[12px]">操作主体 / 角色</th>
                <th className="px-[12px]">来源IP</th>
                <th className="px-[12px]">所属业务模块</th>
                <th className="px-[12px]">动作类型</th>
                <th className="px-[12px]">操作事件内容摘要</th>
                <th className="px-[12px]">存储分层</th>
                <th className="px-[12px]">国密验签</th>
                <th className="px-[12px] text-center w-[90px]">存证</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEF2]">
              {filteredLogs.slice((page - 1) * 6, page * 6).map((log) => (
                <tr key={log.id} className="h-[52px] hover:bg-[#F7F9FF] transition-colors">
                  <td className="px-[12px] font-mono font-[500] text-[#262626]">{log.id}</td>
                  <td className="px-[12px] font-mono text-[#595959]">{log.timestamp}</td>
                  <td className="px-[12px]">
                    <div className="font-[500] text-[#262626]">{log.operator}</div>
                    <div className="text-[12px] text-[#8C8C8C]">{log.operatorRole}</div>
                  </td>
                  <td className="px-[12px] font-mono text-[#595959]">{log.sourceIp}</td>
                  <td className="px-[12px] font-[500] text-[#262626]">{log.actionModule}</td>
                  <td className="px-[12px]">
                    <span className="tag-neutral">
                      {log.actionType}
                    </span>
                  </td>
                  <td className="px-[12px] max-w-[220px] truncate text-[#595959]" title={log.contentSummary}>
                    {log.contentSummary}
                  </td>
                  <td className="px-[12px]">
                    <span className="tag-info">
                      {log.storageTier}
                    </span>
                  </td>
                  <td className="px-[12px]">
                    <span className="tag-success">
                      {log.verifyStatus}
                    </span>
                  </td>
                  <td className="px-[12px] text-center">
                    <button
                      onClick={() => {
                        setSelectedLog(log);
                        setIsDetailOpen(true);
                      }}
                      className="btn-text"
                    >
                      详情
                    </button>
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-[12px] py-12 text-center text-[#8C8C8C]">
                    当前分类下暂无操作日志记录
                  </td>
                </tr>
              )}
            </tbody>
          </table></TableScroll>
        </div>

        <Pagination
          totalItems={filteredLogs.length}
          currentPage={page}
          pageSize={6}
          onPageChange={setPage}
        />
      </div>

      {/* Modal: View Log Detail */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title={`审计存证原始哈希校验凭证 - ${selectedLog?.id || ''}`}
        maxWidth="lg"
        footer={
          <button onClick={() => setIsDetailOpen(false)} className="btn-secondary">
            关闭
          </button>
        }
      >
        {selectedLog && (
          <div className="space-y-4 text-[14px] leading-[22px]">
            <div className="grid grid-cols-2 gap-3 bg-[#FAFAFB] p-4 rounded-[4px] border border-[#ECEEF2]">
              <div>
                <span className="text-[#8C8C8C]">日志类别：</span>
                <span className="font-[600] text-[#262626]">{selectedLog.category}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">记录时间：</span>
                <span className="font-mono text-[#595959]">{selectedLog.timestamp}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">操作人：</span>
                <span className="font-[500] text-[#262626]">{selectedLog.operator} ({selectedLog.operatorRole})</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">操作客户端IP：</span>
                <span className="font-mono text-[#262626]">{selectedLog.sourceIp}</span>
              </div>
            </div>

            <div>
              <div className="font-[600] text-[#262626] mb-1.5 flex items-center gap-2">
                <span className="w-[3px] h-[14px] bg-[#4C63FF]"></span>
                <span>事件详细日志明细</span>
              </div>
              <p className="p-3 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2] text-[#262626] leading-[22px] font-mono text-[14px]">
                {selectedLog.contentSummary}
              </p>
            </div>

            <div className="p-3.5 bg-[#262626] text-white rounded-[4px] font-mono text-[14px] space-y-1.5">
              <div className="text-[#667AFF] font-[600] flex items-center gap-2">
                <Hash className="w-4 h-4" />
                <span>不可篡改存证与时间戳锚定</span>
              </div>
              <div className="break-all text-[#BFBFBF]">SHA256_HASH: {selectedLog.integrityHash}</div>
              <div className="text-[#13BFA6]">国家授时中心NTP防抵赖时间戳已签名完成</div>
              <div className="text-[#8C8C8C] text-[12px]">数据分层归档策略：冷热分层存储（满1年自动迁移至安全加密离线介质）</div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
