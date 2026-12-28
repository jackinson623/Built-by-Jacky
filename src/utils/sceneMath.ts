export interface CrossfadeState {
  activeIndex: 0 | 1 | 2;
  opacities: [number, number, number];
  segmentProgress: number;
}

export interface FloatingAnchor {
  cardLeft: number;
  cardTop: number;
  lineStartX: number;
  lineStartY: number;
  lineEndX: number;
  lineEndY: number;
  side: 'left' | 'right';
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Pure crossfade curve across 3 static screens (no zooming or panning).
 * Each screen holds crisply before smoothly blending into the next.
 */
export function getCrossfadeState(progress: number): CrossfadeState {
  const p = clamp01(progress);

  // Hold 0: [0.00, 0.24], Crossfade 0->1: [0.24, 0.40]
  // Hold 1: [0.40, 0.62], Crossfade 1->2: [0.62, 0.78]
  // Hold 2: [0.78, 1.00]
  const fade01 = smoothstep(0.24, 0.40, p);
  const fade12 = smoothstep(0.62, 0.78, p);

  const o0 = 1 - fade01;
  const o1 = fade01 * (1 - fade12);
  const o2 = fade12;

  let activeIndex: 0 | 1 | 2 = 0;
  let segmentProgress = clamp01(p / 0.34);

  if (p >= 0.70) {
    activeIndex = 2;
    segmentProgress = clamp01((p - 0.68) / 0.32);
  } else if (p >= 0.32) {
    activeIndex = 1;
    segmentProgress = clamp01((p - 0.32) / 0.36);
  }

  return {
    activeIndex,
    opacities: [o0, o1, o2],
    segmentProgress,
  };
}

/**
 * Computes a collision-safe floating card anchor (in stage %) and SVG leader
 * line endpoints so one callout card opens beside the clicked pin without
 * clipping outside the stage bounds.
 */
export function getFloatingCardAnchor(pinX: number, pinY: number): FloatingAnchor {
  const x = Math.min(95, Math.max(5, pinX));
  const y = Math.min(92, Math.max(8, pinY));
  const openLeft = x > 54;
  const side: 'left' | 'right' = openLeft ? 'left' : 'right';

  const cardWidthPct = 30;
  const cardHeightPct = 22;
  const offsetX = 10;

  let cardLeft = openLeft ? x - offsetX - cardWidthPct : x + offsetX;
  cardLeft = Math.min(96 - cardWidthPct, Math.max(4, cardLeft));

  let cardTop = y - cardHeightPct / 2;
  cardTop = Math.min(94 - cardHeightPct, Math.max(6, cardTop));

  const lineEndX = openLeft ? cardLeft + cardWidthPct : cardLeft;
  const lineEndY = cardTop + cardHeightPct / 2;

  return {
    cardLeft,
    cardTop,
    lineStartX: x,
    lineStartY: y,
    lineEndX,
    lineEndY,
    side,
  };
}
