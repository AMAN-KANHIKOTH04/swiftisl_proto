import React from 'react';
import { Cpu, Zap, Volume2, VolumeX, ShieldCheck, Activity } from 'lucide-react';

interface HeaderProps {
  npuActive: boolean;
  setNpuActive: (val: boolean | ((prev: boolean) => boolean)) => void;
  muted: boolean;
  setMuted: (val: boolean | ((prev: boolean) => boolean)) => void;
  fps: number;
}

const Header: React.FC<HeaderProps> = ({
  npuActive,
  setNpuActive,
  muted,
  setMuted,
  fps
}) => {
  return (
    <header className="w-full bg-slate-950/80 border-b border-white/10 backdrop-blur-md px-4 py-3 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand & Logo */}
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-indigo-600 p-[2px] shadow-lg shadow-cyan-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Zap className="w-5 h-5 text-cyan-400 fill-cyan-400/20 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-cyan-400 bg-clip-text text-transparent">
                SwiftSign <span className="text-xs font-mono font-normal text-cyan-400 border border-cyan-500/30 px-1.5 py-0.5 rounded ml-1 bg-cyan-950/50">v2.0 AI</span>
              </h1>
            </div>
            <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
              Real-Time Neural Sign Language Translator & Telemetry Suite
            </p>
          </div>
        </div>

        {/* Status Indicators & Controls */}
        <div className="flex items-center space-x-3">
          
          {/* FPS Badge */}
          <div className="hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-900/80 border border-white/10 text-xs font-mono">
            <Activity className="w-3.5 h-3.5 text-cyan-400 animate-spin-slow" />
            <span className="text-slate-400">FPS:</span>
            <span className={`font-bold ${fps > 24 ? 'text-emerald-400' : fps > 15 ? 'text-amber-400' : 'text-rose-400'}`}>
              {fps}
            </span>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={() => setMuted(prev => !prev)}
            className={`p-2 rounded-lg border transition-all text-xs flex items-center space-x-1.5 ${
              muted 
                ? 'bg-slate-900 border-white/10 text-slate-400 hover:text-white' 
                : 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.2)]'
            }`}
            title={muted ? "Unmute Speech & Cues" : "Mute Sound"}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span className="hidden lg:inline text-[11px] font-semibold">{muted ? "Muted" : "Voice On"}</span>
          </button>

          {/* Hardware NPU Switch */}
          <button
            onClick={() => setNpuActive(prev => !prev)}
            className={`relative flex items-center space-x-2 px-3 py-1.5 rounded-lg border transition-all text-xs font-semibold ${
              npuActive
                ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 border-amber-500/50 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.25)]'
                : 'bg-slate-900/80 border-white/10 text-slate-300 hover:border-white/20'
            }`}
          >
            <Cpu className={`w-4 h-4 ${npuActive ? 'text-amber-400 animate-pulse' : 'text-slate-400'}`} />
            <span className="hidden sm:inline">{npuActive ? "NPU Acceleration" : "GPU Engine"}</span>
            <span className={`w-2 h-2 rounded-full ${npuActive ? 'bg-amber-400 shadow-[0_0_8px_#f59e0b]' : 'bg-slate-600'}`} />
          </button>

          {/* Engine Status Pill */}
          <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-950/50 border border-emerald-500/40 text-emerald-400 text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Active</span>
          </div>

        </div>

      </div>
    </header>
  );
};

export default Header;
