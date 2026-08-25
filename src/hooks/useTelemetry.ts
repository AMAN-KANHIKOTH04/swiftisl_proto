import { useState, useCallback, useRef } from 'react';
import { TelemetryMetrics } from '../types';

export function useTelemetry() {
  const [metrics, setMetrics] = useState<TelemetryMetrics>({
    fps: 0,
    inferenceTimeMs: 0,
    trackingConfidence: 0.95,
    activeBackend: 'WebGL (GPU)',
    memoryUsageMb: 42,
    handCount: 0,
    bufferFillRatio: 0
  });

  const frameTimesRef = useRef<number[]>([]);
  const lastTimeRef = useRef<number>(performance.now());

  const updateTelemetry = useCallback((
    inferenceMs: number,
    handCount: number,
    bufferRatio: number,
    npuActive: boolean
  ) => {
    const now = performance.now();
    const delta = now - lastTimeRef.current;
    lastTimeRef.current = now;

    if (delta > 0) {
      frameTimesRef.current.push(1000 / delta);
      if (frameTimesRef.current.length > 30) {
        frameTimesRef.current.shift();
      }
    }

    const avgFps = frameTimesRef.current.length > 0
      ? Math.round(frameTimesRef.current.reduce((a, b) => a + b, 0) / frameTimesRef.current.length)
      : 0;

    // Simulate memory usage fluctuations
    const mem = Math.round(38 + Math.random() * 8);

    setMetrics({
      fps: avgFps,
      inferenceTimeMs: Math.round(inferenceMs * 10) / 10,
      trackingConfidence: handCount > 0 ? 0.92 + Math.random() * 0.07 : 0,
      activeBackend: npuActive ? 'Snapdragon NPU (DirectML)' : 'WebGL / WebGPU',
      memoryUsageMb: mem,
      handCount,
      bufferFillRatio: bufferRatio
    });
  }, []);

  return {
    metrics,
    updateTelemetry
  };
}
