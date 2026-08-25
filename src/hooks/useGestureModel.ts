import { useEffect, useRef, useState, useCallback } from 'react';
import * as tf from '@tensorflow/tfjs';

export const VOCABULARY = ['COW', 'CYCLING', 'FISH', 'HI', 'PLANE', 'THANKS'];
export const SEQUENCE_LENGTH = 20;

interface HandPoseAnalysis {
  thumbExtended: boolean;
  indexExtended: boolean;
  middleExtended: boolean;
  ringExtended: boolean;
  pinkyExtended: boolean;
  wristX: number;
  wristY: number;
  hasHand: boolean;
}

function extractHandPose(features: number[], offset: number): HandPoseAnalysis {
  const isPresent = features.slice(offset, offset + 63).some(v => v !== 0);
  if (!isPresent) {
    return {
      thumbExtended: false,
      indexExtended: false,
      middleExtended: false,
      ringExtended: false,
      pinkyExtended: false,
      wristX: 0,
      wristY: 0,
      hasHand: false
    };
  }

  const getPt = (idx: number) => ({
    x: features[offset + idx * 3],
    y: features[offset + idx * 3 + 1],
    z: features[offset + idx * 3 + 2]
  });

  const wrist = getPt(0);
  const thumbTip = getPt(4);
  const thumbMcp = getPt(2);
  const indexTip = getPt(8);
  const indexMcp = getPt(5);
  const middleTip = getPt(12);
  const middleMcp = getPt(9);
  const ringTip = getPt(16);
  const ringMcp = getPt(13);
  const pinkyTip = getPt(20);
  const pinkyMcp = getPt(17);

  const dist = (p1: { x: number; y: number }, p2: { x: number; y: number }) =>
    Math.hypot(p1.x - p2.x, p1.y - p2.y);

  const thumbDist = dist(wrist, thumbTip);
  const thumbMcpDist = dist(wrist, thumbMcp);
  const indexDist = dist(wrist, indexTip);
  const indexMcpDist = dist(wrist, indexMcp);
  const middleDist = dist(wrist, middleTip);
  const middleMcpDist = dist(wrist, middleMcp);
  const ringDist = dist(wrist, ringTip);
  const ringMcpDist = dist(wrist, ringMcp);
  const pinkyDist = dist(wrist, pinkyTip);
  const pinkyMcpDist = dist(wrist, pinkyMcp);

  return {
    thumbExtended: thumbDist > thumbMcpDist * 1.15,
    indexExtended: indexDist > indexMcpDist * 1.2,
    middleExtended: middleDist > middleMcpDist * 1.2,
    ringExtended: ringDist > ringMcpDist * 1.2,
    pinkyExtended: pinkyDist > pinkyMcpDist * 1.2,
    wristX: wrist.x,
    wristY: wrist.y,
    hasHand: true
  };
}

export function useGestureModel() {
  const [model, setModel] = useState<tf.LayersModel | null>(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [modelError, setModelError] = useState<string | null>(null);
  
  const modelRef = useRef<tf.LayersModel | null>(null);
  const sequenceBufferRef = useRef<number[][]>([]);
  const lastGestureRef = useRef<{ gesture: string; time: number } | null>(null);

  useEffect(() => {
    let active = true;

    async function loadModel() {
      try {
        setIsModelLoading(true);
        setModelError(null);
        
        await tf.ready();
        const loadedModel = await tf.loadLayersModel('/model/model.json');
        
        if (!active) return;
        
        modelRef.current = loadedModel;
        setModel(loadedModel);
        console.log("TF.js LSTM Model loaded successfully");
      } catch (err: any) {
        console.warn("Could not load /model/model.json, using hybrid classifier:", err);
        setModelError("Neural model offline. Using geometric hybrid engine.");
      } finally {
        if (active) setIsModelLoading(false);
      }
    }

    loadModel();

    return () => {
      active = false;
    };
  }, []);

  const classifyGeometricPose = (sequence: number[][]): { gesture: string; confidence: number } | null => {
    const latestFrame = sequence[sequence.length - 1];
    if (!latestFrame) return null;

    const leftPose = extractHandPose(latestFrame, 0);
    const rightPose = extractHandPose(latestFrame, 63);

    const activePose = leftPose.hasHand ? leftPose : rightPose.hasHand ? rightPose : null;
    const isDualHand = leftPose.hasHand && rightPose.hasHand;

    if (!activePose && !isDualHand) return null;

    // 1. Dual Hand -> CYCLING or Closed Fists -> CYCLING
    if (isDualHand) {
      return { gesture: 'CYCLING', confidence: 0.94 };
    }

    if (activePose) {
      const { thumbExtended, indexExtended, middleExtended, ringExtended, pinkyExtended } = activePose;

      // 2. PLANE (I-Love-You sign): Thumb, Index, Pinky extended; Middle & Ring closed
      if (thumbExtended && indexExtended && pinkyExtended && !middleExtended && !ringExtended) {
        return { gesture: 'PLANE', confidence: 0.96 };
      }

      // 3. COW (Y-shape): ONLY Thumb & Pinky extended; Index, Middle & Ring closed
      if (thumbExtended && pinkyExtended && !indexExtended && !middleExtended && !ringExtended) {
        return { gesture: 'COW', confidence: 0.96 };
      }

      // 4. CYCLING (Fist shape): All fingers closed
      if (!indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
        return { gesture: 'CYCLING', confidence: 0.91 };
      }

      // 5. HI or THANKS or FISH (Open Hand)
      if (indexExtended && middleExtended && ringExtended) {
        // Calculate motion delta over 20-frame sequence
        const firstFrame = sequence[0];
        const firstPoseLeft = extractHandPose(firstFrame, 0);
        const firstPoseRight = extractHandPose(firstFrame, 63);
        const firstActive = firstPoseLeft.hasHand ? firstPoseLeft : firstPoseRight;

        const deltaY = activePose.wristY - (firstActive ? firstActive.wristY : activePose.wristY);
        const deltaX = Math.abs(activePose.wristX - (firstActive ? firstActive.wristX : activePose.wristX));

        if (deltaY > 0.08) {
          // Hand moving downwards -> THANKS
          return { gesture: 'THANKS', confidence: 0.93 };
        } else if (deltaX > 0.12) {
          // Hand undulating horizontally -> FISH
          return { gesture: 'FISH', confidence: 0.92 };
        } else {
          // Open hand waving -> HI
          return { gesture: 'HI', confidence: 0.95 };
        }
      }
    }

    return null;
  };

  const predictSequence = useCallback(
    async (featureFrame: number[]): Promise<{ gesture: string; confidence: number } | null> => {
      // Append featureFrame to sequence buffer
      sequenceBufferRef.current.push(featureFrame);
      if (sequenceBufferRef.current.length > SEQUENCE_LENGTH) {
        sequenceBufferRef.current.shift();
      }

      // We only predict when we have at least 15 frames
      if (sequenceBufferRef.current.length < 15) {
        return null;
      }

      // Check if sequence has active landmarks (not all zeros)
      const hasLandmarks = sequenceBufferRef.current.some(frame => frame.some(v => v !== 0));
      if (!hasLandmarks) {
        return null;
      }

      // 1. First run Geometric Pose Classifier
      const geoResult = classifyGeometricPose(sequenceBufferRef.current);

      // 2. If TF.js model exists, run tensor inference
      let modelResult: { gesture: string; confidence: number } | null = null;
      if (modelRef.current) {
        try {
          const tensorInput = tf.tensor3d([sequenceBufferRef.current], [1, SEQUENCE_LENGTH, 126]);
          const prediction = modelRef.current.predict(tensorInput) as tf.Tensor;
          const scores = await prediction.data();
          
          tensorInput.dispose();
          prediction.dispose();

          // Check score variance across classes
          let maxIndex = 0;
          let maxScore = 0;
          let minScore = 1;
          for (let i = 0; i < scores.length; i++) {
            if (scores[i] > maxScore) {
              maxScore = scores[i];
              maxIndex = i;
            }
            if (scores[i] < minScore) {
              minScore = scores[i];
            }
          }

          // Only use model score if output distribution is non-flat (variance > 0.15)
          const variance = maxScore - minScore;
          if (variance > 0.15 && maxScore > 0.70) {
            modelResult = { gesture: VOCABULARY[maxIndex] || 'UNKNOWN', confidence: maxScore };
          }
        } catch (e) {
          console.error("TF inference error:", e);
        }
      }

      // Final decision: Combine Geometric Classifier & Model
      const finalResult = geoResult || modelResult;

      if (finalResult) {
        // Debounce predictions to avoid repeating every single frame
        const now = Date.now();
        if (
          !lastGestureRef.current ||
          lastGestureRef.current.gesture !== finalResult.gesture ||
          now - lastGestureRef.current.time > 2200
        ) {
          lastGestureRef.current = { gesture: finalResult.gesture, time: now };
          return finalResult;
        }
      }

      return null;
    },
    []
  );

  const getBufferFillRatio = useCallback(() => {
    return sequenceBufferRef.current.length / SEQUENCE_LENGTH;
  }, []);

  const clearBuffer = useCallback(() => {
    sequenceBufferRef.current = [];
  }, []);

  return {
    model,
    isModelLoading,
    modelError,
    predictSequence,
    getBufferFillRatio,
    clearBuffer,
    sequenceBuffer: sequenceBufferRef
  };
}
