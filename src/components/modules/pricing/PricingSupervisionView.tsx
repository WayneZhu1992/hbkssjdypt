import { TableScroll } from '../../common/TableScroll';
import React, { useState } from 'react';
import {
  BarChart3,
  Search,
  Filter,
  Eye,
  Send,
  AlertTriangle,
  Scale,
  Building,
  TrendingUp,
  FileText,
  AlertOctagon
} from 'lucide-react';
import { PriceMonitorReport, PriceComplianceLog } from '../../../types';
import { Modal } from '../../common/Modal';
import { Pagination } from '../../common/Pagination';
import { useToast } from '../../common/Toast';

interface Props {
  reports: PriceMonitorReport[];
  logs: PriceComplianceLog[];
  onIssueNotice: (id: string, noticeNo: string, actionType: PriceComplianceLog['disposalResult']) => void;
}

export const PricingSupervisionView: React.FC<Props> = ({
  reports,
  logs,
  onIssueNotice
}) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'report' | 'log'>('report');

  // Logs state
  const [searchLog, setSearchLog] = useState('');
  const [conclusionFilter, setConclusionFilter] = useState('全部');
  const [logPage, setLogPage] = useState(1);

  const [selectedLog, setSelectedLog] = useState<PriceComplianceLog | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);
  const [noticeAction, setNoticeAction] = useState<PriceComplianceLog['disposalResult']>('已下发核查通知');
  const [noticeReason, setNoticeReason] = useState('');

  const handleOpenNotice = (log: PriceComplianceLog) => {
    setSelectedLog(log);
    setNoticeAction(log.disposalResult === '监测中' ? '已下发核查通知' : log.disposalResult);
    setNoticeReason('');
    setIsNoticeModalOpen(true);
  };

  const handleConfirmNotice = () => {
    if (!selectedLog) return;
    const autoDocNo = `价格监管发字[2026]第${Math.floor(100 + Math.random() * 900)}号`;
    onIssueNotice(selectedLog.id, autoDocNo, noticeAction);
    setIsNoticeModalOpen(false);
    showToast(`已成功处置并下发公函【${autoDocNo}】，状态变更为【${noticeAction}】`, 'success');
  };

  const filteredLogs = logs.filter((l) => {
    const matchSearch =
      l.nodeOrg.toLowerCase().includes(searchLog.toLowerCase()) ||
      l.productName.toLowerCase().includes(searchLog.toLowerCase()) ||
      l.province.includes(searchLog);
    const matchConclusion = conclusionFilter === '全部' || l.monitorConclusion === conclusionFilter;
    return matchSearch && matchConclusion;
  });

  return (
    <div className="space-y-[16px]">
      {/* Title */}
      <div className="content-card">
        <div className="text-[12px] leading-[20px] text-[#8C8C8C]">
          产品定价与交付管理 / 定价机制合规监管
        </div>
        <h2 className="text-[20px] font-[600] leading-[28px] text-[#262626] mt-1">
          跨省数据产品定价合规监管中枢
        </h2>

        {/* Clean Underline Tabs */}
        <div className="flex items-center gap-[32px] border-b border-[#ECEEF2] mt-4">
          <button
            onClick={() => setActiveTab('report')}
            className={`h-[44px] text-[14px] leading-[22px] font-[500] cursor-pointer transition-colors relative ${
              activeTab === 'report'
                ? 'text-[#4C63FF] font-[600]'
                : 'text-[#595959] hover:text-[#262626]'
            }`}
          >
            统计分析报表
            {activeTab === 'report' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#4C63FF]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('log')}
            className={`h-[44px] text-[14px] leading-[22px] font-[500] cursor-pointer transition-colors relative ${
              activeTab === 'log'
                ? 'text-[#4C63FF] font-[600]'
                : 'text-[#595959] hover:text-[#262626]'
            }`}
          >
            定价合规监测日志
            {activeTab === 'log' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#4C63FF]" />
            )}
          </button>
        </div>
      </div>

      {activeTab === 'report' ? (
        <div className="space-y-[16px]">
          {/* Key Metric Strips */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-[16px]">
            <div className="content-card">
              <div className="text-[14px] text-[#8C8C8C] mb-1">纳入监管数据产品数</div>
              <div className="text-[24px] font-[600] text-[#262626] font-mono tabular-nums">
                75 <span className="text-[14px] font-normal text-[#8C8C8C]">款</span>
              </div>
              <div className="text-[12px] text-[#109E89] mt-1">覆盖全国跨省核心流通要素</div>
            </div>

            <div className="content-card">
              <div className="text-[14px] text-[#8C8C8C] mb-1">全网市场平均指导单价</div>
              <div className="text-[24px] font-[600] text-[#4C63FF] font-mono tabular-nums">
                0.58 <span className="text-[14px] font-normal text-[#8C8C8C]">元/次</span>
              </div>
              <div className="text-[12px] text-[#8C8C8C] mt-1">公允价格波动区间 ±15%</div>
            </div>

            <div className="content-card">
              <div className="text-[14px] text-[#8C8C8C] mb-1">异常价格预警线索</div>
              <div className="text-[24px] font-[600] text-[#AD6800] font-mono tabular-nums">
                3 <span className="text-[14px] font-normal text-[#8C8C8C]">条</span>
              </div>
              <div className="text-[12px] text-[#AD6800] mt-1">含高价垄断及低价倾销嫌疑</div>
            </div>

            <div className="content-card">
              <div className="text-[14px] text-[#8C8C8C] mb-1">平均市场集中度(CR4)</div>
              <div className="text-[24px] font-[600] text-[#262626] font-mono tabular-nums">
                64.5%
              </div>
              <div className="text-[12px] text-[#8C8C8C] mt-1">处于合理竞争反垄断监测线</div>
            </div>
          </div>

          {/* Report Grid Container */}
          <div className="content-card">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#ECEEF2]">
              <div className="flex items-center gap-2">
                <span className="w-[3px] h-[14px] bg-[#4C63FF]"></span>
                <h3 className="text-[16px] font-[600] leading-[24px] text-[#262626]">各省跨省数据产品价格公允全景视图</h3>
              </div>
              <span className="text-[12px] text-[#8C8C8C]">统计周期：实时滚动日更</span>
            </div>

            <div className="min-w-0">
              <TableScroll columns={9}><table className="w-full text-left text-[14px] leading-[22px] text-[#262626]">
                <thead className="bg-[#FAFAFB] text-[#262626] font-[600] border-b border-[#ECEEF2]">
                  <tr className="h-[48px]">
                    <th className="px-[12px]">省份节点</th>
                    <th className="px-[12px]">要素产品分类</th>
                    <th className="px-[12px] text-right">在架产品(款)</th>
                    <th className="px-[12px] text-right">挂牌均价(元/次)</th>
                    <th className="px-[12px] text-right">公允指导价(元)</th>
                    <th className="px-[12px] text-right">偏离公允幅度</th>
                    <th className="px-[12px] text-right">市场集中度CR4</th>
                    <th className="px-[12px] text-right">HHI赫芬达尔指数</th>
                    <th className="px-[12px]">垄断/倾销风险判定</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF2]">
                  {reports.map((r, idx) => (
                    <tr key={idx} className="h-[52px] hover:bg-[#F7F9FF] transition-colors">
                      <td className="px-[12px] font-[600] text-[#262626]">{r.province}</td>
                      <td className="px-[12px] text-[#595959]">{r.productCategory}</td>
                      <td className="px-[12px] text-right font-mono tabular-nums">{r.productCount}</td>
                      <td className="px-[12px] text-right font-mono tabular-nums font-[500] text-[#262626]">¥ {r.avgPrice.toFixed(2)}</td>
                      <td className="px-[12px] text-right font-mono tabular-nums text-[#8C8C8C]">¥ {r.marketFairPrice.toFixed(2)}</td>
                      <td className="px-[12px] text-right font-mono tabular-nums font-[600]">
                        <span className={r.priceDeviationRate > 20 ? 'text-[#CF3D3D]' : r.priceDeviationRate < -20 ? 'text-[#AD6800]' : 'text-[#109E89]'}>
                          {r.priceDeviationRate > 0 ? `+${r.priceDeviationRate}%` : `${r.priceDeviationRate}%`}
                        </span>
                      </td>
                      <td className="px-[12px] text-right font-mono tabular-nums">{r.cr4Ratio}%</td>
                      <td className="px-[12px] text-right font-mono tabular-nums">{r.hhiIndex}</td>
                      <td className="px-[12px]">
                        {r.dumpingRisk === '正常' && <span className="tag-success">正常</span>}
                        {r.dumpingRisk === '异常高价预警' && <span className="tag-error">异常高价预警</span>}
                        {r.dumpingRisk === '低价倾销预警' && <span className="tag-warning">低价倾销预警</span>}
                        {r.dumpingRisk === '垄断协同嫌疑' && <span className="tag-error">垄断协同嫌疑</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table></TableScroll>
            </div>
          </div>
        </div>
      ) : (
        /* Logs Tab */
        <div className="space-y-[16px]">
          {/* Filter Zone */}
          <div className="content-card">
            <div className="flex flex-wrap items-center gap-[24px]">
              <div className="relative w-[300px]">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8C8C8C]" />
                <input
                  type="text"
                  placeholder="检索节点机构、数据产品或省份..."
                  value={searchLog}
                  onChange={(e) => setSearchLog(e.target.value)}
                  className="input-control w-full pl-9"
                />
              </div>

              <div className="flex items-center gap-3 text-[14px] text-[#595959]">
                <Filter className="w-4 h-4 text-[#8C8C8C]" />
                <span>监测结论：</span>
                <select
                  value={conclusionFilter}
                  onChange={(e) => setConclusionFilter(e.target.value)}
                  className="input-control w-[160px] cursor-pointer"
                >
                  <option value="全部">全部结论</option>
                  <option value="价格合规">价格合规</option>
                  <option value="异常高价">异常高价</option>
                  <option value="非理性低价">非理性低价</option>
                  <option value="搭售捆绑嫌疑">搭售捆绑嫌疑</option>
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
                    <th className="px-[12px]">上报监测时间</th>
                    <th className="px-[12px]">节点所属省份</th>
                    <th className="px-[12px]">经营供给主体</th>
                    <th className="px-[12px]">数据产品</th>
                    <th className="px-[12px] text-right">官方指导价</th>
                    <th className="px-[12px] text-right">实际执行均价</th>
                    <th className="px-[12px]">监测核验结论</th>
                    <th className="px-[12px]">核查通知书编号</th>
                    <th className="px-[12px]">处置闭环状态</th>
                    <th className="px-[12px] text-center w-[140px]">监管操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF2]">
                  {filteredLogs.slice((logPage - 1) * 6, logPage * 6).map((item) => (
                    <tr key={item.id} className="h-[52px] hover:bg-[#F7F9FF] transition-colors">
                      <td className="px-[12px] font-mono text-[#595959]">{item.reportTime}</td>
                      <td className="px-[12px] font-[500] text-[#262626]">{item.province}</td>
                      <td className="px-[12px] font-[500] text-[#262626] max-w-[150px] truncate" title={item.nodeOrg}>
                        {item.nodeOrg}
                      </td>
                      <td className="px-[12px] font-[500] text-[#262626] max-w-[160px] truncate" title={item.productName}>
                        {item.productName}
                      </td>
                      <td className="px-[12px] text-right font-mono tabular-nums text-[#595959]">¥ {item.officialPrice.toFixed(2)}</td>
                      <td className="px-[12px] text-right font-mono tabular-nums font-[600] text-[#262626]">¥ {item.actualAvgPrice.toFixed(2)}</td>
                      <td className="px-[12px]">
                        {item.monitorConclusion === '价格合规' && <span className="tag-success">价格合规</span>}
                        {item.monitorConclusion === '异常高价' && <span className="tag-error">异常高价</span>}
                        {item.monitorConclusion === '非理性低价' && <span className="tag-warning">非理性低价</span>}
                        {item.monitorConclusion === '搭售捆绑嫌疑' && <span className="tag-error">搭售捆绑嫌疑</span>}
                      </td>
                      <td className="px-[12px] font-mono text-[#8C8C8C]">{item.disposalNoticeNo || '—'}</td>
                      <td className="px-[12px]">
                        <span className="tag-neutral">
                          {item.disposalResult}
                        </span>
                      </td>
                      <td className="px-[12px] text-center">
                        <div className="flex items-center justify-center gap-[12px]">
                          <button
                            onClick={() => {
                              setSelectedLog(item);
                              setIsDetailOpen(true);
                            }}
                            className="btn-text"
                          >
                            详情
                          </button>
                          <button
                            onClick={() => handleOpenNotice(item)}
                            className="btn-text"
                          >
                            核查处置
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredLogs.length === 0 && (
                    <tr>
                      <td colSpan={10} className="px-[12px] py-12 text-center text-[#8C8C8C]">
                        暂无符合条件的定价合规监测记录
                      </td>
                    </tr>
                  )}
                </tbody>
              </table></TableScroll>
            </div>

            <Pagination
              totalItems={filteredLogs.length}
              currentPage={logPage}
              pageSize={6}
              onPageChange={setLogPage}
            />
          </div>
        </div>
      )}

      {/* Modal: View Log Detail */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title={`定价监测核查明细 - ${selectedLog?.productName || ''}`}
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
                <span className="text-[#8C8C8C]">经营机构：</span>
                <span className="font-[600] text-[#262626]">{selectedLog.nodeOrg}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">所属省份：</span>
                <span className="text-[#262626] font-[500]">{selectedLog.province}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">官方指导价：</span>
                <span className="font-mono text-[#262626] font-[600]">¥ {selectedLog.officialPrice.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">实际执行均价：</span>
                <span className="font-mono text-[#262626] font-[600]">¥ {selectedLog.actualAvgPrice.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">核查通知书编号：</span>
                <span className="font-mono text-[#595959]">{selectedLog.disposalNoticeNo || '暂未下发'}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C]">处置状态：</span>
                <span className="tag-neutral">{selectedLog.disposalResult}</span>
              </div>
            </div>

            <div>
              <div className="font-[600] text-[#262626] mb-1.5 flex items-center gap-2">
                <span className="w-[3px] h-[14px] bg-[#4C63FF]"></span>
                <span>监管核查分析意见</span>
              </div>
              <p className="p-3 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2] text-[#262626] leading-[22px]">
                经省际定价监测比对模型分析，该产品在当前计算周期内的价格严重背离公允水平。如未能在限期内提供合理合法的成本核算支撑材料，平台将依据反不正当竞争法与数据流通监管条例予以挂牌暂停与处罚。
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Issue Notice / Disposal */}
      <Modal
        isOpen={isNoticeModalOpen}
        onClose={() => setIsNoticeModalOpen(false)}
        title={`定价核查与监管处置 - ${selectedLog?.productName || ''}`}
        maxWidth="lg"
        footer={
          <>
            <button onClick={() => setIsNoticeModalOpen(false)} className="btn-secondary">
              取消
            </button>
            <button onClick={handleConfirmNotice} className="btn-primary">
              下发核查处置令
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              选择监管处置动作 <span className="text-[#F05252]">*</span>
            </label>
            <select
              value={noticeAction}
              onChange={(e) => setNoticeAction(e.target.value as PriceComplianceLog['disposalResult'])}
              className="input-control w-full cursor-pointer"
            >
              <option value="已下发核查通知">下发《价格异常核查通知书》（限期3日提供成本核算）</option>
              <option value="已约谈整改">约谈主体主要负责人并责令纠偏定价</option>
              <option value="已限期说明">已收到主体合规说明材料（继续跟踪复核）</option>
              <option value="已下架商品">暂停该产品跨省交易资格并予以下架</option>
            </select>
          </div>

          <div>
            <label className="block text-[14px] text-[#595959] font-[500] mb-2">
              核查督办意见及整改时限 <span className="text-[#F05252]">*</span>
            </label>
            <textarea
              rows={3}
              value={noticeReason}
              onChange={(e) => setNoticeReason(e.target.value)}
              placeholder="明确要求经营主体说明定价依据、研发成本摊销模型、同类市场比价证明..."
              className="textarea-control w-full"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
