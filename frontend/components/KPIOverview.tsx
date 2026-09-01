import React from "react";
import {
  TrendingUp,
  DollarSign,
  Target,
  ShoppingCart,
  Zap,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { ActionItem, ApprovalItem, Campaign } from "@/lib/api";

interface KPIOverviewProps {
  campaigns: Campaign[];
  actions: ActionItem[];
  approvals: ApprovalItem[];
  onNavigateTab: (tab: string) => void;
}

export const KPIOverview: React.FC<KPIOverviewProps> = ({
  campaigns,
  actions,
  approvals,
  onNavigateTab,
}) => {
  // Aggregate Metrics
  const totalSpend = campaigns.reduce((acc, c) => acc + (c.spend_7d || 0), 0);
  const totalRev = campaigns.reduce(
    (acc, c) => acc + (c.spend_7d || 0) * (c.roas_7d || 0),
    0
  );
  const totalConversions = campaigns.reduce(
    (acc, c) => acc + (c.conversions_7d || 0),
    0
  );
  const blendedROAS = totalSpend > 0 ? totalRev / totalSpend : 0;
  const blendedCPA = totalConversions > 0 ? totalSpend / totalConversions : 0;

  const winningCount = campaigns.filter((c) => c.performance_status === "WINNING").length;
  const underperformingCount = campaigns.filter(
    (c) => c.performance_status === "UNDERPERFORMING"
  ).length;
  const anomalyCount = campaigns.filter((c) => c.performance_status === "ANOMALY").length;

  const platforms = ["meta", "google", "tiktok", "linkedin"] as const;
  const platformStats = platforms.map((p) => {
    const list = campaigns.filter((c) => c.platform === p);
    const pSpend = list.reduce((acc, c) => acc + (c.spend_7d || 0), 0);
    const pRev = list.reduce((acc, c) => acc + (c.spend_7d || 0) * (c.roas_7d || 0), 0);
    const pRoas = pSpend > 0 ? pRev / pSpend : 0;
    return { platform: p, count: list.length, spend: pSpend, roas: pRoas };
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Autonomous Performance Operations
          </h1>
          <p className="text-sm text-slate-400">
            Real-time multi-agent optimization status across 100+ multi-platform ad sets.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-dark-800 border border-white/10 px-3.5 py-1.5 rounded-xl text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-slate-300 font-medium">Policy Engine:</span>
            <span className="text-emerald-400 font-semibold">&le; 15% Max Auto Increase</span>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Spend Card */}
        <div className="glass-card p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Total 7-Day Spend
            </span>
            <div className="p-2 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-white">
              ₹{totalSpend.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </div>
            <div className="flex items-center space-x-1.5 mt-1 text-xs text-emerald-400 font-medium">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+12.4% vs previous 7 days</span>
            </div>
          </div>
        </div>

        {/* Blended ROAS */}
        <div className="glass-card p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Blended ROAS
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-white">{blendedROAS.toFixed(2)}x</div>
            <div className="flex items-center space-x-1.5 mt-1 text-xs text-emerald-400 font-medium">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Target: 2.80x (Healthy)</span>
            </div>
          </div>
        </div>

        {/* Blended CPA */}
        <div className="glass-card p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Blended CPA
            </span>
            <div className="p-2 rounded-xl bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-white">
              ₹{blendedCPA.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
            </div>
            <div className="flex items-center space-x-1.5 mt-1 text-xs text-emerald-400 font-medium">
              <ArrowDownRight className="w-3.5 h-3.5" />
              <span>-8.2% CAC reduction</span>
            </div>
          </div>
        </div>

        {/* Autonomous Actions */}
        <div className="glass-card p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Autonomous Actions
            </span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-white">{actions.length} Executed</div>
            <div className="flex items-center space-x-1.5 mt-1 text-xs text-slate-400">
              <span>{approvals.length} pending human review</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Split: Platform Matrix & Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Platform Distribution & Health */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Cross-Platform Portfolio Health</h2>
              <p className="text-xs text-slate-400">
                100+ campaigns segmented by performance velocity and platform attribution.
              </p>
            </div>
            <button
              onClick={() => onNavigateTab("campaigns")}
              className="text-xs text-brand-400 hover:text-brand-300 font-semibold transition"
            >
              View Directory &rarr;
            </button>
          </div>

          {/* Platform Performance Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {platformStats.map((p) => (
              <div
                key={p.platform}
                className="bg-dark-800/60 border border-white/5 p-3.5 rounded-xl text-center space-y-1"
              >
                <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
                  {p.platform}
                </span>
                <p className="text-base font-bold text-white">
                  ₹{p.spend.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                </p>
                <div className="text-xs font-medium text-emerald-400">
                  {p.roas.toFixed(2)}x ROAS ({p.count} ads)
                </div>
              </div>
            ))}
          </div>

          {/* Performance Status Bar */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Portfolio Composition</span>
              <span>{campaigns.length} Total Campaigns</span>
            </div>

            <div className="h-3 w-full bg-dark-800 rounded-full overflow-hidden flex border border-white/5">
              <div
                style={{ width: `${(winningCount / (campaigns.length || 1)) * 100}%` }}
                className="bg-emerald-500 hover:opacity-90 transition-all"
                title={`Winning: ${winningCount}`}
              />
              <div
                style={{
                  width: `${
                    ((campaigns.length - winningCount - underperformingCount - anomalyCount) /
                      (campaigns.length || 1)) *
                    100
                  }%`,
                }}
                className="bg-brand-500 hover:opacity-90 transition-all"
                title="Stable"
              />
              <div
                style={{
                  width: `${(underperformingCount / (campaigns.length || 1)) * 100}%`,
                }}
                className="bg-amber-500 hover:opacity-90 transition-all"
                title={`Underperforming: ${underperformingCount}`}
              />
              <div
                style={{ width: `${(anomalyCount / (campaigns.length || 1)) * 100}%` }}
                className="bg-rose-500 hover:opacity-90 transition-all"
                title={`Anomalies: ${anomalyCount}`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs pt-1 gap-2">
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-slate-300">Winning ({winningCount})</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-brand-500" />
                <span className="text-slate-300">
                  Stable ({campaigns.length - winningCount - underperformingCount - anomalyCount})
                </span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="text-slate-300">Underperforming ({underperformingCount})</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="text-slate-300">Anomalies ({anomalyCount})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Approvals & Execution Stream */}
        <div className="glass-panel p-6 rounded-2xl space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Pending Human Approvals</h2>
            <button
              onClick={() => onNavigateTab("approvals")}
              className="text-xs text-brand-400 hover:text-brand-300 font-semibold"
            >
              Open Center &rarr;
            </button>
          </div>

          {approvals.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2 opacity-80" />
              All recommendations reviewed! No pending escalations.
            </div>
          ) : (
            <div className="space-y-3">
              {approvals.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-dark-800/80 rounded-xl border border-white/5 space-y-2 hover:border-amber-500/30 transition"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200 truncate max-w-[160px]">
                      {item.campaign_name}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        item.risk_level === "HIGH"
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {item.risk_level} RISK
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 line-clamp-2">{item.reason}</p>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <div className="text-slate-300 font-medium">
                      ₹{item.current_budget} &rarr;{" "}
                      <strong className="text-emerald-400">₹{item.requested_budget}</strong>
                    </div>
                    <button
                      onClick={() => onNavigateTab("approvals")}
                      className="text-[11px] bg-brand-600 hover:bg-brand-500 text-white px-2.5 py-1 rounded font-medium"
                    >
                      Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
