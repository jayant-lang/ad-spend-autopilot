import React, { useState } from "react";
import { ShieldCheck, Save, CheckCircle2 } from "lucide-react";
import { AutomationRule } from "@/lib/api";

interface RulesEditorProps {
  rules: AutomationRule[];
  onSaveRule: (id: string, updated: Partial<AutomationRule>) => Promise<void>;
  activeRole?: string;
}

export const RulesEditor: React.FC<RulesEditorProps> = ({
  rules,
  onSaveRule,
  activeRole = "MARKETING_MANAGER",
}) => {
  const isReadOnly = activeRole === "VIEWER" || activeRole === "ANALYST";
  const rule = rules[0] || {
    id: "default-rule",
    name: "Standard Safety Guardrails",
    is_active: true,
    max_budget_increase_percent: 15.0,
    max_budget_decrease_percent: 20.0,
    max_daily_budget: 50000.0,
    min_confidence: 0.90,
    min_conversions: 10,
    cooldown_hours: 24,
    conditions: {},
  };

  const [maxIncrease, setMaxIncrease] = useState(rule.max_budget_increase_percent);
  const [maxDecrease, setMaxDecrease] = useState(rule.max_budget_decrease_percent);
  const [maxDailyCap, setMaxDailyCap] = useState(rule.max_daily_budget);
  const [minConfidence, setMinConfidence] = useState(rule.min_confidence * 100);
  const [minConversions, setMinConversions] = useState(rule.min_conversions);
  const [cooldownHours, setCooldownHours] = useState(rule.cooldown_hours);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSaveRule(rule.id, {
        max_budget_increase_percent: maxIncrease,
        max_budget_decrease_percent: maxDecrease,
        max_daily_budget: maxDailyCap,
        min_confidence: minConfidence / 100,
        min_conversions: minConversions,
        cooldown_hours: cooldownHours,
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
          <span>Deterministic Policy Guardrails &amp; Safety Rules</span>
        </h1>
        <p className="text-sm text-slate-400">
          Configure absolute non-bypassable constraints that govern all autonomous agent optimization decisions.
        </p>
      </div>

      <div className="glass-panel p-6 rounded-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Active Operational Guardrails</h3>
          </div>

          <span className="bg-emerald-500/20 text-emerald-300 text-xs font-bold px-3 py-1 rounded-full border border-emerald-500/30">
            ENFORCED AT RUNTIME
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {/* Max Auto Increase */}
          <div className="bg-dark-850/90 border border-white/5 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-white">Max Auto Increase Threshold (%)</label>
              <span className="font-bold text-emerald-400">{maxIncrease}%</span>
            </div>
            <p className="text-slate-400">
              Increases exceeding this threshold are automatically escalated to the Human Approval Center.
            </p>
            <input
              type="range"
              min={5}
              max={30}
              step={1}
              value={maxIncrease}
              onChange={(e) => setMaxIncrease(Number(e.target.value))}
              className="w-full accent-brand-500 cursor-pointer mt-2"
            />
          </div>

          {/* Max Auto Decrease */}
          <div className="bg-dark-850/90 border border-white/5 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-white">Max Auto Decrease Threshold (%)</label>
              <span className="font-bold text-amber-400">{maxDecrease}%</span>
            </div>
            <p className="text-slate-400">
              Maximum bleed reduction reduction applied autonomously before requiring manager sign-off.
            </p>
            <input
              type="range"
              min={5}
              max={50}
              step={5}
              value={maxDecrease}
              onChange={(e) => setMaxDecrease(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer mt-2"
            />
          </div>

          {/* Max Daily Spend Cap */}
          <div className="bg-dark-850/90 border border-white/5 p-4 rounded-xl space-y-2">
            <label className="font-bold text-white">Absolute Campaign Daily Cap (INR)</label>
            <p className="text-slate-400">
              Hard limit preventing any single campaign from exceeding this daily budget.
            </p>
            <div className="relative mt-2">
              <span className="absolute left-3 top-2 text-slate-400 font-bold">₹</span>
              <input
                type="number"
                value={maxDailyCap}
                onChange={(e) => setMaxDailyCap(Number(e.target.value))}
                className="w-full bg-dark-900 border border-white/10 rounded-lg pl-7 pr-3 py-2 text-white font-bold focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {/* Min AI Confidence */}
          <div className="bg-dark-850/90 border border-white/5 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-white">Minimum AI Confidence Score (%)</label>
              <span className="font-bold text-purple-400">{minConfidence}%</span>
            </div>
            <p className="text-slate-400">
              Autonomous execution requires agent confidence at or above this threshold.
            </p>
            <input
              type="range"
              min={70}
              max={98}
              step={1}
              value={minConfidence}
              onChange={(e) => setMinConfidence(Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer mt-2"
            />
          </div>

          {/* Min Conversion Volume */}
          <div className="bg-dark-850/90 border border-white/5 p-4 rounded-xl space-y-2">
            <label className="font-bold text-white">Minimum Statistical Sample (Conversions)</label>
            <p className="text-slate-400">
              Minimum 7-day conversions required to unlock automated scaling without human review.
            </p>
            <input
              type="number"
              value={minConversions}
              onChange={(e) => setMinConversions(Number(e.target.value))}
              className="w-full bg-dark-900 border border-white/10 rounded-lg px-3 py-2 text-white font-bold mt-2 focus:outline-none focus:border-brand-500"
            />
          </div>

          {/* Cooldown Hours */}
          <div className="bg-dark-850/90 border border-white/5 p-4 rounded-xl space-y-2">
            <label className="font-bold text-white">Budget Change Cooldown (Hours)</label>
            <p className="text-slate-400">
              Mandatory waiting period between automated budget shifts to avoid ad platform learning phase reset.
            </p>
            <input
              type="number"
              value={cooldownHours}
              onChange={(e) => setCooldownHours(Number(e.target.value))}
              className="w-full bg-dark-900 border border-white/10 rounded-lg px-3 py-2 text-white font-bold mt-2 focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        {isReadOnly && (
          <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 px-4 py-3 rounded-xl text-xs space-y-1">
            <p className="font-bold">🔒 Read-Only Governance Access</p>
            <p>Your current session ({activeRole}) has read-only visibility into policy guardrails. Reconfiguring thresholds requires Owner or Full Admin privileges.</p>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          {isSaved ? (
            <div className="flex items-center space-x-1.5 text-xs text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Policy guardrails updated and active in memory!</span>
            </div>
          ) : (
            <span className="text-xs text-slate-500">
              Changes apply instantly across all background agent executions.
            </span>
          )}

          <button
            onClick={handleSave}
            disabled={isSaving || isReadOnly}
            className="flex items-center space-x-2 bg-brand-600 hover:bg-brand-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-glow transition active:scale-95 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? "Saving..." : isReadOnly ? "Configuration Locked" : "Save Policy Configuration"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
