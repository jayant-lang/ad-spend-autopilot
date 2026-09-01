import React from "react";
import { ShieldCheck, AlertTriangle, Play } from "lucide-react";

interface DryRunBannerProps {
  executionMode: "dry_run" | "live";
  killSwitchEngaged: boolean;
  onOpenKillSwitch: () => void;
  onTriggerOptimization: () => void;
  isOptimizing: boolean;
  activeRole?: string;
}

export const DryRunBanner: React.FC<DryRunBannerProps> = ({
  executionMode,
  killSwitchEngaged,
  onOpenKillSwitch,
  onTriggerOptimization,
  isOptimizing,
  activeRole = "MARKETING_MANAGER",
}) => {
  const isViewer = activeRole === "VIEWER";
  const isRestrictedSafety = activeRole === "VIEWER" || activeRole === "ANALYST";

  return (
    <div className="w-full bg-gradient-to-r from-dark-850 via-dark-800 to-dark-850 border-b border-white/10 px-6 py-2.5 flex items-center justify-between shadow-lg">
      <div className="flex items-center space-x-3">
        {killSwitchEngaged ? (
          <div className="flex items-center space-x-2 bg-rose-500/20 text-rose-400 px-3 py-1 rounded-full text-xs font-semibold border border-rose-500/30 animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>EMERGENCY KILL SWITCH ENGAGED - ALL AUTONOMOUS ACTIONS SUSPENDED</span>
          </div>
        ) : executionMode === "dry_run" ? (
          <div className="flex items-center space-x-2 bg-amber-500/15 text-amber-300 px-3 py-1 rounded-full text-xs font-medium border border-amber-500/25">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>
              <strong>EXECUTION MODE: DRY RUN (SAFETY GUARDRAIL)</strong> &mdash; Operational changes simulated with live policy verification.
            </span>
          </div>
        ) : (
          <div className="flex items-center space-x-2 bg-emerald-500/15 text-emerald-300 px-3 py-1 rounded-full text-xs font-medium border border-emerald-500/25">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping mr-1" />
            <span>LIVE PRODUCTION MODE &mdash; Policy Engine Guardrails Active</span>
          </div>
        )}
      </div>

      <div className="flex items-center space-x-3">
        <button
          onClick={onTriggerOptimization}
          disabled={isOptimizing || killSwitchEngaged || isViewer}
          title={isViewer ? "Viewers cannot trigger optimization cycles" : undefined}
          className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg shadow-glow transition-all active:scale-95 cursor-pointer"
        >
          <Play className={`w-3.5 h-3.5 ${isOptimizing ? "animate-spin" : ""}`} />
          <span>
            {isOptimizing
              ? "Running RocketRide Cycle..."
              : isViewer
              ? "Optimization Locked (Viewer)"
              : "Run Autonomous Optimization"}
          </span>
        </button>

        <button
          onClick={onOpenKillSwitch}
          disabled={isRestrictedSafety}
          title={isRestrictedSafety ? "Emergency Stop control restricted to Owner and Marketing Manager" : undefined}
          className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            killSwitchEngaged
              ? "bg-rose-600 text-white border-rose-500 shadow-glow-rose"
              : "bg-dark-700/80 text-rose-400 border-rose-500/40 hover:bg-rose-500/20"
          }`}
        >
          {killSwitchEngaged ? "Manage Emergency Stop" : isRestrictedSafety ? "Kill Switch (Restricted)" : "Emergency Kill Switch"}
        </button>
      </div>
    </div>
  );
};
