import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { Recommendation } from "@/lib/api";

interface RecommendationsViewProps {
  recommendations: Recommendation[];
  onTriggerOptimization: () => void;
  isOptimizing: boolean;
  activeRole?: string;
}

export const RecommendationsView: React.FC<RecommendationsViewProps> = ({
  recommendations,
  onTriggerOptimization,
  isOptimizing,
  activeRole = "MARKETING_MANAGER",
}) => {
  const [riskFilter, setRiskFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = recommendations.filter((r) => {
    const matchesRisk = riskFilter === "ALL" || r.risk_level === riskFilter;
    const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
    return matchesRisk && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>AI Specialist Optimization Recommendations</span>
            <span className="text-xs bg-brand-500/20 text-brand-400 font-bold px-2.5 py-0.5 rounded-full border border-brand-500/30">
              {recommendations.length} Total Generated
            </span>
          </h1>
          <p className="text-sm text-slate-400">
            Multi-agent intelligence outputs from Performance Analyst, Budget Optimizer, and Anomaly agents.
          </p>
        </div>

        <button
          onClick={onTriggerOptimization}
          disabled={isOptimizing || activeRole === "VIEWER"}
          title={activeRole === "VIEWER" ? "Viewers cannot trigger optimization cycles" : undefined}
          className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-glow transition active:scale-95 cursor-pointer"
        >
          <Sparkles className={`w-4 h-4 ${isOptimizing ? "animate-spin" : ""}`} />
          <span>
            {isOptimizing
              ? "Running Optimization..."
              : activeRole === "VIEWER"
              ? "Trigger Locked (Viewer)"
              : "Trigger Batch Analysis"}
          </span>
        </button>
      </div>

      {/* Filters */}
      <div className="glass-panel p-4 rounded-2xl flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3 text-xs">
          <span className="text-slate-400 font-medium">Filter by Risk:</span>
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="bg-dark-850 border border-white/10 rounded-lg px-2.5 py-1.5 text-white focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Risk Levels</option>
            <option value="LOW">Low Risk (&le; 15% auto)</option>
            <option value="MEDIUM">Medium Risk</option>
            <option value="HIGH">High Risk (Escalated)</option>
          </select>

          <span className="text-slate-400 font-medium ml-2">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-dark-850 border border-white/10 rounded-lg px-2.5 py-1.5 text-white focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending Approval</option>
            <option value="EXECUTED">Executed</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div className="text-xs text-slate-400">
          Showing <strong>{filtered.length}</strong> of {recommendations.length} recommendations
        </div>
      </div>

      {/* Recommendations Cards Grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl text-center text-slate-400 text-sm">
          No recommendations found matching current filter criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((rec) => {
            const isExecuted = rec.status === "EXECUTED";
            const isPending = rec.status === "PENDING";
            const isHighRisk = rec.risk_level === "HIGH";

            return (
              <div
                key={rec.id}
                className="glass-card p-5 rounded-2xl space-y-4 border border-white/10 relative overflow-hidden"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold uppercase text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded">
                        {rec.platform || "Meta"}
                      </span>
                      <span className="text-xs font-semibold text-white">
                        {rec.campaign_name || `Campaign ${rec.campaign_id}`}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                      Action: <strong className="text-slate-300">{rec.action_type}</strong>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        isHighRisk
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                          : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      }`}
                    >
                      {rec.risk_level} RISK
                    </span>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        isExecuted
                          ? "bg-purple-500/20 text-purple-300"
                          : isPending
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-slate-700 text-slate-300"
                      }`}
                    >
                      {rec.status}
                    </span>
                  </div>
                </div>

                {/* Budget Shift Delta */}
                <div className="bg-dark-850/80 border border-white/5 p-3 rounded-xl flex items-center justify-between">
                  <div className="text-xs">
                    <span className="text-slate-400">Current: </span>
                    <strong className="text-white">₹{rec.current_budget}</strong>
                  </div>
                  <div className="text-xs font-bold text-slate-400">&rarr;</div>
                  <div className="text-xs">
                    <span className="text-slate-400">Proposed: </span>
                    <strong className="text-emerald-400">₹{rec.proposed_budget}</strong>
                  </div>
                  <div className="text-xs font-bold text-emerald-400">
                    {rec.change_percent > 0
                      ? `+${rec.change_percent.toFixed(1)}%`
                      : `${rec.change_percent.toFixed(1)}%`}
                  </div>
                </div>

                {/* Agent Reasoning */}
                <p className="text-xs text-slate-300 leading-relaxed bg-dark-900/60 p-3 rounded-xl border border-white/5">
                  {rec.reason}
                </p>

                {/* Evidence Metrics */}
                {rec.evidence && rec.evidence.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Specialist Agent Evidence
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {rec.evidence.map((ev, i) => (
                        <div
                          key={i}
                          className="bg-dark-850 p-2 rounded-lg border border-white/5"
                        >
                          <div className="font-semibold text-slate-300">{ev.metric}</div>
                          <div className="text-[11px] text-slate-400">{ev.interpretation}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Footer Multi-Model Attribution & Policy Info */}
                <div className="pt-2 border-t border-white/5 space-y-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="bg-indigo-500/10 text-indigo-300 font-mono px-2 py-0.5 rounded border border-indigo-500/20 text-[10px]">
                      Analyst: Qwen 2.5 Coder
                    </span>
                    <span className="bg-emerald-500/10 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-500/20 text-[10px]">
                      Optimizer: DeepSeek R1
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-500">
                    <span>
                      Confidence: <strong className="text-emerald-400">{(rec.confidence * 100).toFixed(1)}%</strong>
                    </span>
                    <span>
                      Policy Status:{" "}
                      <strong className="text-slate-300">{rec.policy_status}</strong>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
