import React, { useState } from "react";
import {
  Workflow,
  Play,
  CheckCircle2,
  Clock,
  Cpu,
  Layers,
  Sparkles,
  ArrowRight,
  Activity,
} from "lucide-react";
import { PipelineTrace, api } from "@/lib/api";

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
            Real-time pipeline orchestration using official RocketRide <code className="text-white">.pipe</code> definitions and DAP telemetry.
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
              className={`p-3 rounded-xl border text-left transition-all ${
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
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-glow transition active:scale-95 self-start sm:self-auto"
          >
            <Play className={`w-3.5 h-3.5 ${runningPipe === activePipeConfig.id ? "animate-spin" : ""}`} />
            <span>
              {runningPipe === activePipeConfig.id ? "Executing via DAP..." : "Trigger Pipeline"}
            </span>
          </button>
        </div>

        {/* Node Flow Diagram */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            DAG Component Topology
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
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>Recent Pipeline Execution Traces ({traces.length})</span>
          </h3>
          <span className="text-xs text-slate-500">Live DAP Wire Protocol Traces</span>
        </div>

        <div className="space-y-3">
          {traces.length === 0 ? (
            <div className="glass-panel p-8 rounded-2xl text-center text-slate-500 text-xs">
              No recent pipeline traces recorded. Run an optimization or ingestion cycle to generate telemetry.
            </div>
          ) : (
            traces.map((t) => (
              <div
                key={t.id}
                className="glass-card p-4 rounded-xl border border-white/10 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="bg-brand-500/10 text-brand-400 font-mono font-bold px-2 py-0.5 rounded">
                      {t.pipeline_name}
                    </span>
                    <span className="text-slate-500 font-mono text-[11px]">{t.task_token}</span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="text-slate-400">
                      Duration: <strong>{t.duration_ms}ms</strong>
                    </span>
                    <span className="text-slate-400">
                      LLM Calls: <strong>{t.llm_calls_count}</strong>
                    </span>
                    <span className="text-slate-400">
                      Est. Cost: <strong>${t.estimated_cost_usd.toFixed(4)}</strong>
                    </span>
                    <span className="bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded text-[10px]">
                      {t.status}
                    </span>
                  </div>
                </div>

                {t.trace_data && t.trace_data.events && (
                  <div className="bg-dark-900/90 border border-white/5 p-3 rounded-lg text-[11px] font-mono text-slate-400 max-h-32 overflow-y-auto space-y-1">
                    {t.trace_data.events.map((ev: any, i: number) => (
                      <div key={i} className="flex items-center justify-between">
                        <span className="text-slate-300">&bull; {ev.event_type || ev.event}: {ev.node_id || ev.pipeline}</span>
                        <span className="text-slate-500">{ev.timestamp}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
