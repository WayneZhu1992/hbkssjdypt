import { TableScroll } from '../../common/TableScroll';
import React, { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ShieldBan,
  Layers,
  ChevronDown,
  X,
  FileCheck2,
  Check,
  ShieldAlert,
  ArrowLeft,
  ChevronRight,
  Database,
  Box,
  FileCode,
  Building2,
  Network
} from 'lucide-react';
import {
  DataClassificationConfig,
  BoundaryDataType,
  ExceptionActionPolicy,
  ResourceBoundaryConstraint,
  ProductBoundaryConstraint,
  ResourceUsageComplianceLog,
  ProductDeliveryComplianceLog,
  ResourceCheckRuleType,
  ProductCheckRuleType
} from '../../../types';
import {
  INITIAL_RESOURCE_USAGE_LOGS,
  INITIAL_PRODUCT_DELIVERY_LOGS
} from '../../../mock/initialData';
import { Modal } from '../../common/Modal';
import { Pagination } from '../../common/Pagination';
import { useToast } from '../../common/Toast';

interface Props {
  configs: DataClassificationConfig[];
  logs?: any[];
  onAddConfig: (config: Omit<DataClassificationConfig, 'id' | 'version' | 'updateTime' | 'operator'>) => void;
  onUpdateConfig: (id: string, updated: Partial<DataClassificationConfig>) => void;
  onDeleteConfig: (id: string) => void;
  onRollbackConfig?: (id: string) => void;
}

const ALL_BUSINESS_NODES = [
  '楚数智联湖北省数据基础设施节点',
  '国家数据基础设施直连中枢',
  '广东省政务服务数据节点',
  '浙江省大数据协同枢纽',
  '江苏省公共数据交换中枢',
  '上海市数据资源直连平台',
  '四川省大数据协同节点',
  '北京市数据基础设施枢纽'
];

const ALL_REGIONS = [
  '湖北省',
  '广东省',
  '浙江省',
  '江苏省',
  '上海市',
  '北京市',
  '四川省',
  '山东省',
  '陕西省',
  '安徽省'
];

const EXCEPTION_POLICIES: ExceptionActionPolicy[] = [
  '阻断传输',
  '冻结主体账号',
  '告警通知'
];

export const DataScopeBoundaryView: React.FC<Props> = ({
  configs,
  onAddConfig,
  onUpdateConfig,
  onDeleteConfig
}) => {
  const { showToast } = useToast();

  // Page View Modes: 'list' | 'create' | 'edit' | 'detail'
  const [viewMode, setViewMode] = useState<'list' | 'create' | 'edit' | 'detail'>('list');

  // Main Tabs in List Mode: 'config' (数据分类分级配置) | 'log' (数据传输合规检查日志)
  const [mainTab, setMainTab] = useState<'config' | 'log'>('config');

  // Sub-tabs in Log Mode: 'resource' (数据资源使用合规记录) | 'product' (数据产品交付合规记录)
  const [logSubTab, setLogSubTab] = useState<'resource' | 'product'>('resource');

  // Log state
  const [resourceLogs] = useState<ResourceUsageComplianceLog[]>(INITIAL_RESOURCE_USAGE_LOGS);
  const [productLogs] = useState<ProductDeliveryComplianceLog[]>(INITIAL_PRODUCT_DELIVERY_LOGS);

  // Filters for Config List
  const [configSearch, setConfigSearch] = useState('');
  const [nodeFilter, setNodeFilter] = useState<string>('全部');
  const [statusFilter, setStatusFilter] = useState<string>('全部');
  const [configPage, setConfigPage] = useState(1);

  // Filters for Resource Logs
  const [resourceSearch, setResourceSearch] = useState('');
  const [resourceTypeFilter, setResourceTypeFilter] = useState<string>('全部');
  const [resourceActionFilter, setResourceActionFilter] = useState<string>('全部');
  const [resourcePage, setResourcePage] = useState(1);

  // Filters for Product Logs
  const [productSearch, setProductSearch] = useState('');
  const [productTypeFilter, setProductTypeFilter] = useState<string>('全部');
  const [productActionFilter, setProductActionFilter] = useState<string>('全部');
  const [productPage, setProductPage] = useState(1);

  // Selected entities for detail modal
  const [selectedConfig, setSelectedConfig] = useState<DataClassificationConfig | null>(null);
  const [selectedResourceLog, setSelectedResourceLog] = useState<ResourceUsageComplianceLog | null>(null);
  const [selectedProductLog, setSelectedProductLog] = useState<ProductDeliveryComplianceLog | null>(null);
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);

  // Form State for Create / Edit Page
  const [formData, setFormData] = useState<{
    policyName: string;
    appliedNodes: string[];
    dataTypes: BoundaryDataType[]; // Multi-select!
    resourceConstraints: ResourceBoundaryConstraint;
    productConstraints: ProductBoundaryConstraint;
    remark: string;
    status: '启用' | '停用';
  }>({
    policyName: '',
    appliedNodes: ['楚数智联湖北省数据基础设施节点'],
    dataTypes: ['数据资源'],
    resourceConstraints: {
      shareScope: ['本域', '全域'],
      shareScopeAction: '阻断传输',
      applyTypeLimit: ['文件', '库表'],
      applyTypeLimitAction: '阻断传输',
      subjectPermission: ['法人', '法人经办人'],
      subjectPermissionAction: '冻结主体账号',
      regionLimit: ['湖北省', '广东省', '浙江省', '江苏省', '上海市'],
      regionLimitAction: '阻断传输',
      usagePeriodLimit: '不允许超期使用',
      usagePeriodLimitAction: '告警通知'
    },
    productConstraints: {
      subscriptionScope: '申请订阅',
      subscriptionScopeAction: '阻断传输',
      deliveryBehaviorLimit: ['空间交付', '接入连接器交付'],
      deliveryBehaviorLimitAction: '阻断传输',
      transmissionBehaviorLimit: '允许跨域传输',
      transmissionBehaviorLimitAction: '阻断传输'
    },
    remark: '',
    status: '启用'
  });

  const [isNodeDropdownOpen, setIsNodeDropdownOpen] = useState(false);

  const resetForm = () => {
    setFormData({
      policyName: '',
      appliedNodes: ['楚数智联湖北省数据基础设施节点'],
      dataTypes: ['数据资源'],
      resourceConstraints: {
        shareScope: ['本域', '全域'],
        shareScopeAction: '阻断传输',
        applyTypeLimit: ['文件', '库表'],
        applyTypeLimitAction: '阻断传输',
        subjectPermission: ['法人', '法人经办人'],
        subjectPermissionAction: '冻结主体账号',
        regionLimit: ['湖北省', '广东省', '浙江省', '江苏省', '上海市'],
        regionLimitAction: '阻断传输',
        usagePeriodLimit: '不允许超期使用',
        usagePeriodLimitAction: '告警通知'
      },
      productConstraints: {
        subscriptionScope: '申请订阅',
        subscriptionScopeAction: '阻断传输',
        deliveryBehaviorLimit: ['空间交付', '接入连接器交付'],
        deliveryBehaviorLimitAction: '阻断传输',
        transmissionBehaviorLimit: '允许跨域传输',
        transmissionBehaviorLimitAction: '阻断传输'
      },
      remark: '',
      status: '启用'
    });
    setIsNodeDropdownOpen(false);
  };

  const handleOpenAddPage = () => {
    resetForm();
    setViewMode('create');
  };

  const handleOpenEditPage = (item: DataClassificationConfig) => {
    setSelectedConfig(item);
    const types = item.dataTypes && item.dataTypes.length > 0
      ? item.dataTypes
      : (['数据资源'] as BoundaryDataType[]);

    setFormData({
      policyName: item.policyName,
      appliedNodes: item.appliedNodes ? [...item.appliedNodes] : ['楚数智联湖北省数据基础设施节点'],
      dataTypes: types,
      resourceConstraints: item.resourceConstraints
        ? JSON.parse(JSON.stringify(item.resourceConstraints))
        : {
            shareScope: ['本域', '全域'],
            shareScopeAction: '阻断传输',
            applyTypeLimit: ['文件', '库表'],
            applyTypeLimitAction: '阻断传输',
            subjectPermission: ['法人', '法人经办人'],
            subjectPermissionAction: '冻结主体账号',
            regionLimit: ['湖北省', '广东省', '浙江省', '江苏省', '上海市'],
            regionLimitAction: '阻断传输',
            usagePeriodLimit: '不允许超期使用',
            usagePeriodLimitAction: '告警通知'
          },
      productConstraints: item.productConstraints
        ? JSON.parse(JSON.stringify(item.productConstraints))
        : {
            subscriptionScope: '申请订阅',
            subscriptionScopeAction: '阻断传输',
            deliveryBehaviorLimit: ['空间交付', '接入连接器交付'],
            deliveryBehaviorLimitAction: '阻断传输',
            transmissionBehaviorLimit: '允许跨域传输',
            transmissionBehaviorLimitAction: '阻断传输'
          },
      remark: item.remark || '',
      status: item.status
    });
    setViewMode('edit');
  };

  const handleOpenDetailPage = (item: DataClassificationConfig) => {
    setSelectedConfig(item);
    setViewMode('detail');
  };

  const handleSaveAdd = () => {
    if (!formData.policyName.trim()) {
      showToast('请输入数据分级分类策略名称', 'warning');
      return;
    }
    if (formData.appliedNodes.length === 0) {
      showToast('请至少选择一个应用业务节点', 'warning');
      return;
    }
    if (formData.dataTypes.length === 0) {
      showToast('请至少选择一种数据类型（数据资源或数据产品）', 'warning');
      return;
    }

    if (formData.dataTypes.includes('数据资源')) {
      if (formData.resourceConstraints.shareScope.length === 0) {
        showToast('请勾选数据资源的共享范围', 'warning');
        return;
      }
      if (formData.resourceConstraints.applyTypeLimit.length === 0) {
        showToast('请勾选数据资源的申请类型限制', 'warning');
        return;
      }
      if (formData.resourceConstraints.subjectPermission.length === 0) {
        showToast('请勾选数据资源的申请主体权限', 'warning');
        return;
      }
      if (formData.resourceConstraints.regionLimit.length === 0) {
        showToast('请选择数据资源申请地域限制省份', 'warning');
        return;
      }
    }

    if (formData.dataTypes.includes('数据产品')) {
      if (formData.productConstraints.deliveryBehaviorLimit.length === 0) {
        showToast('请勾选数据产品的交付行为限制', 'warning');
        return;
      }
    }

    onAddConfig({
      policyName: formData.policyName.trim(),
      appliedNodes: formData.appliedNodes,
      dataTypes: formData.dataTypes,
      resourceConstraints: formData.dataTypes.includes('数据资源') ? formData.resourceConstraints : undefined,
      productConstraints: formData.dataTypes.includes('数据产品') ? formData.productConstraints : undefined,
      remark: formData.remark.trim(),
      status: formData.status
    });

    setViewMode('list');
    showToast(`成功新增边界管控规则【${formData.policyName}】`, 'success');
  };

  const handleSaveEdit = () => {
    if (!selectedConfig) return;
    if (!formData.policyName.trim()) {
      showToast('请输入数据分级分类策略名称', 'warning');
      return;
    }
    if (formData.appliedNodes.length === 0) {
      showToast('请至少选择一个应用业务节点', 'warning');
      return;
    }
    if (formData.dataTypes.length === 0) {
      showToast('请至少选择一种数据类型（数据资源或数据产品）', 'warning');
      return;
    }

    onUpdateConfig(selectedConfig.id, {
      policyName: formData.policyName.trim(),
      appliedNodes: formData.appliedNodes,
      dataTypes: formData.dataTypes,
      resourceConstraints: formData.dataTypes.includes('数据资源') ? formData.resourceConstraints : undefined,
      productConstraints: formData.dataTypes.includes('数据产品') ? formData.productConstraints : undefined,
      remark: formData.remark.trim(),
      status: formData.status
    });

    setViewMode('list');
    showToast(`已成功修改边界管控规则【${formData.policyName}】`, 'success');
  };

  const handleToggleStatus = (item: DataClassificationConfig) => {
    const nextStatus = item.status === '启用' ? '停用' : '启用';
    onUpdateConfig(item.id, { status: nextStatus });
    showToast(`策略【${item.policyName}】状态已直接变更为：${nextStatus}`, 'info');
  };

  // Node selection toggles
  const toggleNodeSelection = (node: string) => {
    setFormData((prev) => {
      const exists = prev.appliedNodes.includes(node);
      const updated = exists
        ? prev.appliedNodes.filter((n) => n !== node)
        : [...prev.appliedNodes, node];
      return { ...prev, appliedNodes: updated };
    });
  };

  // DataType multi-select toggle
  const toggleDataTypeSelection = (type: BoundaryDataType) => {
    setFormData((prev) => {
      const exists = prev.dataTypes.includes(type);
      if (exists && prev.dataTypes.length === 1) {
        showToast('至少保留一种数据类型进行规则配置', 'warning');
        return prev;
      }
      const updated = exists
        ? prev.dataTypes.filter((t) => t !== type)
        : [...prev.dataTypes, type];
      return { ...prev, dataTypes: updated };
    });
  };

  // Region selection toggles
  const toggleRegionSelection = (region: string) => {
    setFormData((prev) => {
      const exists = prev.resourceConstraints.regionLimit.includes(region);
      const updated = exists
        ? prev.resourceConstraints.regionLimit.filter((r) => r !== region)
        : [...prev.resourceConstraints.regionLimit, region];
      return {
        ...prev,
        resourceConstraints: {
          ...prev.resourceConstraints,
          regionLimit: updated
        }
      };
    });
  };

  // Filtered Configs
  const filteredConfigs = configs.filter((c) => {
    const matchSearch =
      c.policyName.toLowerCase().includes(configSearch.toLowerCase()) ||
      c.id.toLowerCase().includes(configSearch.toLowerCase());
    const matchNode =
      nodeFilter === '全部' || (c.appliedNodes && c.appliedNodes.includes(nodeFilter));
    const matchStatus = statusFilter === '全部' || c.status === statusFilter;
    return matchSearch && matchNode && matchStatus;
  });

  const PAGE_SIZE = 6;
  const configTotalPages = Math.ceil(filteredConfigs.length / PAGE_SIZE) || 1;
  const pagedConfigs = filteredConfigs.slice(
    (configPage - 1) * PAGE_SIZE,
    configPage * PAGE_SIZE
  );

  // Filtered Resource Logs
  const filteredResourceLogs = resourceLogs.filter((log) => {
    const matchSearch =
      log.id.toLowerCase().includes(resourceSearch.toLowerCase()) ||
      log.resourceName.toLowerCase().includes(resourceSearch.toLowerCase()) ||
      log.matchedPolicyName.toLowerCase().includes(resourceSearch.toLowerCase()) ||
      log.orderNo.toLowerCase().includes(resourceSearch.toLowerCase());
    const matchType = resourceTypeFilter === '全部' || log.checkType === resourceTypeFilter;
    const matchAction = resourceActionFilter === '全部' || log.actionTaken === resourceActionFilter;
    return matchSearch && matchType && matchAction;
  });

  const pagedResourceLogs = filteredResourceLogs.slice(
    (resourcePage - 1) * PAGE_SIZE,
    resourcePage * PAGE_SIZE
  );

  // Filtered Product Logs
  const filteredProductLogs = productLogs.filter((log) => {
    const matchSearch =
      log.id.toLowerCase().includes(productSearch.toLowerCase()) ||
      log.productName.toLowerCase().includes(productSearch.toLowerCase()) ||
      log.matchedPolicyName.toLowerCase().includes(productSearch.toLowerCase()) ||
      log.orderNo.toLowerCase().includes(productSearch.toLowerCase());
    const matchType = productTypeFilter === '全部' || log.checkType === productTypeFilter;
    const matchAction = productActionFilter === '全部' || log.actionTaken === productActionFilter;
    return matchSearch && matchType && matchAction;
  });

  const pagedProductLogs = filteredProductLogs.slice(
    (productPage - 1) * PAGE_SIZE,
    productPage * PAGE_SIZE
  );

  // Helper badge renderers
  const renderExceptionPolicyTag = (action: ExceptionActionPolicy | string) => {
    if (action === '阻断传输') {
      return (
        <span className="inline-flex items-center h-[24px] px-[8px] rounded-[4px] text-[12px] font-[500] bg-[#FFF1F0] text-[#CF3D3D] border border-[#FFA39E]">
          阻断传输
        </span>
      );
    }
    if (action === '冻结主体账号') {
      return (
        <span className="inline-flex items-center h-[24px] px-[8px] rounded-[4px] text-[12px] font-[500] bg-[#FFF0F6] text-[#C41D7F] border border-[#FFADD2]">
          冻结主体账号
        </span>
      );
    }
    if (action === '告警通知') {
      return (
        <span className="inline-flex items-center h-[24px] px-[8px] rounded-[4px] text-[12px] font-[500] bg-[#FFF7E6] text-[#AD6800] border border-[#FFE7BA]">
          告警通知
        </span>
      );
    }
    return (
      <span className="inline-flex items-center h-[24px] px-[8px] rounded-[4px] text-[12px] font-[500] bg-[#E8FAF5] text-[#109E89] border border-[#A7E8D8]">
        {action}
      </span>
    );
  };

  // ----------------------------------------------------
  // VIEW MODE: CREATE / EDIT (Dedicated Page, No Popup Modal)
  // ----------------------------------------------------
  if (viewMode === 'create' || viewMode === 'edit') {
    const isEdit = viewMode === 'edit';
    return (
      <div className="space-y-[16px]">
        {/* Page Header with Breadcrumbs & Back */}
        <div className="flex items-center justify-between pb-3 border-b border-[#ECEEF2]">
          <div>
            <div className="text-[12px] text-[#8C8C8C] mb-1 flex items-center gap-1.5">
              <span>数据合规验证管理</span>
              <span>/</span>
              <span
                onClick={() => setViewMode('list')}
                className="hover:text-[#4C63FF] cursor-pointer"
              >
                数据范围边界管控
              </span>
              <span>/</span>
              <span className="text-[#262626] font-medium">
                {isEdit ? '编辑边界管控规则' : '新增数据分类分级边界管控规则'}
              </span>
            </div>
            <h2 className="text-[20px] font-[600] leading-[28px] text-[#262626]">
              {isEdit ? `编辑边界管控规则 (${selectedConfig?.id})` : '新增数据分类分级边界管控规则'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className="btn-secondary"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回列表</span>
          </button>
        </div>

        {/* Form Container (Strictly following Admin UI layout & 16-point spec) */}
        <div className="space-y-[16px]">
          {/* Card 1: 基本策略信息 */}
          <div className="content-card space-y-[20px]">
            <div className="text-[16px] font-[600] leading-[24px] text-[#262626] flex items-center gap-2 border-b border-[#ECEEF2] pb-3">
              <span className="w-1.5 h-4 bg-[#4C63FF] rounded-xs"></span>
              基本策略定义
            </div>

            {/* a: 策略名称 */}
            <div>
              <label className="block text-[14px] text-[#595959] font-[500] mb-2">
                数据分级分类策略名称 <span className="text-[#F05252]">*</span>
              </label>
              <input
                type="text"
                placeholder="例如：跨省不动产多维登记核验资源分级分类管控策略"
                value={formData.policyName}
                onChange={(e) => setFormData({ ...formData, policyName: e.target.value })}
                className="input-control w-full"
              />
            </div>

            {/* b: 应用业务节点 */}
            <div>
              <label className="block text-[14px] text-[#595959] font-[500] mb-2">
                应用业务节点 <span className="text-[#F05252]">*</span>
              </label>
              <div className="relative w-full">
                <div
                  onClick={() => setIsNodeDropdownOpen(!isNodeDropdownOpen)}
                  className="min-h-[36px] px-3 py-1.5 bg-white border border-[#D9DDE5] rounded-[4px] flex items-center justify-between cursor-pointer hover:border-[#4C63FF] transition-colors"
                >
                  <div className="flex flex-wrap gap-1.5 items-center">
                    {formData.appliedNodes.length === 0 ? (
                      <span className="text-[#BFBFBF] text-[14px]">请选择业务节点...</span>
                    ) : (
                      formData.appliedNodes.map((n) => (
                        <span
                          key={n}
                          className="inline-flex items-center gap-1 text-[12px] px-2 py-0.5 rounded-[4px] bg-[#EEF3FF] text-[#4C63FF] font-medium"
                        >
                          {n}
                          <X
                            className="w-3 h-3 hover:text-[#CF3D3D] cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleNodeSelection(n);
                            }}
                          />
                        </span>
                      ))
                    )}
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#8C8C8C] transition-transform shrink-0 ${
                      isNodeDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </div>

                {isNodeDropdownOpen && (
                  <div className="absolute top-[42px] left-0 right-0 bg-white border border-[#D9DDE5] rounded-[6px] shadow-lg z-50 p-2 max-h-[240px] overflow-y-auto space-y-1">
                    <div className="flex items-center justify-between pb-1.5 border-b border-[#ECEEF2] text-[12px] text-[#8C8C8C] px-2">
                      <span>已选 {formData.appliedNodes.length} / {ALL_BUSINESS_NODES.length} 个节点</span>
                      <div className="space-x-3">
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, appliedNodes: [...ALL_BUSINESS_NODES] })}
                          className="text-[#4C63FF] hover:underline"
                        >
                          全选
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, appliedNodes: [] })}
                          className="text-[#8C8C8C] hover:underline"
                        >
                          清空
                        </button>
                      </div>
                    </div>
                    {ALL_BUSINESS_NODES.map((node) => {
                      const checked = formData.appliedNodes.includes(node);
                      return (
                        <div
                          key={node}
                          onClick={() => toggleNodeSelection(node)}
                          className={`flex items-center justify-between px-3 py-2 rounded-[4px] text-[14px] cursor-pointer ${
                            checked ? 'bg-[#EEF3FF] text-[#4C63FF] font-medium' : 'hover:bg-[#F5F6F8] text-[#262626]'
                          }`}
                        >
                          <span>{node}</span>
                          {checked && <Check className="w-4 h-4 text-[#4C63FF]" />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* c: 数据类型 */}
            <div>
              <label className="block text-[14px] text-[#595959] font-[500] mb-2">
                数据类型 <span className="text-[#F05252]">*</span>
              </label>
              <div className="flex items-center gap-8 p-3 bg-[#FAFAFB] border border-[#ECEEF2] rounded-[4px] w-full">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.dataTypes.includes('数据资源')}
                    onChange={() => toggleDataTypeSelection('数据资源')}
                    className="accent-[#4C63FF] w-4 h-4 rounded-xs cursor-pointer"
                  />
                  <Database className="w-4 h-4 text-[#1677FF]" />
                  <span className="text-[#262626] font-medium text-[14px]">数据资源</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.dataTypes.includes('数据产品')}
                    onChange={() => toggleDataTypeSelection('数据产品')}
                    className="accent-[#4C63FF] w-4 h-4 rounded-xs cursor-pointer"
                  />
                  <Box className="w-4 h-4 text-[#4C63FF]" />
                  <span className="text-[#262626] font-medium text-[14px]">数据产品</span>
                </label>
              </div>
            </div>
          </div>

          {/* Card 2: 数据资源边界约束与异常行为策略 (If '数据资源' is checked) */}
          {formData.dataTypes.includes('数据资源') && (
            <div className="content-card space-y-[16px]">
              <div className="text-[16px] font-[600] leading-[24px] text-[#262626] border-b border-[#ECEEF2] pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-4 bg-[#1677FF] rounded-xs"></span>
                  <span>数据资源边界约束与异常行为策略配置</span>
                </div>
              </div>

              <div className="border border-[#ECEEF2] rounded-[6px] min-w-0">
                <TableScroll columns={3}><table className="w-full text-left text-[14px] border-collapse">
                  <thead>
                    <tr className="bg-[#FAFAFB] border-b border-[#ECEEF2] text-[#595959] h-[44px] text-[14px] font-[500]">
                      <th className="px-4 py-2 w-[200px]">约束规则项</th>
                      <th className="px-4 py-2">准入约束规则配置</th>
                      <th className="px-4 py-2 w-[190px]">触发异常行为联动策略</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEEF2]">
                    {/* 1. 资源共享范围 */}
                    <tr>
                      <td className="px-4 py-3.5 font-medium text-[#262626]">
                        资源共享范围 <span className="text-[#F05252]">*</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-6">
                          {(['本域', '全域'] as ('本域' | '全域')[]).map((scope) => (
                            <label key={scope} className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={formData.resourceConstraints.shareScope.includes(scope)}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setFormData((prev) => ({
                                    ...prev,
                                    resourceConstraints: {
                                      ...prev.resourceConstraints,
                                      shareScope: checked
                                        ? [...prev.resourceConstraints.shareScope, scope]
                                        : prev.resourceConstraints.shareScope.filter((s) => s !== scope)
                                    }
                                  }));
                                }}
                                className="accent-[#4C63FF] w-4 h-4 cursor-pointer"
                              />
                              <span className="text-[#262626]">{scope}</span>
                            </label>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={formData.resourceConstraints.shareScopeAction}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              resourceConstraints: {
                                ...prev.resourceConstraints,
                                shareScopeAction: e.target.value as ExceptionActionPolicy
                              }
                            }))
                          }
                          className="input-control h-[32px] text-[14px]"
                        >
                          {EXCEPTION_POLICIES.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </td>
                    </tr>

                    {/* 2. 资源申请类型限制 */}
                    <tr>
                      <td className="px-4 py-3.5 font-medium text-[#262626]">
                        资源申请类型限制 <span className="text-[#F05252]">*</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-6">
                          {(['文件', '库表'] as ('文件' | '库表')[]).map((type) => (
                            <label key={type} className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={formData.resourceConstraints.applyTypeLimit.includes(type)}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setFormData((prev) => ({
                                    ...prev,
                                    resourceConstraints: {
                                      ...prev.resourceConstraints,
                                      applyTypeLimit: checked
                                        ? [...prev.resourceConstraints.applyTypeLimit, type]
                                        : prev.resourceConstraints.applyTypeLimit.filter((t) => t !== type)
                                    }
                                  }));
                                }}
                                className="accent-[#4C63FF] w-4 h-4 cursor-pointer"
                              />
                              <span className="text-[#262626]">{type}</span>
                            </label>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={formData.resourceConstraints.applyTypeLimitAction}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              resourceConstraints: {
                                ...prev.resourceConstraints,
                                applyTypeLimitAction: e.target.value as ExceptionActionPolicy
                              }
                            }))
                          }
                          className="input-control h-[32px] text-[14px]"
                        >
                          {EXCEPTION_POLICIES.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </td>
                    </tr>

                    {/* 3. 资源申请主体权限 */}
                    <tr>
                      <td className="px-4 py-3.5 font-medium text-[#262626]">
                        资源申请主体权限 <span className="text-[#F05252]">*</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-6">
                          {(['法人', '法人经办人'] as ('法人' | '法人经办人')[]).map((subj) => (
                            <label key={subj} className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={formData.resourceConstraints.subjectPermission.includes(subj)}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setFormData((prev) => ({
                                    ...prev,
                                    resourceConstraints: {
                                      ...prev.resourceConstraints,
                                      subjectPermission: checked
                                        ? [...prev.resourceConstraints.subjectPermission, subj]
                                        : prev.resourceConstraints.subjectPermission.filter((s) => s !== subj)
                                    }
                                  }));
                                }}
                                className="accent-[#4C63FF] w-4 h-4 cursor-pointer"
                              />
                              <span className="text-[#262626]">{subj}</span>
                            </label>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={formData.resourceConstraints.subjectPermissionAction}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              resourceConstraints: {
                                ...prev.resourceConstraints,
                                subjectPermissionAction: e.target.value as ExceptionActionPolicy
                              }
                            }))
                          }
                          className="input-control h-[32px] text-[14px]"
                        >
                          {EXCEPTION_POLICIES.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </td>
                    </tr>

                    {/* 4. 资源申请地域限制 */}
                    <tr>
                      <td className="px-4 py-3.5 font-medium text-[#262626]">
                        资源申请地域限制 <span className="text-[#F05252]">*</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-2 max-w-[580px]">
                          {ALL_REGIONS.map((region) => {
                            const selected = formData.resourceConstraints.regionLimit.includes(region);
                            return (
                              <button
                                key={region}
                                type="button"
                                onClick={() => toggleRegionSelection(region)}
                                className={`text-[12px] px-2.5 py-1 rounded-[4px] border transition-colors cursor-pointer ${
                                  selected
                                    ? 'bg-[#EEF3FF] text-[#4C63FF] border-[#4C63FF] font-medium'
                                    : 'bg-white text-[#595959] border-[#D9DDE5] hover:border-[#8C8C8C]'
                                }`}
                              >
                                {region}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={formData.resourceConstraints.regionLimitAction}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              resourceConstraints: {
                                ...prev.resourceConstraints,
                                regionLimitAction: e.target.value as ExceptionActionPolicy
                              }
                            }))
                          }
                          className="input-control h-[32px] text-[14px]"
                        >
                          {EXCEPTION_POLICIES.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </td>
                    </tr>

                    {/* 5. 资源使用期限限制 */}
                    <tr>
                      <td className="px-4 py-3.5 font-medium text-[#262626]">
                        资源使用期限限制 <span className="text-[#F05252]">*</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-6">
                          {(['允许超期使用', '不允许超期使用'] as const).map((period) => (
                            <label key={period} className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="radio"
                                name="form_usagePeriodLimit"
                                checked={formData.resourceConstraints.usagePeriodLimit === period}
                                onChange={() =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    resourceConstraints: {
                                      ...prev.resourceConstraints,
                                      usagePeriodLimit: period
                                    }
                                  }))
                                }
                                className="accent-[#4C63FF] w-4 h-4 cursor-pointer"
                              />
                              <span className="text-[#262626]">{period}</span>
                            </label>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={formData.resourceConstraints.usagePeriodLimitAction}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              resourceConstraints: {
                                ...prev.resourceConstraints,
                                usagePeriodLimitAction: e.target.value as ExceptionActionPolicy
                              }
                            }))
                          }
                          className="input-control h-[32px] text-[14px]"
                        >
                          {EXCEPTION_POLICIES.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  </tbody>
                </table></TableScroll>
              </div>
            </div>
          )}

          {/* Card 3: 数据产品边界约束与异常行为策略 (If '数据产品' is checked) */}
          {formData.dataTypes.includes('数据产品') && (
            <div className="content-card space-y-[16px]">
              <div className="text-[16px] font-[600] leading-[24px] text-[#262626] border-b border-[#ECEEF2] pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-4 bg-[#4C63FF] rounded-xs"></span>
                  <span>数据产品边界约束与异常行为策略配置</span>
                </div>
              </div>

              <div className="border border-[#ECEEF2] rounded-[6px] min-w-0">
                <TableScroll columns={3}><table className="w-full text-left text-[14px] border-collapse">
                  <thead>
                    <tr className="bg-[#FAFAFB] border-b border-[#ECEEF2] text-[#595959] h-[44px] text-[14px] font-[500]">
                      <th className="px-4 py-2 w-[200px]">约束规则项</th>
                      <th className="px-4 py-2">准入约束规则配置</th>
                      <th className="px-4 py-2 w-[190px]">触发异常行为联动策略</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEEF2]">
                    {/* 1. 产品订阅范围 */}
                    <tr>
                      <td className="px-4 py-3.5 font-medium text-[#262626]">
                        产品订阅范围 <span className="text-[#F05252]">*</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-6">
                          {(['直接订阅', '申请订阅'] as const).map((sub) => (
                            <label key={sub} className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="radio"
                                name="form_subscriptionScope"
                                checked={formData.productConstraints.subscriptionScope === sub}
                                onChange={() =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    productConstraints: {
                                      ...prev.productConstraints,
                                      subscriptionScope: sub
                                    }
                                  }))
                                }
                                className="accent-[#4C63FF] w-4 h-4 cursor-pointer"
                              />
                              <span className="text-[#262626]">{sub}</span>
                            </label>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={formData.productConstraints.subscriptionScopeAction}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              productConstraints: {
                                ...prev.productConstraints,
                                subscriptionScopeAction: e.target.value as ExceptionActionPolicy
                              }
                            }))
                          }
                          className="input-control h-[32px] text-[14px]"
                        >
                          {EXCEPTION_POLICIES.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </td>
                    </tr>

                    {/* 2. 数据交付行为限制 */}
                    <tr>
                      <td className="px-4 py-3.5 font-medium text-[#262626]">
                        数据交付行为限制 <span className="text-[#F05252]">*</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-6">
                          {(['空间交付', '接入连接器交付'] as ('空间交付' | '接入连接器交付')[]).map((deliv) => (
                            <label key={deliv} className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={formData.productConstraints.deliveryBehaviorLimit.includes(deliv)}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setFormData((prev) => ({
                                    ...prev,
                                    productConstraints: {
                                      ...prev.productConstraints,
                                      deliveryBehaviorLimit: checked
                                        ? [...prev.productConstraints.deliveryBehaviorLimit, deliv]
                                        : prev.productConstraints.deliveryBehaviorLimit.filter((d) => d !== deliv)
                                    }
                                  }));
                                }}
                                className="accent-[#4C63FF] w-4 h-4 cursor-pointer"
                              />
                              <span className="text-[#262626]">{deliv}</span>
                            </label>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={formData.productConstraints.deliveryBehaviorLimitAction}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              productConstraints: {
                                ...prev.productConstraints,
                                deliveryBehaviorLimitAction: e.target.value as ExceptionActionPolicy
                              }
                            }))
                          }
                          className="input-control h-[32px] text-[14px]"
                        >
                          {EXCEPTION_POLICIES.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </td>
                    </tr>

                    {/* 3. 数据传输行为限制 */}
                    <tr>
                      <td className="px-4 py-3.5 font-medium text-[#262626]">
                        数据传输行为限制 <span className="text-[#F05252]">*</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-6">
                          {(['允许跨域传输', '不允许跨域传输'] as const).map((trans) => (
                            <label key={trans} className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="radio"
                                name="form_transmissionBehaviorLimit"
                                checked={formData.productConstraints.transmissionBehaviorLimit === trans}
                                onChange={() =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    productConstraints: {
                                      ...prev.productConstraints,
                                      transmissionBehaviorLimit: trans
                                    }
                                  }))
                                }
                                className="accent-[#4C63FF] w-4 h-4 cursor-pointer"
                              />
                              <span className="text-[#262626]">{trans}</span>
                            </label>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={formData.productConstraints.transmissionBehaviorLimitAction}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              productConstraints: {
                                ...prev.productConstraints,
                                transmissionBehaviorLimitAction: e.target.value as ExceptionActionPolicy
                              }
                            }))
                          }
                          className="input-control h-[32px] text-[14px]"
                        >
                          {EXCEPTION_POLICIES.map((p) => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  </tbody>
                </table></TableScroll>
              </div>
            </div>
          )}

          {/* Card 4: 备注说明 */}
          <div className="content-card space-y-[12px]">
            <label className="block text-[14px] text-[#595959] font-[500]">
              备注说明
            </label>
            <textarea
              rows={3}
              placeholder="请输入规则制定背景、法理依据或特定跨域协同要求说明..."
              value={formData.remark}
              onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              className="textarea-control w-full"
            />
          </div>

          {/* Form Actions Footer Bar */}
          <div className="content-card flex items-center justify-end gap-3 py-3.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className="btn-secondary"
            >
              取消并返回
            </button>
            <button
              type="button"
              onClick={isEdit ? handleSaveEdit : handleSaveAdd}
              className="btn-primary"
            >
              {isEdit ? '保存更新' : '确定发布'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // VIEW MODE: DETAIL PAGE
  // ----------------------------------------------------
  if (viewMode === 'detail' && selectedConfig) {
    const isResource = selectedConfig.dataTypes?.includes('数据资源');
    const isProduct = selectedConfig.dataTypes?.includes('数据产品');

    return (
      <div className="space-y-[16px]">
        {/* Page Header with Breadcrumbs & Back */}
        <div className="flex items-center justify-between pb-3 border-b border-[#ECEEF2]">
          <div>
            <div className="text-[12px] text-[#8C8C8C] mb-1 flex items-center gap-1.5">
              <span>数据合规验证管理</span>
              <span>/</span>
              <span
                onClick={() => setViewMode('list')}
                className="hover:text-[#4C63FF] cursor-pointer"
              >
                数据范围边界管控
              </span>
              <span>/</span>
              <span className="text-[#262626] font-medium">策略详情</span>
            </div>
            <h2 className="text-[20px] font-[600] leading-[28px] text-[#262626]">
              边界管控策略详情 - {selectedConfig.policyName}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className="btn-secondary"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>返回列表</span>
            </button>
            <button
              type="button"
              onClick={() => handleOpenEditPage(selectedConfig)}
              className="btn-primary"
            >
              <Edit2 className="w-4 h-4" />
              <span>编辑此策略</span>
            </button>
          </div>
        </div>

        {/* Detail Cards */}
        <div className="content-card space-y-[20px]">
          {/* Header Status Bar */}
          <div className="p-4 bg-[#FAFAFB] rounded-[6px] border border-[#ECEEF2] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="font-mono font-[600] text-[16px] text-[#262626]">
                {selectedConfig.id}
              </span>
              <div className="flex items-center gap-1.5">
                {selectedConfig.dataTypes?.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center h-[24px] px-[8px] rounded-[4px] text-[12px] font-[500] bg-[#EEF3FF] text-[#4C63FF] border border-[#CCD8FF]"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <span
                className={`text-[12px] px-2 py-0.5 rounded-[4px] font-medium ${
                  selectedConfig.status === '启用'
                    ? 'bg-[#E8FAF5] text-[#109E89]'
                    : 'bg-[#F5F5F5] text-[#8C8C8C]'
                }`}
              >
                {selectedConfig.status}
              </span>
            </div>
            <div className="text-[14px] text-[#8C8C8C]">
              版本号: <span className="font-mono text-[#262626] font-medium">{selectedConfig.version}</span>
              <span className="mx-2">|</span>
              操作人: <span className="text-[#262626] font-medium">{selectedConfig.operator}</span>
              <span className="mx-2">|</span>
              更新时间: <span className="font-mono text-[#595959]">{selectedConfig.updateTime}</span>
            </div>
          </div>

          {/* Applied Nodes */}
          <div>
            <div className="text-[16px] font-[600] text-[#262626] mb-2.5 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-[#4C63FF] rounded-xs"></span>
              应用业务节点清单 ({selectedConfig.appliedNodes?.length || 0})
            </div>
            <div className="flex flex-wrap gap-2 p-3.5 bg-[#F7F8FA] rounded-[6px] border border-[#ECEEF2]">
              {selectedConfig.appliedNodes?.map((n) => (
                <span
                  key={n}
                  className="inline-flex items-center gap-1.5 text-[14px] px-3 py-1 rounded-[4px] bg-white border border-[#D9DDE5] text-[#262626] font-medium shadow-xs"
                >
                  <span className="w-2 h-2 rounded-full bg-[#13BFA6]"></span>
                  {n}
                </span>
              ))}
            </div>
          </div>

          {/* Resource Constraints Table */}
          {isResource && selectedConfig.resourceConstraints && (
            <div>
              <div className="text-[16px] font-[600] text-[#262626] mb-2.5 flex items-center gap-2">
                <span className="w-1.5 h-4 bg-[#1677FF] rounded-xs"></span>
                数据资源边界约束与异常行为策略联动
              </div>
              <div className="border border-[#ECEEF2] rounded-[6px] min-w-0">
                <TableScroll columns={3}><table className="w-full text-left text-[14px] border-collapse">
                  <thead>
                    <tr className="bg-[#FAFAFB] border-b border-[#ECEEF2] text-[#595959] h-[40px] text-[14px] font-[500]">
                      <th className="px-4 py-2 w-[200px]">约束规则项</th>
                      <th className="px-4 py-2">核准约束配置</th>
                      <th className="px-4 py-2 w-[180px]">触发异常处置策略</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEEF2]">
                    <tr>
                      <td className="px-4 py-3 font-medium text-[#262626]">资源共享范围</td>
                      <td className="px-4 py-3 text-[#595959]">{selectedConfig.resourceConstraints.shareScope.join('、')}</td>
                      <td className="px-4 py-3">{renderExceptionPolicyTag(selectedConfig.resourceConstraints.shareScopeAction)}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium text-[#262626]">资源申请类型限制</td>
                      <td className="px-4 py-3 text-[#595959]">{selectedConfig.resourceConstraints.applyTypeLimit.join('、')}</td>
                      <td className="px-4 py-3">{renderExceptionPolicyTag(selectedConfig.resourceConstraints.applyTypeLimitAction)}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium text-[#262626]">资源申请主体权限</td>
                      <td className="px-4 py-3 text-[#595959]">{selectedConfig.resourceConstraints.subjectPermission.join('、')}</td>
                      <td className="px-4 py-3">{renderExceptionPolicyTag(selectedConfig.resourceConstraints.subjectPermissionAction)}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium text-[#262626]">资源申请地域限制</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {selectedConfig.resourceConstraints.regionLimit.map((r) => (
                            <span key={r} className="text-[12px] px-2 py-0.5 rounded-[4px] bg-[#EEF3FF] text-[#4C63FF]">
                              {r}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">{renderExceptionPolicyTag(selectedConfig.resourceConstraints.regionLimitAction)}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium text-[#262626]">资源使用期限限制</td>
                      <td className="px-4 py-3 text-[#595959]">{selectedConfig.resourceConstraints.usagePeriodLimit}</td>
                      <td className="px-4 py-3">{renderExceptionPolicyTag(selectedConfig.resourceConstraints.usagePeriodLimitAction)}</td>
                    </tr>
                  </tbody>
                </table></TableScroll>
              </div>
            </div>
          )}

          {/* Product Constraints Table */}
          {isProduct && selectedConfig.productConstraints && (
            <div>
              <div className="text-[16px] font-[600] text-[#262626] mb-2.5 flex items-center gap-2">
                <span className="w-1.5 h-4 bg-[#4C63FF] rounded-xs"></span>
                数据产品边界约束与异常行为策略联动
              </div>
              <div className="border border-[#ECEEF2] rounded-[6px] min-w-0">
                <TableScroll columns={3}><table className="w-full text-left text-[14px] border-collapse">
                  <thead>
                    <tr className="bg-[#FAFAFB] border-b border-[#ECEEF2] text-[#595959] h-[40px] text-[14px] font-[500]">
                      <th className="px-4 py-2 w-[200px]">约束规则项</th>
                      <th className="px-4 py-2">核准约束配置</th>
                      <th className="px-4 py-2 w-[180px]">触发异常处置策略</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEEF2]">
                    <tr>
                      <td className="px-4 py-3 font-medium text-[#262626]">产品订阅范围</td>
                      <td className="px-4 py-3 text-[#595959]">{selectedConfig.productConstraints.subscriptionScope}</td>
                      <td className="px-4 py-3">{renderExceptionPolicyTag(selectedConfig.productConstraints.subscriptionScopeAction)}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium text-[#262626]">数据交付行为限制</td>
                      <td className="px-4 py-3 text-[#595959]">{selectedConfig.productConstraints.deliveryBehaviorLimit.join('、')}</td>
                      <td className="px-4 py-3">{renderExceptionPolicyTag(selectedConfig.productConstraints.deliveryBehaviorLimitAction)}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium text-[#262626]">数据传输行为限制</td>
                      <td className="px-4 py-3 text-[#595959]">{selectedConfig.productConstraints.transmissionBehaviorLimit}</td>
                      <td className="px-4 py-3">{renderExceptionPolicyTag(selectedConfig.productConstraints.transmissionBehaviorLimitAction)}</td>
                    </tr>
                  </tbody>
                </table></TableScroll>
              </div>
            </div>
          )}

          {/* Remark */}
          {selectedConfig.remark && (
            <div className="p-3.5 bg-[#F7F8FA] rounded-[6px] border border-[#ECEEF2]">
              <div className="text-[12px] text-[#8C8C8C] mb-1">备注说明</div>
              <div className="text-[14px] text-[#595959] leading-[22px]">{selectedConfig.remark}</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // VIEW MODE: LIST (Default View)
  // ----------------------------------------------------
  return (
    <div className="space-y-[16px]">
      {/* Global Page Header (No '新增' button here; placed in config tab per Requirement 5) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#ECEEF2] gap-2">
        <div>
          <div className="text-[12px] text-[#8C8C8C] mb-1">
            数据合规验证管理 / 数据范围边界管控
          </div>
          <h2 className="text-[20px] font-[600] leading-[28px] text-[#262626]">
            数据范围边界管控中心
          </h2>
        </div>
      </div>

      {/* Main Underline Tabs Header */}
      <div className="border-b border-[#ECEEF2] flex items-center gap-[32px]">
        <button
          onClick={() => setMainTab('config')}
          className={`h-[44px] text-[14px] leading-[22px] font-[500] flex items-center border-b-2 transition-all cursor-pointer ${
            mainTab === 'config'
              ? 'border-[#4C63FF] text-[#4C63FF]'
              : 'border-transparent text-[#595959] hover:text-[#262626]'
          }`}
        >
          <span>数据分类分级配置</span>
        </button>
        <button
          onClick={() => setMainTab('log')}
          className={`h-[44px] text-[14px] leading-[22px] font-[500] flex items-center border-b-2 transition-all cursor-pointer ${
            mainTab === 'log'
              ? 'border-[#4C63FF] text-[#4C63FF]'
              : 'border-transparent text-[#595959] hover:text-[#262626]'
          }`}
        >
          <span>数据传输合规检查日志</span>
        </button>
      </div>

      {/* ==================================================== */}
      {/* TAB 1: 数据分类分级配置                              */}
      {/* ==================================================== */}
      {mainTab === 'config' && (
        <div className="space-y-[16px]">
          {/* Action & Filter Bar (Requirement 5: Add button is placed here!) */}
          <div className="content-card flex flex-wrap items-center justify-between gap-[16px]">
            <div className="flex flex-wrap items-center gap-[24px]">
              <div className="flex items-center gap-[12px]">
                <span className="text-[14px] text-[#595959] shrink-0 font-[400] w-[80px]">
                  策略检索：
                </span>
                <div className="relative w-[260px]">
                  <Search className="w-4 h-4 text-[#8C8C8C] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="检索策略名称或策略编号..."
                    value={configSearch}
                    onChange={(e) => {
                      setConfigSearch(e.target.value);
                      setConfigPage(1);
                    }}
                    className="input-control pl-9"
                  />
                </div>
              </div>

              <div className="flex items-center gap-[12px]">
                <span className="text-[14px] text-[#595959] shrink-0 font-[400]">
                  业务节点：
                </span>
                <select
                  value={nodeFilter}
                  onChange={(e) => {
                    setNodeFilter(e.target.value);
                    setConfigPage(1);
                  }}
                  className="input-control w-[200px]"
                >
                  <option value="全部">全部业务节点</option>
                  {ALL_BUSINESS_NODES.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-[12px]">
                <span className="text-[14px] text-[#595959] shrink-0 font-[400]">
                  规则状态：
                </span>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setConfigPage(1);
                  }}
                  className="input-control w-[120px]"
                >
                  <option value="全部">全部状态</option>
                  <option value="启用">已启用</option>
                  <option value="停用">已停用</option>
                </select>
              </div>
            </div>

            {/* Requirement 5: 新增边界管控规则按钮属于”数据分类分级配置“模块下 */}
            <button
              onClick={handleOpenAddPage}
              className="btn-primary"
            >
              <Plus className="w-4 h-4" />
              <span>新增边界管控规则</span>
            </button>
          </div>

          {/* Table Container (Requirement 3: 严格展示指定7个字段) */}
          {/* 策略编号、分级分类策略名称、应用业务节点、状态（支持直接启用、停用）、操作人、更新时间、操作 */}
          <div className="content-card p-0 overflow-hidden">
            <div className="min-w-0">
              <TableScroll columns={7}><table className="w-full text-left border-collapse text-[14px] leading-[22px]">
                <thead>
                  <tr className="h-[48px] bg-[#FAFAFB] border-b border-[#ECEEF2] text-[#595959] font-[500]">
                    <th className="px-[16px] w-[130px]">策略编号</th>
                    <th className="px-[16px]">分级分类策略名称</th>
                    <th className="px-[16px]">应用业务节点</th>
                    <th className="px-[16px] w-[110px]">状态</th>
                    <th className="px-[16px] w-[170px]">操作人</th>
                    <th className="px-[16px] w-[170px]">更新时间</th>
                    <th className="px-[16px] text-right w-[160px]">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF2]">
                  {pagedConfigs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="h-[180px] text-center text-[#8C8C8C]">
                        暂无匹配的数据分类分级边界管控策略
                      </td>
                    </tr>
                  ) : (
                    pagedConfigs.map((item) => {
                      const nodes = item.appliedNodes || [];

                      return (
                        <tr
                          key={item.id}
                          className="h-[52px] hover:bg-[#F7F9FF] transition-colors"
                        >
                          {/* 1. 策略编号 */}
                          <td className="px-[16px] font-mono text-[#595959] text-[14px]">
                            {item.id}
                          </td>

                          {/* 2. 分级分类策略名称 */}
                          <td className="px-[16px] font-[500] text-[#262626]">
                            {item.policyName}
                          </td>

                          {/* 3. 应用业务节点 */}
                          <td className="px-[16px] text-[#262626] text-[14px] max-w-[280px]">
                            {nodes.length > 0 ? (
                              <span title={nodes.join('、')} className="line-clamp-2">
                                {nodes.join('、')}
                              </span>
                            ) : (
                              <span className="text-[#8C8C8C] text-[12px]">未绑定</span>
                            )}
                          </td>

                          {/* 4. 状态（支持直接启用、停用） */}
                          <td className="px-[16px]">
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(item)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-[12px] font-medium transition-colors cursor-pointer ${
                                item.status === '启用'
                                  ? 'bg-[#E8FAF5] text-[#109E89] hover:bg-[#D2F5EC]'
                                  : 'bg-[#F5F5F5] text-[#8C8C8C] hover:bg-[#EBEBEB]'
                              }`}
                              title="点击切换启用/停用"
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  item.status === '启用' ? 'bg-[#13BFA6]' : 'bg-[#BFBFBF]'
                                }`}
                              />
                              {item.status}
                            </button>
                          </td>

                          {/* 5. 操作人 */}
                          <td className="px-[16px] text-[#595959] text-[14px]">
                            {item.operator}
                          </td>

                          {/* 6. 更新时间 */}
                          <td className="px-[16px] font-mono tabular-nums text-[14px] text-[#8C8C8C]">
                            {item.updateTime}
                          </td>

                          {/* 7. 操作 */}
                          <td className="px-[16px] text-right">
                            <div className="flex items-center justify-end gap-[12px]">
                              <button
                                onClick={() => handleOpenDetailPage(item)}
                                className="btn-text"
                              >
                                详情
                              </button>
                              <button
                                onClick={() => handleOpenEditPage(item)}
                                className="btn-text"
                              >
                                编辑
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`确认删除边界规则【${item.policyName}】？`)) {
                                    onDeleteConfig(item.id);
                                    showToast(`已删除规则【${item.policyName}】`, 'info');
                                  }
                                }}
                                className="btn-text-danger"
                              >
                                删除
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table></TableScroll>
            </div>

            {/* Pagination */}
            <div className="p-4 border-t border-[#ECEEF2]">
              <Pagination
                currentPage={configPage}
                totalItems={filteredConfigs.length}
                pageSize={PAGE_SIZE}
                onPageChange={setConfigPage}
              />
            </div>
          </div>
        </div>
      )}

      {/* ==================================================== */}
      {/* TAB 2: 数据传输合规检查日志 (分2个子Tab展示)        */}
      {/* ==================================================== */}
      {mainTab === 'log' && (
        <div className="space-y-[16px]">
          {/* Sub-Tabs: 数据资源使用合规记录 vs 数据产品交付合规记录 */}
          <div className="flex items-center gap-2 p-1 bg-[#FAFAFB] border border-[#ECEEF2] rounded-[6px] w-fit">
            <button
              type="button"
              onClick={() => {
                setLogSubTab('resource');
                setResourcePage(1);
              }}
              className={`h-[32px] px-4 text-[14px] font-[500] rounded-[4px] transition-all cursor-pointer flex items-center ${
                logSubTab === 'resource'
                  ? 'bg-white text-[#4C63FF] shadow-xs font-[600]'
                  : 'text-[#595959] hover:text-[#262626]'
              }`}
            >
              <span>数据资源使用合规记录</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLogSubTab('product');
                setProductPage(1);
              }}
              className={`h-[32px] px-4 text-[14px] font-[500] rounded-[4px] transition-all cursor-pointer flex items-center ${
                logSubTab === 'product'
                  ? 'bg-white text-[#4C63FF] shadow-xs font-[600]'
                  : 'text-[#595959] hover:text-[#262626]'
              }`}
            >
              <span>数据产品交付合规记录</span>
            </button>
          </div>

          {/* SUB-TAB A: 数据资源使用合规记录 */}
          {/* 字段：日志流水号、检查时间、关联数据分类分级策略名称、检查类型、关联数据资源名称、关联订单编号、上报平台、触发异常处置、操作 */}
          {logSubTab === 'resource' && (
            <div className="space-y-[16px]">
              {/* Search Filter Bar */}
              <div className="content-card flex flex-wrap items-center gap-[24px]">
                <div className="flex items-center gap-[12px]">
                  <span className="text-[14px] text-[#595959] shrink-0 font-[400] w-[80px]">
                    日志检索：
                  </span>
                  <div className="relative w-[260px]">
                    <Search className="w-4 h-4 text-[#8C8C8C] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="检索流水号、资源名称或订单号..."
                      value={resourceSearch}
                      onChange={(e) => {
                        setResourceSearch(e.target.value);
                        setResourcePage(1);
                      }}
                      className="input-control pl-9"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-[12px]">
                  <span className="text-[14px] text-[#595959] shrink-0 font-[400]">
                    检查类型：
                  </span>
                  <select
                    value={resourceTypeFilter}
                    onChange={(e) => {
                      setResourceTypeFilter(e.target.value);
                      setResourcePage(1);
                    }}
                    className="input-control w-[190px]"
                  >
                    <option value="全部">全部核验类型</option>
                    <option value="资源共享范围核验">资源共享范围核验</option>
                    <option value="资源申请类型限制核验">资源申请类型限制核验</option>
                    <option value="资源申请主体权限核验">资源申请主体权限核验</option>
                    <option value="资源申请地域限制核验">资源申请地域限制核验</option>
                    <option value="资源使用期限限制核验">资源使用期限限制核验</option>
                  </select>
                </div>

                <div className="flex items-center gap-[12px]">
                  <span className="text-[14px] text-[#595959] shrink-0 font-[400]">
                    异常处置：
                  </span>
                  <select
                    value={resourceActionFilter}
                    onChange={(e) => {
                      setResourceActionFilter(e.target.value);
                      setResourcePage(1);
                    }}
                    className="input-control w-[130px]"
                  >
                    <option value="全部">全部处置</option>
                    <option value="正常放行">正常放行</option>
                    <option value="阻断传输">阻断传输</option>
                    <option value="冻结主体账号">冻结主体账号</option>
                    <option value="告警通知">告警通知</option>
                  </select>
                </div>

                <div className="ml-auto text-[14px] text-[#8C8C8C]">
                  共抓取到 <span className="text-[#4C63FF] font-[600] tabular-nums">{filteredResourceLogs.length}</span> 条资源使用审计日志
                </div>
              </div>

              {/* Resource Logs Table */}
              <div className="content-card p-0 overflow-hidden">
                <div className="min-w-0">
                  <TableScroll columns={9}><table className="w-full text-left border-collapse text-[14px] leading-[22px]">
                    <thead>
                      <tr className="h-[48px] bg-[#FAFAFB] border-b border-[#ECEEF2] text-[#595959] font-[500]">
                        <th className="px-[16px] w-[140px]">日志流水号</th>
                        <th className="px-[12px] w-[160px]">检查时间</th>
                        <th className="px-[12px]">关联数据分类分级策略名称</th>
                        <th className="px-[12px] w-[160px]">检查类型</th>
                        <th className="px-[12px]">关联数据资源名称</th>
                        <th className="px-[12px] w-[150px]">关联订单编号</th>
                        <th className="px-[12px]">上报平台</th>
                        <th className="px-[12px] w-[120px]">触发异常处置</th>
                        <th className="px-[16px] text-right w-[100px]">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEEF2]">
                      {pagedResourceLogs.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="h-[180px] text-center text-[#8C8C8C]">
                            暂无符合条件的数据资源使用合规记录
                          </td>
                        </tr>
                      ) : (
                        pagedResourceLogs.map((log) => (
                          <tr
                            key={log.id}
                            className="h-[52px] hover:bg-[#F7F9FF] transition-colors"
                          >
                            <td className="px-[16px] font-mono text-[14px] text-[#262626]">
                              {log.id}
                            </td>
                            <td className="px-[12px] font-mono tabular-nums text-[14px] text-[#8C8C8C]">
                              {log.checkTime}
                            </td>
                            <td className="px-[12px] max-w-[200px] truncate text-[#262626] font-medium" title={log.matchedPolicyName}>
                              {log.matchedPolicyName}
                            </td>
                            <td className="px-[12px] text-[#595959]">
                              {log.checkType}
                            </td>
                            <td className="px-[12px] text-[#262626]">
                              {log.resourceName}
                            </td>
                            <td className="px-[12px] font-mono text-[14px] text-[#595959]">
                              {log.orderNo}
                            </td>
                            <td className="px-[12px] text-[#595959] text-[14px]">
                              {log.reportPlatform}
                            </td>
                            <td className="px-[12px]">
                              {renderExceptionPolicyTag(log.actionTaken)}
                            </td>
                            <td className="px-[16px] text-right">
                              <button
                                onClick={() => {
                                  setSelectedResourceLog(log);
                                  setSelectedProductLog(null);
                                  setIsLogModalOpen(true);
                                }}
                                className="btn-text"
                              >
                                查看详情
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table></TableScroll>
                </div>

                {/* Pagination */}
                <div className="p-4 border-t border-[#ECEEF2]">
                  <Pagination
                    currentPage={resourcePage}
                    totalItems={filteredResourceLogs.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setResourcePage}
                  />
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB B: 数据产品交付合规记录 */}
          {/* 字段：日志流水号、检查时间、关联数据分类分级策略名称、检查类型、关联数据产品名称、关联订单编号、上报平台、触发异常处置、操作 */}
          {logSubTab === 'product' && (
            <div className="space-y-[16px]">
              {/* Search Filter Bar */}
              <div className="content-card flex flex-wrap items-center gap-[24px]">
                <div className="flex items-center gap-[12px]">
                  <span className="text-[14px] text-[#595959] shrink-0 font-[400] w-[80px]">
                    日志检索：
                  </span>
                  <div className="relative w-[260px]">
                    <Search className="w-4 h-4 text-[#8C8C8C] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="检索流水号、产品名称或订单号..."
                      value={productSearch}
                      onChange={(e) => {
                        setProductSearch(e.target.value);
                        setProductPage(1);
                      }}
                      className="input-control pl-9"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-[12px]">
                  <span className="text-[14px] text-[#595959] shrink-0 font-[400]">
                    检查类型：
                  </span>
                  <select
                    value={productTypeFilter}
                    onChange={(e) => {
                      setProductTypeFilter(e.target.value);
                      setProductPage(1);
                    }}
                    className="input-control w-[190px]"
                  >
                    <option value="全部">全部核验类型</option>
                    <option value="产品订阅范围核验">产品订阅范围核验</option>
                    <option value="数据交付行为限制核验">数据交付行为限制核验</option>
                    <option value="数据传输行为限制核验">数据传输行为限制核验</option>
                  </select>
                </div>

                <div className="flex items-center gap-[12px]">
                  <span className="text-[14px] text-[#595959] shrink-0 font-[400]">
                    异常处置：
                  </span>
                  <select
                    value={productActionFilter}
                    onChange={(e) => {
                      setProductActionFilter(e.target.value);
                      setProductPage(1);
                    }}
                    className="input-control w-[130px]"
                  >
                    <option value="全部">全部处置</option>
                    <option value="正常放行">正常放行</option>
                    <option value="阻断传输">阻断传输</option>
                    <option value="冻结主体账号">冻结主体账号</option>
                    <option value="告警通知">告警通知</option>
                  </select>
                </div>

                <div className="ml-auto text-[14px] text-[#8C8C8C]">
                  共抓取到 <span className="text-[#4C63FF] font-[600] tabular-nums">{filteredProductLogs.length}</span> 条产品交付审计日志
                </div>
              </div>

              {/* Product Logs Table */}
              <div className="content-card p-0 overflow-hidden">
                <div className="min-w-0">
                  <TableScroll columns={9}><table className="w-full text-left border-collapse text-[14px] leading-[22px]">
                    <thead>
                      <tr className="h-[48px] bg-[#FAFAFB] border-b border-[#ECEEF2] text-[#595959] font-[500]">
                        <th className="px-[16px] w-[140px]">日志流水号</th>
                        <th className="px-[12px] w-[160px]">检查时间</th>
                        <th className="px-[12px]">关联数据分类分级策略名称</th>
                        <th className="px-[12px] w-[160px]">检查类型</th>
                        <th className="px-[12px]">关联数据产品名称</th>
                        <th className="px-[12px] w-[150px]">关联订单编号</th>
                        <th className="px-[12px]">上报平台</th>
                        <th className="px-[12px] w-[120px]">触发异常处置</th>
                        <th className="px-[16px] text-right w-[100px]">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEEF2]">
                      {pagedProductLogs.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="h-[180px] text-center text-[#8C8C8C]">
                            暂无符合条件的数据产品交付合规记录
                          </td>
                        </tr>
                      ) : (
                        pagedProductLogs.map((log) => (
                          <tr
                            key={log.id}
                            className="h-[52px] hover:bg-[#F7F9FF] transition-colors"
                          >
                            <td className="px-[16px] font-mono text-[14px] text-[#262626]">
                              {log.id}
                            </td>
                            <td className="px-[12px] font-mono tabular-nums text-[14px] text-[#8C8C8C]">
                              {log.checkTime}
                            </td>
                            <td className="px-[12px] max-w-[200px] truncate text-[#262626] font-medium" title={log.matchedPolicyName}>
                              {log.matchedPolicyName}
                            </td>
                            <td className="px-[12px] text-[#595959]">
                              {log.checkType}
                            </td>
                            <td className="px-[12px] text-[#262626]">
                              {log.productName}
                            </td>
                            <td className="px-[12px] font-mono text-[14px] text-[#595959]">
                              {log.orderNo}
                            </td>
                            <td className="px-[12px] text-[#595959] text-[14px]">
                              {log.reportPlatform}
                            </td>
                            <td className="px-[12px]">
                              {renderExceptionPolicyTag(log.actionTaken)}
                            </td>
                            <td className="px-[16px] text-right">
                              <button
                                onClick={() => {
                                  setSelectedProductLog(log);
                                  setSelectedResourceLog(null);
                                  setIsLogModalOpen(true);
                                }}
                                className="btn-text"
                              >
                                查看详情
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table></TableScroll>
                </div>

                {/* Pagination */}
                <div className="p-4 border-t border-[#ECEEF2]">
                  <Pagination
                    currentPage={productPage}
                    totalItems={filteredProductLogs.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setProductPage}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL: 异常日志详情查看 (展示异常的日志数据) */}
      <Modal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        title={
          selectedResourceLog
            ? `数据资源使用合规审计详情 - ${selectedResourceLog.id}`
            : selectedProductLog
            ? `数据产品交付合规审计详情 - ${selectedProductLog.id}`
            : '合规审计日志详情'
        }
        maxWidth="3xl"
      >
        {selectedResourceLog && (
          <div className="space-y-[16px] text-[14px]">
            {/* Header info */}
            <div className="p-4 bg-[#FAFAFB] rounded-[6px] border border-[#ECEEF2] flex items-center justify-between">
              <div>
                <div className="text-[12px] text-[#8C8C8C]">日志流水号</div>
                <div className="font-mono font-[600] text-[16px] text-[#262626]">
                  {selectedResourceLog.id}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[14px] text-[#595959] font-mono">{selectedResourceLog.checkTime}</span>
                {renderExceptionPolicyTag(selectedResourceLog.actionTaken)}
              </div>
            </div>

            {/* Grid Attributes */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-white rounded-[4px] border border-[#ECEEF2]">
                <div className="text-[12px] text-[#8C8C8C] mb-1">关联数据资源名称</div>
                <div className="font-[600] text-[#262626]">{selectedResourceLog.resourceName}</div>
              </div>
              <div className="p-3 bg-white rounded-[4px] border border-[#ECEEF2]">
                <div className="text-[12px] text-[#8C8C8C] mb-1">关联订单编号</div>
                <div className="font-mono text-[#4C63FF] font-medium">{selectedResourceLog.orderNo}</div>
              </div>
              <div className="p-3 bg-white rounded-[4px] border border-[#ECEEF2]">
                <div className="text-[12px] text-[#8C8C8C] mb-1">关联分类分级策略名称</div>
                <div className="text-[#262626] font-medium">{selectedResourceLog.matchedPolicyName}</div>
              </div>
              <div className="p-3 bg-white rounded-[4px] border border-[#ECEEF2]">
                <div className="text-[12px] text-[#8C8C8C] mb-1">检查类型</div>
                <div className="text-[#1677FF] font-medium">{selectedResourceLog.checkType}</div>
              </div>
            </div>

            {/* Report Platform & Link */}
            <div className="p-3 bg-[#F7F8FA] rounded-[6px] border border-[#ECEEF2] space-y-2">
              <div className="flex items-center justify-between text-[14px]">
                <span className="text-[#8C8C8C]">上报监管平台：</span>
                <span className="font-medium text-[#262626]">{selectedResourceLog.reportPlatform}</span>
              </div>
              <div className="flex items-center justify-between text-[14px]">
                <span className="text-[#8C8C8C]">申请主体机构：</span>
                <span className="font-medium text-[#262626]">{selectedResourceLog.applicantOrg || '湖北省不动产登记局'}</span>
              </div>
              <div className="flex items-center justify-between text-[14px]">
                <span className="text-[#8C8C8C]">传输链路节点：</span>
                <span className="text-[#595959]">
                  {selectedResourceLog.sourceNode} ➔ {selectedResourceLog.targetNode}
                </span>
              </div>
            </div>

            {/* 异常日志数据详细说明 */}
            <div className="space-y-1.5">
              <div className="text-[14px] font-[600] text-[#262626] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-[#FAAD14]" />
                <span>异常日志数据与违规剖析</span>
              </div>
              <div className="p-3.5 bg-[#FFF1F0] rounded-[6px] border border-[#FFA39E] text-[14px] text-[#CF3D3D] leading-[22px]">
                {selectedResourceLog.exceptionDetail}
              </div>
            </div>

            {/* Raw Log Payload */}
            {selectedResourceLog.payloadSnapshot && (
              <div className="space-y-1.5">
                <div className="text-[14px] font-[600] text-[#595959]">捕获异常探针报文镜像快照 (Payload)</div>
                <div className="p-3 bg-[#262626] text-[#A7F3D0] rounded-[6px] font-mono text-[12px] overflow-x-auto leading-[18px]">
                  {selectedResourceLog.payloadSnapshot}
                </div>
              </div>
            )}

            {/* Hash */}
            <div className="p-3 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2] text-[12px] flex items-center justify-between">
              <span className="text-[#8C8C8C]">国密存证指纹 (SM3)</span>
              <span className="font-mono text-[#595959]">{selectedResourceLog.evidenceHash}</span>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-[#ECEEF2]">
              <button
                type="button"
                onClick={() => setIsLogModalOpen(false)}
                className="btn-secondary"
              >
                关闭
              </button>
            </div>
          </div>
        )}

        {selectedProductLog && (
          <div className="space-y-[16px] text-[14px]">
            {/* Header info */}
            <div className="p-4 bg-[#FAFAFB] rounded-[6px] border border-[#ECEEF2] flex items-center justify-between">
              <div>
                <div className="text-[12px] text-[#8C8C8C]">日志流水号</div>
                <div className="font-mono font-[600] text-[16px] text-[#262626]">
                  {selectedProductLog.id}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[14px] text-[#595959] font-mono">{selectedProductLog.checkTime}</span>
                {renderExceptionPolicyTag(selectedProductLog.actionTaken)}
              </div>
            </div>

            {/* Grid Attributes */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-white rounded-[4px] border border-[#ECEEF2]">
                <div className="text-[12px] text-[#8C8C8C] mb-1">关联数据产品名称</div>
                <div className="font-[600] text-[#262626]">{selectedProductLog.productName}</div>
              </div>
              <div className="p-3 bg-white rounded-[4px] border border-[#ECEEF2]">
                <div className="text-[12px] text-[#8C8C8C] mb-1">关联订单编号</div>
                <div className="font-mono text-[#4C63FF] font-medium">{selectedProductLog.orderNo}</div>
              </div>
              <div className="p-3 bg-white rounded-[4px] border border-[#ECEEF2]">
                <div className="text-[12px] text-[#8C8C8C] mb-1">关联分类分级策略名称</div>
                <div className="text-[#262626] font-medium">{selectedProductLog.matchedPolicyName}</div>
              </div>
              <div className="p-3 bg-white rounded-[4px] border border-[#ECEEF2]">
                <div className="text-[12px] text-[#8C8C8C] mb-1">检查类型</div>
                <div className="text-[#4C63FF] font-medium">{selectedProductLog.checkType}</div>
              </div>
            </div>

            {/* Report Platform & Link */}
            <div className="p-3 bg-[#F7F8FA] rounded-[6px] border border-[#ECEEF2] space-y-2">
              <div className="flex items-center justify-between text-[14px]">
                <span className="text-[#8C8C8C]">上报监管平台：</span>
                <span className="font-medium text-[#262626]">{selectedProductLog.reportPlatform}</span>
              </div>
              <div className="flex items-center justify-between text-[14px]">
                <span className="text-[#8C8C8C]">订阅方主体机构：</span>
                <span className="font-medium text-[#262626]">{selectedProductLog.subscriberOrg || '长三角数字经济协同中心'}</span>
              </div>
              <div className="flex items-center justify-between text-[14px]">
                <span className="text-[#8C8C8C]">交付通道模式：</span>
                <span className="text-[#262626] font-medium">{selectedProductLog.deliveryMode || '空间交付'}</span>
              </div>
            </div>

            {/* 异常日志数据详细说明 */}
            <div className="space-y-1.5">
              <div className="text-[14px] font-[600] text-[#262626] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-[#FAAD14]" />
                <span>异常日志数据与违规剖析</span>
              </div>
              <div className="p-3.5 bg-[#FFF1F0] rounded-[6px] border border-[#FFA39E] text-[14px] text-[#CF3D3D] leading-[22px]">
                {selectedProductLog.exceptionDetail}
              </div>
            </div>

            {/* Raw Log Payload */}
            {selectedProductLog.payloadSnapshot && (
              <div className="space-y-1.5">
                <div className="text-[14px] font-[600] text-[#595959]">捕获异常探针报文镜像快照 (Payload)</div>
                <div className="p-3 bg-[#262626] text-[#A7F3D0] rounded-[6px] font-mono text-[12px] overflow-x-auto leading-[18px]">
                  {selectedProductLog.payloadSnapshot}
                </div>
              </div>
            )}

            {/* Hash */}
            <div className="p-3 bg-[#FAFAFB] rounded-[4px] border border-[#ECEEF2] text-[12px] flex items-center justify-between">
              <span className="text-[#8C8C8C]">国密存证指纹 (SM3)</span>
              <span className="font-mono text-[#595959]">{selectedProductLog.evidenceHash}</span>
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-[#ECEEF2]">
              <button
                type="button"
                onClick={() => setIsLogModalOpen(false)}
                className="btn-secondary"
              >
                关闭
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
