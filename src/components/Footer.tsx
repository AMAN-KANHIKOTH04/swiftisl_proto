import React from 'react';
import { Sparkles } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-slate-950/90 border-t border-white/10 px-4 py-2 text-[11px] font-mono text-slate-400 flex items-center justify-between">
      <div className="flex items-center space-x-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span>SwiftSign Engine v2.0 Online</span>
      </div>

      <div className="hidden sm:flex items-center space-x-4">
        <span>MediaPipe Tasks Vision</span>
        <span>•</span>
        <span>TF.js LSTM Backend</span>
        <span>•</span>
        <span className="text-cyan-400">126 Keypoint Vectors</span>
      </div>

      <div className="flex items-center space-x-1 text-slate-500">
        <Sparkles className="w-3 h-3 text-cyan-400" />
        <span>Antigravity AI</span>
      </div>
    </footer>
  );
};

export default Footer;
