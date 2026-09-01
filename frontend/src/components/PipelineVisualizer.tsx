import React, { useState } from "react";
import {
  Workflow,
  Play,
  ArrowRight,
  Activity,
  ChevronDown,
  ChevronUp,
  Cpu,
  Clock,
  CheckCircle2,
  Layers,
} from "lucide-react";
import { PipelineTrace } from "@/lib/api";

interface PipelineVisualizerProps {
  traces: PipelineTrace[];
  onTriggerPipeline: (pipelineName: string) => Promise<void>;
}

const PIPELINES = [
  {
    id: "optimization.pipe",
    name: "Autonomous Optimization Loop",
    purpose: "Performance Analyst & Budget Optimizer decision cycle with policy enforcement",
    nodes: ["DataSource (Ingestion)", "Analyst Agent", "Budget Optimizer Agent", "Policy Filter", "Action Bridge"],
  },
  {
    id: "campaign_ingestion.pipe",
    name: "Batch Campaign Ingestion",
    purpose: "Continuous parsing, schema validation, and storage of multi-platform advertising metrics",
    nodes: ["CSV/API Ingest", "Validation Node", "Normalizer", "Vector Store (Memory)"],
  },
  {
    id: "anomaly_detection.pipe",
    name: "Real-Time Anomaly Sentinel",
    purpose: "Detects 10x spend surges and tracking collapse to lock runaway actions",
    nodes: ["Metric Stream", "Spike Detection Node", "Tracking Evaluator", "Alert Dispatcher"],
  },
  {
    id: "creative_intelligence.pipe",
    name: "Creative Strategy & Synthesis",
    purpose: "Identifies winning creative angles and audits ad copy for brand safety",
    nodes: ["Historical ROAS Corpus", "Creative Strategist LLM", "Brand Safety Classifier", "Brief Publisher"],
  },
  {
    id: "weekly_report.pipe",
    name: "Executive Attribution Reporting",
    purpose: "Aggregates weekly metrics and produces structured markdown reports with data separation",
    nodes: ["7D Metric Aggregator", "Reporting LLM Node", "Attribution Engine", "Export Generator"],
  },
  {
    id: "campaign_analysis.pipe",
    name: "Campaign Health Diagnostics",
    purpose: "Deep-dive diagnostic analysis evaluating conversion lag and audience fatigue",
    nodes: ["Telemetry Loader", "Diagnostic Analyst Agent", "Insight Storer"],
  },
];

export const PipelineVisualizer: React.FC<PipelineVisualizerProps> = ({
  traces,
  onTriggerPipeline,
}) => {
  const [selectedPipeline, setSelectedPipeline] = useState<string>("optimization.pipe");
  const [runningPipe, setRunningPipe] = useState<string | null>(null);
  const [expandedTraceId, setExpandedTraceId] = useState<string | null>(
    traces.length > 0 ? traces[0].id : null
  );

  const handleRun = async (pipeFile: string) => {
    setRunningPipe(pipeFile);
    try {
      await onTriggerPipeline(pipeFile);
    } catch (e) {
      console.error(e);
    } finally {
      setRunningPipe(null);
    }
  };

  const toggleTrace = (id: string) => {
    setExpandedTraceId((prev) => (prev === id ? null : id));
  };

  const activePipeConfig = PIPELINES.find((p) => p.id === selectedPipeline) || PIPELINES[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>RocketRide Pipelines &amp; Execution Traces</span>
            <span className="text-xs bg-accent-cyan/20 text-accent-cyan font-bold px-2.5 py-0.5 rounded-full border border-accent-cyan/30">
              Orchestration Engine
            </span>
          </h1>
          <p className="text-sm text-slate-400">
            Declarative <code className="text-white font-mono">.pipe</code> workflows with step-level telemetry, data lanes, and multi-agent execution.
          </p>
        </div>
      </div>

      {/* Pipelines Selector Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {PIPELINES.map((p) => {
          const isSelected = selectedPipeline === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setSelectedPipeline(p.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? "bg-brand-600/20 border-brand-500 text-white shadow-glow"
                  : "bg-dark-850/80 border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20"
              }`}
            >
              <div className="text-[11px] font-mono font-semibold truncate text-brand-400">
                {p.id}
              </div>
              <div className="text-xs font-bold mt-1 line-clamp-1 text-slate-200">{p.name}</div>
            </button>
          );
        })}
      </div>

      {/* Selected Pipeline Architecture Visualizer */}
      <div className="glass-panel p-6 rounded-2xl space-y-6 border border-white/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <Workflow className="w-5 h-5 text-accent-cyan" />
              <h3 className="text-lg font-bold text-white">{activePipeConfig.name}</h3>
              <span className="text-xs font-mono text-slate-500">({activePipeConfig.id})</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">{activePipeConfig.purpose}</p>
          </div>

          <button
            onClick={() => handleRun(activePipeConfig.id)}
            disabled={runningPipe === activePipeConfig.id}
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-glow transition active:scale-95 self-start sm:self-auto cursor-pointer"
          >
            <Play className={`w-3.5 h-3.5 ${runningPipe === activePipeConfig.id ? "animate-spin" : ""}`} />
            <span>
              {runningPipe === activePipeConfig.id ? "Executing Pipeline..." : "Trigger Pipeline"}
            </span>
          </button>
        </div>

        {/* Node Flow Diagram */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
            <Layers className="w-3.5 h-3.5 text-accent-cyan" />
            <span>DAG Component Topology</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {activePipeConfig.nodes.map((nodeName, idx) => (
              <React.Fragment key={idx}>
                <div className="bg-dark-800/90 border border-white/10 px-4 py-3 rounded-xl shadow-sm space-y-1">
                  <div className="flex items-center space-x-1.5 text-[10px] text-accent-cyan font-bold uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan"></span>
                    <span>Node #{idx + 1}</span>
                  </div>
                  <div className="text-xs font-bold text-white">{nodeName}</div>
                </div>

                {idx < activePipeConfig.nodes.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-slate-500 shrink-0" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Execution Traces Stream */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Recent Pipeline Execution Traces ({traces.length})</span>
          </h3>
          <span className="text-xs text-slate-400 font-mono">DAP Telemetry Protocol</span>
        </div>

        {/* Scrollable Container */}
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
          {traces.length === 0 ? (
            <div className="glass-panel p-8 rounded-2xl text-center text-slate-500 text-xs">
              No recent pipeline traces recorded. Run an optimization or ingestion cycle to generate telemetry.
            </div>
          ) : (
            traces.map((t) => {
              const isExpanded = expandedTraceId === t.id;
              const events = t.trace_data?.events || [];

              return (
                <div
                  key={t.id}
                  className="glass-card rounded-xl border border-white/10 overflow-hidden transition-all"
                >
                  <div
                    onClick={() => toggleTrace(t.id)}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:bg-white/[0.03] transition-colors text-xs"
                  >
                    <div className="flex items-center space-x-2.5">
                      <span className="bg-brand-500/15 text-brand-300 font-mono font-bold px-2 py-0.5 rounded border border-brand-500/30">
                        {t.pipeline_name}
                      </span>
                      <span className="text-slate-400 font-mono text-[11px]">{t.task_token}</span>
                      <span className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold px-2 py-0.5 rounded text-[10px] flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{t.status}</span>
                      </span>
                    </div>

                    <div className="flex items-center space-x-4 text-slate-300">
                      <span className="flex items-center space-x-1 text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <span>{t.duration_ms}ms</span>
                      </span>

                      <span className="flex items-center space-x-1 text-slate-400">
                        <Cpu className="w-3.5 h-3.5 text-slate-500" />
                        <span>{events.length > 0 ? `${events.length} steps` : "Local LLM"}</span>
                      </span>

                      <span className="text-slate-400 text-[11px]">
                        Cost: <strong className="text-emerald-400">$0.00 (Local)</strong>
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTrace(t.id);
                        }}
                        className="text-slate-400 hover:text-white p-1"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Event Log */}
                  {isExpanded && events.length > 0 && (
                    <div className="bg-dark-900/95 border-t border-white/5 p-3.5 space-y-1.5 font-mono text-[11px]">
                      <div className="text-[10px] uppercase font-bold text-slate-400 mb-2 tracking-wider">
                        Component Execution Events &amp; Data Lane IO
                      </div>
                      <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                        {events.map((ev: any, i: number) => {
                          const opName = (ev.op || ev.event_type || ev.event || "STEP").toUpperCase();
                          const compName = ev.component || ev.node_id || ev.pipeline || "Node";
                          const provider = ev.provider ? `• provider: ${ev.provider}` : "";
                          const timeStr = ev.timestamp ? new Date(ev.timestamp).toLocaleTimeString() : "";

                          return (
                            <div
                              key={i}
                              className="flex items-center justify-between py-1 px-2 rounded bg-white/[0.02] border border-white/5"
                            >
                              <div className="flex items-center space-x-2 truncate">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                                    opName === "BEGIN" || opName === "ENTER"
                                      ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                      : opName === "LEAVE" || opName === "END"
                                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                                      : "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                                  }`}
                                >
                                  {opName}
                                </span>
                                <span className="text-slate-200 font-semibold truncate">{compName}</span>
                                {provider && (
                                  <span className="text-slate-500 text-[10px] hidden md:inline">{provider}</span>
                                )}
                              </div>
                              <span className="text-slate-400 text-[10px] shrink-0 font-mono ml-2">
                                {timeStr}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
