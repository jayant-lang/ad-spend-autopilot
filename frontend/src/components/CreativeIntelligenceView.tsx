import React, { useState } from "react";
import {
  Palette,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Activity,
} from "lucide-react";
import { CreativeItem, api } from "@/lib/api";

interface CreativeIntelligenceViewProps {
  creatives: CreativeItem[];
}

export const CreativeIntelligenceView: React.FC<CreativeIntelligenceViewProps> = ({
  creatives,
}) => {
  // Brief generator states
  const [objective, setObjective] = useState("Scale conversions for high-intent urban audience");
  const [targetAudience, setTargetAudience] = useState("D2C E-commerce Shoppers aged 25-45");
  const [keyPoints, setKeyPoints] = useState("Autonomous ROI protection, Stop manual panic, Zero latency scaling");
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
          Analyze historical winning creative vectors, synthesize multi-angle briefs, and pre-audit ad copy with continuous regulatory scoring.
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
              className="w-full bg-brand-600 hover:bg-brand-500 text-white font-bold py-2.5 rounded-xl text-xs transition shadow-glow active:scale-95 cursor-pointer"
            >
              {isGeneratingBrief ? "Synthesizing Dynamic Brief..." : "Synthesize High-Converting Brief"}
            </button>
          </div>

          {generatedBrief && (
            <div className="bg-dark-900 border border-brand-500/30 p-4 rounded-xl space-y-3 text-xs animate-fade-in">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="font-bold text-brand-400 uppercase tracking-wide">
                  {generatedBrief.angle_name}
                </span>
                <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                  {(generatedBrief.brand_safety_score * 100).toFixed(1)}% Brand Safe
                </span>
              </div>

              <div>
                <strong className="text-slate-300 block mb-1">Recommended Opening Hooks:</strong>
                <ul className="list-disc list-inside text-slate-400 space-y-1">
                  {generatedBrief.suggested_hooks?.map((h: string, idx: number) => (
                    <li key={idx} className="leading-relaxed">{h}</li>
                  ))}
                </ul>
              </div>

              <div>
                <strong className="text-slate-300 block mb-1">High-CTR Headlines:</strong>
                <ul className="list-disc list-inside text-slate-400 space-y-1">
                  {generatedBrief.suggested_headlines?.map((h: string, idx: number) => (
                    <li key={idx} className="leading-relaxed">{h}</li>
                  ))}
                </ul>
              </div>

              <div>
                <strong className="text-slate-300 block mb-1">Body Copy Concept:</strong>
                <p className="text-slate-300 italic bg-dark-850 p-2.5 rounded-lg border border-white/5">
                  "{generatedBrief.suggested_body_copy?.[0]}"
                </p>
              </div>

              <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-white/5">
                <span>Format: <strong className="text-slate-200">{generatedBrief.format_recommendation}</strong></span>
                <span>CTA: <strong className="text-emerald-400">{generatedBrief.suggested_cta}</strong></span>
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
              className="w-full bg-dark-800 hover:bg-dark-700 text-slate-200 border border-white/10 font-bold py-2.5 rounded-xl text-xs transition cursor-pointer"
            >
              {isAuditing ? "Auditing Copy Compliance..." : "Audit Copy Compliance"}
            </button>
          </div>

          {auditResult && (
            <div
              className={`p-4 rounded-xl border space-y-3 text-xs animate-fade-in ${
                auditResult.is_approved
                  ? "bg-emerald-500/10 border-emerald-500/30"
                  : "bg-rose-500/10 border-rose-500/30"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`font-bold flex items-center space-x-1.5 ${
                    auditResult.is_approved ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {auditResult.is_approved ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>APPROVED (COMPLIANT)</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4" />
                      <span>FLAGGED REGULATORY RISK</span>
                    </>
                  )}
                </span>
                <span className="font-bold text-white bg-dark-900 px-2.5 py-1 rounded-lg border border-white/10">
                  Score: {(auditResult.safety_score * 100).toFixed(1)}%
                </span>
              </div>

              {/* Granular Audit Dimensions */}
              {auditResult.audit_dimensions && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] pt-1">
                  <div className="bg-dark-900/80 p-2 rounded-lg border border-white/5">
                    <span className="text-slate-500 block">Claim Risk Index</span>
                    <strong className={auditResult.audit_dimensions.claim_risk_index > 30 ? "text-rose-400" : "text-emerald-400"}>
                      {auditResult.audit_dimensions.claim_risk_index}/100
                    </strong>
                  </div>
                  <div className="bg-dark-900/80 p-2 rounded-lg border border-white/5">
                    <span className="text-slate-500 block">Policy Alignment</span>
                    <strong className="text-slate-200">
                      {auditResult.audit_dimensions.policy_alignment_percent}%
                    </strong>
                  </div>
                  <div className="bg-dark-900/80 p-2 rounded-lg border border-white/5">
                    <span className="text-slate-500 block">Regulatory Score</span>
                    <strong className="text-slate-200">
                      {auditResult.audit_dimensions.regulatory_compliance_score}%
                    </strong>
                  </div>
                  <div className="bg-dark-900/80 p-2 rounded-lg border border-white/5">
                    <span className="text-slate-500 block">Clarity Rating</span>
                    <strong className="text-slate-200">
                      {auditResult.audit_dimensions.clarity_rating}%
                    </strong>
                  </div>
                </div>
              )}

              {auditResult.issues_found && auditResult.issues_found.length > 0 ? (
                <div>
                  <strong className="text-rose-300 block mb-1">Violations Identified:</strong>
                  <ul className="list-disc list-inside text-slate-300 space-y-0.5">
                    {auditResult.issues_found.map((iss: string, idx: number) => (
                      <li key={idx}>{iss}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="text-slate-300">
                  Zero policy violations or prohibited guarantee claims detected across Meta, Google, and TikTok rules.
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
                    {isApproved ? `BRAND SAFE (${(creative.brand_safety_score * 100).toFixed(1)}%)` : `FLAGGED (${(creative.brand_safety_score * 100).toFixed(1)}%)`}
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
