export const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8], // Index
  [5, 9], [9, 10], [10, 11], [11, 12], // Middle
  [9, 13], [13, 14], [14, 15], [15, 16], // Ring
  [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
  [0, 17] // Palm base
];

export function drawHandLandmarks(
  ctx: CanvasRenderingContext2D,
  landmarks: Array<{ x: number; y: number; z: number }>,
  isRightHand: boolean = true
) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;

  const mainColor = isRightHand ? '#06b6d4' : '#f59e0b';
  const jointColor = isRightHand ? '#67e8f9' : '#fde047';

  // Draw connections
  ctx.strokeStyle = mainColor;
  ctx.lineWidth = 3;
  ctx.shadowColor = mainColor;
  ctx.shadowBlur = 8;

  HAND_CONNECTIONS.forEach(([i, j]) => {
    const p1 = landmarks[i];
    const p2 = landmarks[j];
    if (!p1 || !p2) return;

    ctx.beginPath();
    ctx.moveTo(p1.x * width, p1.y * height);
    ctx.lineTo(p2.x * width, p2.y * height);
    ctx.stroke();
  });

  // Draw landmark points
  landmarks.forEach((lm, idx) => {
    const x = lm.x * width;
    const y = lm.y * height;

    // Fingertips (4, 8, 12, 16, 20) get larger glow nodes
    const isTip = [4, 8, 12, 16, 20].includes(idx);
    const radius = isTip ? 6 : 4;

    ctx.fillStyle = isTip ? '#ffffff' : jointColor;
    ctx.shadowColor = isTip ? '#ffffff' : jointColor;
    ctx.shadowBlur = isTip ? 12 : 6;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fill();
  });

  // Reset shadow
  ctx.shadowBlur = 0;
}
