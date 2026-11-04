export type PrimaryMenuKey = 'compliance' | 'demand' | 'pricing' | 'audit';

export type SubMenuKey =
  // 数据合规验证管理
  | 'scope-boundary'       // 数据范围边界管控
  | 'purpose-review'       // 数据用途合规审查
  | 'verification-exception' // 数据核验异常处置
  // 数据需求管理
  | 'demand-authenticity'  // 数据需求真实性核查
  | 'demand-audit'         // 数据需求合规审核
  // 产品定价与交付管理
  | 'pricing-supervision'  // 定价机制合规监管
  | 'delivery-compliance'  // 交付履约管控
  | 'delivery-feedback'    // 交付结果反馈
  // 全链路审计管理
  | 'log-audit'            // 日志管理
  | 'call-behavior';       // 调用行为审查管理

// 1. 数据范围边界管控
export type DataClassificationLevel = '公开数据' | '内部数据' | '重要数据' | '核心数据';
export type BoundaryDataType = '数据资源' | '数据产品';
export type ExceptionActionPolicy = '冻结主体账号' | '阻断传输' | '告警通知';

// 数据资源约束条件配置
export interface ResourceBoundaryConstraint {
  shareScope: ('本域' | '全域')[];
  shareScopeAction: ExceptionActionPolicy;

  applyTypeLimit: ('文件' | '库表')[];
  applyTypeLimitAction: ExceptionActionPolicy;

  subjectPermission: ('法人' | '法人经办人')[];
  subjectPermissionAction: ExceptionActionPolicy;

  regionLimit: string[]; // 地区多选，如 ['湖北省', '广东省', '浙江省', '江苏省', '上海市']
  regionLimitAction: ExceptionActionPolicy;

  usagePeriodLimit: '允许超期使用' | '不允许超期使用';
  usagePeriodLimitAction: ExceptionActionPolicy;
}

// 数据产品约束条件配置
export interface ProductBoundaryConstraint {
  subscriptionScope: '直接订阅' | '申请订阅';
  subscriptionScopeAction: ExceptionActionPolicy;

  deliveryBehaviorLimit: ('空间交付' | '接入连接器交付')[];
  deliveryBehaviorLimitAction: ExceptionActionPolicy;

  transmissionBehaviorLimit: '允许跨域传输' | '不允许跨域传输';
  transmissionBehaviorLimitAction: ExceptionActionPolicy;
}

export interface DataClassificationConfig {
  id: string;
  policyName: string; // 数据分级分类策略名称
  appliedNodes: string[]; // 应用业务节点（下拉多选）
  dataTypes: BoundaryDataType[]; // 数据类型：支持多选（数据资源、数据产品）
  resourceConstraints?: ResourceBoundaryConstraint; // 数据资源时的约束配置
  productConstraints?: ProductBoundaryConstraint; // 数据产品时的约束配置
  remark?: string; // 备注说明
  version: string; // 规则版本号
  updateTime: string; // 最近修改时间
  operator: string; // 操作人 / 维护人
  status: '启用' | '停用';
}

// 数据资源使用合规规则类型
export type ResourceCheckRuleType =
  | '资源共享范围核验'
  | '资源申请类型限制核验'
  | '资源申请主体权限核验'
  | '资源申请地域限制核验'
  | '资源使用期限限制核验';

// 数据产品交付合规规则类型
export type ProductCheckRuleType =
  | '产品订阅范围核验'
  | '数据交付行为限制核验'
  | '数据传输行为限制核验';

// 数据资源使用合规记录
export interface ResourceUsageComplianceLog {
  id: string; // 日志流水号
  checkTime: string; // 检查时间
  matchedPolicyName: string; // 关联数据分类分级策略名称
  checkType: ResourceCheckRuleType; // 检查类型
  resourceName: string; // 关联数据资源名称
  orderNo: string; // 关联订单编号
  reportPlatform: string; // 上报平台
  actionTaken: ExceptionActionPolicy | '正常放行'; // 触发异常处置
  checkResult: '合规通过' | '违规阻断' | '风险告警' | '账号冻结';
  
  // 详情数据字段
  applicantOrg?: string; // 申请主体机构
  applicantRole?: string; // 申请人身份
  sourceNode?: string; // 发起节点
  targetNode?: string; // 目标节点
  sourceIp?: string;
  exceptionDetail?: string; // 异常日志数据详细说明
  payloadSnapshot?: string; // 异常报文镜像数据
  evidenceHash?: string; // 国密SM3存证哈希
}

// 数据产品交付合规记录
export interface ProductDeliveryComplianceLog {
  id: string; // 日志流水号
  checkTime: string; // 检查时间
  matchedPolicyName: string; // 关联数据分类分级策略名称
  checkType: ProductCheckRuleType; // 检查类型
  productName: string; // 关联数据产品名称
  orderNo: string; // 关联订单编号
  reportPlatform: string; // 上报平台
  actionTaken: ExceptionActionPolicy | '正常放行'; // 触发异常处置
  checkResult: '合规通过' | '违规阻断' | '风险告警' | '账号冻结';
  
  // 详情数据字段
  subscriberOrg?: string; // 订阅方主体
  deliveryMode?: string; // 实际交付通道
  sourceNode?: string;
  targetNode?: string;
  sourceIp?: string;
  exceptionDetail?: string; // 异常日志数据详细说明
  payloadSnapshot?: string; // 异常报文镜像数据
  evidenceHash?: string;
}

export type DataTransmissionLog = ResourceUsageComplianceLog | ProductDeliveryComplianceLog;

// 2. 数据用途合规审查
export type PurposeBreachLevel = '初级违约' | '中级违约' | '严重违约';
export type PurposeLowAction = '通知告警' | '暂停合约';
export type PurposeMediumAction = '暂停数据交付' | '禁止再次订阅产品';
export type PurposeHighAction = '冻结主体账号' | '下架主体产品数据';
export type PurposeConstraintScope = '产品登记' | '产品订阅' | '产品交付';

export interface PurposeBreachConfig {
  lowAction: PurposeLowAction; // 初级违约触发动作
  mediumAction: PurposeMediumAction; // 中级违约触发动作
  highAction: PurposeHighAction; // 严重违约触发动作
}

export interface PurposeKnowledgeBaseConfig {
  catalogList: string[]; // 国家法律法规禁止/限制用途清单条目
  useThirdPartyData: boolean; // 是否调用第三方专业机构数据
  thirdPartySource?: string; // 第三方专业机构名称
  uploadedFile?: string; // 上传的知识库规则文件
  noticeTip: string; // 提示说明
}

export interface PurposeRuleConfig {
  id: string;
  ruleCode: string;
  policyName: string; // 数据用途合规审查策略名称
  appliedNodes: string[]; // 应用的业务节点（多选）
  scenarioType: '单个场景使用' | '多个场景使用'; // 产品调用业务场景类型
  scenarios: string[]; // 适用的业务场景列表
  negativeKnowledgeBase: PurposeKnowledgeBaseConfig; // 违规用途知识库配置
  constraintScope: PurposeConstraintScope[]; // 产品违规用途约束范围（多选）
  breachLevels: PurposeBreachConfig; // 用途违约等级配置
  remark?: string; // 备注说明
  status: '启用' | '停用';
  operator: string;
  updateTime: string;
}

export interface PurposeReviewRecord {
  id: string; // 日志流水号
  reviewTime: string; // 审查时间
  matchedPolicyName: string; // 关联数据用途合规审查策略名称
  stage: PurposeConstraintScope; // 审查环节（产品登记/产品订阅/产品交付）
  applicantOrg: string; // 申请主体机构
  productName: string; // 关联数据产品名称
  declaredPurpose: string; // 申报业务用途
  actualBehavior: string; // 实际监测行为/用途特征
  breachLevel: '合规通过' | PurposeBreachLevel; // 违约等级
  matchedNegativeRule: string; // 命中的负面知识库规则/用途限制
  actionTaken: PurposeLowAction | PurposeMediumAction | PurposeHighAction | '准予放行'; // 触发处置动作
  reviewer: string;
  evidenceHash?: string; // 存证哈希
  exceptionDetail?: string; // 异常审查日志详细说明
  payloadSnapshot?: string; // 审查报文镜像快照
  disposalRemark?: string; // 处置批注
}

// 3. 数据核验异常处置
export interface VerificationAlertConfig {
  id: string;
  policyName?: string;
  remarks?: string;
  strategyRows?: { id: number; category: string; constraint: string; severity: string; action: string }[];
  publicationStatus?: '草稿' | '已发布';
  riskTier: '轻微异常' | '中度异常' | '严重异常';
  sampleRate: number; // 抽检率(%)，如高风险>=30%，低风险>=5%
  triggerCondition: string; // 触发判定条件
  autoAction: string; // 自动化处置动作
  rectifyDeadlineHours: number; // 限期整改时限（小时）
  status: '生效中' | '已暂停';
  applicableNodes?: string[];
  applicableProducts?: string[];
  verificationCases?: string[];
  escalationWorkflow?: string;
  closureRequirements?: string[];
}

export interface VerificationExceptionRecord {
  id: string;
  exceptionCode: string;
  occurTime: string;
  subjectOrg: string;
  province: string;
  productName: string;
  riskTier: '轻微异常' | '中度异常' | '严重异常';
  exceptionDetail: string;
  handleStatus: '待处置' | '整改中' | '已闭环' | '已上报监管';
  actionTaken: string;
  disposalOfficer: string;
  evidenceHash: string; // 防篡改存证校验值
  feedbackNote?: string;
}

// 4. 数据需求发布与合规审核
export interface DataDemand {
  id: string;
  demandNo: string;
  title: string;
  demandOrg: string; // 需求主体
  sourceProvince: string; // 需求提出省份
  targetProvince: string; // 供给意向省份
  businessScenario: string; // 业务用途
  dataFields: string[]; // 所需字段
  expectedVolume: string; // 预计调用量
  timeRequirement: string; // 时效要求
  securityLevel: DataClassificationLevel;
  publishStatus: '草稿' | '已发布待审核' | '已通过' | '已驳回' | '已下架';
  createTime: string;
  expireTime: string;
  customFields?: { key: string; value: string }[];
}

export interface DemandAuditItem extends DataDemand {
  truthCheckResult: {
    businessRegistry: '核验一致' | '经营异常' | '存疑';
    creditStatus: '良好' | '失信记录' | '中度关注';
    businessLogicCheck: '通过' | '缺乏实质业务支撑';
  };
  sensitiveWordHits: string[]; // 敏感词命中清单
  auditLevel: '系统自动审核' | '数据源与管理员人工审核' | '跨部门监管联合会审';
  auditTimeLimitHours: number; // 承诺审核时限(24/72)
  remainingHours: number; // 剩余时限
  auditOpinion?: string;
  auditor?: string;
  auditTime?: string;
}

// 5. 定价机制合规监管
export interface PriceMonitorReport {
  province: string;
  productCategory: string;
  productCount: number;
  avgPrice: number; // 平均价格 (元/次)
  marketFairPrice: number; // 公允指导价
  priceDeviationRate: number; // 偏离公允水平幅度(%)
  cr4Ratio: number; // 市场集中度CR4(%)
  hhiIndex: number; // HHI赫芬达尔指数
  dumpingRisk: '正常' | '异常高价预警' | '低价倾销预警' | '垄断协同嫌疑';
}

export interface PriceComplianceLog {
  id: string;
  reportTime: string;
  province: string;
  nodeOrg: string;
  productName: string;
  officialPrice: number;
  actualAvgPrice: number;
  monitorConclusion: '价格合规' | '异常高价' | '非理性低价' | '搭售捆绑嫌疑';
  disposalNoticeNo?: string; // 核查通知书编号
  disposalResult: '监测中' | '已下发核查通知' | '已限期说明' | '已约谈整改' | '已下架商品';
  updateTime: string;
}

// 6. 交付履约管控
export interface DeliveryStandardConfig {
  id: string;
  productType: '原始数据' | '加工数据' | '数据报告' | 'API服务';
  securityLevel: DataClassificationLevel;
  availabilityRate: number; // 可用性指标(如 99.9%)
  maxResponseTimeMs: number; // 最大响应时间(ms)
  dataIntegrityRate: number; // 数据完整度(%)
  fieldAccuracyRate: number; // 字段准确率(%)
  slaTimeoutRule: string; // 超时判定
  status: '启用' | '停用';
  updateTime: string;
}

export interface DeliveryMonitorRecord {
  id: string;
  traceId: string;
  transTime: string;
  providerOrg: string;
  consumerOrg: string;
  productName: string;
  productType: '原始数据' | '加工数据' | '数据报告' | 'API服务';
  latencyMs: number;
  standardLatencyMs: number;
  accuracyRate: number;
  complianceStatus: '履约达标' | '轻微违约' | '一般违约' | '严重违约';
  breachReason?: string;
  handleStatus: '已达标' | '待处理' | '已扣罚违约金' | '已暂停服务' | '已扣减信用';
  handler?: string;
}

// 7. 交付结果反馈
export interface DeliveryFeedbackApplication {
  id: string;
  complaintNo: string;
  submitTime: string;
  complainantOrg: string; // 投诉举报主体
  respondentOrg: string; // 被投诉主体
  transactionOrderNo: string;
  productName: string;
  complaintType: '数据质量不符' | '接口频繁超载' | '超额加收费用' | '数据倒卖黑产' | '虚假交付';
  evidenceFiles: string[];
  complaintDesc: string;
  status: '已接收待审查' | '形式审查通过' | '已立案核查' | '已结案' | '已驳回';
}

export interface DeliveryFeedbackAuditItem extends DeliveryFeedbackApplication {
  contractCheckResult: '合同对标一致' | '交付指标严重偏离';
  logVerifiedStatus: '探针日志匹配真实' | '无实际交付记录';
  auditConclusion: '证据充分予以立案' | '不符合立案条件驳回';
  transferStatus: '无需转办' | '待转办' | '已转办监管部门';
  transferDepartment?: '省委网信办' | '省公安厅网安总队' | '省市场监督管理局';
  transferDocNo?: string;
  transferTime?: string;
}

// 8. 全链路审计日志
export type AuditLogCategory = '合规验证日志' | '需求管理日志' | '产品交付日志' | '系统操作日志';

export interface FullChainAuditLog {
  sourceSnapshot?: unknown;
  id: string;
  category: AuditLogCategory;
  timestamp: string;
  operator: string;
  operatorRole: string;
  sourceIp: string;
  actionModule: string;
  actionType: '新增' | '修改' | '删除' | '审核' | '阻断' | '转办' | '规则变更';
  contentSummary: string;
  storageTier: '热存(实时)' | '温存(近期)' | '归档冷存';
  integrityHash: string; // 存证哈希值
  verifyStatus: '哈希校验一致' | '校验中';
}

// 9. 调用行为审查管理
export interface CallBehaviorRule {
  productTypes?: string[]; // 适用产品类型，支持多选
  dailyDataLimit?: number;
  appliedNodes?: string[];
  securityLevel?: string;
  permissionRequirement?: string;
  purposeRequirement?: string;
  id: string;
  ruleName: string;
  targetOrg: string; // 适用主体或“全网默认”
  productName: string; // 适用数据产品
  unitLimitCalls: number; // 单位时间上限
  unitTimeWindow: '每分钟' | '每小时' | '每日';
  singleRecordLimit: number; // 单次最大记录数
  dailyCumulativeLimit: number; // 单日累计调用上限
  allowedTimeRange: string; // 允许时段 (如 08:00-20:00)
  ipWhiteList: string[]; // IP白名单
  geoFencing: string[]; // 允许调用的省份地理围栏
  status: '启用' | '停用';
  updateTime: string;
}

export interface CallBehaviorRecord {
  id: string;
  callTime: string;
  callerOrg: string;
  callerProvince: string;
  productName: string;
  callIp: string;
  currentRate: number; // 当前频率
  limitRate: number; // 规则阈值
  baselineDeviation: number; // 偏离基线幅度(%)
  riskScore: number; // 综合风险分 (0-100)
  interceptResult: '正常放行' | '二次身份核验' | '熔断阻断' | '已封禁账户';
  handlingRemark?: string;
}
