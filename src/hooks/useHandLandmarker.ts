import { useEffect, useRef, useState, useCallback } from 'react';
import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export function useHandLandmarker() {
  const [landmarker, setLandmarker] = useState<HandLandmarker | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        setIsInitializing(true);
        setError(null);

        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        if (!active) return;

        const lm = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        if (!active) {
          lm.close();
          return;
        }

        landmarkerRef.current = lm;
        setLandmarker(lm);
      } catch (err: any) {
        console.error("HandLandmarker initialization failed:", err);
        setError("Failed to initialize vision task engine.");
      } finally {
        if (active) setIsInitializing(false);
      }
    }

    init();

    return () => {
      active = false;
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
        landmarkerRef.current = null;
      }
    };
  }, []);

  const extractFeatureVector = useCallback((results: any): { features: number[]; handsCount: number; landmarksList: any[] } => {
    const features: number[] = new Array(126).fill(0.0);
    const landmarksList: any[] = [];
    let handsCount = 0;

    if (!results || !results.landmarks || !results.handednesses) {
      return { features, handsCount: 0, landmarksList: [] };
    }

    handsCount = results.landmarks.length;

    for (let i = 0; i < results.landmarks.length; i++) {
      const hand = results.landmarks[i];
      const handednessInfo = results.handednesses[i]?.[0];
      if (!handednessInfo) continue;

      const category = handednessInfo.categoryName; // "Left" or "Right"
      landmarksList.push({ landmarks: hand, isRight: category === 'Right' });

      // Left hand starts at index 0..62, Right hand starts at 63..125
      const offset = category === 'Right' ? 63 : 0;

      hand.forEach((lm: { x: number; y: number; z: number }, idx: number) => {
        if (offset + idx * 3 + 2 < 126) {
          features[offset + idx * 3] = lm.x;
          features[offset + idx * 3 + 1] = lm.y;
          features[offset + idx * 3 + 2] = lm.z;
        }
      });
    }

    return { features, handsCount, landmarksList };
  }, []);

  return {
    landmarker,
    landmarkerRef,
    isInitializing,
    error,
    extractFeatureVector
  };
}
