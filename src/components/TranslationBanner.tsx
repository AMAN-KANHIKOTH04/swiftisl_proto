import React from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import { RecognitionResult } from '../types';

interface TranslationBannerProps {
  currentResult: RecognitionResult | null;
}

const TranslationBanner: React.FC<TranslationBannerProps> = ({ currentResult }) => {
  if (!currentResult) return null;

  const confidencePct = Math.round(currentResult.confidence * 100);

  return (
    <div className="animate-in fade-in zoom-in-95 duration-200 transition-all">
      <div className="glass-card px-6 py-3.5 rounded-2xl border border-cyan-500/40 shadow-[0_0_30px_rgba(6,182,212,0.35)] bg-slate-950/85 backdrop-blur-xl flex items-center space-x-4">
        
        {/* Glow Icon */}
        <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.5)]">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>

        {/* Word Text & Info */}
        <div className="flex flex-col">
          <div className="flex items-center space-x-2">
            <span className="text-[11px] font-mono tracking-widest text-cyan-400 font-semibold uppercase">
              Translated Gesture
            </span>
            <span className="flex items-center text-[10px] font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 px-1.5 py-0.2 rounded">
              <CheckCircle2 className="w-3 h-3 mr-1" /> {confidencePct}% Match
            </span>
          </div>
          <h2 className="text-2xl font-black tracking-wider text-white uppercase drop-shadow-[0_0_12px_rgba(255,255,255,0.8)]">
            {currentResult.gesture}
          </h2>
        </div>

      </div>
    </div>
  );
};

export default TranslationBanner;
