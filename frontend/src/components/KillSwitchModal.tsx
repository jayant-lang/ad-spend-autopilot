import React, { useState } from "react";
import { X, ShieldAlert, AlertTriangle, CheckCircle2 } from "lucide-react";
import { KillSwitchStatus } from "@/lib/api";

interface KillSwitchModalProps {
  status: KillSwitchStatus | null;
  onClose: () => void;
  onToggle: (level: "ORGANIZATION" | "CAMPAIGN", enabled: boolean, reason: string) => Promise<void>;
}

export const KillSwitchModal: React.FC<KillSwitchModalProps> = ({
  status,
  onClose,
  onToggle,
}) => {
  const isEngaged = status?.organization_kill_switch || status?.global_kill_switch || false;
  const [reason, setReason] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleToggle = async () => {
    setIsProcessing(true);
    try {
      await onToggle("ORGANIZATION", !isEngaged, reason || "Emergency stop toggled from UI modal");
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-dark-850 border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-6">
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div className="flex items-center space-x-2">
            <ShieldAlert className={`w-6 h-6 ${isEngaged ? "text-rose-500" : "text-amber-400"}`} />
            <div>
              <h3 className="text-lg font-bold text-white">Emergency Kill Switch Console</h3>
              <p className="text-xs text-slate-400">Deterministic Multi-Tier Circuit Breaker</p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current State Indicator */}
        <div
          className={`p-4 rounded-xl border space-y-2 ${
            isEngaged
              ? "bg-rose-500/15 border-rose-500/30 text-rose-300"
              : "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
          }`}
        >
          <div className="flex items-center space-x-2 font-bold text-sm">
            {isEngaged ? (
              <AlertTriangle className="w-5 h-5 text-rose-400" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            )}
            <span>
              {isEngaged
                ? "KILL SWITCH IS CURRENTLY ENGAGED"
                : "AUTONOMOUS OPERATIONS ARE CURRENTLY ACTIVE"}
            </span>
          </div>
          <p className="text-xs leading-relaxed opacity-90">
            {isEngaged
              ? "All automated campaign budget changes and status modifications are completely blocked. External API mutations are suspended."
              : "AI agents and policy guardrails are continuously monitoring and executing approved budget changes."}
          </p>
        </div>

        {/* Reason Input */}
        <div className="space-y-1.5 text-xs">
          <label className="text-slate-300 font-semibold">
            Action Reason (Mandatory Audit Requirement)
          </label>
          <input
            type="text"
            placeholder={
              isEngaged
                ? "e.g. Disengaging emergency stop after platform reconciliation..."
                : "e.g. Suspending autonomous actions due to third-party tracking outage..."
            }
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full bg-dark-900 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        {/* Action Toggle Button */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-dark-800 text-slate-300 border border-white/10 hover:bg-white/5 cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={handleToggle}
            disabled={isProcessing}
            className={`px-5 py-2 rounded-xl text-xs font-bold text-white transition shadow-lg cursor-pointer ${
              isEngaged
                ? "bg-emerald-600 hover:bg-emerald-500 shadow-glow-emerald"
                : "bg-rose-600 hover:bg-rose-500 shadow-glow-rose"
            }`}
          >
            {isProcessing
              ? "Updating..."
              : isEngaged
              ? "Disengage Kill Switch (Resume Operations)"
              : "ENGAGE EMERGENCY STOP"}
          </button>
        </div>
      </div>
    </div>
  );
};
