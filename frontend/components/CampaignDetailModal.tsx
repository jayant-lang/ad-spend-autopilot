import React, { useEffect, useState } from "react";
import {
  X,
  TrendingUp,
  Target,
  DollarSign,
  AlertTriangle,
  Sparkles,
  Calendar,
  Layers,
  Zap,
} from "lucide-react";
import { Campaign, MetricPoint, api } from "@/lib/api";

interface CampaignDetailModalProps {
  campaign: Campaign | null;
  onClose: () => void;
  onUpdateBudget: (campaignId: string, newBudget: number) => Promise<void>;
}

export const CampaignDetailModal: React.FC<CampaignDetailModalProps> = ({
  campaign,
  onClose,
  onUpdateBudget,
}) => {
  const [metrics, setMetrics] = useState<MetricPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editBudget, setEditBudget] = useState<number>(campaign?.daily_budget || 1000);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (!campaign) return;
    setEditBudget(campaign.daily_budget);
    setIsLoading(true);
    api
      .getCampaign(campaign.id)
      .then((data) => {
        if (data && data.metrics) {
          setMetrics(data.metrics);
        }
      })
      .catch((e) => console.warn("Could not fetch metrics", e))
      .finally(() => setIsLoading(false));
  }, [campaign]);

  if (!campaign) return null;

  const handleSaveBudget = async () => {
    if (editBudget <= 0) return;
    setIsUpdating(true);
    try {
      await onUpdateBudget(campaign.id, editBudget);
      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-dark-850 border border-white/10 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl space-y-6 p-6">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-400 bg-brand-500/10 px-2.5 py-0.5 rounded">
                {campaign.platform}
              </span>
              <span className="text-xs text-slate-500 font-mono">{campaign.external_id}</span>
            </div>
            <h2 className="text-xl font-bold text-white mt-1">{campaign.name}</h2>
            <p className="text-xs text-slate-400">
              Objective: <span className="text-slate-200">{campaign.objective}</span> &bull; Status:{" "}
              <span className="text-emerald-400 font-semibold">{campaign.status}</span>
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-dark-800/80 border border-white/5 p-3.5 rounded-xl">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Daily Budget</span>
            <div className="text-lg font-bold text-white mt-0.5">
              ₹{campaign.daily_budget.toLocaleString("en-IN")}
            </div>
          </div>
          <div className="bg-dark-800/80 border border-white/5 p-3.5 rounded-xl">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">7D ROAS</span>
            <div className="text-lg font-bold text-emerald-400 mt-0.5">
              {(campaign.roas_7d || 0).toFixed(2)}x
            </div>
          </div>
          <div className="bg-dark-800/80 border border-white/5 p-3.5 rounded-xl">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">7D CPA</span>
            <div className="text-lg font-bold text-slate-200 mt-0.5">
              ₹{(campaign.cpa_7d || 0).toFixed(0)}
            </div>
          </div>
          <div className="bg-dark-800/80 border border-white/5 p-3.5 rounded-xl">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Conversions</span>
            <div className="text-lg font-bold text-brand-400 mt-0.5">
              {campaign.conversions_7d || 0}
            </div>
          </div>
        </div>

        {/* 14-Day Metrics Timeline Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center space-x-1.5">
              <Calendar className="w-4 h-4 text-brand-400" />
              <span>14-Day Historical Performance Timeline</span>
            </h3>
            <span className="text-xs text-slate-500">Continuous Ingestion</span>
          </div>

          <div className="bg-dark-900/80 border border-white/10 rounded-xl overflow-hidden">
            <div className="overflow-x-auto max-h-64 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-dark-800 text-slate-400 font-semibold border-b border-white/10 uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-3 py-2.5">Spend</th>
                    <th className="px-3 py-2.5">Revenue</th>
                    <th className="px-3 py-2.5">ROAS</th>
                    <th className="px-3 py-2.5">Conversions</th>
                    <th className="px-3 py-2.5">CPA</th>
                    <th className="px-3 py-2.5">CTR</th>
                    <th className="px-3 py-2.5">Pacing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {metrics.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-6 text-slate-500">
                        Loading 14-day telemetry...
                      </td>
                    </tr>
                  ) : (
                    metrics.map((m) => (
                      <tr key={m.id || m.date} className="hover:bg-white/5">
                        <td className="px-4 py-2 font-mono text-slate-400">{m.date}</td>
                        <td className="px-3 py-2 font-medium text-white">
                          ₹{m.spend.toLocaleString("en-IN")}
                        </td>
                        <td className="px-3 py-2 text-slate-200">
                          ₹{m.revenue.toLocaleString("en-IN")}
                        </td>
                        <td className="px-3 py-2 font-bold text-emerald-400">{m.roas.toFixed(2)}x</td>
                        <td className="px-3 py-2">{m.conversions}</td>
                        <td className="px-3 py-2">₹{m.cpa.toFixed(0)}</td>
                        <td className="px-3 py-2">{m.ctr.toFixed(2)}%</td>
                        <td className="px-3 py-2">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              m.pacing_rate > 1.2
                                ? "bg-rose-500/20 text-rose-300"
                                : "bg-emerald-500/20 text-emerald-300"
                            }`}
                          >
                            {(m.pacing_rate * 100).toFixed(0)}%
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Manual Budget Override Form */}
        <div className="bg-dark-800/60 border border-white/10 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase text-white">Manual Budget Adjustment</span>
            <p className="text-xs text-slate-400">
              Direct override bypasses automatic scaling but remains governed by the Kill Switch.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <div className="relative">
              <span className="absolute left-3 top-2 text-slate-400 font-bold">₹</span>
              <input
                type="number"
                value={editBudget}
                onChange={(e) => setEditBudget(Number(e.target.value))}
                className="bg-dark-900 border border-white/10 rounded-lg pl-7 pr-3 py-1.5 text-xs text-white font-bold w-36 focus:outline-none focus:border-brand-500"
              />
            </div>
            <button
              onClick={handleSaveBudget}
              disabled={isUpdating}
              className="bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold px-4 py-2 rounded-lg transition"
            >
              {isUpdating ? "Saving..." : "Update Budget"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
