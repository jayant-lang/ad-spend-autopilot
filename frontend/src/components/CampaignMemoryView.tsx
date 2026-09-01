import React from "react";
import { CheckCircle2, Brain, Sparkles } from "lucide-react";
import { CampaignMemoryItem } from "@/lib/api";

interface CampaignMemoryViewProps {
  memories: CampaignMemoryItem[];
}

export const CampaignMemoryView: React.FC<CampaignMemoryViewProps> = ({ memories }) => {
  const renderEvidence = (evidence: any) => {
    if (!evidence) return null;
    if (typeof evidence === "string") {
      return (
        <div className="bg-dark-850/80 p-3 rounded-xl border border-white/5 text-xs text-slate-300">
          {evidence}
        </div>
      );
    }
    if (typeof evidence === "object") {
      const entries = Object.entries(evidence);
      if (entries.length === 0) return null;

      return (
        <div className="bg-dark-850/90 p-3 rounded-xl border border-white/5 space-y-2">
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center space-x-1">
            <Sparkles className="w-3 h-3 text-purple-400" />
            <span>Supporting Empirical Evidence</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {entries.map(([key, val]) => {
              const label = key
                .replace(/_/g, " ")
                .replace(/\b\w/g, (l) => l.toUpperCase());

              let displayVal = String(val);
              if (typeof val === "number") {
                if (key.includes("cvr") || key.includes("rate") || key.includes("percent")) {
                  displayVal = val < 1 ? `${(val * 100).toFixed(1)}%` : `${val.toFixed(1)}%`;
                } else if (key.includes("cpa") || key.includes("spend") || key.includes("budget") || key.includes("revenue")) {
                  displayVal = `₹${val.toLocaleString("en-IN")}`;
                } else if (key.includes("roas")) {
                  displayVal = `${val}x`;
                }
              }

              return (
                <div
                  key={key}
                  className="bg-dark-900/95 border border-white/10 px-3 py-1.5 rounded-lg text-xs flex items-center space-x-2"
                >
                  <span className="text-slate-400 font-medium text-[11px]">{label}:</span>
                  <span className="text-white font-bold">{displayVal}</span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
          <span>Campaign Long-Term Memory &amp; Knowledge Base</span>
          <span className="text-xs bg-purple-500/20 text-purple-300 font-bold px-2.5 py-0.5 rounded-full border border-purple-500/30">
            {memories.length} Learnings
          </span>
        </h1>
        <p className="text-sm text-slate-400">
          Persistent knowledge repository storing verified cross-campaign learnings, audience elasticity findings, and creative fatigue benchmarks.
        </p>
      </div>

      {memories.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl text-center text-slate-400 text-sm">
          No long-term memories generated yet. Memories are automatically recorded as campaigns mature.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[650px] overflow-y-auto pr-1">
          {memories.map((mem) => (
            <div
              key={mem.id}
              className="glass-card p-5 rounded-2xl border border-white/10 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300 bg-purple-500/15 border border-purple-500/25 px-2.5 py-0.5 rounded-full">
                    {mem.topic.replace(/_/g, " ")}
                  </span>
                  <span className="text-xs text-emerald-400 font-bold flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verified {mem.verified_count}x</span>
                  </span>
                </div>

                <h4 className="text-sm font-semibold text-white leading-relaxed">{mem.insight}</h4>

                {renderEvidence(mem.evidence_data)}
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-3 border-t border-white/5">
                <span>Statistical Confidence: <strong className="text-purple-300">{(mem.confidence * 100).toFixed(0)}%</strong></span>
                <span>Learned on: {new Date(mem.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
