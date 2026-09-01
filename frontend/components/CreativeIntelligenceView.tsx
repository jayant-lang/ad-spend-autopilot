import React, { useState } from "react";
import {
  Palette,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Copy,
  CheckCircle2,
  Video,
  Image as ImageIcon,
  Layers,
} from "lucide-react";
import { CreativeItem, api } from "@/lib/api";

interface CreativeIntelligenceViewProps {
  creatives: CreativeItem[];
}

export const CreativeIntelligenceView: React.FC<CreativeIntelligenceViewProps> = ({
  creatives,
}) => {
  // Brief generator states
  const [objective, setObjective] = useState("Scale conversions for winning audience");
  const [targetAudience, setTargetAudience] = useState("D2C E-commerce Shoppers aged 25-45");
  const [keyPoints, setKeyPoints] = useState("Autonomous ROI protection, Stop manual panic");
  const [generatedBrief, setGeneratedBrief] = useState<any | null>(null);
  const [isGeneratingBrief, setIsGeneratingBrief] = useState(false);

  // Copy Auditor states
  const [auditHeadline, setAuditHeadline] = useState("");
  const [auditDescription, setAuditDescription] = useState("");
  const [auditResult, setAuditResult] = useState<any | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);

  const handleGenerateBrief = async () => {
    setIsGeneratingBrief(true);
    try {
      const brief = await api.generateCreativeBrief(
        objective,
        targetAudience,
        keyPoints.split(",").map((s) => s.trim())
      );
      setGeneratedBrief(brief);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingBrief(false);
    }
  };

  const handleAuditCopy = async () => {
    if (!auditHeadline.trim()) return;
    setIsAuditing(true);
    try {
      const result = await api.auditCopy(auditHeadline, auditDescription, "Shop Now");
      setAuditResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAuditing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
          <span>Creative Intelligence &amp; Brand Safety Studio</span>
        </h1>
        <p className="text-sm text-slate-400">
          Analyze historical winning creative patterns, synthesize multi-angle briefs, and pre-audit ad copy.
        </p>
      </div>

      {/* Top Split: Brief Generator & Copy Auditor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Creative Brief Generator */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <div className="flex items-center space-x-2 border-b border-white/10 pb-3">
            <Sparkles className="w-5 h-5 text-brand-400" />
            <h3 className="text-base font-bold text-white">AI Creative Brief Synthesizer</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-400 font-medium">Campaign Objective</label>
              <input
                type="text"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full bg-dark-850 border border-white/10 rounded-lg px-3 py-2 text-white mt-1 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="text-slate-400 font-medium">Target Audience Demographics</label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="w-full bg-dark-850 border border-white/10 rounded-lg px-3 py-2 text-white mt-1 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="text-slate-400 font-medium">Value Propositions (Comma separated)</label>
              <input
                type="text"
                value={keyPoints}
                onChange={(e) => setKeyPoints(e.target.value)}
                className="w-full bg-dark-850 border border-white/10 rounded-lg px-3 py-2 text-white mt-1 focus:outline-none focus:border-brand-500"
              />
            </div>

            <button
              onClick={handleGenerateBrief}
              disabled={isGeneratingBrief}
              className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-2 rounded-xl text-xs transition shadow-glow active:scale-95"
            >
              {isGeneratingBrief ? "Generating Brief from Winning Vectors..." : "Synthesize High-Converting Brief"}
            </button>
          </div>

          {generatedBrief && (
            <div className="bg-dark-900 border border-brand-500/30 p-4 rounded-xl space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-brand-400 uppercase">
                  {generatedBrief.angle_name}
                </span>
                <span className="text-emerald-400 font-bold">
                  {(generatedBrief.brand_safety_score * 100).toFixed(0)}% Brand Safe
                </span>
              </div>

              <div>
                <strong className="text-slate-300">Hooks:</strong>
                <ul className="list-disc list-inside text-slate-400 mt-1 space-y-0.5">
                  {generatedBrief.suggested_hooks?.map((h: string, idx: number) => (
                    <li key={idx}>{h}</li>
                  ))}
                </ul>
              </div>

              <div>
                <strong className="text-slate-300">Headlines:</strong>
                <ul className="list-disc list-inside text-slate-400 mt-1 space-y-0.5">
                  {generatedBrief.suggested_headlines?.map((h: string, idx: number) => (
                    <li key={idx}>{h}</li>
                  ))}
                </ul>
              </div>

              <div>
                <strong className="text-slate-300">Body Copy Concept:</strong>
                <p className="text-slate-400 mt-1 italic">{generatedBrief.suggested_body_copy?.[0]}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Brand Safety Copy Auditor */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <div className="flex items-center space-x-2 border-b border-white/10 pb-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Pre-Flight Brand Safety Auditor</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-400 font-medium">Headline to Audit</label>
              <input
                type="text"
                placeholder="e.g. Stop burning ad spend with autonomous budget guardrails"
                value={auditHeadline}
                onChange={(e) => setAuditHeadline(e.target.value)}
                className="w-full bg-dark-850 border border-white/10 rounded-lg px-3 py-2 text-white mt-1 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="text-slate-400 font-medium">Body Description</label>
              <textarea
                rows={3}
                placeholder="e.g. Try our deterministic performance marketing engine risk-free."
                value={auditDescription}
                onChange={(e) => setAuditDescription(e.target.value)}
                className="w-full bg-dark-850 border border-white/10 rounded-lg px-3 py-2 text-white mt-1 focus:outline-none focus:border-brand-500"
              />
            </div>

            <button
              onClick={handleAuditCopy}
              disabled={isAuditing}
              className="w-full bg-dark-800 hover:bg-dark-700 text-slate-200 border border-white/10 font-bold py-2 rounded-xl text-xs transition"
            >
              {isAuditing ? "Auditing Copy Compliance..." : "Audit Copy Compliance"}
            </button>
          </div>

          {auditResult && (
            <div
              className={`p-4 rounded-xl border space-y-2 text-xs ${
                auditResult.is_approved
                  ? "bg-emerald-500/10 border-emerald-500/30"
                  : "bg-rose-500/10 border-rose-500/30"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`font-bold ${
                    auditResult.is_approved ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {auditResult.is_approved ? "APPROVED (COMPLIANT)" : "FLAGGED VIOLATION"}
                </span>
                <span className="font-bold text-white">
                  Score: {(auditResult.safety_score * 100).toFixed(0)}/100
                </span>
              </div>

              {auditResult.issues_found && auditResult.issues_found.length > 0 ? (
                <div>
                  <strong className="text-rose-300">Violations Identified:</strong>
                  <ul className="list-disc list-inside text-slate-300 mt-1 space-y-0.5">
                    {auditResult.issues_found.map((iss: string, idx: number) => (
                      <li key={idx}>{iss}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-slate-300">
                  Zero policy violations or prohibited guarantee claims detected.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom: Creatives Directory */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white flex items-center space-x-2">
          <Palette className="w-4 h-4 text-brand-400" />
          <span>Active &amp; Historical Creative Assets ({creatives.length})</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {creatives.map((creative) => {
            const isApproved = creative.status === "APPROVED";
            return (
              <div
                key={creative.id}
                className="glass-card p-5 rounded-2xl border border-white/10 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded">
                    {creative.format}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      isApproved
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                    }`}
                  >
                    {isApproved ? "BRAND SAFE" : "FLAGGED"}
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-white line-clamp-1">
                    {creative.headline}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{creative.description}</p>
                </div>

                <div className="bg-dark-850/80 p-2.5 rounded-xl border border-white/5 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-500">Historical ROAS: </span>
                    <strong className="text-emerald-400">{creative.historical_roas}x</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">CPA: </span>
                    <strong className="text-slate-200">₹{creative.historical_cpa}</strong>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400">
                  CTA: <strong className="text-slate-200">{creative.call_to_action}</strong>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
