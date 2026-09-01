import React from "react";
import {
  LayoutDashboard,
  CheckCircle2,
  Sparkles,
  Layers,
  Palette,
  Sliders,
  Workflow,
  FileText,
  Brain,
  History,
  ShieldAlert,
} from "lucide-react";

export type NavTab =
  | "overview"
  | "approvals"
  | "recommendations"
  | "campaigns"
  | "creatives"
  | "rules"
  | "pipelines"
  | "reports"
  | "memory"
  | "audit"
  | "killswitch";

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  pendingApprovalsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  pendingApprovalsCount,
}) => {
  const navItems = [
    { id: "overview", label: "Executive Overview", icon: LayoutDashboard },
    {
      id: "approvals",
      label: "Approval Center",
      icon: CheckCircle2,
      badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
      badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    },
    { id: "recommendations", label: "AI Recommendations", icon: Sparkles },
    { id: "campaigns", label: "Campaigns Directory", icon: Layers },
    { id: "creatives", label: "Creative Intelligence", icon: Palette },
    { id: "rules", label: "Policy Guardrails", icon: Sliders },
    { id: "pipelines", label: "RocketRide Pipelines", icon: Workflow },
    { id: "reports", label: "Attribution Reports", icon: FileText },
    { id: "memory", label: "Campaign Memory", icon: Brain },
    { id: "audit", label: "Immutable Audit Log", icon: History },
    { id: "killswitch", label: "Emergency Kill Switch", icon: ShieldAlert },
  ];

  return (
    <aside className="w-64 border-r border-white/10 bg-dark-900/60 p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
          Platform Operations
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id as NavTab)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                isActive
                  ? "bg-brand-600/20 text-brand-400 border border-brand-500/30 shadow-glow"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`w-4 h-4 ${isActive ? "text-brand-400" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </div>

              {item.badge !== undefined && (
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${item.badgeColor}`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Buildathon Footer Badge */}
      <div className="bg-dark-800/80 border border-white/5 rounded-xl p-3 text-xs text-slate-400">
        <p className="font-semibold text-slate-300">RocketRide Buildathon</p>
        <p className="text-[11px] text-slate-500 mt-0.5">Autonomous Agent Core Engine</p>
        <div className="mt-2 flex items-center space-x-1.5 text-[10px] text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          <span>Deterministic Guardrails Active</span>
        </div>
      </div>
    </aside>
  );
};
