export interface SectionPosition {
  id: string;
  top: number;
}

/**
 * Computes a composed, distance-scaled scroll duration in milliseconds.
 * Gives every jump enough breathing room for a gentle ease-in and long, silky stop.
 */
export function computeScrollDurationMs(distancePx: number): number {
  const absDistance = Math.abs(distancePx);
  if (absDistance < 2) return 0;
  const scaled = 720 + absDistance * 0.19;
  return Math.round(Math.min(1650, Math.max(720, scaled)));
}

/**
 * Smooth cubic ease-in-out curve kept for symmetric transitions.
 */
export function easeInOutCubic(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

/**
 * Luxury camera-dolly scroll curve: cubic-bezier(0.36, 0, 0.12, 1).
 * Eases gently off the mark, glides smoothly through the middle, then spends
 * the majority of the curve slowly feathering down to zero velocity.
 */
export function easeSmoothScroll(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  if (x === 0 || x === 1) return x;

  const p1x = 0.36;
  const p2x = 0.12;
  const sampleX = (u: number) =>
    3 * (1 - u) * (1 - u) * u * p1x + 3 * (1 - u) * u * u * p2x + u * u * u;
  const sampleDX = (u: number) =>
    3 * (1 - u) * (1 - u) * p1x +
    6 * (1 - u) * u * (p2x - p1x) +
    3 * u * u * (1 - p2x);
  const sampleY = (u: number) => 3 * (1 - u) * u * u + u * u * u; // p1y = 0, p2y = 1

  // Solve sampleX(u) = x via Newton-Raphson with bounded clamp
  let u = x;
  for (let i = 0; i < 6; i++) {
    const err = sampleX(u) - x;
    const dx = sampleDX(u);
    if (Math.abs(err) < 1e-6 || Math.abs(dx) < 1e-6) break;
    u = Math.min(1, Math.max(0, u - err / dx));
  }

  return sampleY(u);
}

/**
 * Determines which section owns the active nav state given scroll position,
 * sticky header height, viewport height, and document scroll height.
 */
export function getActiveSectionId(
  sections: SectionPosition[],
  scrollY: number,
  headerOffset: number,
  viewportHeight = 900,
  docHeight = 0,
): string {
  if (sections.length === 0) return '';

  // If user reached the very bottom, activate the last section cleanly.
  if (docHeight > 0 && scrollY + viewportHeight >= docHeight - 24) {
    return sections[sections.length - 1].id;
  }

  const probeY = scrollY + headerOffset + Math.min(140, Math.max(64, viewportHeight * 0.16));
  let active = sections[0].id;

  for (const section of sections) {
    if (section.top <= probeY) {
      active = section.id;
    } else {
      break;
    }
  }

  return active;
}

export interface SmoothScrollHandle {
  cancel: () => void;
}

const INTERRUPT_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
]);

/**
 * Smoothly scrolls vertically in either direction (down OR up) to targetY,
 * immediately canceling on manual wheel/touch/nav-key input.
 */
export function smoothScrollToY(
  targetY: number,
  options?: {
    onDone?: () => void;
    onCancel?: () => void;
    getScrollY?: () => number;
    getMaxY?: () => number;
    setScrollY?: (y: number) => void;
  },
): SmoothScrollHandle {
  const getScrollY = options?.getScrollY ?? (() => window.scrollY);
  const getMaxY =
    options?.getMaxY ??
    (() => Math.max(0, document.documentElement.scrollHeight - window.innerHeight));
  const setScrollY =
    options?.setScrollY ??
    ((y: number) => window.scrollTo({ top: y, behavior: 'auto' }));

  const maxY = Math.max(0, getMaxY());
  const clampedTarget = Math.min(maxY, Math.max(0, targetY));
  const startY = getScrollY();
  const delta = clampedTarget - startY;

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || Math.abs(delta) < 2) {
    setScrollY(clampedTarget);
    options?.onDone?.();
    return { cancel: () => {} };
  }

  const duration = computeScrollDurationMs(delta);
  let rafId: number | null = null;
  let finished = false;
  let startTime: number | null = null;

  const cleanup = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.removeEventListener('wheel', handleManualInterrupt);
    window.removeEventListener('touchstart', handleManualInterrupt);
    window.removeEventListener('pointerdown', handlePointerInterrupt);
    window.removeEventListener('keydown', handleKeyInterrupt);
  };

  const cancel = () => {
    if (finished) return;
    finished = true;
    cleanup();
    options?.onCancel?.();
  };

  const handleManualInterrupt = () => cancel();
  const handlePointerInterrupt = (e: PointerEvent) => {
    if (e.target instanceof Element && e.target.closest('a[href^="#"], button')) {
      return;
    }
    cancel();
  };
  const handleKeyInterrupt = (e: KeyboardEvent) => {
    if (INTERRUPT_KEYS.has(e.key)) {
      cancel();
    }
  };

  window.addEventListener('wheel', handleManualInterrupt, { passive: true });
  window.addEventListener('touchstart', handleManualInterrupt, { passive: true });
  window.addEventListener('pointerdown', handlePointerInterrupt, { passive: true });
  window.addEventListener('keydown', handleKeyInterrupt);

  const step = (now: number) => {
    if (finished) return;
    if (startTime === null) startTime = now;
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeSmoothScroll(progress);

    const nextY = progress >= 1 ? clampedTarget : startY + delta * eased;
    setScrollY(nextY);

    if (progress >= 1) {
      finished = true;
      cleanup();
      options?.onDone?.();
      return;
    }

    rafId = requestAnimationFrame(step);
  };

  rafId = requestAnimationFrame(step);

  return { cancel };
}
