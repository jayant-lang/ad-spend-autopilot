import React, { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Edit3,
  Clock,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { ApprovalItem } from "@/lib/api";

interface ApprovalCenterProps {
  approvals: ApprovalItem[];
  onAction: (
    id: string,
    action: "APPROVE" | "REJECT" | "EDIT" | "DEFER",
    notes?: string,
    editedBudget?: number
  ) => Promise<void>;
  isLoading: boolean;
  activeRole?: string;
}

export const ApprovalCenter: React.FC<ApprovalCenterProps> = ({
  approvals,
  onAction,
  isLoading,
  activeRole = "MARKETING_MANAGER",
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(
    approvals.length > 0 ? approvals[0].id : null
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [customBudget, setCustomBudget] = useState<number>(0);
  const [reviewNotes, setReviewNotes] = useState<string>("");
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  const canExecute =
    activeRole === "OWNER" || activeRole === "ADMIN" || activeRole === "MARKETING_MANAGER";

  const selectedItem =
    approvals.find((a) => a.id === selectedId) || (approvals.length > 0 ? approvals[0] : null);

  const handleApprove = async (id: string) => {
    await onAction(id, "APPROVE", reviewNotes);
    setActionSuccessMsg("Budget adjustment approved and queued for idempotent execution.");
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  const handleReject = async (id: string) => {
    await onAction(id, "REJECT", reviewNotes);
    setActionSuccessMsg("Recommendation rejected and recorded in audit log.");
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  const handleEditSubmit = async (id: string) => {
    if (customBudget <= 0) return;
    await onAction(id, "EDIT", reviewNotes, customBudget);
    setEditingId(null);
    setActionSuccessMsg(`Modified budget of ₹${customBudget} approved and executed.`);
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  const handleDefer = async (id: string) => {
    await onAction(id, "DEFER", reviewNotes);
    setActionSuccessMsg("Recommendation deferred for later evaluation.");
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>Human-in-the-Loop Approval Center</span>
            <span className="text-xs bg-amber-500/20 text-amber-300 font-bold px-2.5 py-0.5 rounded-full border border-amber-500/30">
              {approvals.length} Pending
            </span>
          </h1>
          <p className="text-sm text-slate-400">
            Review, modify, or reject high-risk autonomous budget actions exceeding standard 15% limits.
          </p>
        </div>

        {actionSuccessMsg && (
          <div className="flex items-center space-x-2 bg-emerald-500/20 text-emerald-300 px-4 py-2 rounded-xl text-xs font-semibold border border-emerald-500/30 animate-pulse">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{actionSuccessMsg}</span>
          </div>
        )}
      </div>

      {approvals.length === 0 ? (
        <div className="glass-panel p-16 rounded-2xl text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto opacity-80" />
          <h3 className="text-lg font-bold text-white">Approval Queue is Clear</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            All AI recommendations within policy limits are executing autonomously. High-risk escalations will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: List of Pending Approvals */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
              Escalated Items ({approvals.length})
            </div>

            <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
              {approvals.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                const changePct =
                  item.current_budget > 0
                    ? ((item.requested_budget - item.current_budget) / item.current_budget) * 100
                    : 0;

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setSelectedId(item.id);
                      setCustomBudget(item.requested_budget);
                    }}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? "bg-dark-800 border-brand-500 shadow-glow"
                        : "glass-card hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-brand-400">
                        {item.platform}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          item.risk_level === "HIGH"
                            ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                            : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        }`}
                      >
                        {item.risk_level} RISK
                      </span>
                    </div>

                    <h4 className="text-sm font-semibold text-white mt-1 line-clamp-1">
                      {item.campaign_name}
                    </h4>

                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{item.reason}</p>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/5 text-xs">
                      <span className="text-slate-400">
                        ₹{item.current_budget} &rarr;{" "}
                        <strong className="text-white">₹{item.requested_budget}</strong>
                      </span>
                      <span
                        className={`font-bold ${
                          changePct > 0 ? "text-emerald-400" : "text-amber-400"
                        }`}
                      >
                        {changePct > 0 ? `+${changePct.toFixed(1)}%` : `${changePct.toFixed(1)}%`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 2 Columns: Side-by-Side Diff Viewer & Decision Console */}
          {selectedItem && (
            <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded">
                      {selectedItem.platform}
                    </span>
                    <h3 className="text-lg font-bold text-white">{selectedItem.campaign_name}</h3>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Recommendation ID: <span className="font-mono">{selectedItem.recommendation_id}</span>
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="text-right">
                    <div className="text-xs text-slate-400">AI Confidence</div>
                    <div className="text-sm font-bold text-emerald-400">
                      {(selectedItem.confidence * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Side-by-Side Diff Box */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Current State */}
                <div className="bg-dark-800/80 border border-white/10 rounded-xl p-4 space-y-3">
                  <div className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                    Current Parameters
                  </div>
                  <div className="text-2xl font-bold text-slate-300">
                    ₹{selectedItem.current_budget}
                    <span className="text-xs text-slate-500 font-normal ml-1">/ day</span>
                  </div>
                  <div className="text-xs text-slate-400">
                    Status: <span className="text-emerald-400 font-medium">ACTIVE</span>
                  </div>
                </div>

                {/* Proposed State */}
                <div className="bg-brand-600/10 border border-brand-500/30 rounded-xl p-4 space-y-3">
                  <div className="text-xs font-bold uppercase text-brand-400 tracking-wider flex items-center justify-between">
                    <span>Proposed Parameters</span>
                    <span className="text-xs font-bold text-emerald-400">
                      {selectedItem.current_budget > 0
                        ? `${(
                            ((selectedItem.requested_budget - selectedItem.current_budget) /
                              selectedItem.current_budget) *
                            100
                          ).toFixed(1)}%`
                        : "New"}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-emerald-400">
                    ₹{selectedItem.requested_budget}
                    <span className="text-xs text-slate-400 font-normal ml-1">/ day</span>
                  </div>
                  <div className="text-xs text-brand-300 font-medium">
                    Escalation: Exceeds standard 15% auto-limit guardrail
                  </div>
                </div>
              </div>

              {/* Diagnostic Evidence */}
              <div className="bg-dark-800/50 border border-white/5 rounded-xl p-4 space-y-2.5">
                <div className="text-xs font-bold uppercase text-slate-300 flex items-center space-x-1.5">
                  <ShieldCheck className="w-4 h-4 text-accent-cyan" />
                  <span>Multi-Agent Diagnostic Rationale</span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">{selectedItem.reason}</p>
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/5 text-[11px]">
                  <span className="bg-indigo-500/10 text-indigo-300 font-mono px-2 py-0.5 rounded border border-indigo-500/20">
                    Analyst: Qwen 2.5 Coder (7B)
                  </span>
                  <span className="bg-emerald-500/10 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-500/20">
                    Optimizer: DeepSeek R1 (7B)
                  </span>
                  <span className="bg-blue-500/10 text-blue-300 font-mono px-2 py-0.5 rounded border border-blue-500/20">
                    Policy: Deterministic Guardrail
                  </span>
                </div>
              </div>

              {/* Edit Budget Field if in Edit Mode */}
              {editingId === selectedItem.id ? (
                <div className="bg-dark-800 border border-brand-500/50 p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-white uppercase tracking-wider">
                      Specify Custom Daily Budget (INR)
                    </label>
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-xs text-slate-400 hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-2.5 text-slate-400 font-bold">₹</span>
                      <input
                        type="number"
                        value={customBudget}
                        onChange={(e) => setCustomBudget(Number(e.target.value))}
                        className="w-full bg-dark-900 border border-white/10 rounded-lg pl-7 pr-3 py-2 text-sm text-white font-bold focus:outline-none focus:border-brand-500"
                      />
                    </div>
                    <button
                      onClick={() => handleEditSubmit(selectedItem.id)}
                      disabled={isLoading || !canExecute}
                      className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer"
                    >
                      Save &amp; Approve
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Role Restricted Banner */}
              {!canExecute && (
                <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 px-4 py-3 rounded-xl text-xs flex items-center space-x-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <strong>{activeRole} Mode (Read-Only):</strong> You have inspection access. Modifying, rejecting, or approving budget changes requires <strong>Marketing Manager</strong> or <strong>Owner</strong> role permissions.
                  </div>
                </div>
              )}

              {/* Review Notes Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-400">
                  Reviewer Notes (Optional - Recorded in Immutable Audit Log)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Approved for weekend scaling based on high conversion velocity..."
                  value={reviewNotes}
                  disabled={!canExecute}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  className="w-full bg-dark-800/90 border border-white/10 disabled:opacity-50 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => handleDefer(selectedItem.id)}
                  disabled={isLoading || !canExecute}
                  className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-dark-800 text-slate-300 border border-white/10 hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Defer</span>
                </button>

                <button
                  onClick={() => {
                    setEditingId(selectedItem.id);
                    setCustomBudget(selectedItem.requested_budget);
                  }}
                  disabled={isLoading || !canExecute}
                  className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-dark-800 text-brand-400 border border-brand-500/30 hover:bg-brand-500/10 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Amount</span>
                </button>

                <button
                  onClick={() => handleReject(selectedItem.id)}
                  disabled={isLoading || !canExecute}
                  className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600/20 text-rose-300 border border-rose-500/30 hover:bg-rose-600/30 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>

                <button
                  onClick={() => handleApprove(selectedItem.id)}
                  disabled={isLoading || !canExecute}
                  className="flex items-center space-x-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-glow-emerald transition active:scale-95 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve &amp; Execute</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
