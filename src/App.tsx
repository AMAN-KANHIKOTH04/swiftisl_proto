import { useState, useCallback } from 'react';
import Header from './components/Header';
import CameraView from './components/CameraView';
import TranslationBanner from './components/TranslationBanner';
import SignGuide from './components/SignGuide';
import OfficeKit from './components/OfficeKit';
import TelemetryDashboard from './components/TelemetryDashboard';
import DevSandbox from './components/DevSandbox';
import Footer from './components/Footer';

import { useSpeech } from './hooks/useSpeech';
import { useTelemetry } from './hooks/useTelemetry';
import { RecognitionResult } from './types';
import { BookOpen, MessageSquare, BarChart3, Terminal } from 'lucide-react';

function App() {
  const [npuActive, setNpuActive] = useState(false);
  const [activeTab, setActiveTab] = useState<'guide' | 'office' | 'telemetry' | 'sandbox'>('guide');
  const [currentResult, setCurrentResult] = useState<RecognitionResult | null>(null);

  const { speak, playSoundEffect, muted, setMuted } = useSpeech();
  const { metrics, updateTelemetry } = useTelemetry();

  const handleGestureDetected = useCallback((result: RecognitionResult) => {
    setCurrentResult(result);
    speak(result.gesture);
    playSoundEffect('success');

    // Auto clear banner after 2.8s
    setTimeout(() => {
      setCurrentResult(null);
    }, 2800);
  }, [speak, playSoundEffect]);

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden select-none">
      
      {/* Top Navbar */}
      <Header
        npuActive={npuActive}
        setNpuActive={setNpuActive}
        muted={muted}
        setMuted={setMuted}
        fps={metrics.fps}
      />

      {/* Main Workspace Layout */}
      <main className="flex-1 flex flex-col max-w-6xl w-full mx-auto p-3 overflow-hidden space-y-3 relative">
        
        {/* Upper Camera & Translator HUD Container */}
        <div className="relative w-full flex flex-col items-center shrink-0">
          <CameraView
            npuActive={npuActive}
            onGestureDetected={handleGestureDetected}
            onUpdateTelemetry={(infMs, hands, bufRatio) => updateTelemetry(infMs, hands, bufRatio, npuActive)}
          />

          {/* Floating Translation Banner HUD */}
          <div className="absolute top-4 z-40 pointer-events-none">
            <TranslationBanner currentResult={currentResult} />
          </div>
        </div>

        {/* Lower Tabbed Feature Suite */}
        <div className="flex-1 flex flex-col min-h-0 bg-slate-900/60 rounded-2xl border border-white/10 backdrop-blur-xl overflow-hidden p-2">
          
          {/* Tab Selection Bar */}
          <div className="flex space-x-1.5 p-1 bg-slate-950/80 rounded-xl border border-white/5 shrink-0">
            
            <button
              onClick={() => setActiveTab('guide')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                activeTab === 'guide'
                  ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Dictionary & Guide</span>
            </button>

            <button
              onClick={() => setActiveTab('office')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                activeTab === 'office'
                  ? 'bg-amber-500 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Office Kit</span>
            </button>

            <button
              onClick={() => setActiveTab('telemetry')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                activeTab === 'telemetry'
                  ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Telemetry</span>
            </button>

            <button
              onClick={() => setActiveTab('sandbox')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                activeTab === 'sandbox'
                  ? 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(79,70,229,0.4)]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Terminal className="w-4 h-4" />
              <span>Sandbox</span>
            </button>

          </div>

          {/* Active Tab View Body */}
          <div className="flex-1 overflow-hidden pt-2">
            {activeTab === 'guide' && <SignGuide currentResult={currentResult} />}
            {activeTab === 'office' && <OfficeKit currentResult={currentResult} />}
            {activeTab === 'telemetry' && <TelemetryDashboard metrics={metrics} npuActive={npuActive} />}
            {activeTab === 'sandbox' && <DevSandbox />}
          </div>

        </div>

      </main>

      {/* Footer Status Bar */}
      <Footer />

    </div>
  );
}

export default App;
