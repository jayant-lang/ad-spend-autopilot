import React, { useEffect, useState } from "react";
import { DryRunBanner } from "@/components/DryRunBanner";
import { Navbar } from "@/components/Navbar";
import { NavTab, Sidebar } from "@/components/Sidebar";
import { KPIOverview } from "@/components/KPIOverview";
import { ApprovalCenter } from "@/components/ApprovalCenter";
import { CampaignsTable } from "@/components/CampaignsTable";
import { CampaignDetailModal } from "@/components/CampaignDetailModal";
import { RecommendationsView } from "@/components/RecommendationsView";
import { CreativeIntelligenceView } from "@/components/CreativeIntelligenceView";
import { RulesEditor } from "@/components/RulesEditor";
import { PipelineVisualizer } from "@/components/PipelineVisualizer";
import { ReportsView } from "@/components/ReportsView";
import { CampaignMemoryView } from "@/components/CampaignMemoryView";
import { AuditTrailView } from "@/components/AuditTrailView";
import { KillSwitchModal } from "@/components/KillSwitchModal";
import { CsvImportModal } from "@/components/CsvImportModal";
import { ModelHubModal } from "@/components/ModelHubModal";
import {
  ActionItem,
  ApprovalItem,
  AuditLogItem,
  AutomationRule,
  Campaign,
  CampaignMemoryItem,
  CreativeItem,
  KillSwitchStatus,
  PipelineTrace,
  Recommendation,
  ReportItem,
  UserProfile,
  api,
} from "@/lib/api";

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>("overview");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeRole, setActiveRole] = useState("MARKETING_MANAGER");

  // Domain Entities States
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [actions, setActions] = useState<ActionItem[]>([]);
  const [creatives, setCreatives] = useState<CreativeItem[]>([]);
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [traces, setTraces] = useState<PipelineTrace[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [memories, setMemories] = useState<CampaignMemoryItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [killSwitchStatus, setKillSwitchStatus] = useState<KillSwitchStatus | null>(null);

  // Modals & UI States
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isKillSwitchModalOpen, setIsKillSwitchModalOpen] = useState(false);
  const [isModelHubOpen, setIsModelHubOpen] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 5000);
  };

  // Initial load & Auto-login
  const loadData = async () => {
    try {
      if (!user) {
        try {
          const loginRes = await api.login("admin@adspendautopilot.io", "Password@123");
          setUser({
            id: loginRes.user_id,
            organization_id: loginRes.organization_id,
            email: loginRes.email,
            full_name: "Alex Mercer (Marketing Lead & Admin)",
            role: loginRes.role,
            is_active: true,
          });
        } catch (e) {
          console.info("Using local session");
        }
      }

      const [
        cList,
        rList,
        aList,
        actList,
        crList,
        ruList,
        trList,
        repList,
        memList,
        audList,
        ksStatus,
      ] = await Promise.allSettled([
        api.getCampaigns(),
        api.getRecommendations(),
        api.getApprovals(),
        api.getActions(),
        api.getCreatives(),
        api.getRules(),
        api.getTraces(),
        api.getReports(),
        api.getMemories(),
        api.getAuditLogs(),
        api.getKillSwitchStatus(),
      ]);

      if (cList.status === "fulfilled") setCampaigns(cList.value);
      if (rList.status === "fulfilled") setRecommendations(rList.value);
      if (aList.status === "fulfilled") setApprovals(aList.value);
      if (actList.status === "fulfilled") setActions(actList.value);
      if (crList.status === "fulfilled") setCreatives(crList.value);
      if (ruList.status === "fulfilled") setRules(ruList.value);
      if (trList.status === "fulfilled") setTraces(trList.value);
      if (repList.status === "fulfilled") setReports(repList.value);
      if (memList.status === "fulfilled") setMemories(memList.value);
      if (audList.status === "fulfilled") setAuditLogs(audList.value);
      if (ksStatus.status === "fulfilled") setKillSwitchStatus(ksStatus.value);
    } catch (err) {
      console.warn("Error bootstrapping dashboard data:", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTriggerOptimization = async () => {
    setIsOptimizing(true);
    try {
      const res = await api.triggerOptimization();
      showNotification(
        `Optimization completed! Processed ${res.total_campaigns_processed} campaigns. Auto-executed: ${res.auto_executed_count}, Escalated for Approval: ${res.escalated_for_human_approval_count}`
      );
      await loadData();
    } catch (e: any) {
      showNotification(`Optimization error: ${e.message || "Execution failed"}`);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleApprovalAction = async (
    id: string,
    action: "APPROVE" | "REJECT" | "EDIT" | "DEFER",
    notes?: string,
    editedBudget?: number
  ) => {
    // Optimistic immediate decrement so counter decreases immediately without flicker
    setApprovals((prev) => prev.filter((a) => a.id !== id));
    try {
      await api.actionApproval(id, action, notes, editedBudget);
      showNotification(`Approval #${id.slice(0, 8)} ${action.toLowerCase()}d successfully.`);
    } catch (err: any) {
      showNotification(`Action failed: ${err.message || "Execution error"}`);
    }
    await loadData();
  };

  const handleRoleChange = async (newRole: string) => {
    try {
      const newUser = await api.switchRole(newRole);
      setUser(newUser);
      setActiveRole(newRole);
      showNotification(`Switched active session to ${newUser.full_name} (${newRole}).`);
      await loadData();
    } catch (err: any) {
      showNotification(`Failed to switch role: ${err.message}`);
    }
  };

  const handleUpdateCampaignBudget = async (campaignId: string, newBudget: number) => {
    await api.updateCampaign(campaignId, { daily_budget: newBudget });
    showNotification(`Updated daily budget to ₹${newBudget} for campaign.`);
    await loadData();
  };

  const handleSaveRule = async (id: string, updated: Partial<AutomationRule>) => {
    await api.updateRule(id, updated);
    showNotification("Deterministic policy guardrails updated successfully.");
    await loadData();
  };

  const handleTriggerPipeline = async (pipeName: string) => {
    const trace = await api.runPipeline(pipeName);
    showNotification(`Pipeline ${pipeName} completed in ${trace.duration_ms}ms.`);
    await loadData();
  };

  const handleGenerateReport = async (daysBack: number) => {
    setIsGeneratingReport(true);
    try {
      await api.generateReport(daysBack);
      showNotification("New weekly attribution report generated!");
      await loadData();
    } catch (e: any) {
      showNotification(`Failed to generate report: ${e.message}`);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleToggleKillSwitch = async (
    level: "ORGANIZATION" | "CAMPAIGN",
    enabled: boolean,
    reason: string
  ) => {
    const status = await api.toggleKillSwitch(level, enabled, reason);
    setKillSwitchStatus(status);
    showNotification(
      enabled
        ? "EMERGENCY KILL SWITCH ENGAGED - All autonomous actions halted."
        : "Kill switch disengaged - Autonomous operations resumed."
    );
    await loadData();
  };

  const isKillSwitchEngaged =
    killSwitchStatus?.organization_kill_switch ||
    killSwitchStatus?.global_kill_switch ||
    false;

  return (
    <div className="min-h-screen bg-dark-900 text-slate-100 flex flex-col font-sans">
      {/* Top Dry Run / Live Execution Banner */}
      {/* Top Dry Run / Live Execution Banner */}
      <DryRunBanner
        executionMode="dry_run"
        killSwitchEngaged={isKillSwitchEngaged}
        onOpenKillSwitch={() => setIsKillSwitchModalOpen(true)}
        onTriggerOptimization={handleTriggerOptimization}
        isOptimizing={isOptimizing}
        activeRole={activeRole}
      />

      {/* Main Top Header Navbar */}
      <Navbar
        user={user}
        activeRole={activeRole}
        onRoleChange={handleRoleChange}
        rocketrideStatus="local_bridge"
        onOpenModelHub={() => setIsModelHubOpen(true)}
      />

      {/* Floating Notification Toast */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-brand-600 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-glow flex items-center space-x-2 animate-bounce">
          <span>{notification}</span>
        </div>
      )}

      {/* Main App Layout Split */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar Nav */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          pendingApprovalsCount={approvals.length}
        />

        {/* Center Main Scrollable Canvas */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          {activeTab === "overview" && (
            <KPIOverview
              campaigns={campaigns}
              actions={actions}
              approvals={approvals}
              onNavigateTab={(tab) => setActiveTab(tab as NavTab)}
            />
          )}

          {activeTab === "approvals" && (
            <ApprovalCenter
              approvals={approvals}
              onAction={handleApprovalAction}
              isLoading={false}
              activeRole={activeRole}
            />
          )}

          {activeTab === "recommendations" && (
            <RecommendationsView
              recommendations={recommendations}
              onTriggerOptimization={handleTriggerOptimization}
              isOptimizing={isOptimizing}
              activeRole={activeRole}
            />
          )}

          {activeTab === "campaigns" && (
            <CampaignsTable
              campaigns={campaigns}
              onSelectCampaign={setSelectedCampaign}
              onOpenImportModal={() => setIsImportModalOpen(true)}
            />
          )}

          {activeTab === "creatives" && <CreativeIntelligenceView creatives={creatives} />}

          {activeTab === "rules" && (
            <RulesEditor
              rules={rules}
              onSaveRule={handleSaveRule}
              activeRole={activeRole}
            />
          )}

          {activeTab === "pipelines" && (
            <PipelineVisualizer traces={traces} onTriggerPipeline={handleTriggerPipeline} />
          )}

          {activeTab === "reports" && (
            <ReportsView
              reports={reports}
              onGenerateReport={handleGenerateReport}
              isGenerating={isGeneratingReport}
            />
          )}

          {activeTab === "memory" && <CampaignMemoryView memories={memories} />}

          {activeTab === "audit" && <AuditTrailView logs={auditLogs} />}

          {activeTab === "killswitch" && (
            <div className="space-y-4 max-w-2xl">
              <h1 className="text-2xl font-bold text-white">Emergency Kill Switch Console</h1>
              <p className="text-sm text-slate-400">
                Non-bypassable circuit breaker that instantly revokes autonomous spending authority.
              </p>
              {activeRole === "VIEWER" || activeRole === "ANALYST" ? (
                <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 p-4 rounded-xl text-xs space-y-1">
                  <p className="font-bold">🔒 Emergency Controls Restricted</p>
                  <p>Your active role ({activeRole}) has read-only access to safety telemetry. Toggling the emergency stop requires Owner or Marketing Manager credentials.</p>
                </div>
              ) : null}
              <button
                onClick={() => setIsKillSwitchModalOpen(true)}
                disabled={activeRole === "VIEWER" || activeRole === "ANALYST"}
                className="bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold px-6 py-3 rounded-xl text-sm shadow-glow-rose transition cursor-pointer"
              >
                {isKillSwitchEngaged ? "Manage Active Emergency Stop" : "Open Emergency Stop Console"}
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {selectedCampaign && (
        <CampaignDetailModal
          campaign={selectedCampaign}
          onClose={() => setSelectedCampaign(null)}
          onUpdateBudget={handleUpdateCampaignBudget}
        />
      )}

      {isImportModalOpen && (
        <CsvImportModal
          onClose={() => setIsImportModalOpen(false)}
          onSuccess={() => {
            loadData();
            showNotification("Campaign batch imported successfully!");
          }}
        />
      )}

      {isKillSwitchModalOpen && (
        <KillSwitchModal
          status={killSwitchStatus}
          onClose={() => setIsKillSwitchModalOpen(false)}
          onToggle={handleToggleKillSwitch}
        />
      )}

      <ModelHubModal
        isOpen={isModelHubOpen}
        onClose={() => setIsModelHubOpen(false)}
      />
    </div>
  );
}
