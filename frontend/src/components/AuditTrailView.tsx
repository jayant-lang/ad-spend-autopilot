import React, { useState } from "react";
import { Search } from "lucide-react";
import { AuditLogItem } from "@/lib/api";

interface AuditTrailViewProps {
  logs: AuditLogItem[];
}

export const AuditTrailView: React.FC<AuditTrailViewProps> = ({ logs }) => {
  const [search, setSearch] = useState("");
  const [resourceFilter, setResourceFilter] = useState("ALL");

  const filtered = logs.filter((log) => {
    const matchesSearch =
      log.action_type.toLowerCase().includes(search.toLowerCase()) ||
      log.actor_email.toLowerCase().includes(search.toLowerCase()) ||
      log.reason.toLowerCase().includes(search.toLowerCase());
    const matchesResource = resourceFilter === "ALL" || log.resource_type === resourceFilter.toLowerCase();
    return matchesSearch && matchesResource;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center space-x-2">
            <span>Immutable Governance &amp; Audit Trail</span>
            <span className="text-xs bg-brand-500/20 text-brand-400 font-bold px-2.5 py-0.5 rounded-full border border-brand-500/30">
              {logs.length} Recorded Events
            </span>
          </h1>
          <p className="text-sm text-slate-400">
            Cryptographically signed event ledger recording every automated budget tweak, approval decision, and kill switch engagement.
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search audit trail by actor, action type, or reason..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-dark-850/90 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        <select
          value={resourceFilter}
          onChange={(e) => setResourceFilter(e.target.value)}
          className="bg-dark-850 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none cursor-pointer"
        >
          <option value="ALL">All Resource Types</option>
          <option value="CAMPAIGN">Campaign</option>
          <option value="APPROVAL">Approval</option>
          <option value="KILL_SWITCH">Kill Switch</option>
          <option value="RULE">Rule</option>
        </select>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-white/10">
        <div className="overflow-x-auto max-h-[560px] overflow-y-auto custom-scrollbar">
          <table className="w-full text-left text-xs">
            <thead className="bg-dark-850/95 text-slate-400 font-semibold border-b border-white/10 uppercase tracking-wider text-[11px] sticky top-0 z-10 backdrop-blur">
              <tr>
                <th className="px-5 py-3.5">Timestamp</th>
                <th className="px-4 py-3.5">Action Type</th>
                <th className="px-4 py-3.5">Actor</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Resource</th>
                <th className="px-5 py-3.5">Reason &amp; Context</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5 text-slate-300">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-500">
                    No audit records matching search criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-slate-400 text-[11px] whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="font-bold text-white uppercase text-[11px] bg-dark-800 px-2 py-1 rounded border border-white/5">
                        {log.action_type}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 font-medium text-slate-200">{log.actor_email}</td>

                    <td className="px-4 py-3.5">
                      <span className="text-[10px] font-bold text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded">
                        {log.actor_role}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 capitalize text-slate-400">
                      {log.resource_type}
                      {log.resource_id && (
                        <span className="text-[10px] font-mono text-slate-500 ml-1">
                          ({log.resource_id.slice(0, 8)}...)
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-slate-300 text-xs">{log.reason}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
