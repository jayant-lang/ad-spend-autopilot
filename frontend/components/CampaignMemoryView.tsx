import React from "react";
import { Brain, Sparkles, CheckCircle2, ShieldCheck } from "lucide-react";
import { CampaignMemoryItem } from "@/lib/api";

interface CampaignMemoryViewProps {
  memories: CampaignMemoryItem[];
}

export const CampaignMemoryView: React.FC<CampaignMemoryViewProps> = ({ memories }) => {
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
          Persistent repository of cross-campaign learnings, audience elasticity findings, and creative fatigue benchmarks.
        </p>
      </div>

      {memories.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl text-center text-slate-400 text-sm">
          No long-term memories generated yet. Memories are automatically recorded as campaigns mature.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {memories.map((mem) => (
            <div
              key={mem.id}
              className="glass-card p-5 rounded-2xl border border-white/10 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">
                  {mem.topic}
                </span>
                <span className="text-xs text-emerald-400 font-bold flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verified {mem.verified_count}x</span>
                </span>
              </div>

              <h4 className="text-sm font-semibold text-white leading-snug">{mem.insight}</h4>

              {mem.evidence_data && (
                <div className="bg-dark-850 p-3 rounded-xl border border-white/5 text-xs text-slate-400 font-mono">
                  {JSON.stringify(mem.evidence_data, null, 2)}
                </div>
              )}

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-white/5">
                <span>Confidence: <strong>{(mem.confidence * 100).toFixed(0)}%</strong></span>
                <span>Learned on: {new Date(mem.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
