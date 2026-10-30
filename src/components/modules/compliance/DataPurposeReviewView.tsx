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
  FileCheck2,
  ShieldCheck,
  ShieldAlert,
  Ban,
  ArrowLeft,
  Upload,
  Info,
  CheckCircle2,
  FileText,
  Building2,
  ChevronDown,
  X,
  ExternalLink,
  Save,
  Send,
  Database,
  FileSpreadsheet
} from 'lucide-react';
import {
  PurposeRuleConfig,
  PurposeReviewRecord,
  PurposeConstraintScope,
  PurposeLowAction,
  PurposeMediumAction,
  PurposeHighAction
} from '../../../types';
import { Modal } from '../../common/Modal';
import { Pagination } from '../../common/Pagination';
import { useToast } from '../../common/Toast';

const AVAILABLE_BUSINESS_NODES = [
  '楚数智联湖北省数据基础设施节点',
  '广东省政务服务数据节点',
  '浙江省大数据协同枢纽',
  '江苏省公共数据交换中枢',
  '上海数据交易所前置互联平台',
  '北京市公共数据互联中枢',
  '四川省政务数据汇聚节点',
  '国家数据基础设施直连中枢'
];

const PRESET_NEGATIVE_RULES = [
  '禁止用于未获授权的个人或企业征信商业倒卖转售',
  '禁止将数据缓存后用于第三方无牌照催收或信贷衍生画像',
  '严禁将跨省就医患者诊疗明细用于商业广告推销和用户画像',
  '严禁未经病患本人知情授权调取过往病史敏感记录',
  '严禁第三方物流中介抓取轨迹用于商业路线竞价排名',
  '严禁将车船行驶轨迹与涉密关键基础设施点位做空间叠加分析',
  '禁止将敏感纳税与不动产数据出境或向境外母公司传输',
  '限制批量爬取未申请贷款企业的全量涉税与企业社保'
];

// Third-party institutions knowledge repositories for preview
const THIRD_PARTY_KNOWLEDGE_BASES = [
  {
    id: 'TP-KB-01',
    name: '国家工业信息安全发展研究中心 - 金融与涉企数据合规特征库',
    institution: '国家工业信息安全发展研究中心（工信部一所）',
    version: 'V2026.1 全网实时同步版',
    itemCount: '186条违规用途特征',
    status: '已连通',
    syncTime: '2026-10-28 12:00:00',
    summary: '涵盖信贷尽调、保险理赔、供应链金融等场景下严禁实施的用户行为反向穿透、数据缓存转售与无资质联合建模限制。',
    sampleRules: [
      '【红线条款-01】严禁调取征信或税票元数据后向未经备案的DSP营销广告引擎回传。',
      '【红线条款-02】严禁将企业不动产抵押及涉税等级信息做跨主体商业打包竞价。',
      '【管控条款-03】批量查询必须附带借款主体法定代表人的有效数字加密委托凭证。'
    ]
  },
  {
    id: 'TP-KB-02',
    name: '中国信息通信研究院 - 跨省公共数据要素合规用途知识库',
    institution: '中国信息通信研究院（CAICT）',
    version: 'V4.2 标准基线',
    itemCount: '240条负面清单',
    status: '已连通',
    syncTime: '2026-10-27 18:30:00',
    summary: '依据《数据安全法》《个人信息保护法》研制的跨省可信数据空间用途核验指引，包含目的限定、最小必要与去标识化比对字典。',
    sampleRules: [
      '【合规条款-01】数据需求方申报用途为“行业统计分析”的，禁止导出含个人或法人标识的微观记录。',
      '【合规条款-02】涉及跨省民生救济、医保报销等高敏数据，禁止未经国家审批的境外节点访问。'
    ]
  },
  {
    id: 'TP-KB-03',
    name: '国家卫生健康委科学数据监管中心 - 医疗健康大数据流动合规基线库',
    institution: '国家卫健委医疗健康大数据评估指导中心',
    version: 'V2026.09 专业版',
    itemCount: '152条限制规范',
    status: '已连通',
    syncTime: '2026-10-25 09:15:00',
    summary: '重点约束跨省医保挂账、异地慢特病病历、基因组学与电子病历调用的严格目的绑定及防商业泄漏防线。',
    sampleRules: [
      '【医疗专条-01】严禁将跨省就诊费用结算数据用于商业健康险拒保黑名单筛查。',
      '【医疗专条-02】患者既往病史与影像诊断仅限主治医师与授权科室调阅，严防数据跨域沉淀。'
    ]
  }
];

interface Props {
  rules: PurposeRuleConfig[];
  records: PurposeReviewRecord[];
  onAddRule: (rule: Omit<PurposeRuleConfig, 'id' | 'operator' | 'updateTime'>) => void;
  onUpdateRule: (id: string, updated: Partial<PurposeRuleConfig>) => void;
  onDeleteRule: (id: string) => void;
  onUpdateRecordStatus: (id: string, action: PurposeReviewRecord['actionTaken'], remark: string) => void;
}

export const DataPurposeReviewView: React.FC<Props> = ({
  rules,
  records,
  onAddRule,
  onUpdateRule,
  onDeleteRule,
  onUpdateRecordStatus
}) => {
  const { showToast } = useToast();

  // Navigation / View mode: 'list' | 'create' | 'edit' | 'detail'
  const [viewMode, setViewMode] = useState<'list' | 'create' | 'edit' | 'detail'>('list');
  const [activeTab, setActiveTab] = useState<'rules' | 'records'>('rules');

  // Rules List State
  const [ruleSearch, setRuleSearch] = useState('');
  const [selectedNodeFilter, setSelectedNodeFilter] = useState('全部');
  const [rulePage, setRulePage] = useState(1);
  const [selectedRule, setSelectedRule] = useState<PurposeRuleConfig | null>(null);

  // Records List State
  const [recordSearch, setRecordSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('全部');
  const [breachFilter, setBreachFilter] = useState<string>('全部');
  const [recordPage, setRecordPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<PurposeReviewRecord | null>(null);
  const [isRecordDetailOpen, setIsRecordDetailOpen] = useState(false);
  const [isDisposalModalOpen, setIsDisposalModalOpen] = useState(false);
  const [disposalAction, setDisposalAction] = useState<PurposeReviewRecord['actionTaken']>('通知告警');
  const [disposalRemark, setDisposalRemark] = useState('');

  // Preview Modal for Third-Party Knowledge Base
  const [isThirdPartyPreviewOpen, setIsThirdPartyPreviewOpen] = useState(false);
  const [selectedKnowledgeBaseForPreview, setSelectedKnowledgeBaseForPreview] = useState(
    THIRD_PARTY_KNOWLEDGE_BASES[0]
  );

  // Form State for Dedicated Create/Edit Page
  const [formData, setFormData] = useState({
    policyName: '',
    appliedNodes: [] as string[],
    scenarioType: '单个场景使用' as '单个场景使用' | '多个场景使用',
    catalogList: [...PRESET_NEGATIVE_RULES.slice(0, 3)],
    customNegativeInput: '',
    useThirdPartyData: true,
    thirdPartySource: '国家工业信息安全发展研究中心合规特征库 & 中国信通院知识库',
    uploadedFileName: '国家数据局金融数据流通限制清单(2026版).pdf',
    uploadedFileSize: '2.4 MB',
    noticeTip:
      '特别说明：系统将依托所配置的违规用途知识库，在产品登记、订阅申请及数据交付各流转节点实施合规探针比对与全流程用途核验。如申请主体申报用途或实际调用载荷包含法律法规限制、第三方专业机构禁令或上传规则文件中的禁止项，将依法依规联动触发告警通知、暂停交付或冻结账号等违规动作限制。',
    constraintScope: ['产品登记', '产品订阅', '产品交付'] as PurposeConstraintScope[],
    lowAction: '通知告警' as PurposeLowAction,
    mediumAction: '暂停数据交付' as PurposeMediumAction,
    highAction: '冻结主体账号' as PurposeHighAction,
    remark: '',
    status: '启用' as '启用' | '停用'
  });

  const [isNodeDropdownOpen, setIsNodeDropdownOpen] = useState(false);

  // Switch to Create Mode
  const handleOpenCreatePage = () => {
    setFormData({
      policyName: '',
      appliedNodes: ['楚数智联湖北省数据基础设施节点'],
      scenarioType: '单个场景使用',
      catalogList: [
        '禁止用于未获授权的个人或企业征信商业倒卖转售',
        '禁止将数据缓存后用于第三方无牌照催收或信贷衍生画像',
        '禁止将敏感纳税流水出境或向境外母公司同步'
      ],
      customNegativeInput: '',
      useThirdPartyData: true,
      thirdPartySource: '国家工业信息安全发展研究中心合规特征库 & 中国信通院知识库',
      uploadedFileName: '国家数据局数据流通合规负面清单(2026版).pdf',
      uploadedFileSize: '1.8 MB',
      noticeTip:
        '特别说明：系统将依托所配置的违规用途知识库，在产品登记、订阅申请及数据交付各流转节点实施合规探针比对与全流程用途核验。如申请主体申报用途或实际调用载荷包含法律法规限制、第三方专业机构禁令或上传规则文件中的禁止项，将依法依规联动触发告警通知、暂停交付或冻结账号等违规动作限制。',
      constraintScope: ['产品登记', '产品订阅', '产品交付'],
      lowAction: '通知告警',
      mediumAction: '暂停数据交付',
      highAction: '冻结主体账号',
      remark: '',
      status: '启用'
    });
    setSelectedRule(null);
    setViewMode('create');
  };

  // Switch to Edit Mode
  const handleOpenEditPage = (rule: PurposeRuleConfig) => {
    setSelectedRule(rule);
    setFormData({
      policyName: rule.policyName,
      appliedNodes: [...rule.appliedNodes],
      scenarioType: rule.scenarioType,
      catalogList: [...rule.negativeKnowledgeBase.catalogList],
      customNegativeInput: '',
      useThirdPartyData: rule.negativeKnowledgeBase.useThirdPartyData,
      thirdPartySource: rule.negativeKnowledgeBase.thirdPartySource || '国家工业信息安全发展研究中心合规特征库',
      uploadedFileName: rule.negativeKnowledgeBase.uploadedFile || '',
      uploadedFileSize: rule.negativeKnowledgeBase.uploadedFile ? '1.8 MB' : '',
      noticeTip:
        rule.negativeKnowledgeBase.noticeTip ||
        '特别说明：系统将依托所配置的违规用途知识库，在产品登记、订阅申请及数据交付各流转节点实施合规探针比对与全流程用途核验。如申请主体申报用途或实际调用载荷包含法律法规限制、第三方专业机构禁令或上传规则文件中的禁止项，将依法依规联动触发告警通知、暂停交付或冻结账号等违规动作限制。',
      constraintScope: [...rule.constraintScope],
      lowAction: rule.breachLevels.lowAction,
      mediumAction: rule.breachLevels.mediumAction,
      highAction: rule.breachLevels.highAction,
      remark: rule.remark || '',
      status: rule.status
    });
    setViewMode('edit');
  };

  // Switch to Detail Mode
  const handleOpenDetailPage = (rule: PurposeRuleConfig) => {
    setSelectedRule(rule);
    setViewMode('detail');
  };

  // Save Policy: status = '启用' for 确定发布, status = '停用' for 保存草稿
  const handleSavePolicy = (targetStatus: '启用' | '停用' = '启用') => {
    if (!formData.policyName.trim()) {
      showToast('请输入数据用途合规审查策略名称', 'warning');
      return;
    }
    if (formData.appliedNodes.length === 0) {
      showToast('请至少选择一个应用的业务节点', 'warning');
      return;
    }

    if (formData.catalogList.length === 0 && !formData.useThirdPartyData && !formData.uploadedFileName) {
      showToast('请至少配置一项违规用途限制（手动添加条款、第三方数据或上传规则文件）', 'warning');
      return;
    }

    if (formData.constraintScope.length === 0) {
      showToast('请至少选择一个产品违规用途约束范围', 'warning');
      return;
    }

    const effectiveScenarios = [formData.scenarioType];

    if (viewMode === 'create') {
      onAddRule({
        ruleCode: `PUR-RULE-${Math.floor(100 + Math.random() * 900)}`,
        policyName: formData.policyName.trim(),
        appliedNodes: formData.appliedNodes,
        scenarioType: formData.scenarioType,
        scenarios: effectiveScenarios,
        negativeKnowledgeBase: {
          catalogList: formData.catalogList,
          useThirdPartyData: formData.useThirdPartyData,
          thirdPartySource: formData.useThirdPartyData ? formData.thirdPartySource : undefined,
          uploadedFile: formData.uploadedFileName || undefined,
          noticeTip: formData.noticeTip
        },
        constraintScope: formData.constraintScope,
        breachLevels: {
          lowAction: formData.lowAction,
          mediumAction: formData.mediumAction,
          highAction: formData.highAction
        },
        remark: formData.remark.trim() || undefined,
        status: targetStatus
      });
      showToast(
        targetStatus === '启用' ? '新建用途审查策略已正式发布生效' : '用途审查策略已保存为草稿',
        'success'
      );
    } else if (viewMode === 'edit' && selectedRule) {
      onUpdateRule(selectedRule.id, {
        policyName: formData.policyName.trim(),
        appliedNodes: formData.appliedNodes,
        scenarioType: formData.scenarioType,
        scenarios: effectiveScenarios,
        negativeKnowledgeBase: {
          catalogList: formData.catalogList,
          useThirdPartyData: formData.useThirdPartyData,
          thirdPartySource: formData.useThirdPartyData ? formData.thirdPartySource : undefined,
          uploadedFile: formData.uploadedFileName || undefined,
          noticeTip: formData.noticeTip
        },
        constraintScope: formData.constraintScope,
        breachLevels: {
          lowAction: formData.lowAction,
          mediumAction: formData.mediumAction,
          highAction: formData.highAction
        },
        remark: formData.remark.trim() || undefined,
        status: targetStatus
      });
      showToast(
        targetStatus === '启用' ? '用途审查策略已更新并发布' : '用途审查策略更新已保存草稿',
        'success'
      );
    }

    setViewMode('list');
  };

  // Toggle node selection
  const toggleNodeSelection = (node: string) => {
    setFormData((prev) => {
      const exists = prev.appliedNodes.includes(node);
      return {
        ...prev,
        appliedNodes: exists
          ? prev.appliedNodes.filter((n) => n !== node)
          : [...prev.appliedNodes, node]
      };
    });
  };

  // Toggle constraint scope
  const toggleScope = (scope: PurposeConstraintScope) => {
    setFormData((prev) => {
      const exists = prev.constraintScope.includes(scope);
      if (exists && prev.constraintScope.length === 1) {
        showToast('至少需勾选一个约束范围', 'warning');
        return prev;
      }
      return {
        ...prev,
        constraintScope: exists
          ? prev.constraintScope.filter((s) => s !== scope)
          : [...prev.constraintScope, scope]
      };
    });
  };

  // Add custom negative rule
  const handleAddCustomNegative = () => {
    if (!formData.customNegativeInput.trim()) return;
    if (formData.catalogList.includes(formData.customNegativeInput.trim())) {
      showToast('该违规条款已在清单中', 'warning');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      catalogList: [...prev.catalogList, prev.customNegativeInput.trim()],
      customNegativeInput: ''
    }));
    showToast('已添加条款', 'success');
  };

  // Remove negative rule
  const handleRemoveNegative = (item: string) => {
    setFormData((prev) => ({
      ...prev,
      catalogList: prev.catalogList.filter((c) => c !== item)
    }));
  };

  // Filter Rules
  const filteredRules = rules.filter((r) => {
    const matchSearch =
      r.policyName.toLowerCase().includes(ruleSearch.toLowerCase()) ||
      r.ruleCode.toLowerCase().includes(ruleSearch.toLowerCase());
    const matchNode =
      selectedNodeFilter === '全部' || r.appliedNodes.includes(selectedNodeFilter);
    return matchSearch && matchNode;
  });

  const rulePageSize = 6;
  const paginatedRules = filteredRules.slice(
    (rulePage - 1) * rulePageSize,
    rulePage * rulePageSize
  );

  // Filter Records
  const filteredRecords = records.filter((rec) => {
    const matchSearch =
      rec.id.toLowerCase().includes(recordSearch.toLowerCase()) ||
      rec.applicantOrg.toLowerCase().includes(recordSearch.toLowerCase()) ||
      rec.productName.toLowerCase().includes(recordSearch.toLowerCase()) ||
      rec.matchedPolicyName.toLowerCase().includes(recordSearch.toLowerCase());
    const matchStage = stageFilter === '全部' || rec.stage === stageFilter;
    const matchBreach = breachFilter === '全部' || rec.breachLevel === breachFilter;
    return matchSearch && matchStage && matchBreach;
  });

  const recordPageSize = 6;
  const paginatedRecords = filteredRecords.slice(
    (recordPage - 1) * recordPageSize,
    recordPage * recordPageSize
  );

  // ==========================================
  // VIEW MODE: DEDICATED FULL-PAGE CREATE / EDIT
  // ==========================================
  if (viewMode === 'create' || viewMode === 'edit') {
    return (
      <div className="space-y-4">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[12px] text-[#8C8C8C]">
            <span>数据合规验证管理</span>
            <span>/</span>
            <span
              className="hover:text-[#4C63FF] cursor-pointer"
              onClick={() => setViewMode('list')}
            >
              数据用途合规审查
            </span>
            <span>/</span>
            <span className="text-[#262626] font-medium">
              {viewMode === 'create' ? '新建用途审查策略' : '编辑用途审查策略'}
            </span>
          </div>
          <button
            onClick={() => setViewMode('list')}
            className="ui-button flex items-center gap-1.5 px-3 py-1.5 text-[14px] text-[#595959] bg-white border border-[#D9DDE5] rounded hover:bg-[#F5F6F8] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            返回列表
          </button>
        </div>

        {/* Page Title Header */}
        <div className="bg-white p-5 border border-[#ECEEF2] rounded">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-[#262626]">
                {viewMode === 'create' ? '新建用途审查策略' : '编辑用途审查策略'}
              </h1>
              <p className="text-[12px] text-[#8C8C8C] mt-1">
                根据国家法律法规与跨省数据要素安全流通规范，配置业务节点在产品登记、订阅与交付全周期的用途约束与联动处置规则。
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[14px] text-[#595959]">当前启用状态：</span>
              <button
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    status: prev.status === '启用' ? '停用' : '启用'
                  }))
                }
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  formData.status === '启用' ? 'bg-[#4C63FF]' : 'bg-[#D9DDE5]'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    formData.status === '启用' ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </button>
              <span
                className={`text-[14px] font-medium ${
                  formData.status === '启用' ? 'text-[#13BFA6]' : 'text-[#8C8C8C]'
                }`}
              >
                {formData.status}
              </span>
            </div>
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white p-6 border border-[#ECEEF2] rounded space-y-6">
          {/* Section 1: 基本策略定义 */}
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-[#ECEEF2] mb-5">
              <div className="w-1 h-4 bg-[#4C63FF] rounded-sm" />
              <h2 className="ui-section-title font-semibold text-[#262626]">基本策略定义</h2>
            </div>

            <div className="space-y-4">
              {/* Field 1: 数据用途合规审查策略名称 */}
              <div>
                <label className="block text-[14px] font-medium text-[#262626] mb-1.5">
                  数据用途合规审查策略名称 <span className="text-[#F05252]">*</span>
                </label>
                <input
                  type="text"
                  value={formData.policyName}
                  onChange={(e) => setFormData({ ...formData, policyName: e.target.value })}
                  placeholder="例：普惠金融跨省首贷核验用途合规审查策略"
                  className="ui-control w-full h-9 px-3 text-[14px] border border-[#D9DDE5] rounded focus:outline-none focus:border-[#4C63FF] transition-colors"
                />
              </div>

              {/* Field 2: 应用的业务节点 */}
              <div>
                <label className="block text-[14px] font-medium text-[#262626] mb-1.5">
                  应用的业务节点 <span className="text-[#F05252]">*</span>
                </label>

                {/* Multiselect Dropdown Container */}
                <div className="relative w-full">
                  <div
                    onClick={() => setIsNodeDropdownOpen(!isNodeDropdownOpen)}
                    className="w-full min-h-[36px] p-1.5 text-[14px] border border-[#D9DDE5] rounded bg-white flex flex-wrap items-center justify-between gap-1 cursor-pointer hover:border-[#4C63FF] transition-colors"
                  >
                    <div className="flex flex-wrap items-center gap-1.5 flex-1">
                      {formData.appliedNodes.length === 0 ? (
                        <span className="text-[#BFBFBF] px-1.5">
                          请下拉勾选该策略要应用到的业务节点...
                        </span>
                      ) : (
                        formData.appliedNodes.map((node) => (
                          <span
                            key={node}
                            className="ui-status inline-flex items-center gap-1 bg-[#EEF3FF] text-[#4C63FF] text-[14px] px-2 py-0.5 rounded border border-[#4C63FF]/20"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleNodeSelection(node);
                            }}
                          >
                            <Building2 className="w-3 h-3 text-[#4C63FF]" />
                            {node}
                            <X className="w-3 h-3 hover:text-[#3B50E0]" />
                          </span>
                        ))
                      )}
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#8C8C8C] transition-transform ${
                        isNodeDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>

                  {isNodeDropdownOpen && (
                    <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-[#D9DDE5] rounded shadow-lg p-2 max-h-56 overflow-y-auto">
                      <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-[#ECEEF2] px-1">
                        <span className="text-[12px] text-[#8C8C8C]">可选业务节点清单</span>
                        <div className="flex gap-2 text-[12px]">
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({ ...formData, appliedNodes: [...AVAILABLE_BUSINESS_NODES] })
                            }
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
                      <div className="space-y-1">
                        {AVAILABLE_BUSINESS_NODES.map((node) => {
                          const checked = formData.appliedNodes.includes(node);
                          return (
                            <label
                              key={node}
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center gap-2 p-1.5 rounded hover:bg-[#F5F6F8] cursor-pointer text-[14px]"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleNodeSelection(node)}
                                className="rounded text-[#4C63FF] focus:ring-[#4C63FF]"
                              />
                              <span className={checked ? 'text-[#262626] font-medium' : 'text-[#595959]'}>
                                {node}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Field 3: 产品调用业务场景 - 仅单选就够了，不需要输入内容 */}
              <div>
                <label className="block text-[14px] font-medium text-[#262626] mb-1.5">
                  产品调用业务场景 <span className="text-[#F05252]">*</span>
                </label>
                <div className="flex items-center gap-8 py-2">
                  <label className="flex items-center gap-2 text-[14px] text-[#262626] cursor-pointer">
                    <input
                      type="radio"
                      name="scenarioType"
                      checked={formData.scenarioType === '单个场景使用'}
                      onChange={() =>
                        setFormData({
                          ...formData,
                          scenarioType: '单个场景使用'
                        })
                      }
                      className="text-[#4C63FF] focus:ring-[#4C63FF]"
                    />
                    <span className="font-medium">单个场景使用</span>
                  </label>
                  <label className="flex items-center gap-2 text-[14px] text-[#262626] cursor-pointer">
                    <input
                      type="radio"
                      name="scenarioType"
                      checked={formData.scenarioType === '多个场景使用'}
                      onChange={() =>
                        setFormData({
                          ...formData,
                          scenarioType: '多个场景使用'
                        })
                      }
                      className="text-[#4C63FF] focus:ring-[#4C63FF]"
                    />
                    <span className="font-medium">多个场景使用</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: 违规用途知识库 */}
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-[#ECEEF2] mb-5">
              <div className="w-1 h-4 bg-[#4C63FF] rounded-sm" />
              <h2 className="ui-section-title font-semibold text-[#262626]">违规用途知识库</h2>
            </div>

            <div className="space-y-4">
              {/* 优化的特别说明提示语 */}
              <div className="flex items-start gap-3 p-3.5 bg-[#EEF3FF] border border-[#4C63FF]/30 rounded">
                <Info className="w-4 h-4 text-[#4C63FF] mt-0.5 shrink-0" />
                <div className="text-[14px] text-[#262626] leading-relaxed">
                  <span className="font-semibold text-[#4C63FF] mr-1">特别说明：</span>
                  {formData.noticeTip}
                </div>
              </div>

              {/* 限制用途清单的3个选项卡片 */}
              <div className="space-y-3">
                <div className="text-[14px] font-medium text-[#262626]">
                  限制用途知识库配置来源（支持按需组合使用）：
                </div>

                {/* 选项 1: 手动添加条款 */}
                <div className="border border-[#D9DDE5] rounded p-4 bg-white hover:border-[#BFBFBF] transition-colors space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[#ECEEF2]">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#4C63FF]" />
                      <span className="text-[14px] font-semibold text-[#262626]">手动添加条款</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {formData.catalogList.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1.5 bg-[#FAFAFB] text-[#262626] text-[14px] px-2.5 py-1 rounded border border-[#D9DDE5] shadow-xs"
                      >
                        <Ban className="w-3.5 h-3.5 text-[#F05252] shrink-0" />
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveNegative(item)}
                          className="text-[#8C8C8C] hover:text-[#F05252] ml-1 p-0.5"
                          title="移除此项"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={formData.customNegativeInput}
                      onChange={(e) =>
                        setFormData({ ...formData, customNegativeInput: e.target.value })
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomNegative();
                        }
                      }}
                      placeholder="输入要新增的禁止/限制用途条款（例：严禁将涉税信息向非申报授信合作方扩散）..."
                      className="ui-control flex-1 h-8 px-3 text-[14px] bg-white border border-[#D9DDE5] rounded focus:outline-none focus:border-[#4C63FF]"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomNegative}
                      className="ui-button px-3.5 h-8 text-[14px] bg-[#EEF3FF] text-[#4C63FF] border border-[#4C63FF]/40 rounded hover:bg-[#EEF3FF]/80 transition-colors font-medium flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      添加条款
                    </button>
                  </div>
                </div>

                {/* 选项 2: 调用第三方专业机构数据 */}
                <div className="border border-[#D9DDE5] rounded p-4 bg-white hover:border-[#BFBFBF] transition-colors space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[#ECEEF2]">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#13BFA6]" />
                      <span className="text-[14px] font-semibold text-[#262626]">
                        调用第三方专业机构数据
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] text-[#595959]">调用联动开关：</span>
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            useThirdPartyData: !formData.useThirdPartyData
                          })
                        }
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                          formData.useThirdPartyData ? 'bg-[#4C63FF]' : 'bg-[#D9DDE5]'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                            formData.useThirdPartyData ? 'translate-x-4' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAFAFB] p-3 rounded border border-[#ECEEF2]">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Database className="w-4 h-4 text-[#13BFA6]" />
                        <span className="text-[14px] font-medium text-[#262626]">
                          {formData.useThirdPartyData
                            ? formData.thirdPartySource
                            : '未开启第三方专业知识库调用'}
                        </span>
                        {formData.useThirdPartyData && (
                          <span className="text-[12px] bg-[#13BFA6]/10 text-[#13BFA6] px-1.5 py-0.2 rounded border border-[#13BFA6]/20">
                            已接入·实时同步
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsThirdPartyPreviewOpen(true)}
                      className="ui-button px-3 py-1.5 text-[14px] text-[#4C63FF] bg-white border border-[#4C63FF] rounded hover:bg-[#EEF3FF] transition-colors flex items-center gap-1.5 font-medium shrink-0 shadow-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      调用第三方专业知识库 / 访问预览
                    </button>
                  </div>
                </div>

                {/* 选项 3: 上传规则文件 */}
                <div className="border border-[#D9DDE5] rounded p-4 bg-white hover:border-[#BFBFBF] transition-colors space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[#ECEEF2]">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-[#FAAD14]" />
                      <span className="text-[14px] font-semibold text-[#262626]">上传规则文件</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-[#FAFAFB] border border-[#ECEEF2] rounded">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded bg-[#EEF3FF] flex items-center justify-center text-[#4C63FF]">
                        {formData.uploadedFileName?.endsWith('.xlsx') ? (
                          <FileSpreadsheet className="w-5 h-5" />
                        ) : (
                          <FileText className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <div className="text-[14px] font-medium text-[#262626] flex items-center gap-2">
                          <span>{formData.uploadedFileName || '未上传规则文件'}</span>
                          {formData.uploadedFileName && (
                            <span className="text-[12px] text-[#13BFA6] bg-[#13BFA6]/10 px-1.5 py-0.2 rounded">
                              解析就绪
                            </span>
                          )}
                        </div>
                        <div className="text-[12px] text-[#8C8C8C] mt-0.5">
                          {formData.uploadedFileName
                            ? `文件大小: ${formData.uploadedFileSize || '2.1 MB'}`
                            : '请点击右侧按钮选择本地文件上传'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="ui-button cursor-pointer px-3 py-1.5 text-[14px] text-white bg-[#4C63FF] hover:bg-[#667AFF] rounded transition-colors flex items-center gap-1.5 font-medium shadow-xs">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{formData.uploadedFileName ? '重新上传规则文件' : '点击上传本地知识库文件'}</span>
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const sizeInMb = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
                              setFormData({
                                ...formData,
                                uploadedFileName: file.name,
                                uploadedFileSize: sizeInMb
                              });
                              showToast(`本地知识库规则文件已上传并解析：${file.name}`, 'success');
                            }
                          }}
                        />
                      </label>
                      {formData.uploadedFileName && (
                        <button
                          type="button"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              uploadedFileName: '',
                              uploadedFileSize: ''
                            });
                            showToast('已移除上传的规则文件', 'info');
                          }}
                          className="p-1.5 text-[#8C8C8C] hover:text-[#F05252] border border-[#D9DDE5] rounded bg-white"
                          title="移除文件"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: 产品违规用途约束范围 */}
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-[#ECEEF2] mb-5">
              <div className="w-1 h-4 bg-[#4C63FF] rounded-sm" />
              <h2 className="ui-section-title font-semibold text-[#262626]">产品违规用途约束范围</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              {(['产品登记', '产品订阅', '产品交付'] as PurposeConstraintScope[]).map((scope) => {
                const active = formData.constraintScope.includes(scope);
                return (
                  <div
                    key={scope}
                    onClick={() => toggleScope(scope)}
                    className={`p-3.5 border rounded cursor-pointer transition-all flex items-center gap-3 ${
                      active
                        ? 'border-[#4C63FF] bg-[#EEF3FF]/40'
                        : 'border-[#D9DDE5] bg-white hover:border-[#BFBFBF]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => {}}
                      className="rounded text-[#4C63FF] focus:ring-[#4C63FF]"
                    />
                    <div className="text-[14px] font-semibold text-[#262626]">
                      {scope}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 4: 用途违约等级配置 */}
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-[#ECEEF2] mb-5">
              <div className="w-1 h-4 bg-[#4C63FF] rounded-sm" />
              <h2 className="ui-section-title font-semibold text-[#262626]">用途违约等级配置</h2>
            </div>

            <div className="border border-[#D9DDE5] rounded min-w-0">
              <TableScroll columns={3}><table className="w-full text-left text-[14px]">
                <thead className="bg-[#FAFAFB] border-b border-[#D9DDE5] text-[#262626] font-medium">
                  <tr>
                    <th className="py-2.5 px-4 w-1/4">违约严重等级</th>
                    <th className="py-2.5 px-4 w-2/5">典型行为认定标准</th>
                    <th className="py-2.5 px-4 w-1/3">触发联动处置动作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF2]">
                  {/* 初级违约 */}
                  <tr className="hover:bg-[#F5F6F8]/60">
                    <td className="py-3 px-4">
                      <span className="ui-status inline-flex items-center gap-1 px-2 py-0.5 rounded text-[14px] font-medium bg-[#FAAD14]/10 text-[#FAAD14] border border-[#FAAD14]/20">
                        <AlertTriangle className="w-3 h-3" />
                        初级违约
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#595959]">
                      轻微超出使用范围且未造成实际安全或合规外溢风险
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={formData.lowAction}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            lowAction: e.target.value as PurposeLowAction
                          })
                        }
                        className="ui-control w-full h-8 px-2.5 text-[14px] border border-[#D9DDE5] rounded bg-white focus:outline-none focus:border-[#4C63FF]"
                      >
                        <option value="通知告警">通知告警</option>
                        <option value="暂停合约">暂停合约</option>
                      </select>
                    </td>
                  </tr>

                  {/* 中级违约 */}
                  <tr className="hover:bg-[#F5F6F8]/60">
                    <td className="py-3 px-4">
                      <span className="ui-status inline-flex items-center gap-1 px-2 py-0.5 rounded text-[14px] font-medium bg-[#FA8C16]/10 text-[#FA8C16] border border-[#FA8C16]/20">
                        <ShieldAlert className="w-3 h-3" />
                        中级违约
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#595959]">
                      明显用于未声明的商业用途，或向未经报备的第三方系统提供接口衍生服务
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={formData.mediumAction}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            mediumAction: e.target.value as PurposeMediumAction
                          })
                        }
                        className="ui-control w-full h-8 px-2.5 text-[14px] border border-[#D9DDE5] rounded bg-white focus:outline-none focus:border-[#4C63FF]"
                      >
                        <option value="暂停数据交付">暂停数据交付</option>
                        <option value="禁止再次订阅产品">禁止再次订阅产品</option>
                      </select>
                    </td>
                  </tr>

                  {/* 严重违约 */}
                  <tr className="hover:bg-[#F5F6F8]/60">
                    <td className="py-3 px-4">
                      <span className="ui-status inline-flex items-center gap-1 px-2 py-0.5 rounded text-[14px] font-medium bg-[#F05252]/10 text-[#F05252] border border-[#F05252]/20">
                        <Ban className="w-3 h-3" />
                        严重违约
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#595959]">
                      恶意倒卖数据、用于违法犯罪活动、非法跨境传输或窃取核心敏感信息
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={formData.highAction}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            highAction: e.target.value as PurposeHighAction
                          })
                        }
                        className="ui-control w-full h-8 px-2.5 text-[14px] border border-[#D9DDE5] rounded bg-white focus:outline-none focus:border-[#4C63FF] font-medium text-[#F05252]"
                      >
                        <option value="冻结主体账号">冻结主体账号</option>
                        <option value="下架主体产品数据">下架主体产品数据</option>
                      </select>
                    </td>
                  </tr>
                </tbody>
              </table></TableScroll>
            </div>
          </div>

          {/* Section 5: 备注说明 */}
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-[#ECEEF2] mb-5">
              <div className="w-1 h-4 bg-[#4C63FF] rounded-sm" />
              <h2 className="ui-section-title font-semibold text-[#262626]">备注说明</h2>
            </div>
            <div>
              <label className="block text-[14px] font-medium text-[#262626] mb-1.5">
                备注说明
              </label>
              <textarea
                rows={3}
                value={formData.remark}
                onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                placeholder="请输入该审查策略的立法监管依据、特定行业准入细则或处置备注意见..."
                className="w-full p-2.5 text-[14px] border border-[#D9DDE5] rounded focus:outline-none focus:border-[#4C63FF] transition-colors resize-none"
              />
            </div>
          </div>

          {/* Action Bar - 底部按钮为：取消并返回、保存草稿、确定发布 */}
          <div className="pt-4 border-t border-[#ECEEF2] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className="ui-button px-4 py-2 text-[14px] font-medium text-[#595959] bg-white border border-[#D9DDE5] rounded hover:bg-[#F5F6F8] transition-colors"
            >
              取消并返回
            </button>
            <button
              type="button"
              onClick={() => handleSavePolicy('停用')}
              className="ui-button px-4 py-2 text-[14px] font-medium text-[#4C63FF] bg-[#EEF3FF] border border-[#4C63FF]/30 rounded hover:bg-[#EEF3FF]/80 transition-colors flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              保存草稿
            </button>
            <button
              type="button"
              onClick={() => handleSavePolicy('启用')}
              className="ui-button px-5 py-2 text-[14px] font-medium text-white bg-[#4C63FF] rounded hover:bg-[#667AFF] active:bg-[#3B50E0] transition-colors shadow-xs flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              确定发布
            </button>
          </div>
        </div>

        {/* Modal: 第三方专业机构数据预览弹窗 */}
        {isThirdPartyPreviewOpen && (
          <Modal
            isOpen={isThirdPartyPreviewOpen}
            onClose={() => setIsThirdPartyPreviewOpen(false)}
            title="第三方专业机构合规知识库调用与访问预览"
            maxWidth="3xl"
          >
            <div className="space-y-4 text-[14px]">
              <div className="p-3 bg-[#EEF3FF] border border-[#4C63FF]/30 rounded flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#4C63FF]" />
                  <span className="text-[#262626]">
                    国家直属及部委智库实时数据合规特征字典已保持加密专线通信
                  </span>
                </div>
                <span className="text-[#4C63FF] font-medium">全网状态：正常连通 (RTT &lt; 20ms)</span>
              </div>

              {/* Repositories Tabs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {THIRD_PARTY_KNOWLEDGE_BASES.map((kb) => (
                  <button
                    key={kb.id}
                    type="button"
                    onClick={() => setSelectedKnowledgeBaseForPreview(kb)}
                    className={`p-3 text-left rounded border transition-all ${
                      selectedKnowledgeBaseForPreview.id === kb.id
                        ? 'border-[#4C63FF] bg-[#EEF3FF]/50 shadow-xs'
                        : 'border-[#D9DDE5] bg-white hover:border-[#BFBFBF]'
                    }`}
                  >
                    <div className="font-semibold text-[#262626] line-clamp-1">{kb.name}</div>
                    <div className="text-[12px] text-[#8C8C8C] mt-1">{kb.institution}</div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#ECEEF2] text-[12px]">
                      <span className="text-[#4C63FF] font-medium">{kb.itemCount}</span>
                      <span className="text-[#13BFA6]">{kb.status}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Selected Repo Details */}
              <div className="p-4 bg-[#FAFAFB] border border-[#ECEEF2] rounded space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#ECEEF2]">
                  <div>
                    <h3 className="font-semibold ui-section-title text-[#262626]">
                      {selectedKnowledgeBaseForPreview.name}
                    </h3>
                    <div className="text-[12px] text-[#8C8C8C] mt-0.5">
                      发布机构：{selectedKnowledgeBaseForPreview.institution} | 版本：
                      {selectedKnowledgeBaseForPreview.version} | 同步时间：
                      {selectedKnowledgeBaseForPreview.syncTime}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-[#13BFA6]/10 text-[#13BFA6] rounded border border-[#13BFA6]/20 font-medium text-[12px]">
                    已获跨省授权调用
                  </span>
                </div>

                <div>
                  <span className="text-[#8C8C8C] block font-medium mb-1">智库范围说明：</span>
                  <p className="text-[#595959] leading-relaxed">
                    {selectedKnowledgeBaseForPreview.summary}
                  </p>
                </div>

                <div>
                  <span className="text-[#8C8C8C] block font-medium mb-1.5">
                    核心禁止/限制条款与探针匹配字典示例：
                  </span>
                  <div className="space-y-1.5">
                    {selectedKnowledgeBaseForPreview.sampleRules.map((rule, idx) => (
                      <div
                        key={idx}
                        className="p-2 bg-white rounded border border-[#ECEEF2] text-[#262626] flex items-start gap-2"
                      >
                        <Ban className="w-3.5 h-3.5 text-[#F05252] mt-0.5 shrink-0" />
                        <span className="leading-relaxed">{rule}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#ECEEF2]">
                <span className="text-[12px] text-[#8C8C8C]">
                  在策略中开启后，系统将在“产品订阅”与“产品交付”环节自动执行规则字典实时比对
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFormData({
                      ...formData,
                      useThirdPartyData: true,
                      thirdPartySource: `${selectedKnowledgeBaseForPreview.name}`
                    });
                    setIsThirdPartyPreviewOpen(false);
                    showToast(
                      `已选定调用第三方知识库：${selectedKnowledgeBaseForPreview.institution}`,
                      'success'
                    );
                  }}
                  className="ui-button px-4 py-1.5 text-[14px] text-white bg-[#4C63FF] rounded hover:bg-[#667AFF]"
                >
                  确认为策略联动源
                </button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    );
  }

  // ==========================================
  // VIEW MODE: DEDICATED FULL-PAGE DETAIL
  // ==========================================
  if (viewMode === 'detail' && selectedRule) {
    return (
      <div className="space-y-4">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[12px] text-[#8C8C8C]">
            <span>数据合规验证管理</span>
            <span>/</span>
            <span
              className="hover:text-[#4C63FF] cursor-pointer"
              onClick={() => setViewMode('list')}
            >
              数据用途合规审查
            </span>
            <span>/</span>
            <span className="text-[#262626] font-medium">策略详情</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleOpenEditPage(selectedRule)}
              className="ui-button flex items-center gap-1.5 px-3 py-1.5 text-[14px] text-white bg-[#4C63FF] rounded hover:bg-[#667AFF] transition-colors shadow-xs"
            >
              <Edit2 className="w-3.5 h-3.5" />
              编辑此策略
            </button>
            <button
              onClick={() => setViewMode('list')}
              className="ui-button flex items-center gap-1.5 px-3 py-1.5 text-[14px] text-[#595959] bg-white border border-[#D9DDE5] rounded hover:bg-[#F5F6F8] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              返回列表
            </button>
          </div>
        </div>

        {/* Detail Header Banner */}
        <div className="bg-white p-5 border border-[#ECEEF2] rounded">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-semibold text-[#262626]">
                  {selectedRule.policyName}
                </h1>
                <span className="text-[14px] px-2 py-0.5 bg-[#F5F6F8] text-[#595959] border border-[#D9DDE5] rounded font-mono">
                  {selectedRule.ruleCode}
                </span>
                <span
                  className={`text-[14px] px-2 py-0.5 rounded font-medium ${
                    selectedRule.status === '启用'
                      ? 'bg-[#13BFA6]/10 text-[#13BFA6] border border-[#13BFA6]/20'
                      : 'bg-[#8C8C8C]/10 text-[#8C8C8C] border border-[#8C8C8C]/20'
                  }`}
                >
                  {selectedRule.status}
                </span>
              </div>
              <div className="flex items-center gap-4 text-[14px] text-[#8C8C8C] mt-2">
                <span>更新时间：{selectedRule.updateTime}</span>
                <span>操作人：{selectedRule.operator}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Detail Content Sections */}
        <div className="bg-white p-6 border border-[#ECEEF2] rounded space-y-6">
          {/* 基本与节点 */}
          <div>
            <div className="flex items-center gap-2 pb-2.5 border-b border-[#ECEEF2] mb-3">
              <div className="w-1 h-3.5 bg-[#4C63FF] rounded-sm" />
              <h2 className="ui-section-title font-semibold text-[#262626]">应用业务节点与调用场景</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[14px]">
              <div className="p-3 bg-[#FAFAFB] border border-[#ECEEF2] rounded">
                <span className="text-[#8C8C8C] block mb-1.5 font-medium">应用生效的业务节点：</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedRule.appliedNodes.map((node) => (
                    <span
                      key={node}
                      className="ui-status inline-flex items-center gap-1 bg-white text-[#262626] px-2 py-0.5 rounded border border-[#D9DDE5]"
                    >
                      <Building2 className="w-3 h-3 text-[#4C63FF]" />
                      {node}
                    </span>
                  ))}
                </div>
              </div>
              <div className="p-3 bg-[#FAFAFB] border border-[#ECEEF2] rounded">
                <span className="text-[#8C8C8C] block mb-1.5 font-medium">产品调用业务场景模式：</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EEF3FF] text-[#4C63FF] rounded border border-[#4C63FF]/20 font-medium">
                  {selectedRule.scenarioType}
                </span>
              </div>
            </div>
          </div>

          {/* 违规用途知识库 */}
          <div>
            <div className="flex items-center gap-2 pb-2.5 border-b border-[#ECEEF2] mb-3">
              <div className="w-1 h-3.5 bg-[#4C63FF] rounded-sm" />
              <h2 className="ui-section-title font-semibold text-[#262626]">违规用途知识库（3项配置）</h2>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-[#EEF3FF] border border-[#4C63FF]/30 rounded text-[14px] text-[#262626] leading-relaxed">
                {selectedRule.negativeKnowledgeBase.noticeTip}
              </div>

              {/* 手动条款 */}
              <div className="p-3 bg-[#FAFAFB] border border-[#ECEEF2] rounded text-[14px] space-y-2">
                <span className="text-[#8C8C8C] font-medium block">
                  1. 自定义手动添加条款（{selectedRule.negativeKnowledgeBase.catalogList.length} 条）：
                </span>
                <div className="space-y-1.5">
                  {selectedRule.negativeKnowledgeBase.catalogList.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-[#262626]">
                      <Ban className="w-3.5 h-3.5 text-[#F05252] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 第三方与文件 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[14px]">
                <div className="p-3 bg-[#FAFAFB] border border-[#ECEEF2] rounded flex items-center justify-between">
                  <div>
                    <span className="text-[#8C8C8C] block">2. 第三方专业机构数据调用：</span>
                    <span className="text-[#262626] font-medium mt-0.5 block">
                      {selectedRule.negativeKnowledgeBase.thirdPartySource || '未指定机构源'}
                    </span>
                  </div>
                  <span
                    className={`font-medium ${
                      selectedRule.negativeKnowledgeBase.useThirdPartyData
                        ? 'text-[#13BFA6]'
                        : 'text-[#8C8C8C]'
                    }`}
                  >
                    {selectedRule.negativeKnowledgeBase.useThirdPartyData ? '已接入' : '未开启'}
                  </span>
                </div>
                <div className="p-3 bg-[#FAFAFB] border border-[#ECEEF2] rounded flex items-center justify-between">
                  <div>
                    <span className="text-[#8C8C8C] block">3. 本地上传规则文件：</span>
                    <span className="text-[#4C63FF] font-medium flex items-center gap-1 mt-0.5">
                      <FileText className="w-3.5 h-3.5" />
                      {selectedRule.negativeKnowledgeBase.uploadedFile || '无附件'}
                    </span>
                  </div>
                  <span className="text-[#13BFA6] font-medium">
                    {selectedRule.negativeKnowledgeBase.uploadedFile ? '已纳管' : '未上传'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 约束范围与违约处置联动 */}
          <div>
            <div className="flex items-center gap-2 pb-2.5 border-b border-[#ECEEF2] mb-3">
              <div className="w-1 h-3.5 bg-[#4C63FF] rounded-sm" />
              <h2 className="ui-section-title font-semibold text-[#262626]">约束范围与违约处置联动</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 text-[14px]">
              {(['产品登记', '产品订阅', '产品交付'] as PurposeConstraintScope[]).map((scope) => {
                const included = selectedRule.constraintScope.includes(scope);
                return (
                  <div
                    key={scope}
                    className={`p-3 rounded border text-center ${
                      included
                        ? 'bg-[#EEF3FF] border-[#4C63FF] text-[#4C63FF] font-semibold'
                        : 'bg-[#F5F6F8] border-[#D9DDE5] text-[#8C8C8C]'
                    }`}
                  >
                    {scope} {included ? '（已覆盖约束）' : '（未勾选）'}
                  </div>
                );
              })}
            </div>

            <div className="border border-[#D9DDE5] rounded min-w-0 text-[14px]">
              <TableScroll columns={3}><table className="w-full text-left">
                <thead className="bg-[#FAFAFB] border-b border-[#D9DDE5] text-[#262626] font-medium">
                  <tr>
                    <th className="py-2.5 px-4 w-1/4">违约等级</th>
                    <th className="py-2.5 px-4 w-1/2">认定说明</th>
                    <th className="py-2.5 px-4 w-1/4">自动化触发动作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEEF2]">
                  <tr>
                    <td className="py-2.5 px-4 font-medium text-[#FAAD14]">初级违约</td>
                    <td className="py-2.5 px-4 text-[#595959]">轻微超出使用范围且未造成风险</td>
                    <td className="py-2.5 px-4 font-medium text-[#262626]">
                      {selectedRule.breachLevels.lowAction}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-medium text-[#FA8C16]">中级违约</td>
                    <td className="py-2.5 px-4 text-[#595959]">明显用于未声明的商业用途</td>
                    <td className="py-2.5 px-4 font-medium text-[#262626]">
                      {selectedRule.breachLevels.mediumAction}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-4 font-medium text-[#F05252]">严重违约</td>
                    <td className="py-2.5 px-4 text-[#595959]">恶意倒卖数据、用于违法犯罪活动</td>
                    <td className="py-2.5 px-4 font-medium text-[#F05252]">
                      {selectedRule.breachLevels.highAction}
                    </td>
                  </tr>
                </tbody>
              </table></TableScroll>
            </div>
          </div>

          {/* 备注 */}
          {selectedRule.remark && (
            <div>
              <div className="flex items-center gap-2 pb-2.5 border-b border-[#ECEEF2] mb-3">
                <div className="w-1 h-3.5 bg-[#4C63FF] rounded-sm" />
                <h2 className="ui-section-title font-semibold text-[#262626]">备注说明</h2>
              </div>
              <p className="text-[14px] text-[#595959] bg-[#FAFAFB] p-3 border border-[#ECEEF2] rounded leading-relaxed">
                {selectedRule.remark}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW MODE: DEFAULT LIST VIEW (2 TABS)
  // ==========================================
  return (
    <div className="space-y-4">
      {/* Page Header (No button here; button belongs strictly to the Tab 1 configuration card) */}
      <div>
        <h1 className="text-xl font-semibold text-[#262626]">数据用途合规审查</h1>
        <p className="text-[12px] text-[#8C8C8C] mt-1">
          针对跨省数据调用的产品登记、产品订阅与产品交付环节，依据国家合规知识库与负面清单实施用途审查及分级违约处置
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#ECEEF2] bg-white px-4 rounded-t">
        <button
          onClick={() => setActiveTab('rules')}
          className={`ui-tab py-3 px-4 text-[14px] font-medium border-b-2 transition-colors flex items-center ${
            activeTab === 'rules'
              ? 'border-[#4C63FF] text-[#4C63FF]'
              : 'border-transparent text-[#595959] hover:text-[#262626]'
          }`}
        >
          数据用途合规审查配置
        </button>
        <button
          onClick={() => setActiveTab('records')}
          className={`ui-tab py-3 px-4 text-[14px] font-medium border-b-2 transition-colors flex items-center ${
            activeTab === 'records'
              ? 'border-[#4C63FF] text-[#4C63FF]'
              : 'border-transparent text-[#595959] hover:text-[#262626]'
          }`}
        >
          数据用途合规审查日志
        </button>
      </div>

      {/* TAB 1: 数据用途合规审查配置 */}
      {activeTab === 'rules' && (
        <div className="bg-white p-4 border border-[#ECEEF2] rounded-b shadow-xs space-y-4">
          {/* Filters Bar with the "新建用途审查策略" button inside the module! */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#8C8C8C] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={ruleSearch}
                  onChange={(e) => {
                    setRuleSearch(e.target.value);
                    setRulePage(1);
                  }}
                  placeholder="搜索策略编号、策略名称..."
                  className="ui-control pl-8 pr-3 h-8 text-[14px] border border-[#D9DDE5] rounded w-64 focus:outline-none focus:border-[#4C63FF]"
                />
              </div>

              <div className="flex items-center gap-1 text-[14px] text-[#595959]">
                <Filter className="w-3.5 h-3.5 text-[#8C8C8C]" />
                <span>业务节点：</span>
                <select
                  value={selectedNodeFilter}
                  onChange={(e) => {
                    setSelectedNodeFilter(e.target.value);
                    setRulePage(1);
                  }}
                  className="ui-control h-8 px-2 text-[14px] border border-[#D9DDE5] rounded bg-white focus:outline-none focus:border-[#4C63FF]"
                >
                  <option value="全部">全部业务节点</option>
                  {AVAILABLE_BUSINESS_NODES.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Right side: Count & Action Button */}
            <div className="flex items-center gap-3">
              <div className="text-[14px] text-[#8C8C8C]">
                共检索到 <span className="text-[#4C63FF] font-medium">{filteredRules.length}</span> 条审查策略
              </div>
              <button
                onClick={handleOpenCreatePage}
                className="ui-button flex items-center gap-1.5 px-3.5 py-1.5 text-[14px] text-white bg-[#4C63FF] rounded hover:bg-[#667AFF] active:bg-[#3B50E0] transition-colors shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                新建用途审查策略
              </button>
            </div>
          </div>

          {/* Table: Updated columns as requested by user:
              策略编号、审查策略名称、应用业务节点、违规用途知识库、状态、操作人、更新时间、操作
              (Removed: 调用业务场景、约束范围、违约处置联动)
          */}
          <div className="border border-[#D9DDE5] rounded min-w-0">
            <TableScroll columns={8}><table className="w-full min-w-[1100px] text-left text-[14px]">
              <thead className="bg-[#FAFAFB] border-b border-[#D9DDE5] text-[#262626] font-medium">
                <tr>
                  <th className="py-2.5 px-3">策略编号</th>
                  <th className="py-2.5 px-3">审查策略名称</th>
                  <th className="py-2.5 px-3">应用业务节点</th>
                  <th className="py-2.5 px-3">违规用途知识库</th>
                  <th className="py-2.5 px-3">状态</th>
                  <th className="py-2.5 px-3">操作人</th>
                  <th className="py-2.5 px-3">更新时间</th>
                  <th className="py-2.5 px-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEF2]">
                {paginatedRules.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-[14px] text-[#8C8C8C]">
                      暂无匹配的数据用途审查策略
                    </td>
                  </tr>
                ) : (
                  paginatedRules.map((rule) => (
                    <tr key={rule.id} className="hover:bg-[#F5F6F8]/60 transition-colors">
                      <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[#595959]">{rule.ruleCode}</td>
                      <td className="py-2.5 px-3 font-medium text-[#262626] max-w-[200px] truncate" title={rule.policyName}>
                        {rule.policyName}
                      </td>
                      <td className="py-2.5 px-3 text-[#262626] max-w-[200px]" title={rule.appliedNodes.join('、')}>
                        <span className="line-clamp-2">{rule.appliedNodes.join('、')}</span>
                      </td>
                      <td className="py-2.5 px-3 text-[#262626] text-[14px] max-w-[240px]">
                        <div className="line-clamp-2">
                          {[
                            rule.negativeKnowledgeBase.catalogList.length > 0 ? `负面清单(${rule.negativeKnowledgeBase.catalogList.length}条)` : '',
                            rule.negativeKnowledgeBase.useThirdPartyData ? '第三方合规智库' : '',
                            rule.negativeKnowledgeBase.uploadedFile ? rule.negativeKnowledgeBase.uploadedFile : ''
                          ].filter(Boolean).join('、')}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => {
                            const newStatus = rule.status === '启用' ? '停用' : '启用';
                            onUpdateRule(rule.id, { status: newStatus });
                            showToast(`策略【${rule.policyName}】状态已变更为：${newStatus}`, 'success');
                          }}
                          className={`ui-status inline-flex items-center gap-1 px-2 py-0.5 rounded text-[12px] font-medium border cursor-pointer transition-colors ${
                            rule.status === '启用'
                              ? 'bg-[#13BFA6]/10 text-[#13BFA6] border-[#13BFA6]/30 hover:bg-[#13BFA6]/20'
                              : 'bg-[#8C8C8C]/10 text-[#8C8C8C] border-[#8C8C8C]/30 hover:bg-[#8C8C8C]/20'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              rule.status === '启用' ? 'bg-[#13BFA6]' : 'bg-[#8C8C8C]'
                            }`}
                          />
                          {rule.status}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 text-[#595959] text-[14px] truncate max-w-[120px]" title={rule.operator}>
                        {rule.operator}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[14px] text-[#8C8C8C]">
                        {rule.updateTime.split(' ')[0]}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenDetailPage(rule)}
                            className="ui-text-action text-[#4C63FF] hover:underline flex items-center gap-0.5 text-[14px]"
                          >
                            <Eye className="w-3 h-3" />
                            详情
                          </button>
                          <button
                            onClick={() => handleOpenEditPage(rule)}
                            className="ui-text-action text-[#595959] hover:text-[#4C63FF] flex items-center gap-0.5 text-[14px]"
                          >
                            <Edit2 className="w-3 h-3" />
                            编辑
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`确定要移除策略【${rule.policyName}】吗？`)) {
                                onDeleteRule(rule.id);
                                showToast('策略已移除', 'info');
                              }
                            }}
                            className="ui-text-action text-[#F05252] hover:underline flex items-center gap-0.5 text-[14px]"
                          >
                            <Trash2 className="w-3 h-3" />
                            删除
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table></TableScroll>
          </div>

          <Pagination
            currentPage={rulePage}
            totalItems={filteredRules.length}
            pageSize={rulePageSize}
            onPageChange={setRulePage}
          />
        </div>
      )}

      {/* TAB 2: 数据用途合规审查日志 */}
      {activeTab === 'records' && (
        <div className="bg-white p-4 border border-[#ECEEF2] rounded-b shadow-xs space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#8C8C8C] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={recordSearch}
                  onChange={(e) => {
                    setRecordSearch(e.target.value);
                    setRecordPage(1);
                  }}
                  placeholder="搜索流水号、申请主体、数据产品、关联策略..."
                  className="ui-control pl-8 pr-3 h-8 text-[14px] border border-[#D9DDE5] rounded w-72 focus:outline-none focus:border-[#4C63FF]"
                />
              </div>

              <div className="flex items-center gap-1 text-[14px] text-[#595959]">
                <span>审查环节：</span>
                <select
                  value={stageFilter}
                  onChange={(e) => {
                    setStageFilter(e.target.value);
                    setRecordPage(1);
                  }}
                  className="ui-control h-8 px-2 text-[14px] border border-[#D9DDE5] rounded bg-white focus:outline-none focus:border-[#4C63FF]"
                >
                  <option value="全部">全部环节</option>
                  <option value="产品登记">产品登记</option>
                  <option value="产品订阅">产品订阅</option>
                  <option value="产品交付">产品交付</option>
                </select>
              </div>

              <div className="flex items-center gap-1 text-[14px] text-[#595959]">
                <span>违约等级：</span>
                <select
                  value={breachFilter}
                  onChange={(e) => {
                    setBreachFilter(e.target.value);
                    setRecordPage(1);
                  }}
                  className="ui-control h-8 px-2 text-[14px] border border-[#D9DDE5] rounded bg-white focus:outline-none focus:border-[#4C63FF]"
                >
                  <option value="全部">全部等级</option>
                  <option value="合规通过">合规通过</option>
                  <option value="初级违约">初级违约</option>
                  <option value="中级违约">中级违约</option>
                  <option value="严重违约">严重违约</option>
                </select>
              </div>
            </div>

            <div className="text-[14px] text-[#8C8C8C]">
              共检索到 <span className="text-[#4C63FF] font-medium">{filteredRecords.length}</span> 条审查日志
            </div>
          </div>

          {/* Records Table */}
          <div className="border border-[#D9DDE5] rounded min-w-0">
            <TableScroll columns={10}><table className="w-full min-w-[1100px] text-left text-[14px]">
              <thead className="bg-[#FAFAFB] border-b border-[#D9DDE5] text-[#262626] font-medium">
                <tr>
                  <th className="py-2.5 px-3">流水号</th>
                  <th className="py-2.5 px-3">审查时间</th>
                  <th className="py-2.5 px-3">关联策略名称</th>
                  <th className="py-2.5 px-3">审查环节</th>
                  <th className="py-2.5 px-3">申请主体机构</th>
                  <th className="py-2.5 px-3">关联数据产品</th>
                  <th className="py-2.5 px-3">违约等级</th>
                  <th className="py-2.5 px-3">命中负面规则 / 用途特征</th>
                  <th className="py-2.5 px-3">触发处置动作</th>
                  <th className="py-2.5 px-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEF2]">
                {paginatedRecords.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-[14px] text-[#8C8C8C]">
                      暂无匹配的数据用途审查日志
                    </td>
                  </tr>
                ) : (
                  paginatedRecords.map((rec) => (
                    <tr key={rec.id} className="hover:bg-[#F5F6F8]/60 transition-colors">
                      <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[#595959]">{rec.id}</td>
                      <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[14px] text-[#8C8C8C]">
                        {rec.reviewTime}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[#262626] max-w-[160px] truncate" title={rec.matchedPolicyName}>
                        {rec.matchedPolicyName}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-1.5 py-0.5 bg-[#EEF3FF] text-[#4C63FF] rounded border border-[#4C63FF]/20 text-[12px]">
                          {rec.stage}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[#262626] max-w-[140px] truncate" title={rec.applicantOrg}>
                        {rec.applicantOrg}
                      </td>
                      <td className="py-2.5 px-3 text-[#595959] max-w-[140px] truncate" title={rec.productName}>
                        {rec.productName}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`ui-status inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[12px] font-medium border ${
                            rec.breachLevel === '合规通过'
                              ? 'bg-[#13BFA6]/10 text-[#13BFA6] border-[#13BFA6]/20'
                              : rec.breachLevel === '初级违约'
                              ? 'bg-[#FAAD14]/10 text-[#FAAD14] border-[#FAAD14]/20'
                              : rec.breachLevel === '中级违约'
                              ? 'bg-[#FA8C16]/10 text-[#FA8C16] border-[#FA8C16]/20'
                              : 'bg-[#F05252]/10 text-[#F05252] border-[#F05252]/20'
                          }`}
                        >
                          {rec.breachLevel}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[#595959] max-w-[180px] truncate" title={rec.matchedNegativeRule}>
                        {rec.matchedNegativeRule}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`font-medium ${
                            rec.actionTaken === '准予放行'
                              ? 'text-[#13BFA6]'
                              : rec.actionTaken === '冻结主体账号' || rec.actionTaken === '下架主体产品数据'
                              ? 'text-[#F05252]'
                              : 'text-[#FA8C16]'
                          }`}
                        >
                          {rec.actionTaken}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => {
                            setSelectedRecord(rec);
                            setIsRecordDetailOpen(true);
                          }}
                          className="ui-text-action text-[#4C63FF] hover:underline flex items-center gap-0.5 text-[14px] ml-auto"
                        >
                          <Eye className="w-3 h-3" />
                          查看详情
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table></TableScroll>
          </div>

          <Pagination
            currentPage={recordPage}
            totalItems={filteredRecords.length}
            pageSize={recordPageSize}
            onPageChange={setRecordPage}
          />
        </div>
      )}

      {/* Modal: 审查日志详情弹窗 */}
      {isRecordDetailOpen && selectedRecord && (
        <Modal
          isOpen={isRecordDetailOpen}
          onClose={() => setIsRecordDetailOpen(false)}
          title={`用途审查日志详情 - ${selectedRecord.id}`}
          maxWidth="2xl"
        >
          <div className="space-y-4 text-[14px]">
            {/* Header Status */}
            <div className="p-3 bg-[#FAFAFB] border border-[#ECEEF2] rounded flex items-center justify-between">
              <div>
                <span className="text-[#8C8C8C] mr-2">违约评级：</span>
                <span
                  className={`font-semibold px-2 py-0.5 rounded ${
                    selectedRecord.breachLevel === '合规通过'
                      ? 'bg-[#13BFA6]/10 text-[#13BFA6]'
                      : selectedRecord.breachLevel === '初级违约'
                      ? 'bg-[#FAAD14]/10 text-[#FAAD14]'
                      : selectedRecord.breachLevel === '中级违约'
                      ? 'bg-[#FA8C16]/10 text-[#FA8C16]'
                      : 'bg-[#F05252]/10 text-[#F05252]'
                  }`}
                >
                  {selectedRecord.breachLevel}
                </span>
              </div>
              <div>
                <span className="text-[#8C8C8C] mr-2">触发处置动作：</span>
                <span className="font-semibold text-[#262626]">{selectedRecord.actionTaken}</span>
              </div>
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-3 p-3 bg-white border border-[#ECEEF2] rounded">
              <div>
                <span className="text-[#8C8C8C] block mb-0.5">关联审查策略：</span>
                <span className="font-medium text-[#262626]">{selectedRecord.matchedPolicyName}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C] block mb-0.5">审查环节：</span>
                <span className="font-medium text-[#4C63FF]">{selectedRecord.stage}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C] block mb-0.5">申请主体机构：</span>
                <span className="text-[#262626]">{selectedRecord.applicantOrg}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C] block mb-0.5">关联数据产品：</span>
                <span className="text-[#262626]">{selectedRecord.productName}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C] block mb-0.5">审查时间：</span>
                <span className="font-mono text-[#595959]">{selectedRecord.reviewTime}</span>
              </div>
              <div>
                <span className="text-[#8C8C8C] block mb-0.5">审查执行者：</span>
                <span className="text-[#595959]">{selectedRecord.reviewer}</span>
              </div>
            </div>

            {/* Purpose Comparison */}
            <div className="space-y-2 p-3 bg-[#FAFAFB] border border-[#ECEEF2] rounded">
              <div>
                <span className="text-[#8C8C8C] block font-medium mb-1">主体申报业务用途：</span>
                <p className="text-[#262626] bg-white p-2 rounded border border-[#ECEEF2]">
                  {selectedRecord.declaredPurpose}
                </p>
              </div>
              <div>
                <span className="text-[#8C8C8C] block font-medium mb-1">探针监测实际用途行为特征：</span>
                <p className="text-[#262626] bg-white p-2 rounded border border-[#ECEEF2]">
                  {selectedRecord.actualBehavior}
                </p>
              </div>
            </div>

            {/* Exception Detail & Matched Negative Rule */}
            <div className="p-3 bg-[#EEF3FF]/40 border border-[#4C63FF]/20 rounded space-y-2">
              <div>
                <span className="text-[#4C63FF] font-medium block mb-1 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  命中负面规则 / 限制清单条目：
                </span>
                <p className="text-[#262626] font-medium">{selectedRecord.matchedNegativeRule}</p>
              </div>
              {selectedRecord.exceptionDetail && (
                <div>
                  <span className="text-[#8C8C8C] block mb-1">异常日志研判说明：</span>
                  <p className="text-[#595959] leading-relaxed">{selectedRecord.exceptionDetail}</p>
                </div>
              )}
            </div>

            {/* Payload Snapshot & Hash */}
            {selectedRecord.payloadSnapshot && (
              <div>
                <span className="text-[#8C8C8C] block font-medium mb-1">审查证据载荷镜像（JSON）：</span>
                <pre className="p-2.5 bg-[#262626] text-[#13BFA6] rounded font-mono text-[12px] overflow-x-auto">
                  {selectedRecord.payloadSnapshot}
                </pre>
              </div>
            )}

            {selectedRecord.evidenceHash && (
              <div className="text-[12px] text-[#8C8C8C] flex items-center gap-1.5 font-mono">
                <span>区块链存证哈希：</span>
                <span className="text-[#4C63FF] truncate">{selectedRecord.evidenceHash}</span>
              </div>
            )}

            {selectedRecord.disposalRemark && (
              <div className="p-2.5 bg-[#FFFBE6] border border-[#FFE58F] rounded text-[14px] text-[#595959]">
                <span className="font-semibold text-[#FAAD14] mr-1">处置批注：</span>
                {selectedRecord.disposalRemark}
              </div>
            )}

            {/* Footer Buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-[#ECEEF2]">
              <button
                type="button"
                onClick={() => {
                  setDisposalAction(selectedRecord.actionTaken);
                  setDisposalRemark(selectedRecord.disposalRemark || '');
                  setIsDisposalModalOpen(true);
                }}
                className="ui-button px-3 py-1.5 text-[14px] text-[#4C63FF] bg-[#EEF3FF] border border-[#4C63FF]/30 rounded hover:bg-[#EEF3FF]/80 transition-colors"
              >
                人工下发/变更处置动作
              </button>
              <button
                type="button"
                onClick={() => setIsRecordDetailOpen(false)}
                className="ui-button px-4 py-1.5 text-[14px] text-[#595959] bg-white border border-[#D9DDE5] rounded hover:bg-[#F5F6F8] transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal: 人工下发处置变更弹窗 */}
      {isDisposalModalOpen && selectedRecord && (
        <Modal
          isOpen={isDisposalModalOpen}
          onClose={() => setIsDisposalModalOpen(false)}
          title={`执行人工处置闭环 - ${selectedRecord.id}`}
          maxWidth="md"
        >
          <div className="space-y-4 text-[14px]">
            <div>
              <label className="block text-[14px] font-medium text-[#262626] mb-1.5">
                变更处置动作
              </label>
              <select
                value={disposalAction}
                onChange={(e) =>
                  setDisposalAction(e.target.value as PurposeReviewRecord['actionTaken'])
                }
                className="ui-control w-full h-8 px-2.5 text-[14px] border border-[#D9DDE5] rounded bg-white focus:outline-none focus:border-[#4C63FF]"
              >
                <option value="准予放行">准予放行（复核无违约，恢复正常状态）</option>
                <option value="通知告警">通知告警（向申请主体发送限期整改通知）</option>
                <option value="暂停合约">暂停合约（暂时中止合约履约）</option>
                <option value="暂停数据交付">暂停数据交付（切断本次数据产品数据流）</option>
                <option value="禁止再次订阅产品">禁止再次订阅产品（拉入订阅受限清单）</option>
                <option value="冻结主体账号">冻结主体账号（封禁全部跨省调用凭证）</option>
                <option value="下架主体产品数据">下架主体产品数据（全域下架所有上报产品）</option>
              </select>
            </div>

            <div>
              <label className="block text-[14px] font-medium text-[#262626] mb-1.5">
                处置批注与整改要求说明
              </label>
              <textarea
                rows={3}
                value={disposalRemark}
                onChange={(e) => setDisposalRemark(e.target.value)}
                placeholder="请输入处置原因、法律法规依据及下发给主体的整改时限要求..."
                className="w-full p-2.5 text-[14px] border border-[#D9DDE5] rounded focus:outline-none focus:border-[#4C63FF] transition-colors resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#ECEEF2]">
              <button
                type="button"
                onClick={() => setIsDisposalModalOpen(false)}
                className="ui-button px-3 py-1.5 text-[14px] text-[#595959] bg-white border border-[#D9DDE5] rounded hover:bg-[#F5F6F8]"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateRecordStatus(selectedRecord.id, disposalAction, disposalRemark);
                  setSelectedRecord({
                    ...selectedRecord,
                    actionTaken: disposalAction,
                    disposalRemark: disposalRemark
                  });
                  setIsDisposalModalOpen(false);
                  showToast('处置动作已下发并存证', 'success');
                }}
                className="ui-button px-4 py-1.5 text-[14px] text-white bg-[#4C63FF] rounded hover:bg-[#667AFF]"
              >
                确认执行处置
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
