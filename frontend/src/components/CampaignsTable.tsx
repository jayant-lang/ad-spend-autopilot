import React, { useState, useEffect } from "react";
import {
  Search,
  ArrowUpDown,
  AlertTriangle,
  Upload,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Campaign } from "@/lib/api";

interface CampaignsTableProps {
  campaigns: Campaign[];
  onSelectCampaign: (campaign: Campaign) => void;
  onOpenImportModal: () => void;
}

export const CampaignsTable: React.FC<CampaignsTableProps> = ({
  campaigns,
  onSelectCampaign,
  onOpenImportModal,
}) => {
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"spend" | "roas" | "cpa" | "name">("spend");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  useEffect(() => {
    setCurrentPage(1);
  }, [search, platformFilter, statusFilter, sortBy, sortOrder]);

  // Filter campaigns
  const filtered = campaigns.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.external_id.toLowerCase().includes(search.toLowerCase());
    const matchesPlatform = platformFilter === "ALL" || c.platform === platformFilter.toLowerCase();
    const matchesStatus = statusFilter === "ALL" || c.performance_status === statusFilter;
    return matchesSearch && matchesPlatform && matchesStatus;
  });

  // Sort campaigns
  const sorted = [...filtered].sort((a, b) => {
    let aVal: any = 0;
    let bVal: any = 0;
    if (sortBy === "spend") {
      aVal = a.spend_7d || 0;
      bVal = b.spend_7d || 0;
    } else if (sortBy === "roas") {
      aVal = a.roas_7d || 0;
      bVal = b.roas_7d || 0;
    } else if (sortBy === "cpa") {
      aVal = a.cpa_7d || 0;
      bVal = b.cpa_7d || 0;
    } else {
      aVal = a.name.toLowerCase();
      bVal = b.name.toLowerCase();
    }

    if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
    if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginatedCampaigns = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (field: "spend" | "roas" | "cpa" | "name") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>Campaign Directory &amp; Performance</span>
            <span className="text-xs bg-brand-500/20 text-brand-400 font-bold px-2.5 py-0.5 rounded-full border border-brand-500/30">
              {campaigns.length} Active
            </span>
          </h1>
          <p className="text-sm text-slate-400">
            Real-time multi-platform directory across Meta, Google, TikTok, and LinkedIn with continuous telemetry.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={onOpenImportModal}
            className="flex items-center space-x-2 bg-dark-800 hover:bg-dark-700 text-slate-200 border border-white/10 text-xs font-semibold px-3.5 py-2 rounded-xl transition shadow-sm cursor-pointer"
          >
            <Upload className="w-4 h-4 text-brand-400" />
            <span>Import CSV Batch</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search campaigns by name or external ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-dark-850/90 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="bg-dark-850 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Platforms</option>
            <option value="META">Meta Ads</option>
            <option value="GOOGLE">Google Ads</option>
            <option value="TIKTOK">TikTok Ads</option>
            <option value="LINKEDIN">LinkedIn Ads</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-dark-850 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="WINNING">Winning (ROAS &gt; 3.5)</option>
            <option value="STABLE">Stable</option>
            <option value="UNDERPERFORMING">Underperforming</option>
            <option value="ANOMALY">Anomaly Spike</option>
          </select>
        </div>
      </div>

      {/* Campaigns Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-dark-850/80 text-slate-400 font-semibold border-b border-white/10 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3.5 cursor-pointer" onClick={() => handleSort("name")}>
                  <div className="flex items-center space-x-1">
                    <span>Campaign Name</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
                <th className="px-4 py-3.5">Platform</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Daily Budget</th>
                <th className="px-4 py-3.5 cursor-pointer" onClick={() => handleSort("spend")}>
                  <div className="flex items-center space-x-1">
                    <span>7D Spend</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
                <th className="px-4 py-3.5 cursor-pointer" onClick={() => handleSort("roas")}>
                  <div className="flex items-center space-x-1">
                    <span>7D ROAS</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
                <th className="px-4 py-3.5 cursor-pointer" onClick={() => handleSort("cpa")}>
                  <div className="flex items-center space-x-1">
                    <span>7D CPA</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
                <th className="px-4 py-3.5">Conversions</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5 text-slate-300">
              {paginatedCampaigns.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-8 text-slate-500">
                    No campaigns found matching the search and filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedCampaigns.map((campaign) => {
                  const isAnomaly = campaign.performance_status === "ANOMALY";
                  const isWinning = campaign.performance_status === "WINNING";
                  const isUnderperforming = campaign.performance_status === "UNDERPERFORMING";

                  return (
                    <tr
                      key={campaign.id}
                      className="hover:bg-white/5 transition-colors cursor-pointer"
                      onClick={() => onSelectCampaign(campaign)}
                    >
                      <td className="px-5 py-3.5">
                        <div>
                          <div className="font-semibold text-white line-clamp-1">{campaign.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            {campaign.external_id}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="capitalize font-medium text-slate-300">
                          {campaign.platform}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        {isAnomaly ? (
                          <span className="inline-flex items-center space-x-1 bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded text-[10px] font-bold border border-rose-500/30 animate-pulse">
                            <AlertTriangle className="w-3 h-3" />
                            <span>ANOMALY</span>
                          </span>
                        ) : isWinning ? (
                          <span className="inline-flex items-center space-x-1 bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-500/30">
                            <Sparkles className="w-3 h-3" />
                            <span>WINNING</span>
                          </span>
                        ) : isUnderperforming ? (
                          <span className="inline-flex items-center space-x-1 bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded text-[10px] font-bold border border-amber-500/30">
                            <span>UNDERPERF</span>
                          </span>
                        ) : (
                          <span className="bg-brand-500/15 text-brand-300 px-2 py-0.5 rounded text-[10px] font-medium border border-brand-500/20">
                            STABLE
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 font-bold text-white">
                        ₹{campaign.daily_budget.toLocaleString("en-IN")}
                      </td>

                      <td className="px-4 py-3.5 font-medium text-slate-200">
                        ₹{(campaign.spend_7d || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`font-bold ${
                            (campaign.roas_7d || 0) >= 3.0
                              ? "text-emerald-400"
                              : (campaign.roas_7d || 0) < 1.5
                              ? "text-rose-400"
                              : "text-slate-200"
                          }`}
                        >
                          {(campaign.roas_7d || 0).toFixed(2)}x
                        </span>
                      </td>

                      <td className="px-4 py-3.5 font-medium text-slate-300">
                        ₹{(campaign.cpa_7d || 0).toFixed(0)}
                      </td>

                      <td className="px-4 py-3.5 font-semibold text-white">
                        {campaign.conversions_7d || 0}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectCampaign(campaign);
                          }}
                          className="text-[11px] font-semibold bg-brand-600/20 hover:bg-brand-600/40 text-brand-300 border border-brand-500/30 px-2.5 py-1 rounded-lg transition cursor-pointer"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {sorted.length > pageSize && (
          <div className="p-3.5 bg-dark-850/60 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
            <div>
              Showing <strong className="text-white">{(currentPage - 1) * pageSize + 1}</strong> to{" "}
              <strong className="text-white">{Math.min(currentPage * pageSize, sorted.length)}</strong> of{" "}
              <strong className="text-white">{sorted.length}</strong> campaigns
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-white/10 hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed text-slate-300"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="text-xs text-slate-300 font-semibold px-2">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-white/10 hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed text-slate-300"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
