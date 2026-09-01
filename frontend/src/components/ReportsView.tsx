import React, { useState } from "react";
import { FileText, Download, Sparkles, Loader2 } from "lucide-react";
import { ReportItem, getAuthToken, API_BASE } from "@/lib/api";

interface ReportsViewProps {
  reports: ReportItem[];
  onGenerateReport: (daysBack: number) => Promise<void>;
  isGenerating: boolean;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  reports,
  onGenerateReport,
  isGenerating,
}) => {
  const [selectedReportId, setSelectedReportId] = useState<string | null>(
    reports.length > 0 ? reports[0].id : null
  );
  const [daysBack, setDaysBack] = useState(7);
  const [downloadingFormat, setDownloadingFormat] = useState<"pdf" | "csv" | null>(null);

  const selectedReport =
    reports.find((r) => r.id === selectedReportId) || (reports.length > 0 ? reports[0] : null);

  const handleDownload = async (id: string, format: "pdf" | "csv") => {
    setDownloadingFormat(format);
    try {
      const token = getAuthToken();
      const headers: Record<string, string> = {};
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch(`${API_BASE}/reports/${id}/${format}`, { headers });
      if (!res.ok) {
        throw new Error(`Server returned ${res.status}: ${res.statusText}`);
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `report_${selectedReport?.period_start || "export"}_${selectedReport?.period_end || "period"}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (e: any) {
      console.error(`Failed to download ${format}:`, e);
      alert(`Could not download ${format.toUpperCase()}: ${e.message}`);
    } finally {
      setDownloadingFormat(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>Executive Attribution &amp; Performance Reports</span>
          </h1>
          <p className="text-sm text-slate-400">
            Automated multi-agent synthesis separating verified quantitative telemetry from AI strategic interpretation.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={daysBack}
            onChange={(e) => setDaysBack(Number(e.target.value))}
            className="bg-dark-850 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none cursor-pointer"
          >
            <option value={7}>Last 7 Days</option>
            <option value={14}>Last 14 Days</option>
            <option value={30}>Last 30 Days</option>
          </select>

          <button
            onClick={() => onGenerateReport(daysBack)}
            disabled={isGenerating}
            className="flex items-center space-x-2 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-glow transition active:scale-95 cursor-pointer"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isGenerating ? "animate-spin" : ""}`} />
            <span>{isGenerating ? "Synthesizing Report..." : "Generate Fresh Report"}</span>
          </button>
        </div>
      </div>

      {reports.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl text-center space-y-3">
          <FileText className="w-12 h-12 text-brand-400 mx-auto opacity-70" />
          <h3 className="text-base font-bold text-white">No Reports Generated Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Click &quot;Generate Fresh Report&quot; to aggregate 100+ active campaign metrics and produce an executive review.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Historical Reports List */}
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
              Generated Reports ({reports.length})
            </div>

            <div className="space-y-2 max-h-[650px] overflow-y-auto pr-1">
              {reports.map((r) => {
                const isSelected = selectedReport?.id === r.id;
                return (
                  <div
                    key={r.id}
                    onClick={() => setSelectedReportId(r.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? "bg-dark-800 border-brand-500 shadow-glow"
                        : "glass-card hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-brand-400 uppercase text-[10px]">
                        {r.report_type}
                      </span>
                      <span className="text-slate-500 text-[10px]">
                        {r.period_start} &rarr; {r.period_end}
                      </span>
                    </div>

                    <h4 className="text-sm font-semibold text-white mt-1 line-clamp-1">{r.title}</h4>

                    <div className="flex items-center justify-between mt-3 text-xs text-slate-400">
                      <span>Spend: ₹{(r.observed_data?.total_spend || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>
                      <span className="text-emerald-400 font-bold">
                        {(r.observed_data?.blended_roas || 0).toFixed(2)}x ROAS
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 2 Columns: Full Report Markdown & Metric Breakdown */}
          {selectedReport && (
            <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold uppercase text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded">
                      {selectedReport.report_type}
                    </span>
                    <span className="text-xs text-slate-400">
                      {selectedReport.period_start} to {selectedReport.period_end}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-white mt-1">{selectedReport.title}</h2>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleDownload(selectedReport.id, "csv")}
                    disabled={downloadingFormat !== null}
                    className="flex items-center space-x-1.5 bg-dark-800 hover:bg-dark-700 disabled:opacity-50 text-slate-300 border border-white/10 text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer"
                  >
                    {downloadingFormat === "csv" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    <span>CSV</span>
                  </button>

                  <button
                    onClick={() => handleDownload(selectedReport.id, "pdf")}
                    disabled={downloadingFormat !== null}
                    className="flex items-center space-x-1.5 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg shadow-glow transition cursor-pointer"
                  >
                    {downloadingFormat === "pdf" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-white" />
                    )}
                    <span>Download PDF</span>
                  </button>
                </div>
              </div>

              {/* Observed Quantitative Telemetry Box */}
              <div className="bg-dark-850/80 border border-white/5 p-4 rounded-xl space-y-3">
                <div className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                  Verified Observed Telemetry (DATA Ground Truth)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500">Total Spend:</span>
                    <p className="font-bold text-white text-sm">
                      ₹{(selectedReport.observed_data?.total_spend || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Total Revenue:</span>
                    <p className="font-bold text-emerald-400 text-sm">
                      ₹{(selectedReport.observed_data?.total_revenue || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Blended ROAS:</span>
                    <p className="font-bold text-white text-sm">
                      {(selectedReport.observed_data?.blended_roas || 0).toFixed(2)}x
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Total Conversions:</span>
                    <p className="font-bold text-brand-400 text-sm">
                      {selectedReport.observed_data?.total_conversions || 0}
                    </p>
                  </div>
                </div>
              </div>

              {/* AI Strategic Interpretation Box */}
              <div className="bg-brand-600/10 border border-brand-500/20 p-5 rounded-xl space-y-3">
                <div className="text-xs font-bold uppercase text-brand-400 tracking-wider flex items-center space-x-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>AI Strategic Interpretation &amp; Growth Insights</span>
                </div>
                <div className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">
                  {selectedReport.ai_analysis}
                </div>
              </div>

              {/* Markdown Content Display */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Full Report Document
                </div>
                <div className="bg-dark-900 border border-white/10 p-5 rounded-xl text-xs text-slate-300 font-mono leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">
                  {selectedReport.markdown_content}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
