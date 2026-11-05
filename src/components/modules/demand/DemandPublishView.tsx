import { SearchPanel, SearchField, useSearchFilters } from '../../common/SearchPanel';
import { TableScroll } from '../../common/TableScroll';
import React, { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  RotateCcw,
  CheckCircle2,
  Clock,
  Ban,
  FileSpreadsheet
} from 'lucide-react';
import { DataDemand, DataClassificationLevel } from '../../../types';
import { Modal } from '../../common/Modal';
import { Pagination } from '../../common/Pagination';
import { useToast } from '../../common/Toast';

interface Props {
  demands: DataDemand[];
  onAddDemand: (demand: Omit<DataDemand, 'id' | 'demandNo' | 'createTime'>) => void;
  onUpdateDemand: (id: string, updated: Partial<DataDemand>) => void;
  onDeleteDemand: (id: string) => void;
  onRecallDemand: (id: string) => void;
}

export const DemandPublishView: React.FC<Props> = ({
  demands,
  onAddDemand,
  onUpdateDemand,
  onDeleteDemand,
  onRecallDemand
}) => {
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [provinceFilter, setProvinceFilter] = useState('全部');
  const [page, setPage] = useState(1);


 const searchFilters=useSearchFilters({searchQuery,statusFilter,provinceFilter});
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const [selectedDemand, setSelectedDemand] = useState<DataDemand | null>(null);

  // Form
  const [formData, setFormData] = useState({
    title: '',
    demandOrg: '',
    sourceProvince: '广东省',
    targetProvince: '上海市',
    businessScenario: '',
    dataFieldsInput: '',
    expectedVolume: '',
    timeRequirement: '实时API响应（<800ms）',
    securityLevel: '重要数据' as DataClassificationLevel,
    publishStatus: '已发布待审核' as DataDemand['publishStatus'],
    expireTime: '2027-10-27 00:00:00',
    customKey: '',
    customVal: ''
  });

  const resetForm = () => {
    setFormData({
      title: '',
      demandOrg: '',
      sourceProvince: '广东省',
      targetProvince: '上海市',
      businessScenario: '',
      dataFieldsInput: '',
      expectedVolume: '10,000次/月',
      timeRequirement: '实时API响应（<800ms）',
      securityLevel: '重要数据',
      publishStatus: '已发布待审核',
      expireTime: '2027-10-27 00:00:00',
      customKey: '',
      customVal: ''
    });
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsAddOpen(true);
  };

  const handleOpenEdit = (d: DataDemand) => {
    setSelectedDemand(d);
    setFormData({
      title: d.title,
      demandOrg: d.demandOrg,
      sourceProvince: d.sourceProvince,
      targetProvince: d.targetProvince,
      businessScenario: d.businessScenario,
      dataFieldsInput: d.dataFields.join(', '),
      expectedVolume: d.expectedVolume,
      timeRequirement: d.timeRequirement,
      securityLevel: d.securityLevel,
      publishStatus: d.publishStatus,
      expireTime: d.expireTime,
      customKey: d.customFields?.[0]?.key || '',
      customVal: d.customFields?.[0]?.value || ''
    });
    setIsEditOpen(true);
  };

  const handleSaveAdd = () => {
    if (!formData.title.trim() || !formData.demandOrg.trim() || !formData.businessScenario.trim()) {
      showToast('请完整填写需求标题、提出主体及具体业务用途', 'warning');
      return;
    }
    const fields = formData.dataFieldsInput
      .split(/[,，\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const customFields = formData.customKey.trim()
      ? [{ key: formData.customKey.trim(), value: formData.customVal.trim() }]
      : [];

    onAddDemand({
      title: formData.title.trim(),
      demandOrg: formData.demandOrg.trim(),
      sourceProvince: formData.sourceProvince,
      targetProvince: formData.targetProvince,
      businessScenario: formData.businessScenario.trim(),
      dataFields: fields.length > 0 ? fields : ['基础核验字段'],
      expectedVolume: formData.expectedVolume || '10,000次/月',
      timeRequirement: formData.timeRequirement,
      securityLevel: formData.securityLevel,
      publishStatus: '已发布待审核',
      expireTime: formData.expireTime,
      customFields
    });

    setIsAddOpen(false);
    showToast('跨省数据需求已成功提报，已进入合规审核流程', 'success');
  };

  const handleSaveEdit = () => {
    if (!selectedDemand) return;
    const fields = formData.dataFieldsInput
      .split(/[,，\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    onUpdateDemand(selectedDemand.id, {
      title: formData.title.trim(),
      demandOrg: formData.demandOrg.trim(),
      sourceProvince: formData.sourceProvince,
      targetProvince: formData.targetProvince,
      businessScenario: formData.businessScenario.trim(),
      dataFields: fields,
      expectedVolume: formData.expectedVolume,
      timeRequirement: formData.timeRequirement,
      securityLevel: formData.securityLevel
    });

    setIsEditOpen(false);
    showToast('数据需求内容已更新成功', 'success');
  };

  const handleDelete = (id: string) => {
    if (confirm('确认删除该跨省数据需求？')) {
      onDeleteDemand(id);
      showToast('数据需求已成功删除', 'info');
    }
  };

  const handleRecall = (id: string) => {
    if (confirm('确认撤回该需求申请并退回草稿状态？')) {
      onRecallDemand(id);
      showToast('需求已成功撤回至草稿箱', 'info');
    }
  };

  const filteredDemands = demands.filter((d) => {
    const matchSearch =
      d.title.toLowerCase().includes(searchFilters.applied.searchQuery.toLowerCase()) ||
      d.demandOrg.toLowerCase().includes(searchFilters.applied.searchQuery.toLowerCase()) ||
      d.demandNo.toLowerCase().includes(searchFilters.applied.searchQuery.toLowerCase());
    const matchStatus = searchFilters.applied.statusFilter === '全部' || d.publishStatus === searchFilters.applied.statusFilter;
    const matchProvince = searchFilters.applied.provinceFilter === '全部' || d.sourceProvince === searchFilters.applied.provinceFilter;
    return matchSearch && matchStatus && matchProvince;
  });

  return (
    <div className="space-y-[16px]">
      {/* Title */}
      <div className="content-card flex items-center justify-between">
        <div>
          <div className="text-caption leading-[20px] text-muted">
            数据需求管理 / 数据需求发布
          </div>
          <h2 className="text-page-title font-semibold leading-[28px] text-emphasis mt-1">
            跨省数据需求申报中心
          </h2>
        </div>

        <button onClick={handleOpenAdd} className="btn-primary">
          <Plus className="w-4 h-4" />
          <span>提报跨省数据需求</span>
        </button>
      </div>

      {/* Filter Zone */}
      <div className="content-card ui-filter-card"><SearchPanel label="列表筛选" onSearch={()=>{searchFilters.search();setPage(1);}} onReset={()=>{setSearchQuery('');setStatusFilter('全部');setProvinceFilter('全部');searchFilters.reset();setPage(1);}} ><SearchField label="关键词"><input
              type="text"
              placeholder="检索需求编号、标题或主体..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-control w-full pl-9"
            /></SearchField><SearchField label="提出省份"><select
              value={provinceFilter}
              onChange={(e) => setProvinceFilter(e.target.value)}
              className="input-control w-[140px] cursor-pointer"
            >
              <option value="全部">全部省份</option>
              <option value="广东省">广东省</option>
              <option value="浙江省">浙江省</option>
              <option value="江苏省">江苏省</option>
              <option value="四川省">四川省</option>
            </select></SearchField><SearchField label="发布状态"><select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-control w-[140px] cursor-pointer"
            >
              <option value="全部">全部状态</option>
              <option value="已发布待审核">已发布待审核</option>
              <option value="已通过">已通过</option>
              <option value="已驳回">已驳回</option>
              <option value="草稿">草稿</option>
            </select></SearchField></SearchPanel></div>

      {/* Table Container */}
      <div className="content-card">
        <div className="min-w-0">
          <TableScroll columns={10}><table className="w-full text-left text-body leading-[22px] text-emphasis">
            <thead className="bg-surface-subtle text-emphasis font-semibold border-b border-separator">
              <tr className="h-[48px]">
                <th className="px-[12px]">需求编号</th>
                <th className="px-[12px]">需求标题</th>
                <th className="px-[12px]">需求主体</th>
                <th className="px-[12px]">跨省流向</th>
                <th className="px-[12px]">预计用量</th>
                <th className="px-[12px]">时效要求</th>
                <th className="px-[12px]">数据等级</th>
                <th className="px-[12px]">审核状态</th>
                <th className="px-[12px]">提报时间</th>
                <th className="px-[12px] text-center w-[160px]">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-separator">
              {filteredDemands.slice((page - 1) * 6, page * 6).map((d) => (
                <tr key={d.id} className="h-[52px] hover:bg-brand-subtle transition-colors">
                  <td className="px-[12px] font-mono font-semibold text-emphasis">{d.demandNo}</td>
                  <td className="px-[12px] font-semibold text-emphasis max-w-[200px] truncate" title={d.title}>
                    {d.title}
                  </td>
                  <td className="px-[12px] text-copy max-w-[150px] truncate" title={d.demandOrg}>
                    {d.demandOrg}
                  </td>
                  <td className="px-[12px] font-semibold text-emphasis whitespace-nowrap">
                    {d.sourceProvince} → {d.targetProvince}
                  </td>
                  <td className="px-[12px] text-copy font-mono">{d.expectedVolume}</td>
                  <td className="px-[12px] text-copy max-w-[140px] truncate" title={d.timeRequirement}>
                    {d.timeRequirement}
                  </td>
                  <td className="px-[12px]">
                    <span className="tag-neutral">{d.securityLevel}</span>
                  </td>
                  <td className="px-[12px]">
                    {d.publishStatus === '已通过' && <span className="tag-success">已通过</span>}
                    {d.publishStatus === '已发布待审核' && <span className="tag-info">已发布待审核</span>}
                    {d.publishStatus === '已驳回' && <span className="tag-error">已驳回</span>}
                    {d.publishStatus === '草稿' && <span className="tag-neutral">草稿</span>}
                  </td>
                  <td className="px-[12px] font-mono text-muted">{d.createTime.substring(0, 10)}</td>
                  <td className="px-[12px] text-center">
                    <div className="flex items-center justify-center gap-[12px]">
                      <button
                        onClick={() => {
                          setSelectedDemand(d);
                          setIsDetailOpen(true);
                        }}
                        className="btn-text"
                      >
                        详情
                      </button>

                      {d.publishStatus === '已发布待审核' && (
                        <button
                          onClick={() => handleRecall(d.id)}
                          className="btn-text"
                        >
                          撤回
                        </button>
                      )}

                      {d.publishStatus !== '已通过' && (
                        <button
                          onClick={() => handleOpenEdit(d)}
                          className="btn-text"
                        >
                          编辑
                        </button>
                      )}

                      <button
                        onClick={() => handleDelete(d.id)}
                        className="btn-text danger"
                      >
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredDemands.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-[12px] py-12 text-center text-muted">
                    暂无符合条件的跨省数据需求记录
                  </td>
                </tr>
              )}
            </tbody>
          </table></TableScroll>
        </div>

        <Pagination
          totalItems={filteredDemands.length}
          currentPage={page}
          pageSize={6}
          onPageChange={setPage}
        />
      </div>

      {/* Modal: Add Demand */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="提报跨省数据调用需求"
        maxWidth="3xl"
        footer={
          <>
            <button onClick={() => setIsAddOpen(false)} className="btn-secondary">
              取消
            </button>
            <button onClick={handleSaveAdd} className="btn-primary">
              提交合规审核
            </button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-body text-copy font-semibold mb-2">
              需求标题 <span className="text-status-error">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="例：京津冀智慧物流多跨调度危化车次轨迹核验申请"
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-body text-copy font-semibold mb-2">
              需求提出主体机构 <span className="text-status-error">*</span>
            </label>
            <input
              type="text"
              value={formData.demandOrg}
              onChange={(e) => setFormData({ ...formData, demandOrg: e.target.value })}
              placeholder="例：北京市交通运行监测调度中心"
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-body text-copy font-semibold mb-2">
              数据安全等级 <span className="text-status-error">*</span>
            </label>
            <select
              value={formData.securityLevel}
              onChange={(e) => setFormData({ ...formData, securityLevel: e.target.value as DataClassificationLevel })}
              className="input-control w-full cursor-pointer"
            >
              <option value="公开数据">公开数据</option>
              <option value="内部数据">内部数据</option>
              <option value="重要数据">重要数据</option>
              <option value="核心数据">核心数据</option>
            </select>
          </div>

          <div>
            <label className="block text-body text-copy font-semibold mb-2">
              提出省份 <span className="text-status-error">*</span>
            </label>
            <select
              value={formData.sourceProvince}
              onChange={(e) => setFormData({ ...formData, sourceProvince: e.target.value })}
              className="input-control w-full cursor-pointer"
            >
              <option value="广东省">广东省</option>
              <option value="浙江省">浙江省</option>
              <option value="江苏省">江苏省</option>
              <option value="上海市">上海市</option>
              <option value="四川省">四川省</option>
              <option value="北京市">北京市</option>
              <option value="山东省">山东省</option>
            </select>
          </div>

          <div>
            <label className="block text-body text-copy font-semibold mb-2">
              意向供给省份 <span className="text-status-error">*</span>
            </label>
            <select
              value={formData.targetProvince}
              onChange={(e) => setFormData({ ...formData, targetProvince: e.target.value })}
              className="input-control w-full cursor-pointer"
            >
              <option value="上海市">上海市</option>
              <option value="广东省">广东省</option>
              <option value="浙江省">浙江省</option>
              <option value="江苏省">江苏省</option>
              <option value="湖北省">湖北省</option>
              <option value="安徽省">安徽省</option>
              <option value="重庆市">重庆市</option>
            </select>
          </div>

          <div className="col-span-2">
            <label className="block text-body text-copy font-semibold mb-2">
              具体业务用途说明 <span className="text-status-error">*</span>
            </label>
            <textarea
              rows={3}
              value={formData.businessScenario}
              onChange={(e) => setFormData({ ...formData, businessScenario: e.target.value })}
              placeholder="明确阐述业务应用场景，证明用途合法真实合规..."
              className="textarea-control w-full"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-body text-copy font-semibold mb-2">
              所需字段清单（以逗号分隔） <span className="text-status-error">*</span>
            </label>
            <input
              type="text"
              value={formData.dataFieldsInput}
              onChange={(e) => setFormData({ ...formData, dataFieldsInput: e.target.value })}
              placeholder="例：车牌号, 卫星定位经纬度, 挂车识别码, 驾驶员安全营运状态"
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-body text-copy font-semibold mb-2">
              预计调用量 <span className="text-status-error">*</span>
            </label>
            <input
              type="text"
              value={formData.expectedVolume}
              onChange={(e) => setFormData({ ...formData, expectedVolume: e.target.value })}
              placeholder="例：50,000次/月"
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-body text-copy font-semibold mb-2">
              时效要求 <span className="text-status-error">*</span>
            </label>
            <input
              type="text"
              value={formData.timeRequirement}
              onChange={(e) => setFormData({ ...formData, timeRequirement: e.target.value })}
              placeholder="例：实时API响应（<500ms）"
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-body text-copy font-semibold mb-2">自定义扩展属性名</label>
            <input
              type="text"
              value={formData.customKey}
              onChange={(e) => setFormData({ ...formData, customKey: e.target.value })}
              placeholder="例：等保备案编号"
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-body text-copy font-semibold mb-2">扩展属性值</label>
            <input
              type="text"
              value={formData.customVal}
              onChange={(e) => setFormData({ ...formData, customVal: e.target.value })}
              placeholder="例：DJBH-2026-GD-091"
              className="input-control w-full"
            />
          </div>
        </div>
      </Modal>

      {/* Modal: Edit Demand */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title={`修改跨省需求 - ${selectedDemand?.demandNo || ''}`}
        maxWidth="lg"
        footer={
          <>
            <button onClick={() => setIsEditOpen(false)} className="btn-secondary">
              取消
            </button>
            <button onClick={handleSaveEdit} className="btn-primary">
              保存修改
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-body text-copy font-semibold mb-2">需求标题</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="input-control w-full"
            />
          </div>

          <div>
            <label className="block text-body text-copy font-semibold mb-2">业务用途说明</label>
            <textarea
              rows={3}
              value={formData.businessScenario}
              onChange={(e) => setFormData({ ...formData, businessScenario: e.target.value })}
              className="textarea-control w-full"
            />
          </div>

          <div>
            <label className="block text-body text-copy font-semibold mb-2">字段清单（逗号分隔）</label>
            <input
              type="text"
              value={formData.dataFieldsInput}
              onChange={(e) => setFormData({ ...formData, dataFieldsInput: e.target.value })}
              className="input-control w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-body text-copy font-semibold mb-2">预计调用量</label>
              <input
                type="text"
                value={formData.expectedVolume}
                onChange={(e) => setFormData({ ...formData, expectedVolume: e.target.value })}
                className="input-control w-full"
              />
            </div>
            <div>
              <label className="block text-body text-copy font-semibold mb-2">时效要求</label>
              <input
                type="text"
                value={formData.timeRequirement}
                onChange={(e) => setFormData({ ...formData, timeRequirement: e.target.value })}
                className="input-control w-full"
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* Modal: View Detail */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title={`数据需求全景卷宗 - ${selectedDemand?.demandNo || ''}`}
        maxWidth="lg"
        footer={
          <button onClick={() => setIsDetailOpen(false)} className="btn-secondary">
            关闭
          </button>
        }
      >
        {selectedDemand && (
          <div className="space-y-4 text-body leading-[22px]">
            <div className="grid grid-cols-2 gap-3 bg-surface-subtle p-4 rounded-[4px] border border-separator">
              <div>
                <span className="text-muted">需求编号：</span>
                <span className="font-mono font-semibold text-emphasis">{selectedDemand.demandNo}</span>
              </div>
              <div>
                <span className="text-muted">提出省份：</span>
                <span className="text-emphasis font-semibold">{selectedDemand.sourceProvince} → {selectedDemand.targetProvince}</span>
              </div>
              <div className="col-span-2">
                <span className="text-muted">提出主体：</span>
                <span className="text-emphasis font-semibold">{selectedDemand.demandOrg}</span>
              </div>
              <div>
                <span className="text-muted">安全级别：</span>
                <span className="tag-neutral">{selectedDemand.securityLevel}</span>
              </div>
              <div>
                <span className="text-muted">预计调用量：</span>
                <span className="font-mono text-emphasis">{selectedDemand.expectedVolume}</span>
              </div>
            </div>

            <div>
              <div className="font-semibold text-emphasis mb-1.5 flex items-center gap-2">
                <span className="w-[3px] h-[14px] bg-brand"></span>
                <span>申报业务用途说明</span>
              </div>
              <p className="p-3 bg-surface-subtle rounded-[4px] border border-separator text-emphasis leading-[22px]">
                {selectedDemand.businessScenario}
              </p>
            </div>

            <div>
              <div className="font-semibold text-emphasis mb-1.5 flex items-center gap-2">
                <span className="w-[3px] h-[14px] bg-brand"></span>
                <span>所需字段集合</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedDemand.dataFields.map((f) => (
                  <span key={f} className="tag-info">
                    {f}
                  </span>
                ))}
              </div>
            </div>

            {selectedDemand.customFields && selectedDemand.customFields.length > 0 && (
              <div>
                <div className="font-semibold text-emphasis mb-1.5 flex items-center gap-2">
                  <span className="w-[3px] h-[14px] bg-brand"></span>
                  <span>行业合规扩展证明属性</span>
                </div>
                <div className="space-y-2">
                  {selectedDemand.customFields.map((cf, idx) => (
                    <div key={idx} className="p-2.5 rounded-[4px] bg-surface-subtle border border-separator flex justify-between text-body">
                      <span className="text-copy">{cf.key}</span>
                      <span className="font-semibold text-emphasis">{cf.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
