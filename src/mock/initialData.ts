import {
  DataClassificationConfig,
  DataTransmissionLog,
  ResourceUsageComplianceLog,
  ProductDeliveryComplianceLog,
  PurposeRuleConfig,
  PurposeReviewRecord,
  VerificationAlertConfig,
  VerificationExceptionRecord,
  DataDemand,
  DemandAuditItem,
  PriceMonitorReport,
  PriceComplianceLog,
  DeliveryStandardConfig,
  DeliveryMonitorRecord,
  DeliveryFeedbackApplication,
  DeliveryFeedbackAuditItem,
  FullChainAuditLog,
  CallBehaviorRule,
  CallBehaviorRecord
} from '../types';

export const INITIAL_CLASSIFICATION_CONFIGS: DataClassificationConfig[] = [
  {
    id: 'DC-2026-001',
    policyName: '跨省企业纳税评级及社保数据资源管控策略',
    appliedNodes: [
      '楚数智联湖北省数据基础设施节点',
      '广东省政务服务数据节点',
      '浙江省大数据协同枢纽'
    ],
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
    remark: '规范跨省普惠信贷及政府采购场景中企业纳税与社保基础数据资源的申请权限及交付边界。',
    version: 'V2.4',
    updateTime: '2026-10-27 15:30:00',
    operator: '张明远（安全策略处）',
    status: '启用'
  },
  {
    id: 'DC-2026-002',
    policyName: '异地就医实时挂账结算核验数据产品监管规则',
    appliedNodes: [
      '楚数智联湖北省数据基础设施节点',
      '国家数据基础设施直连中枢',
      '江苏省公共数据交换中枢'
    ],
    dataTypes: ['数据产品'],
    productConstraints: {
      subscriptionScope: '申请订阅',
      subscriptionScopeAction: '阻断传输',
      deliveryBehaviorLimit: ['空间交付', '接入连接器交付'],
      deliveryBehaviorLimitAction: '阻断传输',
      transmissionBehaviorLimit: '允许跨域传输',
      transmissionBehaviorLimitAction: '阻断传输'
    },
    remark: '面向全国医疗保障异地即时结算的合规API数据产品，严格限制跨域交付渠道与订阅准入。',
    version: 'V3.1',
    updateTime: '2026-10-27 09:15:20',
    operator: '李华芳（医保数据专班）',
    status: '启用'
  },
  {
    id: 'DC-2026-003',
    policyName: '省际干线高风险危化品物流轨迹资源管控规则',
    appliedNodes: [
      '楚数智联湖北省数据基础设施节点',
      '广东省政务服务数据节点',
      '上海市数据资源直连平台'
    ],
    dataTypes: ['数据资源'],
    resourceConstraints: {
      shareScope: ['全域'],
      shareScopeAction: '阻断传输',
      applyTypeLimit: ['库表'],
      applyTypeLimitAction: '阻断传输',
      subjectPermission: ['法人经办人'],
      subjectPermissionAction: '冻结主体账号',
      regionLimit: ['湖北省', '广东省', '浙江省', '江苏省', '上海市', '北京市'],
      regionLimitAction: '阻断传输',
      usagePeriodLimit: '不允许超期使用',
      usagePeriodLimitAction: '告警通知'
    },
    remark: '交通应急调度与跨省危化品联防联控原始库表资源，严控仅限持牌法人经办人凭专线调取。',
    version: 'V1.8',
    updateTime: '2026-10-26 17:00:12',
    operator: '王建国（交通数字中心）',
    status: '启用'
  },
  {
    id: 'DC-2026-004',
    policyName: '宏观经济与产业链协同指数分析数据产品',
    appliedNodes: [
      '楚数智联湖北省数据基础设施节点',
      '国家数据基础设施直连中枢'
    ],
    dataTypes: ['数据产品'],
    productConstraints: {
      subscriptionScope: '直接订阅',
      subscriptionScopeAction: '告警通知',
      deliveryBehaviorLimit: ['空间交付'],
      deliveryBehaviorLimitAction: '阻断传输',
      transmissionBehaviorLimit: '允许跨域传输',
      transmissionBehaviorLimitAction: '阻断传输'
    },
    remark: '区域产业规划与宏观经济测算加工数据产品，限定安全计算空间内部脱敏交付。',
    version: 'V1.0',
    updateTime: '2026-10-25 11:40:00',
    operator: '陈思齐（统计信息处）',
    status: '启用'
  },
  {
    id: 'DC-2026-005',
    policyName: '跨省政务通办不动产登记核验资源策略',
    appliedNodes: [
      '楚数智联湖北省数据基础设施节点',
      '广东省政务服务数据节点',
      '浙江省大数据协同枢纽',
      '江苏省公共数据交换中枢'
    ],
    dataTypes: ['数据资源', '数据产品'],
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
    remark: '长三角及粤港澳大湾区不动产异地登记核验专有基础数据资源及配套核验API，覆盖双轨边界。',
    version: 'V4.0',
    updateTime: '2026-10-28 10:22:18',
    operator: '刘伟强（政数局审核组）',
    status: '启用'
  }
];

export const INITIAL_RESOURCE_USAGE_LOGS: ResourceUsageComplianceLog[] = [
  {
    id: 'RUL-2026-8801',
    checkTime: '2026-10-28 14:25:31',
    matchedPolicyName: '跨省企业纳税评级及社保数据资源管控策略',
    checkType: '资源共享范围核验',
    resourceName: '跨省企业纳税评级及社保数据资源',
    orderNo: 'ORD-20261028-0918',
    reportPlatform: '楚数智联湖北省数据节点平台',
    actionTaken: '正常放行',
    checkResult: '合规通过',
    applicantOrg: '广东粤商金融服务股份有限公司',
    applicantRole: '法人经办人',
    sourceNode: '楚数智联湖北省数据基础设施节点',
    targetNode: '广东省政务服务数据节点',
    sourceIp: '10.158.42.19',
    exceptionDetail: '传输数据经探针深度合规核验，完全符合共享范围及主体授权准入规则，准予放行',
    evidenceHash: 'SM3:a89c4f10e75d23b91834cba820194bc02837ff21'
  },
  {
    id: 'RUL-2026-8802',
    checkTime: '2026-10-28 14:18:22',
    matchedPolicyName: '省际干线高风险危化品物流轨迹资源管控规则',
    checkType: '资源申请地域限制核验',
    resourceName: '省际干线高风险危化品物流轨迹资源',
    orderNo: 'ORD-20261028-1044',
    reportPlatform: '长三角区域公共数据交换平台',
    actionTaken: '阻断传输',
    checkResult: '违规阻断',
    applicantOrg: '四川通达危运联运物流有限责任公司',
    applicantRole: '法人经办人',
    sourceNode: '楚数智联湖北省数据基础设施节点',
    targetNode: '四川省政务数据汇聚节点',
    sourceIp: '10.210.88.54',
    exceptionDetail: '【资源申请地域限制核验】违约：申请方所在地域【四川省】未在策略授权允许的准入省份清单内（仅准许：湖北省、广东省、浙江省、江苏省、上海市、北京市）',
    payloadSnapshot: '{"action":"QUERY_TABLE","table":"t_logistics_hazardous_trajectory","applicant_region":"SC","authorized_regions":["HB","GD","ZJ","JS","SH","BJ"]}',
    evidenceHash: 'SM3:f47a92bc44391a0c84e62241bb3387fa012c889e'
  },
  {
    id: 'RUL-2026-8803',
    checkTime: '2026-10-28 13:45:50',
    matchedPolicyName: '跨省政务通办不动产登记核验资源策略',
    checkType: '资源申请主体权限核验',
    resourceName: '跨省政务通办不动产登记核验资源',
    orderNo: 'ORD-20261028-1122',
    reportPlatform: '粤港澳大湾区政务数据协同服务平台',
    actionTaken: '冻结主体账号',
    checkResult: '账号冻结',
    applicantOrg: '个人越权伪造申请主体（张某某）',
    applicantRole: '未授权自然人（无经办人授信）',
    sourceNode: '楚数智联湖北省数据基础设施节点',
    targetNode: '江苏省公共数据交换中枢',
    sourceIp: '10.92.33.80',
    exceptionDetail: '【资源申请主体权限核验】高危越权：该资源限制仅限【法人、法人经办人】申请，探针检测到调用凭证伪造法人签名，触发高危账号查封策略',
    payloadSnapshot: '{"applicant_type":"NATURAL_PERSON","authorized_roles":["LEGAL_PERSON","LEGAL_AGENT"],"signature_valid":false}',
    evidenceHash: 'SM3:884e9112bcfa048123992ea40129bcfe340114a8'
  },
  {
    id: 'RUL-2026-8804',
    checkTime: '2026-10-28 13:20:11',
    matchedPolicyName: '跨省企业纳税评级及社保数据资源管控策略',
    checkType: '资源使用期限限制核验',
    resourceName: '跨省企业纳税评级及社保数据资源',
    orderNo: 'ORD-20261028-0855',
    reportPlatform: '上海数据交易所前置互联平台',
    actionTaken: '告警通知',
    checkResult: '风险告警',
    applicantOrg: '上海浦江供应链金融管理有限公司',
    applicantRole: '法人经办人',
    sourceNode: '楚数智联湖北省数据基础设施节点',
    targetNode: '上海市数据资源直连平台',
    sourceIp: '172.16.50.211',
    exceptionDetail: '【资源使用期限限制核验】告警：申请令牌已超期使用72小时，超出最大有效期限，触发管理处风险事件告警通知',
    payloadSnapshot: '{"token_expire_time":"2026-10-25 13:20:00","current_access_time":"2026-10-28 13:20:11","overdue_hours":72.0}',
    evidenceHash: 'SM3:bb9381740921fead34898124009a27cb418293dd'
  },
  {
    id: 'RUL-2026-8805',
    checkTime: '2026-10-28 11:10:05',
    matchedPolicyName: '跨省政务通办不动产登记核验资源策略',
    checkType: '资源申请类型限制核验',
    resourceName: '跨省政务通办不动产登记核验资源',
    orderNo: 'ORD-20261028-0671',
    reportPlatform: '国家数据基础设施全网监管平台',
    actionTaken: '阻断传输',
    checkResult: '违规阻断',
    applicantOrg: '杭州某数据智能技术实验室',
    applicantRole: '法人经办人',
    sourceNode: '楚数智联湖北省数据基础设施节点',
    targetNode: '浙江省大数据协同枢纽',
    sourceIp: '10.88.19.44',
    exceptionDetail: '【资源申请类型限制核验】拦截：非法尝试通过非开放通道请求dump全库原始文件，命中【文件】申请阻断规则',
    payloadSnapshot: '{"requested_mode":"BULK_FILE_DUMP","allowed_modes":["DATABASE_TABLE"],"status":"BLOCKED"}',
    evidenceHash: 'SM3:32bc891104ef7a3c8991a0cba48392ef210c44bb'
  }
];

export const INITIAL_PRODUCT_DELIVERY_LOGS: ProductDeliveryComplianceLog[] = [
  {
    id: 'PDL-2026-9201',
    checkTime: '2026-10-28 15:30:18',
    matchedPolicyName: '异地就医实时挂账结算核验数据产品监管规则',
    checkType: '数据交付行为限制核验',
    productName: '异地就医实时挂账结算核验数据产品',
    orderNo: 'PRD-20261028-2001',
    reportPlatform: '国家医保跨省异地清算数据直连平台',
    actionTaken: '阻断传输',
    checkResult: '违规阻断',
    subscriberOrg: '南京市医保定点机构联创中心',
    deliveryMode: '非授权直连网络拉取',
    sourceNode: '楚数智联湖北省数据基础设施节点',
    targetNode: '江苏省公共数据交换中枢',
    sourceIp: '192.168.10.105',
    exceptionDetail: '【数据交付行为限制核验】阻断：检测到外部服务通过非授权未备案直连链路请求报文，未走规定的【空间交付】或【接入连接器交付】合规通道',
    payloadSnapshot: '{"delivery_channel":"DIRECT_TCP_SOCKET","allowed_channels":["空间交付","接入连接器交付"],"action":"DISRUPT"}',
    evidenceHash: 'SM3:e732bb194ac0281b37df21c8340114a872659bc1'
  },
  {
    id: 'PDL-2026-9202',
    checkTime: '2026-10-28 14:40:22',
    matchedPolicyName: '宏观经济与产业链协同指数分析数据产品',
    checkType: '产品订阅范围核验',
    productName: '宏观经济与产业链协同指数分析数据产品',
    orderNo: 'PRD-20261028-2045',
    reportPlatform: '湖北省大数据能力汇聚中心平台',
    actionTaken: '正常放行',
    checkResult: '合规通过',
    subscriberOrg: '湖北省发展与改革委员会宏观经济研究院',
    deliveryMode: '空间交付',
    sourceNode: '楚数智联湖北省数据基础设施节点',
    targetNode: '国家数据基础设施直连中枢',
    sourceIp: '10.92.33.80',
    exceptionDetail: '经合规探针检验，订阅范围符合【直接订阅】授权范围，并在安全计算空间内脱敏交付，各项指标合规',
    evidenceHash: 'SM3:90fa114bc91238ebcf20141bb02871ad349018ee'
  },
  {
    id: 'PDL-2026-9203',
    checkTime: '2026-10-28 13:15:40',
    matchedPolicyName: '宏观经济与产业链协同指数分析数据产品',
    checkType: '数据传输行为限制核验',
    productName: '宏观经济与产业链协同指数分析数据产品',
    orderNo: 'PRD-20261028-1980',
    reportPlatform: '长三角区域公共数据交换平台',
    actionTaken: '阻断传输',
    checkResult: '违规阻断',
    subscriberOrg: '苏州某离岸数据离境咨询机构',
    deliveryMode: '接入连接器交付',
    sourceNode: '楚数智联湖北省数据基础设施节点',
    targetNode: '浙江省大数据协同枢纽',
    sourceIp: '172.16.50.211',
    exceptionDetail: '【数据传输行为限制核验】阻断：目标节点试图将产品数据包向境外节点做跨境二级路由转发，触发【不允许跨域传输】熔断策略',
    payloadSnapshot: '{"cross_domain_route":"DEST_OVERSEAS_OUTBOUND","policy_rule":"DISALLOW_CROSS_DOMAIN","action":"TERMINATED"}',
    evidenceHash: 'SM3:41cc8992a0134bfecb098124009a27cb418293dd'
  },
  {
    id: 'PDL-2026-9204',
    checkTime: '2026-10-28 11:55:12',
    matchedPolicyName: '异地就医实时挂账结算核验数据产品监管规则',
    checkType: '产品订阅范围核验',
    productName: '异地就医实时挂账结算核验数据产品',
    orderNo: 'PRD-20261028-1812',
    reportPlatform: '国家数据基础设施全网监管平台',
    actionTaken: '告警通知',
    checkResult: '风险告警',
    subscriberOrg: '广州越秀商业健康保险股份有限公司',
    deliveryMode: '接入连接器交付',
    sourceNode: '楚数智联湖北省数据基础设施节点',
    targetNode: '广东省政务服务数据节点',
    sourceIp: '10.158.42.19',
    exceptionDetail: '【产品订阅范围核验】告警：该主体未经线上【申请订阅】审批，试图使用过期预签Token自动续约拉取数据产品API',
    payloadSnapshot: '{"subscription_status":"PENDING_APPROVAL","attempt_method":"TOKEN_AUTO_REFRESH","result":"ALERT"}',
    evidenceHash: 'SM3:71bb229048123992ea40129bcfe340114a8009bb'
  }
];

export const INITIAL_TRANSMISSION_LOGS = [
  ...INITIAL_RESOURCE_USAGE_LOGS,
  ...INITIAL_PRODUCT_DELIVERY_LOGS
];

export const INITIAL_PURPOSE_RULES: PurposeRuleConfig[] = [
  {
    id: 'PR-2026-001',
    ruleCode: 'PUR-RULE-001',
    policyName: '普惠金融跨省首贷核验用途合规审查策略',
    appliedNodes: [
      '楚数智联湖北省数据基础设施节点',
      '广东省政务服务数据节点',
      '上海数据交易所前置互联平台'
    ],
    scenarioType: '单个场景使用',
    scenarios: ['普惠金融小微企业信贷尽调核验'],
    negativeKnowledgeBase: {
      catalogList: [
        '禁止用于未获授权的个人或企业征信商业倒卖转售',
        '禁止将数据缓存后用于第三方无牌照催收或信贷衍生画像',
        '禁止将敏感纳税流水出境或向境外母公司同步',
        '限制批量爬取未申请贷款企业的背景工商信息'
      ],
      useThirdPartyData: true,
      thirdPartySource: '国家工业信息安全发展研究中心合规特征库 & 中国信通院知识库',
      uploadedFile: '国家数据局金融数据流通限制清单(2026版).pdf',
      noticeTip: '如果产品订阅时申请用途中包含了限制的用途清单范围内容，将进行相关违规动作限制。'
    },
    constraintScope: ['产品登记', '产品订阅', '产品交付'],
    breachLevels: {
      lowAction: '通知告警',
      mediumAction: '暂停数据交付',
      highAction: '冻结主体账号'
    },
    remark: '严格限定只能在借款主体提交实名授权书的前提下调取纳税和社保核验字段，不得超范围用于精准营销投放。',
    status: '启用',
    operator: '张建军（合规审查二处）',
    updateTime: '2026-10-28 14:30:00'
  },
  {
    id: 'PR-2026-002',
    ruleCode: 'PUR-RULE-002',
    policyName: '跨省异地就医即时挂账结算用途合规审查策略',
    appliedNodes: [
      '楚数智联湖北省数据基础设施节点',
      '浙江省大数据协同枢纽',
      '江苏省公共数据交换中枢',
      '国家数据基础设施直连中枢'
    ],
    scenarioType: '多个场景使用',
    scenarios: [
      '跨省异地门诊即时挂账结算',
      '慢特病跨省就医直接报销',
      '商业健康险理赔跨省快速核保'
    ],
    negativeKnowledgeBase: {
      catalogList: [
        '严禁将跨省就医患者诊疗明细用于商业广告推销和用户画像',
        '严禁未经病患本人知情授权调取过往病史敏感记录',
        '禁止在公共公有云无防护环境下留存病历明细',
        '限制非定点医疗或非签约保险主体批量订阅就医结算凭证'
      ],
      useThirdPartyData: true,
      thirdPartySource: '国家卫健委医疗健康大数据合规监管标准库',
      uploadedFile: '全国医保数据跨省调用负面行为特征集V3.xlsx',
      noticeTip: '如果产品订阅时申请用途中包含了限制的用途清单范围内容，将进行相关违规动作限制。'
    },
    constraintScope: ['产品订阅', '产品交付'],
    breachLevels: {
      lowAction: '通知告警',
      mediumAction: '禁止再次订阅产品',
      highAction: '下架主体产品数据'
    },
    remark: '涉及重大民生医疗健康数据，交付环节必须实施字段级最小必要动态脱敏，违规转售直接下架。',
    status: '启用',
    operator: '李晓敏（医保数据专班）',
    updateTime: '2026-10-27 16:15:20'
  },
  {
    id: 'PR-2026-003',
    ruleCode: 'PUR-RULE-003',
    policyName: '省际干线高风险危化品物流轨迹跨省监管策略',
    appliedNodes: [
      '楚数智联湖北省数据基础设施节点',
      '四川省政务数据汇聚节点',
      '国家数据基础设施直连中枢'
    ],
    scenarioType: '单个场景使用',
    scenarios: ['高风险危化品车船省际联防联控应急调度'],
    negativeKnowledgeBase: {
      catalogList: [
        '严禁第三方物流中介抓取轨迹用于商业路线竞价排名',
        '严禁将车船行驶轨迹与涉密关键基础设施点位做空间叠加分析',
        '限制非监管部门调取高精定位实时秒级时序点'
      ],
      useThirdPartyData: false,
      uploadedFile: '交通运输部危运轨迹流向监管红线规范.pdf',
      noticeTip: '如果产品订阅时申请用途中包含了限制的用途清单范围内容，将进行相关违规动作限制。'
    },
    constraintScope: ['产品登记', '产品交付'],
    breachLevels: {
      lowAction: '暂停合约',
      mediumAction: '暂停数据交付',
      highAction: '冻结主体账号'
    },
    remark: '对涉安危化品轨迹全生命周期审计，发现轨迹脱离申报监控范围立即阻断交付并冻结调用主体。',
    status: '启用',
    operator: '王洪波（应急交通处）',
    updateTime: '2026-10-25 11:20:00'
  }
];

export const INITIAL_PURPOSE_RECORDS: PurposeReviewRecord[] = [
  {
    id: 'PUL-2026-901',
    reviewTime: '2026-10-28 15:12:44',
    matchedPolicyName: '普惠金融跨省首贷核验用途合规审查策略',
    stage: '产品订阅',
    applicantOrg: '华南数据智能应用科技有限责任公司',
    productName: '跨省企业纳税评级及社保参保产品',
    declaredPurpose: '高新技术企业知识产权估值研判及商业融资评估',
    actualBehavior: '调取纳税信用评级字段后，在接口载荷中检测到向未报备第三方广告投放平台做人群商业画像标签',
    breachLevel: '中级违约',
    matchedNegativeRule: '禁止将数据缓存后用于第三方无牌照催收或信贷衍生画像',
    actionTaken: '暂停数据交付',
    reviewer: '陈秋生（合规审查委员会）',
    evidenceHash: 'SM3:9a8b11c09423de7129fbc812040aa9128540be01',
    exceptionDetail: '【中级违约触发】华南数据智能在产品订阅阶段声明用途为估值研判，但在订阅调用测试包中发现带有广告触达画像字段映射，已命中负面规则，系统已联动执行【暂停数据交付】并限制再次订阅。',
    payloadSnapshot: '{"subscribe_token":"SUB_20261028_GD09","target_domain":"dsp-audience-profiling.net","declared_scene":"VALUATION","breach_detected":"COMMERCIAL_PROFILING"}',
    disposalRemark: '已下发中级违约整改通知书，要求72小时内剥离画像SDK并提交整改审计报告。'
  },
  {
    id: 'PUL-2026-902',
    reviewTime: '2026-10-28 14:05:12',
    matchedPolicyName: '普惠金融跨省首贷核验用途合规审查策略',
    stage: '产品交付',
    applicantOrg: '长三角征信协同发展联盟（上海中心）',
    productName: '跨省企业纳税评级及社保参保产品',
    declaredPurpose: '中小微企业异地开户及免抵押信用贷款尽调',
    actualBehavior: '单次调用频次与实际信贷申请清单高度契合，传输字段仅限授权范围，未检测到二次转售或非法留存特征',
    breachLevel: '合规通过',
    matchedNegativeRule: '未命中任何负面限制清单（合规校验通过）',
    actionTaken: '准予放行',
    reviewer: '智能用途审计探针',
    evidenceHash: 'SM3:44dce81290bb341097fa001248cbe830912f7188',
    exceptionDetail: '审查通过，合规评分99分，交付管道数据一致性及用途申报一致率100%。',
    disposalRemark: '正常履约中。'
  },
  {
    id: 'PUL-2026-903',
    reviewTime: '2026-10-28 11:32:05',
    matchedPolicyName: '省际干线高风险危化品物流轨迹跨省监管策略',
    stage: '产品交付',
    applicantOrg: '成渝跨省物流信息中介服务部',
    productName: '省际干线高风险物流车次轨迹数据产品',
    declaredPurpose: '货运车辆在途安全预警',
    actualBehavior: '夜间连续全量调用过境卡口经纬度数据，并在境外未报备IP地址发现异常拉取流量，存在恶意批量倒卖转售痕迹',
    breachLevel: '严重违约',
    matchedNegativeRule: '严禁第三方物流中介抓取轨迹用于商业路线竞价排名，严禁非法倒卖数据',
    actionTaken: '冻结主体账号',
    reviewer: '王建国（交通数字中心）',
    evidenceHash: 'SM3:ff871920acde8102374619bcae710294719028cb',
    exceptionDetail: '【严重违约触发】成渝跨省物流中介服务部涉嫌恶意倒卖省际危化品动态轨迹，命中法律法规与严重违约红线，系统已触发联动处置动作【冻结主体账号】，撤销全部调用凭证并转办线索至网信与公安部门。',
    payloadSnapshot: '{"user_id":"CORP_SICHUAN_LOG_99","ip_range":["103.24.12.18","45.120.89.2"],"query_volume":58000,"leakage_risk":"HIGH_SEVERITY"}',
    disposalRemark: '已执行主体账号紧急冻结，下发电子司法保全通知函，线索转交执法部门核查。'
  },
  {
    id: 'PUL-2026-904',
    reviewTime: '2026-10-27 16:48:20',
    matchedPolicyName: '跨省异地就医即时挂账结算用途合规审查策略',
    stage: '产品登记',
    applicantOrg: '杭州健康云享智能技术开发有限公司',
    productName: '异地就医慢特病实时核算凭据产品',
    declaredPurpose: '跨省门诊费用智能核验报销',
    actualBehavior: '登记发布时附带的示例字段中包含非必要患者全量接触史标签，超出最小必要范围',
    breachLevel: '初级违约',
    matchedNegativeRule: '严禁未经病患本人知情授权调取过往病史敏感记录',
    actionTaken: '通知告警',
    reviewer: '李晓敏（医保数据专班）',
    evidenceHash: 'SM3:e092178345bcfa9012834891240182bbcca91200',
    exceptionDetail: '【初级违约触发】产品登记填报的用途声明与元数据定义存在轻微不一致，未造成实际泄露风险，已触发【通知告警】，要求在登记审核前完成元数据最小必要性修正。',
    payloadSnapshot: '{"product_meta":{"fields":["patient_name","id_card","chronic_type","extra_lifestyle_tags"]},"deviation":"extra_lifestyle_tags"}',
    disposalRemark: '已通过短信与站内信向产品发布人发送整改提示，待重新修正发布。'
  }
];

export const INITIAL_VERIFICATION_ALERTS: VerificationAlertConfig[] = [
  {
    id: 'VALERT-01',
    riskTier: '轻微异常',
    sampleRate: 8,
    triggerCondition: '偶发性超授权频次<10%，单次传输字段微小冗余但未涉敏感数据',
    autoAction: '触发合规告警通知，记录日志，限期提交情况说明',
    rectifyDeadlineHours: 24,
    status: '生效中',
    applicableNodes: ['楚数智联湖北省数据基础设施节点', '广东省政务服务数据节点'],
    applicableProducts: ['企业纳税评级及社保参保产品', '公共信用核验产品'],
    verificationCases: ['偶发超出授权频次', '单次字段轻微超出范围且未涉及敏感数据'],
    escalationWorkflow: '自动发送合规提醒 → 24小时内提交情况说明 → 完成自查整改 → 系统复核闭环',
    closureRequirements: ['情况说明', '自查整改报告', '调用方负责人确认']
  },
  {
    id: 'VALERT-02',
    riskTier: '中度异常',
    sampleRate: 35,
    triggerCondition: '持续频繁越权调用、调用非必要字段、调用行为连续3次偏离申报用途',
    autoAction: '自动暂停数据调用权限，冻结访问令牌，进入人工核查队列',
    rectifyDeadlineHours: 48,
    status: '生效中',
    applicableNodes: ['楚数智联湖北省数据基础设施节点', '浙江省大数据协同枢纽', '国家数据基础设施直连中枢'],
    applicableProducts: ['跨省异地就医结算产品', '产业链协同指数产品'],
    verificationCases: ['持续超出授权频次', '多次调用非必要字段', '未按约定用途使用数据'],
    escalationWorkflow: '暂停主体权限 → 启动人工调查 → 提交详细整改报告 → 合规培训 → 验收通过后恢复',
    closureRequirements: ['人工调查记录', '整改报告', '合规培训证明', '验收结论']
  },
  {
    id: 'VALERT-03',
    riskTier: '严重异常',
    sampleRate: 100,
    triggerCondition: '非法尝试穿透核心数据边界、疑似倒卖数据黑产、发生凭证盗用与批量导出',
    autoAction: '瞬间熔断阻断调用链路，永久注销接入资质，移交司法与监管立案',
    rectifyDeadlineHours: 0,
    status: '生效中',
    applicableNodes: ['全部业务节点'],
    applicableProducts: ['全部数据产品'],
    verificationCases: ['调用未授权敏感数据', '疑似数据倒卖或外泄', '规避监管等恶意行为'],
    escalationWorkflow: '阻断全部调用链路 → 冻结账户 → 启动安全应急响应 → 上报管理层与监管部门',
    closureRequirements: ['安全事件报告', '监管报送回执', '账户解冻审批或永久注销决定']
  }
];

export const INITIAL_VERIFICATION_EXCEPTIONS: VerificationExceptionRecord[] = [
  {
    id: 'EXC-2026-891',
    exceptionCode: 'ERR-SCOPE-OVERRUN-09',
    occurTime: '2026-10-27 16:40:22',
    subjectOrg: '浙江海创商业保理有限公司',
    province: '浙江省',
    productName: '跨省企业纳税评级及社保参保',
    riskTier: '中度异常',
    exceptionDetail: '连续15分钟内并发请求激增300%，且所选查询条件包含非授信企业清单',
    handleStatus: '整改中',
    actionTaken: '接口临时限流降级，下达24小时合规说明整改函',
    disposalOfficer: '张明远',
    evidenceHash: 'c7f993d04e54823485121dfab4e4028080f55c56cba2',
    feedbackNote: '已收到企业提交的批量风控审批文件，正在等待合规处核实。'
  },
  {
    id: 'EXC-2026-892',
    exceptionCode: 'ERR-SECURITY-LEAK-01',
    occurTime: '2026-10-27 11:20:15',
    subjectOrg: '非法爬虫疑似节点 (183.210.44.12)',
    province: '江苏省',
    productName: '跨省政务通办身份信息比对',
    riskTier: '严重异常',
    exceptionDetail: '尝试利用伪造的签名私钥遍历个人身份证哈希比对接口',
    handleStatus: '已上报监管',
    actionTaken: '秒级熔断阻断传输链路，全网IP黑名单封禁，案卷转办省网信与公安',
    disposalOfficer: '刘伟强',
    evidenceHash: '8fbc32410aee4911d0b741e98c566a70e7741d7f35b1',
    feedbackNote: '公安网安总队已接报，立案侦查代号：20261027-01。'
  },
  {
    id: 'EXC-2026-893',
    exceptionCode: 'ERR-FREQ-MILD-04',
    occurTime: '2026-10-26 19:10:05',
    subjectOrg: '湖北汉江智行交通科技有限公司',
    province: '湖北省',
    productName: '省际干线高风险物流车次轨迹',
    riskTier: '轻微异常',
    exceptionDetail: '晚高峰过境卡口定时批量同步请求导致短时超出单秒限制',
    handleStatus: '已闭环',
    actionTaken: '触发预警并提醒错峰同步，提交业务说明后解除警报',
    disposalOfficer: '王建国',
    evidenceHash: '43dd9810bbce87421c97a552bf190e447915cc49f821',
    feedbackNote: '已完成调用定时任务错峰平滑改造，复测无超限。'
  }
];

export const INITIAL_DEMANDS: DataDemand[] = [
  {
    id: 'DEM-2026-001',
    demandNo: 'REQ-GD-20261024-001',
    title: '长三角新能源二手车跨省转籍电池健康全生命周期数据申请',
    demandOrg: '广东省汽车后市场数字化转型服务中心',
    sourceProvince: '广东省',
    targetProvince: '上海市',
    businessScenario: '跨省二手新能源汽车安全评估及残值评估，避免事故电池跨省流入',
    dataFields: ['车架号VIN', '动力电池出厂编码', '充放电循环次数', '电池健康状态SOH', '历史热失控报警次数'],
    expectedVolume: '20,000次/月',
    timeRequirement: '实时API响应（<800ms）',
    securityLevel: '重要数据',
    publishStatus: '已通过',
    createTime: '2026-10-24 10:00:00',
    expireTime: '2027-10-24 10:00:00',
    customFields: [
      { key: '行业认证', value: '中国汽车工程学会三级评估资质' },
      { key: '网络防护等级', value: '国家信息系统等保三级' }
    ]
  },
  {
    id: 'DEM-2026-002',
    demandNo: 'REQ-ZJ-20261026-002',
    title: '跨省流域水质自动在线监测断面排污协同预警数据调用',
    demandOrg: '浙江省生态环境数字监测调度中心',
    sourceProvince: '浙江省',
    targetProvince: '安徽省',
    businessScenario: '新安江千岛湖跨省流域上下游联防联控，联合排污溯源',
    dataFields: ['断面编码', '采集时间', '氨氮指标', '高锰酸盐指数', '总磷浓度', '瞬时流速'],
    expectedVolume: '500,000条/日',
    timeRequirement: '准实时消息队列推送（时延<5分钟）',
    securityLevel: '重要数据',
    publishStatus: '已发布待审核',
    createTime: '2026-10-26 14:15:30',
    expireTime: '2028-10-26 14:15:30',
    customFields: [
      { key: '合作协议', value: '皖浙两省生态环境协同治理框架协议备忘录' }
    ]
  },
  {
    id: 'DEM-2026-003',
    demandNo: 'REQ-JS-20261027-003',
    title: '京杭大运河跨省内河船舶船员电子适任证书异地比对',
    demandOrg: '江苏省交通运输综合行政执法监督局',
    sourceProvince: '江苏省',
    targetProvince: '山东省',
    businessScenario: '京杭运河过闸与跨省联合巡航执法船员身份合法性在线核验',
    dataFields: ['船舶识别码MMSI', '船员适任证书编号', '签发机关', '有效截止日期', '准操船种等级'],
    expectedVolume: '10,000次/月',
    timeRequirement: '实时API查询（<500ms）',
    securityLevel: '内部数据',
    publishStatus: '已发布待审核',
    createTime: '2026-10-27 09:20:00',
    expireTime: '2027-10-27 09:20:00'
  },
  {
    id: 'DEM-2026-004',
    demandNo: 'REQ-SC-20261020-004',
    title: '川渝两地不动产跨省过户完税凭证联合交叉核验',
    demandOrg: '成都市不动产登记服务中心',
    sourceProvince: '四川省',
    targetProvince: '重庆市',
    businessScenario: '成渝地区双城经济圈跨省异地抵押贷款和二手房交易登记秒办',
    dataFields: ['产权证号', '权利人脱敏信息', '完税凭证流水号', '契税申报税款金额'],
    expectedVolume: '35,000次/年',
    timeRequirement: '实时API接口（<1秒）',
    securityLevel: '核心数据',
    publishStatus: '已发布待审核',
    createTime: '2026-10-20 16:00:00',
    expireTime: '2027-10-20 16:00:00'
  }
];

export const INITIAL_DEMAND_AUDITS: DemandAuditItem[] = [
  {
    ...INITIAL_DEMANDS[1],
    truthCheckResult: {
      businessRegistry: '核验一致',
      creditStatus: '良好',
      businessLogicCheck: '通过'
    },
    sensitiveWordHits: [],
    auditLevel: '数据源与管理员人工审核',
    auditTimeLimitHours: 24,
    remainingHours: 11
  },
  {
    ...INITIAL_DEMANDS[2],
    truthCheckResult: {
      businessRegistry: '核验一致',
      creditStatus: '良好',
      businessLogicCheck: '通过'
    },
    sensitiveWordHits: [],
    auditLevel: '系统自动审核',
    auditTimeLimitHours: 24,
    remainingHours: 19
  },
  {
    ...INITIAL_DEMANDS[3],
    truthCheckResult: {
      businessRegistry: '核验一致',
      creditStatus: '中度关注',
      businessLogicCheck: '通过'
    },
    sensitiveWordHits: ['核心税务明细', '大额资产核实'],
    auditLevel: '跨部门监管联合会审',
    auditTimeLimitHours: 72,
    remainingHours: 42
  }
];

export const INITIAL_PRICE_REPORTS: PriceMonitorReport[] = [
  {
    province: '广东省',
    productCategory: '企业税务信用合规核验',
    productCount: 18,
    avgPrice: 0.45,
    marketFairPrice: 0.42,
    priceDeviationRate: 7.1,
    cr4Ratio: 48.2,
    hhiIndex: 1350,
    dumpingRisk: '正常'
  },
  {
    province: '上海市',
    productCategory: '金融信贷跨省风险画像',
    productCount: 14,
    avgPrice: 2.80,
    marketFairPrice: 1.60,
    priceDeviationRate: 75.0,
    cr4Ratio: 82.5,
    hhiIndex: 2680,
    dumpingRisk: '异常高价预警'
  },
  {
    province: '浙江省',
    productCategory: '交通物流跨省轨迹核验',
    productCount: 22,
    avgPrice: 0.12,
    marketFairPrice: 0.35,
    priceDeviationRate: -65.7,
    cr4Ratio: 51.0,
    hhiIndex: 1420,
    dumpingRisk: '低价倾销预警'
  },
  {
    province: '江苏省',
    productCategory: '政务身份真实性校验',
    productCount: 9,
    avgPrice: 0.25,
    marketFairPrice: 0.25,
    priceDeviationRate: 0.0,
    cr4Ratio: 65.0,
    hhiIndex: 1850,
    dumpingRisk: '正常'
  },
  {
    province: '山东省',
    productCategory: '农产品质量溯源数据链',
    productCount: 11,
    avgPrice: 0.18,
    marketFairPrice: 0.20,
    priceDeviationRate: -10.0,
    cr4Ratio: 78.9,
    hhiIndex: 2210,
    dumpingRisk: '垄断协同嫌疑'
  }
];

export const INITIAL_PRICE_LOGS: PriceComplianceLog[] = [
  {
    id: 'PRC-LOG-01',
    reportTime: '2026-10-27 15:30:00',
    province: '上海市',
    nodeOrg: '上海智联金融信息服务有限公司',
    productName: '企业跨省异地综合风控评级接口',
    officialPrice: 3.20,
    actualAvgPrice: 2.80,
    monitorConclusion: '异常高价',
    disposalNoticeNo: '价格核查通告字[2026]第089号',
    disposalResult: '已下发核查通知',
    updateTime: '2026-10-27 16:00:00'
  },
  {
    id: 'PRC-LOG-02',
    reportTime: '2026-10-26 11:20:00',
    province: '浙江省',
    nodeOrg: '浙江速达物流网络科技有限公司',
    productName: '干线卡车过境轨迹秒级查询API',
    officialPrice: 0.05,
    actualAvgPrice: 0.06,
    monitorConclusion: '非理性低价',
    disposalNoticeNo: '价格核查通告字[2026]第076号',
    disposalResult: '已约谈整改',
    updateTime: '2026-10-27 09:10:00'
  },
  {
    id: 'PRC-LOG-03',
    reportTime: '2026-10-25 14:00:00',
    province: '广东省',
    nodeOrg: '华南数商互联股份公司',
    productName: '高新企业发明专利跨省资产池',
    officialPrice: 0.40,
    actualAvgPrice: 0.39,
    monitorConclusion: '价格合规',
    disposalResult: '监测中',
    updateTime: '2026-10-25 14:00:00'
  }
];

export const INITIAL_DELIVERY_STANDARDS: DeliveryStandardConfig[] = [
  {
    id: 'STD-API-01',
    productType: 'API服务',
    securityLevel: '核心数据',
    availabilityRate: 99.99,
    maxResponseTimeMs: 500,
    dataIntegrityRate: 100,
    fieldAccuracyRate: 99.95,
    slaTimeoutRule: '单次请求超过800ms记为超时，连续超时3次记为一般违约',
    status: '启用',
    updateTime: '2026-10-20 10:00:00'
  },
  {
    id: 'STD-API-02',
    productType: 'API服务',
    securityLevel: '重要数据',
    availabilityRate: 99.9,
    maxResponseTimeMs: 800,
    dataIntegrityRate: 99.5,
    fieldAccuracyRate: 99.8,
    slaTimeoutRule: '单次请求超过1200ms记为超时，单日超时率超过1%记为一般违约',
    status: '启用',
    updateTime: '2026-10-22 14:00:00'
  },
  {
    id: 'STD-BATCH-03',
    productType: '加工数据',
    securityLevel: '重要数据',
    availabilityRate: 99.5,
    maxResponseTimeMs: 5000,
    dataIntegrityRate: 99.8,
    fieldAccuracyRate: 99.5,
    slaTimeoutRule: 'T+1定时传输延迟超过2小时记为超时',
    status: '启用',
    updateTime: '2026-10-23 09:30:00'
  },
  {
    id: 'STD-RAW-04',
    productType: '原始数据',
    securityLevel: '公开数据',
    availabilityRate: 98.5,
    maxResponseTimeMs: 10000,
    dataIntegrityRate: 98.0,
    fieldAccuracyRate: 99.0,
    slaTimeoutRule: '定时推送断流超过12小时记为一般违约',
    status: '启用',
    updateTime: '2026-10-15 16:00:00'
  }
];

export const INITIAL_DELIVERY_RECORDS: DeliveryMonitorRecord[] = [
  {
    id: 'DM-10901',
    traceId: 'TRC-20261027-GD01',
    transTime: '2026-10-27 17:45:12',
    providerOrg: '广东省公共数据服务中心',
    consumerOrg: '浙江海创商业保理有限公司',
    productName: '跨省企业纳税评级及社保参保',
    productType: 'API服务',
    latencyMs: 380,
    standardLatencyMs: 800,
    accuracyRate: 100,
    complianceStatus: '履约达标',
    handleStatus: '已达标'
  },
  {
    id: 'DM-10902',
    traceId: 'TRC-20261027-SH02',
    transTime: '2026-10-27 16:30:00',
    providerOrg: '上海数通信息科技服务部',
    consumerOrg: '江苏省交通执法指挥中心',
    productName: '企业跨省异地综合风控评级接口',
    productType: 'API服务',
    latencyMs: 2450,
    standardLatencyMs: 800,
    accuracyRate: 94.2,
    complianceStatus: '一般违约',
    breachReason: '连续12次请求响应延迟超过2秒，且返回字段丢包率达5.8%',
    handleStatus: '待处理'
  },
  {
    id: 'DM-10903',
    traceId: 'TRC-20261027-HB03',
    transTime: '2026-10-27 14:10:45',
    providerOrg: '湖北汉江智行交通科技有限公司',
    consumerOrg: '成渝跨省物流信息服务部',
    productName: '省际干线高风险物流车次轨迹',
    productType: 'API服务',
    latencyMs: 920,
    standardLatencyMs: 800,
    accuracyRate: 99.9,
    complianceStatus: '轻微违约',
    breachReason: '高峰期单次响应轻微超出阈值120ms',
    handleStatus: '已达标',
    handler: '系统自动警示'
  },
  {
    id: 'DM-10904',
    traceId: 'TRC-20261027-SC04',
    transTime: '2026-10-26 21:00:15',
    providerOrg: '成渝数据交易所直连节点',
    consumerOrg: '华南数据智能应用科技有限责任公司',
    productName: '跨省政务通办身份信息比对',
    productType: 'API服务',
    latencyMs: 0,
    standardLatencyMs: 500,
    accuracyRate: 0,
    complianceStatus: '严重违约',
    breachReason: '节点突发网络脱机超4小时未主动报备，造成跨省通办业务受阻',
    handleStatus: '已扣罚违约金',
    handler: '李振华（履约监察处）'
  }
];

export const INITIAL_DELIVERY_FEEDBACKS: DeliveryFeedbackApplication[] = [
  {
    id: 'FB-2026-001',
    complaintNo: 'CP-20261026-092',
    submitTime: '2026-10-26 11:30:00',
    complainantOrg: '浙江海创商业保理有限公司',
    respondentOrg: '上海数通信息科技服务部',
    transactionOrderNo: 'ORD-20261022-8819',
    productName: '企业跨省异地综合风控评级接口',
    complaintType: '数据质量不符',
    evidenceFiles: ['接口错误返回码抓包日志.pcap', '跨省合同服务指标协议SLA.pdf'],
    complaintDesc: '购买的API接口约定准确率99.8%以上，实际回传纳税等级与官方底库抽检偏差超过12%，造成我方两笔信贷业务核查出现错误。',
    status: '形式审查通过'
  },
  {
    id: 'FB-2026-002',
    complaintNo: 'CP-20261027-014',
    submitTime: '2026-10-27 10:05:00',
    complainantOrg: '江苏某新能源车企',
    respondentOrg: '华南数据智能应用科技有限责任公司',
    transactionOrderNo: 'ORD-20261019-3321',
    productName: '跨省企业纳税评级及社保参保',
    complaintType: '数据倒卖黑产',
    evidenceFiles: ['暗网交易转卖聊天截图.png', '企业脱敏字段泄露特征报告.docx'],
    complaintDesc: '发现对方将从跨省调用平台获取的批量企业社保参保人数与法人信息在第三方黑产渠道包装出售，涉嫌严重违法犯罪。',
    status: '已接收待审查'
  }
];

export const INITIAL_FEEDBACK_AUDITS: DeliveryFeedbackAuditItem[] = [
  {
    ...INITIAL_DELIVERY_FEEDBACKS[0],
    contractCheckResult: '交付指标严重偏离',
    logVerifiedStatus: '探针日志匹配真实',
    auditConclusion: '证据充分予以立案',
    transferStatus: '无需转办'
  },
  {
    ...INITIAL_DELIVERY_FEEDBACKS[1],
    contractCheckResult: '交付指标严重偏离',
    logVerifiedStatus: '探针日志匹配真实',
    auditConclusion: '证据充分予以立案',
    transferStatus: '待转办'
  }
];

export const INITIAL_AUDIT_LOGS: FullChainAuditLog[] = [
  {
    id: 'LOG-7701',
    category: '合规验证日志',
    timestamp: '2026-10-27 18:22:14',
    operator: '系统规则拦截引擎',
    operatorRole: '安全防护探针',
    sourceIp: '10.210.88.54',
    actionModule: '数据范围边界管控',
    actionType: '阻断',
    contentSummary: '检测到江苏向上海传输企业数据携带禁传字段【家庭住址】，瞬间触发熔断阻断',
    storageTier: '热存(实时)',
    integrityHash: '9a8b11c0f2430882ef902b9328e1c6b1a',
    verifyStatus: '哈希校验一致'
  },
  {
    id: 'LOG-7702',
    category: '需求管理日志',
    timestamp: '2026-10-27 14:15:30',
    operator: '张明远',
    operatorRole: '跨省需求审核员',
    sourceIp: '10.158.3.12',
    actionModule: '数据需求合规审核',
    actionType: '审核',
    contentSummary: '对浙江提报的【跨省流域水质自动在线监测】完成敏感词扫描与真实性核验并批准',
    storageTier: '热存(实时)',
    integrityHash: '73bc45a8820f124401828cbdf2105e19a',
    verifyStatus: '哈希校验一致'
  },
  {
    id: 'LOG-7703',
    category: '产品交付日志',
    timestamp: '2026-10-27 11:20:00',
    operator: '王建国',
    operatorRole: '履约监察主管',
    sourceIp: '192.168.10.105',
    actionModule: '交付结果反馈审核',
    actionType: '转办',
    contentSummary: '将华南数商涉嫌转卖企业社保数据线索形成移交公函，依法转办省公安厅网安总队',
    storageTier: '温存(近期)',
    integrityHash: '5e44910ffbe7102934812a0f8812c3b44',
    verifyStatus: '哈希校验一致'
  },
  {
    id: 'LOG-7704',
    category: '系统操作日志',
    timestamp: '2026-10-26 15:30:00',
    operator: '李华芳',
    operatorRole: '系统超级管理员',
    sourceIp: '10.12.0.1',
    actionModule: '数据分类分级配置',
    actionType: '规则变更',
    contentSummary: '发布【跨省异地就医实时挂账结算凭据】规则V3.1版本，新增就医机构编码为允许字段',
    storageTier: '归档冷存',
    integrityHash: '32fa9980112ca00125547efbb0143899d',
    verifyStatus: '哈希校验一致'
  }
];

export const INITIAL_CALL_RULES: CallBehaviorRule[] = [
  {
    id: 'CR-101',
    ruleName: '金融机构跨省征信核验API通用限速',
    targetOrg: '金融机构及征信合作单位',
    productName: '跨省企业纳税评级及社保参保',
    unitLimitCalls: 120,
    unitTimeWindow: '每分钟',
    singleRecordLimit: 100,
    dailyCumulativeLimit: 50000,
    allowedTimeRange: '08:00 - 20:00',
    ipWhiteList: ['10.158.42.*', '172.16.50.*'],
    geoFencing: ['上海市', '浙江省', '江苏省', '广东省'],
    status: '启用',
    updateTime: '2026-10-24 16:00:00'
  },
  {
    id: 'CR-102',
    ruleName: '政务通办跨省身份校验高保密策略',
    targetOrg: '各省政务服务大厅及移动端服务专区',
    productName: '跨省政务通办身份信息比对',
    unitLimitCalls: 50,
    unitTimeWindow: '每分钟',
    singleRecordLimit: 1,
    dailyCumulativeLimit: 30000,
    allowedTimeRange: '全天24小时',
    ipWhiteList: ['10.210.*.*', '10.92.*.*'],
    geoFencing: ['北京市', '上海市', '广东省', '江苏省', '浙江省', '四川省'],
    status: '启用',
    updateTime: '2026-10-25 11:30:00'
  },
  {
    id: 'CR-103',
    ruleName: '交通物流跨省轨迹批量查询管控',
    targetOrg: '省际危化监管与交通应急中枢',
    productName: '省际干线高风险物流车次轨迹',
    unitLimitCalls: 300,
    unitTimeWindow: '每分钟',
    singleRecordLimit: 500,
    dailyCumulativeLimit: 200000,
    allowedTimeRange: '全天24小时',
    ipWhiteList: ['192.168.10.*', '10.100.*.*'],
    geoFencing: ['全国所有省份'],
    status: '启用',
    updateTime: '2026-10-22 17:10:00'
  }
];

export const INITIAL_CALL_RECORDS: CallBehaviorRecord[] = [
  {
    id: 'REC-CALL-901',
    callTime: '2026-10-27 18:31:02',
    callerOrg: '长三角征信协同发展联盟（上海中心）',
    callerProvince: '上海市',
    productName: '跨省企业纳税评级及社保参保',
    callIp: '10.158.42.19',
    currentRate: 45,
    limitRate: 120,
    baselineDeviation: 4.2,
    riskScore: 8,
    interceptResult: '正常放行',
    handlingRemark: '调用频次及请求时间处于历史基线常态区间'
  },
  {
    id: 'REC-CALL-902',
    callTime: '2026-10-27 18:29:45',
    callerOrg: '华南数据智能应用科技有限责任公司',
    callerProvince: '广东省',
    productName: '跨省企业纳税评级及社保参保',
    callIp: '183.210.44.12',
    currentRate: 210,
    limitRate: 120,
    baselineDeviation: 185.0,
    riskScore: 78,
    interceptResult: '二次身份核验',
    handlingRemark: '超出每分钟限额并偏离常用时段，已触发动态验证码及专员二次复核'
  },
  {
    id: 'REC-CALL-903',
    callTime: '2026-10-27 18:22:14',
    callerOrg: '未知可疑境外跳板代理',
    callerProvince: '境外IP伪装',
    productName: '跨省政务通办身份信息比对',
    callIp: '45.132.88.19',
    currentRate: 880,
    limitRate: 50,
    baselineDeviation: 980.0,
    riskScore: 99,
    interceptResult: '熔断阻断',
    handlingRemark: '严重超出地理围栏白名单，发起密集遍历撞库攻击，瞬间熔断阻断并拉黑'
  },
  {
    id: 'REC-CALL-904',
    callTime: '2026-10-27 17:50:11',
    callerOrg: '成渝跨省物流信息服务部',
    callerProvince: '四川省',
    productName: '省际干线高风险物流车次轨迹',
    callIp: '192.168.10.105',
    currentRate: 280,
    limitRate: 300,
    baselineDeviation: 12.5,
    riskScore: 18,
    interceptResult: '正常放行',
    handlingRemark: '合法在途危化车辆应急核对任务'
  }
];
