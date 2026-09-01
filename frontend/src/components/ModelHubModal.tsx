import React, { useEffect, useState } from "react";
import {
  Cpu,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  X,
  Shield,
  Zap,
  Sparkles,
  Layers,
  Server,
  KeyRound,
} from "lucide-react";
import { api } from "@/lib/api";

interface ModelHubModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ModelHubModal: React.FC<ModelHubModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [modelConfig, setModelConfig] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const fetchOverview = async () => {
    setIsLoading(true);
    try {
      const data = await api.getModelsOverview();
      setModelConfig(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchOverview();
    }
  }, [isOpen]);

  const handleTestConnection = async () => {
    setIsTesting(true);
    try {
      const res = await api.testModelConnection();
      setTestResult(res);
      await fetchOverview();
    } catch (e) {
      console.error(e);
      setTestResult({
        online: false,
        message: "Failed to reach local Ollama daemon. Local heuristics remain active.",
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleModelChange = async (agentId: string, modelId: string) => {
    try {
      const res = await api.selectAgentModel(agentId, modelId);
      setModelConfig(res.overview);
      setSaveSuccess(`Updated model for ${agentId} to ${modelId}`);
      setTimeout(() => setSaveSuccess(null), 3500);
    } catch (e: any) {
      alert(`Error updating model: ${e.message}`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-dark-900 border border-white/15 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between sticky top-0 bg-dark-900/95 backdrop-blur z-10">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-glow">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-bold text-white tracking-tight">
                  Multi-Model AI Hub &amp; Local Runtime
                </h2>
                <span className="flex items-center space-x-1 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  <KeyRound className="w-3 h-3 text-emerald-400" />
                  <span>ZERO API KEY REQUIRED</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Local Ollama model discovery, agent-specific model routing, and RocketRide default DAP execution.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-white/5 hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6">
          {/* Top Banner: Zero-Key & RocketRide Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-dark-850 border border-emerald-500/30 p-4 rounded-2xl flex items-start space-x-3">
              <Shield className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <strong className="text-emerald-300 block font-semibold">100% Local &amp; Private</strong>
                <p className="text-slate-400 mt-0.5">
                  Operates entirely on local hardware via Ollama or in-memory heuristics. No external API keys needed.
                </p>
              </div>
            </div>

            <div className="bg-dark-850 border border-brand-500/30 p-4 rounded-2xl flex items-start space-x-3">
              <Zap className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <strong className="text-brand-300 block font-semibold">RocketRide Default Core</strong>
                <p className="text-slate-400 mt-0.5">
                  All agent tasks run via RocketRide DAP pipeline files with real-time lane tracking &amp; traces.
                </p>
              </div>
            </div>

            <div className="bg-dark-850 border border-purple-500/30 p-4 rounded-2xl flex items-start space-x-3">
              <Layers className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <strong className="text-purple-300 block font-semibold">Multi-Model Routing</strong>
                <p className="text-slate-400 mt-0.5">
                  Assign specialized open-weight models (Llama 3.2, Mistral, Qwen, Phi-3, Gemma) per agent.
                </p>
              </div>
            </div>
          </div>

          {/* Connection Probe Status Bar */}
          <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-white/10">
            <div className="flex items-center space-x-3">
              <Server className="w-5 h-5 text-slate-400" />
              <div className="text-xs">
                <div className="flex items-center space-x-2">
                  <span className="text-slate-400">Ollama Runtime URL:</span>
                  <code className="text-slate-200 bg-dark-900 px-2 py-0.5 rounded border border-white/10 font-mono">
                    {modelConfig?.ollama_base_url || "http://localhost:11434"}
                  </code>
                  <span
                    className={`flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      modelConfig?.ollama_online
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    }`}
                  >
                    {modelConfig?.ollama_online ? (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>Ollama Daemon Active</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3 h-3 text-amber-400" />
                        <span>Heuristic Mode (Zero-Key Standby)</span>
                      </>
                    )}
                  </span>
                </div>
                {testResult && (
                  <p className="text-slate-400 mt-1 text-[11px]">{testResult.message}</p>
                )}
              </div>
            </div>

            <button
              onClick={handleTestConnection}
              disabled={isTesting}
              className="flex items-center space-x-2 bg-dark-800 hover:bg-dark-700 border border-white/10 text-white text-xs font-semibold px-4 py-2 rounded-xl transition cursor-pointer shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? "animate-spin" : ""}`} />
              <span>{isTesting ? "Testing Ping..." : "Probe Ollama Runtime"}</span>
            </button>
          </div>

          {/* Success Toast Notification */}
          {saveSuccess && (
            <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs flex items-center space-x-2 animate-fade-in">
              <CheckCircle2 className="w-4 h-4" />
              <span>{saveSuccess}</span>
            </div>
          )}

          {/* Agent-to-Model Assignment Matrix */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-brand-400" />
              <span>Specialist Agent Model Assignments</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {modelConfig?.agent_assignments?.map((assignment: any) => (
                <div
                  key={assignment.agent_id}
                  className="glass-card p-4 rounded-2xl border border-white/10 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-white">{assignment.agent_name}</h4>
                      <span className="text-[10px] text-slate-400 font-mono">
                        ID: {assignment.agent_id}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded">
                      {assignment.provider === "local_heuristic" ? "Zero-Key Math Engine" : "Local LLM"}
                    </span>
                  </div>

                  <div className="text-xs">
                    <label className="text-slate-400 block mb-1 font-medium text-[11px]">
                      Selected Model:
                    </label>
                    <select
                      value={assignment.current_model}
                      onChange={(e) => handleModelChange(assignment.agent_id, e.target.value)}
                      className="w-full bg-dark-850 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-brand-500 cursor-pointer text-xs"
                    >
                      {modelConfig?.available_models?.map((m: any) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.provider === "ollama_local" ? "Ollama" : "Zero-Key Engine"})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="text-[10px] text-slate-500 flex items-center justify-between pt-1 border-t border-white/5">
                    <span>Fallback: {assignment.fallback_model}</span>
                    <span className="text-emerald-400 font-semibold">&bull; API Key: None Needed</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Model Catalog Table */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-purple-400" />
              <span>Supported Open-Weight Models (Local / Zero Key)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {modelConfig?.available_models?.map((m: any) => (
                <div
                  key={m.id}
                  className="bg-dark-850 p-3.5 rounded-xl border border-white/5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-slate-200">{m.name}</strong>
                    <span className="text-[10px] font-mono bg-white/5 px-2 py-0.5 rounded text-slate-400">
                      {m.size_param || "Standard"}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{m.description}</p>
                  <div className="flex items-center space-x-2 text-[10px] text-slate-500 font-mono pt-1">
                    <span>ID: {m.id}</span>
                    <span>&bull;</span>
                    <span className="text-emerald-400">Zero Keys Required</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-white/10 flex items-center justify-between bg-dark-900 text-xs text-slate-400">
          <span>All models execute locally with zero external API dependencies.</span>
          <button
            onClick={onClose}
            className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-5 py-2 rounded-xl transition cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
