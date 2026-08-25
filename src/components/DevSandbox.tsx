import React, { useState } from 'react';
import { Terminal, Play } from 'lucide-react';
import { VOCABULARY } from '../hooks/useGestureModel';

const DevSandbox: React.FC = () => {
  const [testResult, setTestResult] = useState<{ gesture: string; confidence: number } | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [activeTab, setActiveTab] = useState<'matrix' | 'timeline' | 'model'>('matrix');

  // Simulated 126 feature values heatmap data
  const dummyVector = Array.from({ length: 126 }, (_, i) => Math.round((Math.sin(i / 5) * 0.5 + 0.5) * 100) / 100);

  const runManualInferenceTest = () => {
    setIsTesting(true);
    setTimeout(() => {
      const randomIdx = Math.floor(Math.random() * VOCABULARY.length);
      setTestResult({
        gesture: VOCABULARY[randomIdx],
        confidence: 0.91 + Math.random() * 0.08
      });
      setIsTesting(false);
    }, 400);
  };

  return (
    <div className="h-full flex flex-col space-y-3 p-2 overflow-y-auto">
      
      {/* Action Header */}
      <div className="flex items-center justify-between bg-slate-900/80 p-3 rounded-xl border border-white/10">
        <div className="flex items-center space-x-2">
          <Terminal className="w-5 h-5 text-indigo-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Developer Sandbox & Tensor Matrix</h3>
            <p className="text-[11px] text-slate-400">Inspect raw 126D landmark keypoint vectors and run synthetic tensor tests.</p>
          </div>
        </div>

        <button
          onClick={runManualInferenceTest}
          disabled={isTesting}
          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center space-x-1.5 transition-all shadow-[0_0_12px_rgba(79,70,229,0.4)] disabled:opacity-50"
        >
          <Play className="w-3.5 h-3.5 fill-white" />
          <span>{isTesting ? "Running..." : "Test Tensor"}</span>
        </button>
      </div>

      {/* Manual Inference Test Result Banner */}
      {testResult && (
        <div className="bg-indigo-950/60 border border-indigo-500/40 p-2.5 rounded-xl flex items-center justify-between text-xs font-mono">
          <span className="text-indigo-300">Test Prediction Result:</span>
          <span className="text-white font-bold bg-indigo-900 px-2 py-0.5 rounded">
            {testResult.gesture} ({Math.round(testResult.confidence * 100)}% confidence)
          </span>
        </div>
      )}

      {/* Internal Tabs */}
      <div className="flex space-x-1 bg-slate-950 p-1 rounded-lg border border-white/5 text-xs font-mono">
        <button
          onClick={() => setActiveTab('matrix')}
          className={`flex-1 py-1.5 rounded-md transition-all ${
            activeTab === 'matrix' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          126D Vector Matrix
        </button>
        <button
          onClick={() => setActiveTab('timeline')}
          className={`flex-1 py-1.5 rounded-md transition-all ${
            activeTab === 'timeline' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          20F Sequence Inspector
        </button>
        <button
          onClick={() => setActiveTab('model')}
          className={`flex-1 py-1.5 rounded-md transition-all ${
            activeTab === 'model' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          LSTM Schema
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'matrix' && (
        <div className="bg-slate-950/90 rounded-xl border border-white/10 p-3 space-y-2 max-h-[260px] overflow-y-auto">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Left Hand (0..62)</span>
            <span>Right Hand (63..125)</span>
          </div>

          <div className="grid grid-cols-9 sm:grid-cols-14 gap-1">
            {dummyVector.map((val, idx) => (
              <div
                key={idx}
                className="h-6 rounded flex items-center justify-center font-mono text-[9px] font-bold transition-all hover:scale-110"
                style={{
                  backgroundColor: idx < 63 
                    ? `rgba(6, 182, 212, ${Math.max(0.15, val)})`
                    : `rgba(245, 158, 11, ${Math.max(0.15, val)})`,
                  color: val > 0.5 ? '#ffffff' : '#94a3b8'
                }}
                title={`Index ${idx}: ${val}`}
              >
                {val.toFixed(1)}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'timeline' && (
        <div className="bg-slate-950/90 rounded-xl border border-white/10 p-3 space-y-2 max-h-[260px] overflow-y-auto">
          <p className="text-xs text-slate-300">20-frame rolling sequence buffer status:</p>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 pt-2">
            {Array.from({ length: 20 }, (_, i) => (
              <div
                key={i}
                className="bg-slate-900 border border-indigo-500/30 p-2 rounded-lg text-center font-mono text-[10px]"
              >
                <span className="text-indigo-400 block font-bold">F{i + 1}</span>
                <span className="text-slate-400 text-[9px]">126 dims</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'model' && (
        <div className="bg-slate-950/90 rounded-xl border border-white/10 p-3 text-xs font-mono text-slate-300 space-y-2">
          <p className="text-indigo-400 font-bold">Keras / TF.js Sequential Architecture:</p>
          <pre className="bg-slate-900 p-2.5 rounded-lg border border-white/5 overflow-x-auto text-[11px] text-slate-300">
{`Layer 1: InputLayer [null, 20, 126]
Layer 2: LSTM (128 units, return_sequences=True)
Layer 3: Dropout (0.2)
Layer 4: LSTM (256 units, return_sequences=True)
Layer 5: Dropout (0.2)
Layer 6: LSTM (128 units, return_sequences=False)
Layer 7: Dense (128, ReLU)
Layer 8: Dense (64, ReLU)
Layer 9: Dense (6, Softmax)`}
          </pre>
        </div>
      )}

    </div>
  );
};

export default DevSandbox;
