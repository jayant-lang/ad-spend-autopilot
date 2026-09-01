import React from "react";
import { Bot, Cpu, Shield, Zap, KeyRound } from "lucide-react";
import { UserProfile } from "@/lib/api";

interface NavbarProps {
  user: UserProfile | null;
  activeRole: string;
  onRoleChange: (role: string) => void;
  rocketrideStatus: "connected" | "disconnected" | "local_bridge";
  onOpenModelHub?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activeRole,
  onRoleChange,
  onOpenModelHub,
}) => {
  return (
    <header className="h-16 border-b border-white/10 bg-dark-900/90 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between sticky top-0 z-40 gap-4">
      {/* Brand Title */}
      <div className="flex items-center space-x-3 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-cyan p-0.5 shadow-glow shrink-0">
          <div className="w-full h-full bg-dark-900 rounded-[10px] flex items-center justify-center">
            <Bot className="w-5 h-5 text-brand-500" />
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-sm sm:text-base tracking-tight text-white whitespace-nowrap">
              AD SPEND AUTOPILOT
            </span>
            <span className="bg-brand-500/20 text-brand-400 text-[10px] font-semibold px-2 py-0.5 rounded border border-brand-500/30 whitespace-nowrap hidden sm:inline-block">
              RocketRide Core
            </span>
          </div>
          <p className="text-[11px] text-slate-400 hidden xl:block truncate">
            Autonomous Performance Marketing &bull; Multi-Model Zero-Key Local AI
          </p>
        </div>
      </div>

      {/* Center Engine Indicators & Multi-Model Hub Button */}
      <div className="hidden md:flex items-center space-x-3 shrink-0">
        <button
          onClick={onOpenModelHub}
          className="flex items-center space-x-2 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 hover:from-indigo-500/30 hover:to-purple-500/30 px-3 py-1.5 rounded-xl border border-indigo-500/30 text-xs text-white transition active:scale-95 cursor-pointer shadow-glow"
        >
          <Cpu className="w-4 h-4 text-indigo-400" />
          <span className="whitespace-nowrap font-medium">AI Multi-Model Hub</span>
          <span className="flex items-center space-x-1 text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-bold border border-emerald-500/30">
            <KeyRound className="w-2.5 h-2.5 text-emerald-400" />
            <span>Zero Keys</span>
          </span>
        </button>

        <div className="hidden lg:flex items-center space-x-2 bg-dark-800/80 px-3 py-1.5 rounded-xl border border-white/5 text-xs text-slate-300">
          <Zap className="w-3.5 h-3.5 text-accent-cyan" />
          <span className="text-slate-400">Engine:</span>
          <span className="font-semibold text-accent-cyan">DAP Protocol</span>
        </div>
      </div>

      {/* User & Role Switcher */}
      <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
        {/* Role Select Pill */}
        <div className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border text-xs transition-all ${
          activeRole === "VIEWER"
            ? "bg-amber-500/10 border-amber-500/40 text-amber-300"
            : activeRole === "ANALYST"
            ? "bg-indigo-500/10 border-indigo-500/40 text-indigo-300"
            : activeRole === "MARKETING_MANAGER"
            ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
            : "bg-brand-500/10 border-brand-500/40 text-brand-300"
        }`}>
          <Shield className="w-3.5 h-3.5 shrink-0" />
          <select
            value={activeRole}
            onChange={(e) => onRoleChange(e.target.value)}
            className="bg-transparent text-white font-bold focus:outline-none cursor-pointer pr-1"
          >
            <option value="OWNER" className="bg-dark-900 text-white">Owner</option>
            <option value="MARKETING_MANAGER" className="bg-dark-900 text-white">Manager</option>
            <option value="ANALYST" className="bg-dark-900 text-white">Analyst</option>
            <option value="VIEWER" className="bg-dark-900 text-white">Viewer</option>
          </select>
        </div>

        {/* User Badge */}
        <div className="flex items-center space-x-2 pl-2 border-l border-white/10">
          <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 ${
            activeRole === "VIEWER"
              ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
              : activeRole === "ANALYST"
              ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"
              : activeRole === "MARKETING_MANAGER"
              ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
              : "bg-brand-600/20 border-brand-500/50 text-brand-300"
          }`}>
            {user?.full_name?.charAt(0) || "A"}
          </div>
          <div className="hidden md:block text-left max-w-[130px]">
            <p className="text-xs font-semibold text-slate-200 truncate">{user?.full_name || "Alex Mercer"}</p>
            <p className="text-[10px] text-slate-400 font-mono truncate">{user?.email || "admin@adspendautopilot.io"}</p>
          </div>
        </div>
      </div>
    </header>
  );
};
