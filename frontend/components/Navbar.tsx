import React from "react";
import { Bot, Cpu, User as UserIcon, Shield, Zap } from "lucide-react";
import { UserProfile } from "@/lib/api";

interface NavbarProps {
  user: UserProfile | null;
  activeRole: string;
  onRoleChange: (role: string) => void;
  rocketrideStatus: "connected" | "disconnected" | "local_bridge";
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activeRole,
  onRoleChange,
  rocketrideStatus,
}) => {
  return (
    <header className="h-16 border-b border-white/10 bg-dark-900/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
      {/* Brand Title */}
      <div className="flex items-center space-x-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-cyan p-0.5 shadow-glow">
          <div className="w-full h-full bg-dark-900 rounded-[10px] flex items-center justify-center">
            <Bot className="w-5 h-5 text-brand-500" />
          </div>
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-bold text-base tracking-tight text-white">AD SPEND AUTOPILOT</span>
            <span className="bg-brand-500/20 text-brand-400 text-[10px] font-semibold px-2 py-0.5 rounded border border-brand-500/30">
              SaaS v1.0
            </span>
          </div>
          <p className="text-[11px] text-slate-400 hidden sm:block">
            Autonomous Performance Marketing Operations &bull; RocketRide Orchestrated
          </p>
        </div>
      </div>

      {/* Center Engine Indicator */}
      <div className="hidden lg:flex items-center space-x-4">
        <div className="flex items-center space-x-2 bg-dark-800/80 px-3 py-1.5 rounded-lg border border-white/5 text-xs text-slate-300">
          <Cpu className="w-4 h-4 text-accent-cyan" />
          <span>RocketRide Core:</span>
          <span className="font-semibold text-accent-cyan capitalize">DAP Bridge Active</span>
        </div>

        <div className="flex items-center space-x-2 bg-dark-800/80 px-3 py-1.5 rounded-lg border border-white/5 text-xs text-slate-300">
          <Zap className="w-4 h-4 text-emerald-400" />
          <span>Local LLM:</span>
          <span className="font-semibold text-emerald-400">Ollama (Llama 3.2)</span>
        </div>
      </div>

      {/* User & Role Switcher */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2 bg-dark-800 px-3 py-1 rounded-lg border border-white/10 text-xs">
          <Shield className="w-3.5 h-3.5 text-brand-400" />
          <span className="text-slate-400">Role:</span>
          <select
            value={activeRole}
            onChange={(e) => onRoleChange(e.target.value)}
            className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
          >
            <option value="OWNER" className="bg-dark-800 text-white">Owner (Full Admin)</option>
            <option value="MARKETING_MANAGER" className="bg-dark-800 text-white">Marketing Manager</option>
            <option value="ANALYST" className="bg-dark-800 text-white">Growth Analyst</option>
            <option value="VIEWER" className="bg-dark-800 text-white">Viewer (Read-Only)</option>
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-full bg-brand-600/20 border border-brand-500/40 flex items-center justify-center text-brand-300 font-semibold text-xs">
            {user?.full_name?.charAt(0) || "A"}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-semibold text-slate-200">{user?.full_name || "Alex Mercer"}</p>
            <p className="text-[10px] text-slate-400">{user?.email || "admin@adspendautopilot.io"}</p>
          </div>
        </div>
      </div>
    </header>
  );
};
