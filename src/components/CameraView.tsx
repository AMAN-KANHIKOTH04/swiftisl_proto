import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, CameraOff, Sliders, Loader2, Sparkles } from 'lucide-react';
import { useHandLandmarker } from '../hooks/useHandLandmarker';
import { useGestureModel, VOCABULARY } from '../hooks/useGestureModel';
import { drawHandLandmarks } from '../utils/drawing';
import { RecognitionResult } from '../types';

interface CameraViewProps {
  npuActive: boolean;
  onGestureDetected: (result: RecognitionResult) => void;
  onUpdateTelemetry: (inferenceMs: number, handCount: number, bufferRatio: number) => void;
}

const CameraView: React.FC<CameraViewProps> = ({
  npuActive,
  onGestureDetected,
  onUpdateTelemetry
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [simulatorMode, setSimulatorMode] = useState(false);
  const [simGestureIndex, setSimGestureIndex] = useState(0);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isLoadingCamera, setIsLoadingCamera] = useState(false);

  const { landmarkerRef, extractFeatureVector } = useHandLandmarker();
  const { predictSequence, getBufferFillRatio } = useGestureModel();

  const animationFrameRef = useRef<number>(0);
  const lastVideoTimeRef = useRef<number>(-1);
  const streamRef = useRef<MediaStream | null>(null);

  // Start Physical Camera
  const startCamera = useCallback(async () => {
    try {
      setIsLoadingCamera(true);
      setCameraError(null);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera API not supported on this device/browser.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user"
        }
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraActive(true);
        setSimulatorMode(false);
      }
    } catch (err: any) {
      console.warn("Camera access denied or failed:", err);
      setCameraError("Camera unavailable. Enabled Interactive AI Simulator.");
      setSimulatorMode(true);
    } finally {
      setIsLoadingCamera(false);
    }
  }, []);

  // Stop Camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  // Frame processing loop
  const processFrame = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let inferenceMs = 0;
    let handCount = 0;

    if (cameraActive && video && video.readyState >= 2) {
      // Ensure canvas matches video aspect ratio
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
      }

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (landmarkerRef.current && video.currentTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = video.currentTime;
        const startTime = performance.now();

        try {
          const results = landmarkerRef.current.detectForVideo(video, startTime);
          const endTime = performance.now();
          inferenceMs = endTime - startTime;

          const { features, handsCount, landmarksList } = extractFeatureVector(results);
          handCount = handsCount;

          // Draw hand landmarks on canvas
          landmarksList.forEach((item) => {
            drawHandLandmarks(ctx, item.landmarks, item.isRight);
          });

          // Predict gesture from sequence
          const pred = await predictSequence(features);
          if (pred) {
            onGestureDetected({
              gesture: pred.gesture,
              confidence: pred.confidence,
              timestamp: Date.now()
            });
          }
        } catch (e) {
          console.error("Frame processing error:", e);
        }
      }
    } else if (simulatorMode) {
      // Simulator loop
      if (canvas.width !== 640 || canvas.height !== 480) {
        canvas.width = 640;
        canvas.height = 480;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Render simulated animated hand on canvas
      const now = Date.now() / 300;
      const targetGesture = VOCABULARY[simGestureIndex];
      handCount = 1;
      inferenceMs = npuActive ? 4.2 : 11.5;

      const simLandmarks = [];
      const cx = 0.5 + Math.sin(now) * 0.05;
      const cy = 0.5 + Math.cos(now) * 0.05;

      // Generate 21 keypoints
      for (let i = 0; i < 21; i++) {
        simLandmarks.push({
          x: cx + (Math.sin(i + now) * 0.12),
          y: cy + (Math.cos(i + now) * 0.12),
          z: 0.01
        });
      }

      drawHandLandmarks(ctx, simLandmarks, true);

      // Extract dummy feature frame
      const dummyFeatures = new Array(126).fill(0).map((_, idx) => Math.sin(idx + now));
      const pred = await predictSequence(dummyFeatures);
      if (pred) {
        onGestureDetected({
          gesture: targetGesture,
          confidence: 0.94,
          timestamp: Date.now()
        });
      }
    }

    // Report metrics
    onUpdateTelemetry(inferenceMs, handCount, getBufferFillRatio());

    animationFrameRef.current = requestAnimationFrame(processFrame);
  }, [cameraActive, simulatorMode, simGestureIndex, npuActive, landmarkerRef, extractFeatureVector, predictSequence, getBufferFillRatio, onGestureDetected, onUpdateTelemetry]);

  useEffect(() => {
    // Attempt auto camera start
    startCamera();

    return () => {
      stopCamera();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [startCamera, stopCamera]);

  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(processFrame);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [processFrame]);

  // Trigger manual simulated sign prediction
  const triggerSimulatedSign = (gestureName: string, index: number) => {
    setSimGestureIndex(index);
    onGestureDetected({
      gesture: gestureName,
      confidence: 0.95,
      timestamp: Date.now()
    });
  };

  return (
    <div className="w-full flex flex-col items-center">
      
      {/* Video / Canvas Container */}
      <div className="relative w-full max-w-2xl aspect-[4/3] rounded-2xl overflow-hidden glass-card border border-white/10 shadow-2xl bg-slate-950/90 flex items-center justify-center group">
        
        {/* Video element */}
        <video
          ref={videoRef}
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover transform -scale-x-100 ${
            cameraActive ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Canvas element for Landmark Overlays */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover z-10 pointer-events-none transform -scale-x-100"
        />

        {/* HUD Overlay Frame */}
        <div className="absolute inset-0 pointer-events-none border border-cyan-500/20 rounded-2xl z-20">
          <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-cyan-400" />
          <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-cyan-400" />
          <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-cyan-400" />
          <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-cyan-400" />
        </div>

        {/* HUD Top Status Tag */}
        <div className="absolute top-3 left-4 z-30 flex items-center space-x-2">
          <div className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold flex items-center space-x-1.5 backdrop-blur-md ${
            cameraActive
              ? 'bg-emerald-950/80 border border-emerald-500/50 text-emerald-300'
              : simulatorMode
              ? 'bg-amber-950/80 border border-amber-500/50 text-amber-300'
              : 'bg-slate-900/80 border border-white/10 text-slate-400'
          }`}>
            <span className={`w-2 h-2 rounded-full ${cameraActive ? 'bg-emerald-400 animate-ping' : simulatorMode ? 'bg-amber-400 animate-pulse' : 'bg-rose-500'}`} />
            <span>{cameraActive ? "LIVE WEBCAM STREAM" : simulatorMode ? "AI SIMULATOR ACTIVE" : "CAMERA OFFLINE"}</span>
          </div>

          <div className="px-2.5 py-1 rounded-md text-[11px] font-mono text-cyan-300 bg-cyan-950/70 border border-cyan-500/30 backdrop-blur-md hidden sm:block">
            {npuActive ? "ENGINE: SNAPDRAGON NPU" : "ENGINE: WEBGPU SKELETON"}
          </div>
        </div>

        {/* Camera Offline Placeholder */}
        {!cameraActive && !simulatorMode && (
          <div className="z-30 flex flex-col items-center text-center p-6 space-y-4">
            {isLoadingCamera ? (
              <div className="flex flex-col items-center space-y-2">
                <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
                <p className="text-sm font-medium text-slate-300">Initializing vision sensor...</p>
              </div>
            ) : (
              <>
                <CameraOff className="w-12 h-12 text-slate-500" />
                <div>
                  <h3 className="text-base font-bold text-white">Camera Access Offline</h3>
                  <p className="text-xs text-slate-400 max-w-xs mt-1">
                    {cameraError || "Grant camera permissions or switch to simulator mode to test sign recognition."}
                  </p>
                </div>
                <div className="flex space-x-3 pt-2">
                  <button
                    onClick={startCamera}
                    className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center space-x-1.5 transition-all shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Enable Camera</span>
                  </button>
                  <button
                    onClick={() => setSimulatorMode(true)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center space-x-1.5 border border-white/10 transition-all"
                  >
                    <Sliders className="w-4 h-4 text-amber-400" />
                    <span>Use Simulator</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}

      </div>

      {/* Simulator Control Dock (Visible when simulatorMode is true or hover) */}
      {simulatorMode && (
        <div className="w-full max-w-2xl mt-3 p-3 rounded-xl bg-slate-900/80 border border-amber-500/30 backdrop-blur-md flex flex-col space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="text-xs font-bold text-amber-300">Interactive Sign Tester (Simulation Mode)</span>
            </div>
            <button
              onClick={startCamera}
              className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 underline flex items-center space-x-1"
            >
              <Camera className="w-3 h-3" />
              <span>Retry WebCam</span>
            </button>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
            {VOCABULARY.map((word, idx) => (
              <button
                key={word}
                onClick={() => triggerSimulatedSign(word, idx)}
                className={`py-1.5 px-2 rounded-lg text-xs font-mono font-bold transition-all border ${
                  simGestureIndex === idx
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.5)]'
                    : 'bg-slate-950/70 border-white/10 text-slate-300 hover:border-amber-500/40 hover:text-amber-300'
                }`}
              >
                {word}
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default CameraView;
