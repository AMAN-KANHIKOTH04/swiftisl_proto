import React from 'react';
import { Activity, Cpu, HardDrive, Wifi, BarChart3, CheckCircle2 } from 'lucide-react';
import { TelemetryMetrics } from '../types';

interface TelemetryDashboardProps {
  metrics: TelemetryMetrics;
  npuActive: boolean;
}

const TelemetryDashboard: React.FC<TelemetryDashboardProps> = ({ metrics, npuActive }) => {
  const fpsColor = metrics.fps >= 25 ? 'text-emerald-400' : metrics.fps >= 15 ? 'text-amber-400' : 'text-rose-400';
  const confidencePct = Math.round(metrics.trackingConfidence * 100);

  return (
    <div className="h-full flex flex-col space-y-4 p-2 overflow-y-auto">
      
      {/* Top Banner */}
      <div className="flex items-center justify-between bg-slate-900/80 p-3 rounded-xl border border-white/10">
        <div className="flex items-center space-x-2">
          <BarChart3 className="w-5 h-5 text-cyan-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Hardware & Neural Telemetry</h3>
            <p className="text-[11px] text-slate-400">Real-time inference speed, FPS, memory, and keypoint tracking diagnostics.</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[11px] font-mono font-bold text-cyan-300 bg-cyan-950/80 border border-cyan-500/30 px-2.5 py-1 rounded-lg">
            {metrics.activeBackend}
          </span>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        
        {/* FPS Card */}
        <div className="bg-slate-900/60 rounded-xl border border-white/10 p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>FRAME RATE</span>
            <Activity className={`w-4 h-4 ${fpsColor}`} />
          </div>
          <div className="mt-2">
            <span className={`text-2xl font-black font-mono ${fpsColor}`}>{metrics.fps}</span>
            <span className="text-xs text-slate-400 ml-1">FPS</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${metrics.fps >= 25 ? 'bg-emerald-500' : 'bg-amber-500'}`}
              style={{ width: `${Math.min(100, (metrics.fps / 60) * 100)}%` }}
            />
          </div>
        </div>

        {/* Inference Latency Card */}
        <div className="bg-slate-900/60 rounded-xl border border-white/10 p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>INFERENCE TIME</span>
            <Cpu className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black font-mono text-cyan-300">
              {metrics.inferenceTimeMs}
            </span>
            <span className="text-xs text-slate-400 ml-1">ms</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-2">
            Target: &lt;15ms ({npuActive ? 'NPU Accelerated' : 'WebGL Engine'})
          </div>
        </div>

        {/* Tracking Confidence Card */}
        <div className="bg-slate-900/60 rounded-xl border border-white/10 p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>LANDMARK CONF</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black font-mono text-emerald-400">
              {confidencePct}%
            </span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono mt-2">
            Hands Tracked: {metrics.handCount}
          </div>
        </div>

        {/* Sequence Buffer Fill Card */}
        <div className="bg-slate-900/60 rounded-xl border border-white/10 p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
            <span>20F BUFFER FILL</span>
            <HardDrive className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black font-mono text-amber-300">
              {Math.round(metrics.bufferFillRatio * 100)}%
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-amber-500 transition-all duration-200"
              style={{ width: `${metrics.bufferFillRatio * 100}%` }}
            />
          </div>
        </div>

      </div>

      {/* Hardware & System Architecture Spec Table */}
      <div className="bg-slate-900/70 rounded-xl border border-white/10 p-3 space-y-2">
        <h4 className="text-xs font-bold text-white font-mono flex items-center space-x-1.5">
          <Wifi className="w-4 h-4 text-cyan-400" />
          <span>SYSTEM COMPUTATIONAL SPECS</span>
        </h4>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono">
          <div className="bg-slate-950/60 p-2 rounded-lg border border-white/5">
            <span className="text-slate-400 block text-[10px]">VISION PIPELINE:</span>
            <span className="text-white font-bold">MediaPipe Tasks-Vision</span>
          </div>
          <div className="bg-slate-950/60 p-2 rounded-lg border border-white/5">
            <span className="text-slate-400 block text-[10px]">CLASSIFIER:</span>
            <span className="text-white font-bold">TensorFlow.js 3-Layer LSTM</span>
          </div>
          <div className="bg-slate-950/60 p-2 rounded-lg border border-white/5">
            <span className="text-slate-400 block text-[10px]">INPUT TENSOR:</span>
            <span className="text-white font-bold">[1, 20, 126] float32</span>
          </div>
        </div>
      </div>

    </div>
  );
};

export default TelemetryDashboard;
