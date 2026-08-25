import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, CheckCircle, Award, ChevronRight, Layers } from 'lucide-react';
import { DictionaryEntry, RecognitionResult } from '../types';

interface SignGuideProps {
  currentResult: RecognitionResult | null;
}

const DICTIONARY_ENTRIES: DictionaryEntry[] = [
  {
    id: 'HI',
    word: 'HI',
    category: 'Greeting',
    difficulty: 'Beginner',
    description: 'Open right palm facing forward, raised near shoulder level, wave side-to-side gently.',
    keypointsSummary: 'Index, Middle, Ring & Pinky extended upward. Wrist stable at Y=0.4.',
    iconName: 'wave'
  },
  {
    id: 'THANKS',
    word: 'THANKS',
    category: 'Social',
    difficulty: 'Beginner',
    description: 'Fingertips of flat right hand touch chin/lips, then move forward towards recipient.',
    keypointsSummary: 'Hand moves in downward forward arc from Y=0.3 to Y=0.6.',
    iconName: 'heart'
  },
  {
    id: 'FISH',
    word: 'FISH',
    category: 'Animals',
    difficulty: 'Intermediate',
    description: 'Flat hand held vertically, thumb pointing up, undulating forward in swimming motion.',
    keypointsSummary: 'Horizontal sinusoidal displacement along Z and X axes.',
    iconName: 'fish'
  },
  {
    id: 'PLANE',
    word: 'PLANE',
    category: 'Travel',
    difficulty: 'Intermediate',
    description: 'I Love You / Airplane sign: Thumb, Index, and Pinky extended while Middle and Ring fold.',
    keypointsSummary: 'Thumb (4), Index (8), Pinky (20) high extension; Middle (12), Ring (16) flexed.',
    iconName: 'plane'
  },
  {
    id: 'CYCLING',
    word: 'CYCLING',
    category: 'Activity',
    difficulty: 'Intermediate',
    description: 'Both hands loosely clenched in fists, moving in alternating forward circular motions.',
    keypointsSummary: 'Dual-hand relative circular trajectory with 180° phase offset.',
    iconName: 'bike'
  },
  {
    id: 'COW',
    word: 'COW',
    category: 'Animals',
    difficulty: 'Advanced',
    description: 'Y-hand shape (Thumb and Pinky extended) placed at temple, twisting wrist slightly.',
    keypointsSummary: 'Thumb (4) and Pinky (20) extended, wrist rotation delta > 30°.',
    iconName: 'cow'
  }
];

const SignGuide: React.FC<SignGuideProps> = ({ currentResult }) => {
  const [selectedSign, setSelectedSign] = useState<DictionaryEntry>(DICTIONARY_ENTRIES[0]);
  const [practiceSuccess, setPracticeSuccess] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Check if live gesture matches selected practice sign
  useEffect(() => {
    if (currentResult && currentResult.gesture === selectedSign.word && currentResult.confidence > 0.7) {
      setPracticeSuccess(selectedSign.word);
      const timer = setTimeout(() => setPracticeSuccess(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [currentResult, selectedSign]);

  // Render animated sample posture canvas for selected sign
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let t = 0;

    const renderPreview = () => {
      t += 0.05;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // Draw futuristic coordinate grid
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, cy); ctx.lineTo(canvas.width, cy);
      ctx.moveTo(cx, 0); ctx.lineTo(cx, canvas.height);
      ctx.stroke();

      // Render custom hand skeleton based on selected sign
      ctx.strokeStyle = '#06b6d4';
      ctx.fillStyle = '#67e8f9';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 10;

      const offsetWave = Math.sin(t) * 15;

      // Base wrist
      const wx = cx;
      const wy = cy + 40;

      // Draw 5 fingers
      for (let f = 0; f < 5; f++) {
        const angle = (f - 2) * 0.35 + Math.sin(t + f) * 0.08;
        const length = f === 0 ? 35 : f === 2 ? 65 : 55;
        const isExtended = selectedSign.word === 'PLANE' ? [0, 1, 4].includes(f) : true;

        const fingerLen = isExtended ? length : length * 0.4;
        const fx = wx + Math.sin(angle) * fingerLen + (f === 1 ? offsetWave : 0);
        const fy = wy - Math.cos(angle) * fingerLen;

        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(fx, fy);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(fx, fy, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      animId = requestAnimationFrame(renderPreview);
    };

    renderPreview();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [selectedSign]);

  return (
    <div className="h-full flex flex-col space-y-4 p-2 overflow-y-auto">
      
      {/* Top Banner */}
      <div className="flex items-center justify-between bg-slate-900/60 p-3 rounded-xl border border-white/5">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-cyan-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Sign Dictionary & Practice Guide</h3>
            <p className="text-[11px] text-slate-400">Master the 6 neural benchmark signs with interactive pose matching.</p>
          </div>
        </div>

        {practiceSuccess && (
          <div className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-emerald-950 border border-emerald-500/50 text-emerald-300 text-xs font-bold animate-bounce shadow-[0_0_15px_rgba(16,185,129,0.4)]">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>Matched {practiceSuccess}! +100 XP</span>
          </div>
        )}
      </div>

      {/* Grid: Dictionary List + Selected Sign Preview */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1">
        
        {/* Sign Selector List */}
        <div className="md:col-span-5 flex flex-col space-y-2 max-h-[320px] overflow-y-auto pr-1">
          {DICTIONARY_ENTRIES.map((entry) => {
            const isSelected = selectedSign.id === entry.id;
            return (
              <button
                key={entry.id}
                onClick={() => setSelectedSign(entry)}
                className={`p-3 rounded-xl border transition-all text-left flex items-center justify-between ${
                  isSelected
                    ? 'bg-cyan-950/70 border-cyan-500/60 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                    : 'bg-slate-900/40 border-white/5 hover:border-white/20 hover:bg-slate-900/70'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-xs ${
                    isSelected ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {entry.word.substring(0, 2)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{entry.word}</h4>
                    <span className="text-[10px] text-slate-400 font-mono">{entry.category} • {entry.difficulty}</span>
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-cyan-400' : 'text-slate-600'}`} />
              </button>
            );
          })}
        </div>

        {/* Selected Sign Details & Live Preview */}
        <div className="md:col-span-7 bg-slate-900/80 rounded-xl border border-white/10 p-4 flex flex-col justify-between space-y-4">
          
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono font-bold text-cyan-400 px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/30">
                  {selectedSign.category}
                </span>
                <span className="text-xs text-amber-400 font-medium">Difficulty: {selectedSign.difficulty}</span>
              </div>
              <h2 className="text-xl font-black text-white mt-1 uppercase tracking-wide">
                {selectedSign.word}
              </h2>
            </div>
            
            {/* Live Match Badge */}
            {currentResult?.gesture === selectedSign.word && (
              <div className="flex items-center space-x-1 text-xs font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-2.5 py-1 rounded-lg">
                <CheckCircle className="w-4 h-4" />
                <span>Live Matching</span>
              </div>
            )}
          </div>

          {/* Description & Keypoints */}
          <div className="space-y-2">
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-2.5 rounded-lg border border-white/5">
              {selectedSign.description}
            </p>
            <div className="flex items-center space-x-2 text-[11px] text-cyan-300 font-mono bg-cyan-950/40 p-2 rounded-lg border border-cyan-500/20">
              <Layers className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>{selectedSign.keypointsSummary}</span>
            </div>
          </div>

          {/* Posture Preview Canvas */}
          <div className="relative w-full h-36 bg-slate-950 rounded-xl border border-white/10 overflow-hidden flex items-center justify-center">
            <canvas ref={canvasRef} width={280} height={140} className="w-full h-full object-contain" />
            <div className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-mono text-slate-400 bg-slate-900/80 border border-white/10">
              3D Landmark Preview
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default SignGuide;
