/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SubMenuKey } from './types';
import { ToastProvider } from './components/common/Toast';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';

// Module views
import { DataScopeBoundaryView } from './components/modules/compliance/DataScopeBoundaryView';
import { DataPurposeReviewView } from './components/modules/compliance/DataPurposeReviewView';
import { DataVerificationExceptionView } from './components/modules/compliance/DataVerificationExceptionView';
import { DemandPublishView } from './components/modules/demand/DemandPublishView';
import { DemandAuditView } from './components/modules/demand/DemandAuditView';
import { PricingSupervisionView } from './components/modules/pricing/PricingSupervisionView';
import { DeliveryComplianceView } from './components/modules/pricing/DeliveryComplianceView';
import { DeliveryFeedbackView } from './components/modules/pricing/DeliveryFeedbackView';
import { LogAuditView } from './components/modules/audit/LogAuditView';
import { CallBehaviorView } from './components/modules/audit/CallBehaviorView';

// Initial Mock Data
import {
  INITIAL_CLASSIFICATION_CONFIGS,
  INITIAL_TRANSMISSION_LOGS,
  INITIAL_PURPOSE_RULES,
  INITIAL_PURPOSE_RECORDS,
  INITIAL_VERIFICATION_ALERTS,
  INITIAL_VERIFICATION_EXCEPTIONS,
  INITIAL_DEMANDS,
  INITIAL_DEMAND_AUDITS,
  INITIAL_PRICE_REPORTS,
  INITIAL_PRICE_LOGS,
  INITIAL_DELIVERY_STANDARDS,
  INITIAL_DELIVERY_RECORDS,
  INITIAL_DELIVERY_FEEDBACKS,
  INITIAL_FEEDBACK_AUDITS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CALL_RULES,
  INITIAL_CALL_RECORDS
} from './mock/initialData';

export function AppContent() {
  const [currentNode, setCurrentNode] = useState('楚数智联湖北省数据基础设施节点');
  const [activeSubMenu, setActiveSubMenu] = useState<SubMenuKey>('scope-boundary');

  // 1. 数据范围边界管控 state
  const [classificationConfigs, setClassificationConfigs] = useState(INITIAL_CLASSIFICATION_CONFIGS);
  const [transmissionLogs, setTransmissionLogs] = useState(INITIAL_TRANSMISSION_LOGS);

  // 2. 数据用途合规审查 state
  const [purposeRules, setPurposeRules] = useState(INITIAL_PURPOSE_RULES);
  const [purposeRecords, setPurposeRecords] = useState(INITIAL_PURPOSE_RECORDS);

  // 3. 数据核验异常处置 state
  const [verificationConfigs, setVerificationConfigs] = useState(INITIAL_VERIFICATION_ALERTS);
  const [verificationExceptions, setVerificationExceptions] = useState(INITIAL_VERIFICATION_EXCEPTIONS);

  // 4. 数据需求管理 state
  const [demands, setDemands] = useState(INITIAL_DEMANDS);
  const [demandAudits, setDemandAudits] = useState(INITIAL_DEMAND_AUDITS);

  // 5. 定价机制合规监管 state
  const [priceReports, setPriceReports] = useState(INITIAL_PRICE_REPORTS);
  const [priceLogs, setPriceLogs] = useState(INITIAL_PRICE_LOGS);

  // 6. 交付履约管控 state
  const [deliveryStandards, setDeliveryStandards] = useState(INITIAL_DELIVERY_STANDARDS);
  const [deliveryRecords, setDeliveryRecords] = useState(INITIAL_DELIVERY_RECORDS);

  // 7. 交付结果反馈 state
  const [deliveryFeedbacks, setDeliveryFeedbacks] = useState(INITIAL_DELIVERY_FEEDBACKS);
  const [feedbackAudits, setFeedbackAudits] = useState(INITIAL_FEEDBACK_AUDITS);

  // 8. 全链路审计日志 state
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);

  // 9. 调用行为审查 state
  const [callRules, setCallRules] = useState(INITIAL_CALL_RULES);
  const [callRecords, setCallRecords] = useState(INITIAL_CALL_RECORDS);

  // Append new audit log helper
  const addAuditLog = (
    category: typeof auditLogs[0]['category'],
    module: string,
    actionType: typeof auditLogs[0]['actionType'],
    summary: string
  ) => {
    const newLog: typeof auditLogs[0] = {
      id: `LOG-${Math.floor(8000 + Math.random() * 1000)}`,
      category,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      operator: '李晨阳',
      operatorRole: '合规审计主管',
      sourceIp: '10.158.42.19',
      actionModule: module,
      actionType,
      contentSummary: summary,
      storageTier: '热存(实时)',
      integrityHash: Math.random().toString(16).substring(2, 34),
      verifyStatus: '哈希校验一致'
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // --- Handlers: 数据范围边界管控 ---
  const handleAddClassification = (cfg: Parameters<typeof DataScopeBoundaryView>[0]['onAddConfig'] extends (arg: infer T) => void ? T : never) => {
    const newConfig = {
      ...cfg,
      id: `DC-2026-${String(classificationConfigs.length + 1).padStart(3, '0')}`,
      version: 'V1.0',
      updateTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
      operator: '李晨阳（审计专员）'
    };
    setClassificationConfigs((prev) => [newConfig, ...prev]);
    addAuditLog('合规验证日志', '数据范围边界管控', '新增', `发布【${newConfig.policyName}】边界配置`);
  };

  const handleUpdateClassification = (id: string, updated: Partial<typeof classificationConfigs[0]>) => {
    setClassificationConfigs((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const currentVersionNumber = parseFloat(c.version.replace('V', '')) || 1.0;
          const nextVersion = `V${(currentVersionNumber + 0.1).toFixed(1)}`;
          return {
            ...c,
            ...updated,
            version: nextVersion,
            updateTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
          };
        }
        return c;
      })
    );
    addAuditLog('合规验证日志', '数据范围边界管控', '修改', `更新分类分级规则【${id}】并提升版本`);
  };

  const handleDeleteClassification = (id: string) => {
    setClassificationConfigs((prev) => prev.filter((c) => c.id !== id));
    addAuditLog('合规验证日志', '数据范围边界管控', '删除', `停用删除分类边界规则【${id}】`);
  };

  const handleRollbackClassification = (id: string) => {
    setClassificationConfigs((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          return {
            ...c,
            version: 'V1.0 (基线回溯)',
            updateTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
          };
        }
        return c;
      })
    );
    addAuditLog('合规验证日志', '数据范围边界管控', '规则变更', `回溯分类规则【${id}】至基线版本`);
  };

  // --- Handlers: 数据用途合规审查 ---
  const handleAddPurposeRule = (rule: Parameters<typeof DataPurposeReviewView>[0]['onAddRule'] extends (arg: infer T) => void ? T : never) => {
    const nextSeq = String(purposeRules.length + 1).padStart(3, '0');
    const newRule = {
      ...rule,
      id: `PR-2026-${nextSeq}`,
      ruleCode: `PUR-RULE-${nextSeq}`,
      operator: '李晨阳（合规审计主管）',
      updateTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    setPurposeRules((prev) => [newRule, ...prev]);
    addAuditLog('合规验证日志', '数据用途合规审查', '新增', `发布用途审查策略【${newRule.policyName}】`);
  };

  const handleUpdatePurposeRule = (id: string, updated: Partial<typeof purposeRules[0]>) => {
    setPurposeRules((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              ...updated,
              updateTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
            }
          : r
      )
    );
    addAuditLog('合规验证日志', '数据用途合规审查', '修改', `修改用途审查策略【${id}】`);
  };

  const handleDeletePurposeRule = (id: string) => {
    setPurposeRules((prev) => prev.filter((r) => r.id !== id));
    addAuditLog('合规验证日志', '数据用途合规审查', '删除', `移除用途审查策略【${id}】`);
  };

  const handleUpdatePurposeRecordStatus = (id: string, action: typeof purposeRecords[0]['actionTaken'], remark: string) => {
    setPurposeRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, actionTaken: action, disposalRemark: remark } : r))
    );
    addAuditLog('合规验证日志', '数据用途合规审查', '阻断', `执行用途处置【${id}】：设置为【${action}】`);
  };

  // --- Handlers: 数据核验异常处置 ---
  const handleUpdateVerificationConfig = (id: string, updated: Partial<typeof verificationConfigs[0]>) => {
    setVerificationConfigs((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
    addAuditLog('合规验证日志', '数据核验异常处置', '规则变更', `调整异常告警阈值配置【${id}】`);
  };

  const handleDiscloseException = (id: string, newStatus: typeof verificationExceptions[0]['handleStatus'], note: string) => {
    setVerificationExceptions((prev) =>
      prev.map((e) => (e.id === id ? { ...e, handleStatus: newStatus, feedbackNote: note } : e))
    );
    addAuditLog('合规验证日志', '数据核验异常处置', '审核', `异常处置闭环【${id}】：变更为【${newStatus}】`);
  };

  // --- Handlers: 数据需求管理 ---
  const handleAddDemand = (d: Parameters<typeof DemandPublishView>[0]['onAddDemand'] extends (arg: infer T) => void ? T : never) => {
    const nextDemandNo = `REQ-20261027-${String(demands.length + 1).padStart(3, '0')}`;
    const newDemand = {
      ...d,
      id: `DEM-2026-${String(demands.length + 1).padStart(3, '0')}`,
      demandNo: nextDemandNo,
      createTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    setDemands((prev) => [newDemand, ...prev]);

    // Also inject into audit queue
    const newAuditItem = {
      ...newDemand,
      truthCheckResult: {
        businessRegistry: '核验一致' as const,
        creditStatus: '良好' as const,
        businessLogicCheck: '通过' as const
      },
      sensitiveWordHits: [],
      auditLevel: (newDemand.securityLevel === '核心数据'
        ? '跨部门监管联合会审'
        : newDemand.securityLevel === '重要数据'
        ? '数据源与管理员人工审核'
        : '系统自动审核') as typeof demandAudits[0]['auditLevel'],
      auditTimeLimitHours: newDemand.securityLevel === '核心数据' ? 72 : 24,
      remainingHours: newDemand.securityLevel === '核心数据' ? 72 : 24
    };
    setDemandAudits((prev) => [newAuditItem, ...prev]);

    addAuditLog('需求管理日志', '数据需求发布', '新增', `提报跨省需求【${nextDemandNo}】`);
  };

  const handleUpdateDemand = (id: string, updated: Partial<typeof demands[0]>) => {
    setDemands((prev) => prev.map((d) => (d.id === id ? { ...d, ...updated } : d)));
    addAuditLog('需求管理日志', '数据需求发布', '修改', `修改需求内容【${id}】`);
  };

  const handleDeleteDemand = (id: string) => {
    setDemands((prev) => prev.filter((d) => d.id !== id));
    setDemandAudits((prev) => prev.filter((d) => d.id !== id));
    addAuditLog('需求管理日志', '数据需求发布', '删除', `删除数据需求【${id}】`);
  };

  const handleRecallDemand = (id: string) => {
    setDemands((prev) => prev.map((d) => (d.id === id ? { ...d, publishStatus: '草稿' } : d)));
    setDemandAudits((prev) => prev.filter((d) => d.id !== id));
    addAuditLog('需求管理日志', '数据需求发布', '修改', `撤回跨省数据需求【${id}】至草稿箱`);
  };

  const handleAuditApprove = (id: string, opinion: string) => {
    setDemandAudits((prev) => prev.filter((a) => a.id !== id));
    setDemands((prev) =>
      prev.map((d) => (d.id === id ? { ...d, publishStatus: '已通过' } : d))
    );
    addAuditLog('需求管理日志', '数据需求合规审核', '审核', `审核通过需求【${id}】：${opinion}`);
  };

  const handleAuditReject = (id: string, reason: string) => {
    setDemandAudits((prev) => prev.filter((a) => a.id !== id));
    setDemands((prev) =>
      prev.map((d) => (d.id === id ? { ...d, publishStatus: '已驳回' } : d))
    );
    addAuditLog('需求管理日志', '数据需求合规审核', '审核', `审核驳回需求【${id}】：${reason}`);
  };

  const handleUrgeAudit = (id: string) => {
    addAuditLog('需求管理日志', '数据需求合规审核', '审核', `下发需求【${id}】加急催办指令`);
  };

  // --- Handlers: 定价机制合规监管 ---
  const handleIssueNotice = (id: string, noticeNo: string, actionType: typeof priceLogs[0]['disposalResult']) => {
    setPriceLogs((prev) =>
      prev.map((l) => (l.id === id ? { ...l, disposalNoticeNo: noticeNo, disposalResult: actionType } : l))
    );
    addAuditLog('产品交付日志', '定价机制合规监管', '修改', `对异常定价下发核查通知书【${noticeNo}】，状态变更为【${actionType}】`);
  };

  // --- Handlers: 交付履约管控 ---
  const handleAddStandard = (std: Parameters<typeof DeliveryComplianceView>[0]['onAddStandard'] extends (arg: infer T) => void ? T : never) => {
    const newStd = {
      ...std,
      id: `STD-2026-${String(deliveryStandards.length + 1).padStart(3, '0')}`,
      updateTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    setDeliveryStandards((prev) => [newStd, ...prev]);
    addAuditLog('产品交付日志', '交付履约管控', '新增', `发布交付履约标准【${newStd.id}】`);
  };

  const handleUpdateStandard = (id: string, updated: Partial<typeof deliveryStandards[0]>) => {
    setDeliveryStandards((prev) => prev.map((s) => (s.id === id ? { ...s, ...updated } : s)));
    addAuditLog('产品交付日志', '交付履约管控', '修改', `更新交付履约标准【${id}】`);
  };

  const handleDeleteStandard = (id: string) => {
    setDeliveryStandards((prev) => prev.filter((s) => s.id !== id));
    addAuditLog('产品交付日志', '交付履约管控', '删除', `停用删除交付履约标准【${id}】`);
  };

  const handleHandleBreach = (id: string, handleStatus: typeof deliveryRecords[0]['handleStatus'], handler: string) => {
    setDeliveryRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, handleStatus, handler } : r))
    );
    addAuditLog('产品交付日志', '交付履约管控', '阻断', `执行交付违约处置【${id}】：结果为【${handleStatus}】`);
  };

  // --- Handlers: 交付结果反馈 ---
  const handleAddFeedbackApp = (app: Parameters<typeof DeliveryFeedbackView>[0]['onAddApplication'] extends (arg: infer T) => void ? T : never) => {
    const nextComplaintNo = `CP-20261027-${String(deliveryFeedbacks.length + 1).padStart(3, '0')}`;
    const newApp = {
      ...app,
      id: `FB-2026-${String(deliveryFeedbacks.length + 1).padStart(3, '0')}`,
      complaintNo: nextComplaintNo,
      submitTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
      status: '已接收待审查' as const
    };
    setDeliveryFeedbacks((prev) => [newApp, ...prev]);

    // Also push into audit queue
    const newAudit = {
      ...newApp,
      contractCheckResult: '交付指标严重偏离' as const,
      logVerifiedStatus: '探针日志匹配真实' as const,
      auditConclusion: '证据充分予以立案' as const,
      transferStatus: (newApp.complaintType === '数据倒卖黑产' ? '待转办' : '无需转办') as typeof feedbackAudits[0]['transferStatus']
    };
    setFeedbackAudits((prev) => [newAudit, ...prev]);
    addAuditLog('产品交付日志', '交付结果反馈', '新增', `提交交付投诉工单【${nextComplaintNo}】`);
  };

  const handleAuditFeedback = (id: string, conclusion: '形式审查通过' | '已立案核查' | '已驳回') => {
    setFeedbackAudits((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: conclusion } : a))
    );
    setDeliveryFeedbacks((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status: conclusion } : f))
    );
    addAuditLog('产品交付日志', '交付结果反馈', '审核', `工单【${id}】形式审查结论变更为【${conclusion}】`);
  };

  const handleTransferClue = (
    id: string,
    department: typeof feedbackAudits[0]['transferDepartment'],
    transferDocNo: string
  ) => {
    setFeedbackAudits((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              transferStatus: '已转办监管部门',
              transferDepartment: department,
              transferDocNo,
              transferTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
            }
          : a
      )
    );
    addAuditLog('产品交付日志', '交付结果反馈', '转办', `将违法线索【${id}】移送【${department}】，公函号【${transferDocNo}】`);
  };

  // --- Handlers: 调用行为审查 ---
  const handleAddCallRule = (rule: Parameters<typeof CallBehaviorView>[0]['onAddRule'] extends (arg: infer T) => void ? T : never) => {
    const newRule = {
      ...rule,
      id: `CR-2026-${String(callRules.length + 1).padStart(3, '0')}`,
      updateTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
    };
    setCallRules((prev) => [newRule, ...prev]);
    addAuditLog('系统操作日志', '调用行为审查管理', '新增', `发布调用行为频控规则【${newRule.ruleName}】`);
  };

  const handleUpdateCallRule = (id: string, updated: Partial<typeof callRules[0]>) => {
    setCallRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...updated } : r)));
    addAuditLog('系统操作日志', '调用行为审查管理', '修改', `更新调用行为规则【${id}】`);
  };

  const handleDeleteCallRule = (id: string) => {
    setCallRules((prev) => prev.filter((r) => r.id !== id));
    addAuditLog('系统操作日志', '调用行为审查管理', '删除', `删除调用行为审查规则【${id}】`);
  };

  const handleInterceptCallRecord = (id: string, result: typeof callRecords[0]['interceptResult'], note: string) => {
    setCallRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, interceptResult: result, handlingRemark: note } : r))
    );
    addAuditLog('系统操作日志', '调用行为审查管理', '阻断', `对可疑行为【${id}】执行紧急处置：【${result}】`);
  };

  // Badge counts
  const pendingCounts = {
    demandAuditCount: demandAudits.length,
    exceptionHandleCount: verificationExceptions.filter((e) => e.handleStatus === '待处置').length,
    deliveryBreachCount: deliveryRecords.filter((r) => r.complianceStatus !== '履约达标' && r.handleStatus === '待处理').length,
    feedbackAuditCount: feedbackAudits.filter((f) => f.transferStatus === '待转办').length
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col text-slate-800 font-sans">
      <Header currentNode={currentNode} onNodeChange={setCurrentNode} />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          activeSubMenu={activeSubMenu}
          onSelectSubMenu={setActiveSubMenu}
          pendingCounts={pendingCounts}
        />

        {/* Main Content Viewport */}
        <main className="platform-content min-w-0 flex-1 overflow-y-auto p-[24px] bg-[#F5F6F8]">
          <div className="w-full mx-auto space-y-[16px]">
            {activeSubMenu === 'scope-boundary' && (
              <DataScopeBoundaryView
                configs={classificationConfigs}
                logs={transmissionLogs}
                onAddConfig={handleAddClassification}
                onUpdateConfig={handleUpdateClassification}
                onDeleteConfig={handleDeleteClassification}
                onRollbackConfig={handleRollbackClassification}
              />
            )}

            {activeSubMenu === 'purpose-review' && (
              <DataPurposeReviewView
                rules={purposeRules}
                records={purposeRecords}
                onAddRule={handleAddPurposeRule}
                onUpdateRule={handleUpdatePurposeRule}
                onDeleteRule={handleDeletePurposeRule}
                onUpdateRecordStatus={handleUpdatePurposeRecordStatus}
              />
            )}

            {activeSubMenu === 'verification-exception' && (
              <DataVerificationExceptionView
                configs={verificationConfigs}
                records={verificationExceptions}
                onAddConfig={config => setVerificationConfigs(current => [...current, config])}
                onUpdateConfig={handleUpdateVerificationConfig}
                onDiscloseException={handleDiscloseException}
              />
            )}

            {activeSubMenu === 'demand-publish' && (
              <DemandPublishView
                demands={demands}
                onAddDemand={handleAddDemand}
                onUpdateDemand={handleUpdateDemand}
                onDeleteDemand={handleDeleteDemand}
                onRecallDemand={handleRecallDemand}
              />
            )}

            {activeSubMenu === 'demand-audit' && (
              <DemandAuditView
                auditItems={demandAudits}
                onAuditApprove={handleAuditApprove}
                onAuditReject={handleAuditReject}
                onUrgeAudit={handleUrgeAudit}
              />
            )}

            {activeSubMenu === 'pricing-supervision' && (
              <PricingSupervisionView
                reports={priceReports}
                logs={priceLogs}
                onIssueNotice={handleIssueNotice}
              />
            )}

            {activeSubMenu === 'delivery-compliance' && (
              <DeliveryComplianceView
                standards={deliveryStandards}
                records={deliveryRecords}
                onAddStandard={handleAddStandard}
                onUpdateStandard={handleUpdateStandard}
                onDeleteStandard={handleDeleteStandard}
                onHandleBreach={handleHandleBreach}
              />
            )}

            {activeSubMenu === 'delivery-feedback' && (
              <DeliveryFeedbackView
                applications={deliveryFeedbacks}
                auditItems={feedbackAudits}
                onAddApplication={handleAddFeedbackApp}
                onAuditFeedback={handleAuditFeedback}
                onTransferClue={handleTransferClue}
              />
            )}

            {activeSubMenu === 'log-audit' && (
              <LogAuditView logs={auditLogs} />
            )}

            {activeSubMenu === 'call-behavior' && (
              <CallBehaviorView
                rules={callRules}
                records={callRecords}
                onAddRule={handleAddCallRule}
                onUpdateRule={handleUpdateCallRule}
                onDeleteRule={handleDeleteCallRule}
                onInterceptRecord={handleInterceptCallRecord}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
