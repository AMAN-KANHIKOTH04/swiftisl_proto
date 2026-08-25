import React, { useState, useEffect } from 'react';
import { MessageSquare, Download, Trash2, Send, Clock } from 'lucide-react';
import { TranscriptItem, RecognitionResult } from '../types';

interface OfficeKitProps {
  currentResult: RecognitionResult | null;
}

const OfficeKit: React.FC<OfficeKitProps> = ({ currentResult }) => {
  const [transcript, setTranscript] = useState<TranscriptItem[]>([
    {
      id: '1',
      speaker: 'System',
      text: 'Meeting session started. Live neural captioning active.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');

  // Automatically append live recognized gestures to transcript
  useEffect(() => {
    if (currentResult && currentResult.confidence > 0.65) {
      const newWord = currentResult.gesture;
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      setTranscript(prev => {
        // Prevent duplicate spam within 2 seconds
        const last = prev[prev.length - 1];
        if (last && last.speaker === 'Signer' && last.text.endsWith(newWord)) {
          return prev;
        }

        return [
          ...prev,
          {
            id: Date.now().toString(),
            speaker: 'Signer',
            text: newWord,
            timestamp: timeStr,
            confidence: currentResult.confidence
          }
        ];
      });
    }
  }, [currentResult]);

  const handleAddManualText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setTranscript(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        speaker: 'User',
        text: inputText.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setInputText('');
  };

  const handleSendQuickReply = (reply: string) => {
    setTranscript(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        speaker: 'User',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const exportTranscript = (format: 'txt' | 'json') => {
    let blob: Blob;
    let filename: string;

    if (format === 'json') {
      blob = new Blob([JSON.stringify(transcript, null, 2)], { type: 'application/json' });
      filename = `swiftsign-transcript-${Date.now()}.json`;
    } else {
      const textContent = transcript
        .map(item => `[${item.timestamp}] ${item.speaker}: ${item.text}`)
        .join('\n');
      blob = new Blob([textContent], { type: 'text/plain' });
      filename = `swiftsign-transcript-${Date.now()}.txt`;
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearTranscript = () => {
    setTranscript([
      {
        id: Date.now().toString(),
        speaker: 'System',
        text: 'Transcript cleared. Live captioning online.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div className="h-full flex flex-col space-y-3 p-2 overflow-hidden">
      
      {/* Top Action Bar */}
      <div className="flex items-center justify-between bg-slate-900/80 p-3 rounded-xl border border-white/10">
        <div className="flex items-center space-x-2">
          <MessageSquare className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="text-sm font-bold text-white">Smart Office & Captioning Kit</h3>
            <p className="text-[11px] text-slate-400">Continuous meeting captions and transcript export.</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => exportTranscript('txt')}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 text-xs font-semibold flex items-center space-x-1 transition-all"
            title="Download TXT"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Export TXT</span>
          </button>
          <button
            onClick={clearTranscript}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-white/10 text-xs transition-all"
            title="Clear Log"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Subtitle Log Container */}
      <div className="flex-1 bg-slate-950/80 rounded-xl border border-white/10 p-3 overflow-y-auto space-y-2.5 max-h-[280px]">
        {transcript.map((item) => (
          <div
            key={item.id}
            className={`p-2.5 rounded-xl border transition-all text-xs flex items-start justify-between ${
              item.speaker === 'Signer'
                ? 'bg-cyan-950/40 border-cyan-500/30 text-cyan-100'
                : item.speaker === 'User'
                ? 'bg-amber-950/40 border-amber-500/30 text-amber-100'
                : 'bg-slate-900/60 border-white/5 text-slate-400 font-mono'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className={`font-bold font-mono text-[10px] px-1.5 py-0.2 rounded uppercase ${
                  item.speaker === 'Signer' ? 'bg-cyan-900 text-cyan-300' : item.speaker === 'User' ? 'bg-amber-900 text-amber-300' : 'bg-slate-800 text-slate-400'
                }`}>
                  {item.speaker}
                </span>
                <span className="text-[10px] text-slate-500 flex items-center">
                  <Clock className="w-3 h-3 mr-1" /> {item.timestamp}
                </span>
              </div>
              <p className="text-xs font-medium text-slate-200">{item.text}</p>
            </div>

            {item.confidence && (
              <span className="text-[10px] font-mono text-emerald-400 shrink-0">
                {Math.round(item.confidence * 100)}% confidence
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Quick Reply Preset Chips */}
      <div className="flex items-center space-x-2 overflow-x-auto py-1">
        <span className="text-[11px] font-mono text-slate-400 shrink-0">Quick Replies:</span>
        {["Understood!", "Please repeat.", "I agree.", "Thank you!"].map((reply) => (
          <button
            key={reply}
            onClick={() => handleSendQuickReply(reply)}
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-amber-950/60 border border-white/10 hover:border-amber-500/40 text-slate-300 hover:text-amber-300 text-xs font-medium whitespace-nowrap transition-all"
          >
            {reply}
          </button>
        ))}
      </div>

      {/* Manual Input Form */}
      <form onSubmit={handleAddManualText} className="flex items-center space-x-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type message to add to meeting transcript..."
          className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-all"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1 transition-all"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </form>

    </div>
  );
};

export default OfficeKit;
