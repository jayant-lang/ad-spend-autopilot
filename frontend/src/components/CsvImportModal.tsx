import React, { useState } from "react";
import { X, Upload, CheckCircle2, AlertTriangle, FileText } from "lucide-react";
import { getAuthToken } from "@/lib/api";

interface CsvImportModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export const CsvImportModal: React.FC<CsvImportModalProps> = ({ onClose, onSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sampleCsvContent = `name,platform,daily_budget,target_cpa,target_roas,objective,currency
Prospecting Broad Lookalike Batch 1,meta,2500,450,3.2,CONVERSIONS,INR
Search High Intent Exact Match,google,4000,520,2.8,CONVERSIONS,INR
TikTok Viral Trend Scale Adset,tiktok,2000,280,4.1,CONVERSIONS,INR`;

  const handleDownloadSample = () => {
    const blob = new Blob([sampleCsvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_campaigns_import.csv";
    a.click();
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    setErrorMsg(null);

    const formData = new FormData();
    formData.append("file", file);

    const token = getAuthToken();

    try {
      const res = await fetch("/api/v1/campaigns/import", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Import failed" }));
        throw new Error(err.detail || "Import failed");
      }

      const data = await res.json();
      setResult(data);
      onSuccess();
    } catch (e: any) {
      setErrorMsg(e.message || "Failed to import CSV batch.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-dark-850 border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-6">
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div className="flex items-center space-x-2">
            <Upload className="w-5 h-5 text-brand-400" />
            <div>
              <h3 className="text-lg font-bold text-white">Import Campaigns CSV</h3>
              <p className="text-xs text-slate-400">
                RocketRide <code className="text-brand-300">campaign_ingestion.pipe</code> pipeline
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drag & Drop File Input */}
        <div className="space-y-3">
          <div className="border-2 border-dashed border-white/15 hover:border-brand-500/50 bg-dark-900/60 rounded-xl p-6 text-center space-y-2 cursor-pointer transition">
            <FileText className="w-8 h-8 text-brand-400 mx-auto" />
            <div className="text-xs text-slate-300">
              {file ? (
                <span className="font-bold text-emerald-400">{file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
              ) : (
                <span>Click or drag and drop your advertising CSV file here</span>
              )}
            </div>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-400 file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-600 file:text-white hover:file:bg-brand-500 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <span>Requires: name, platform, daily_budget</span>
            <button
              onClick={handleDownloadSample}
              className="text-brand-400 hover:text-brand-300 font-semibold cursor-pointer"
            >
              Download Sample CSV
            </button>
          </div>
        </div>

        {result && (
          <div className="bg-emerald-500/15 border border-emerald-500/30 p-4 rounded-xl text-xs space-y-1">
            <div className="flex items-center space-x-1.5 font-bold text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Import Completed Successfully!</span>
            </div>
            <p className="text-slate-300">
              Imported <strong>{result.imported_records}</strong> campaigns through RocketRide task{" "}
              <span className="font-mono text-[10px]">{result.pipeline_task_token}</span>.
            </p>
          </div>
        )}

        {errorMsg && (
          <div className="bg-rose-500/15 border border-rose-500/30 p-4 rounded-xl text-xs space-y-1 text-rose-300">
            <div className="flex items-center space-x-1.5 font-bold">
              <AlertTriangle className="w-4 h-4" />
              <span>Validation / Import Error</span>
            </div>
            <p>{errorMsg}</p>
          </div>
        )}

        <div className="flex items-center justify-end space-x-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-dark-800 text-slate-300 border border-white/10 hover:bg-white/5 cursor-pointer"
          >
            {result ? "Done" : "Cancel"}
          </button>

          {!result && (
            <button
              onClick={handleUpload}
              disabled={!file || isUploading}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white shadow-glow transition cursor-pointer"
            >
              {isUploading ? "Ingesting via RocketRide..." : "Upload & Ingest Batch"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
