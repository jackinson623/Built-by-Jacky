export interface SectionPosition {
  id: string;
  top: number;
}

/**
 * Computes a calm, distance-scaled scroll duration in milliseconds.
 * Short hops stay snappy; long bidirectional jumps feel composed without dragging.
 */
export function computeScrollDurationMs(distancePx: number): number {
  const absDistance = Math.abs(distancePx);
  if (absDistance < 2) return 0;
  const scaled = 380 + absDistance * 0.24;
  return Math.round(Math.min(920, Math.max(400, scaled)));
}

/**
 * Smooth cubic ease-in-out curve for programmatic bidirectional navigation.
 */
export function easeInOutCubic(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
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
  },
): SmoothScrollHandle {
  const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clampedTarget = Math.min(maxY, Math.max(0, targetY));
  const startY = window.scrollY;
  const delta = clampedTarget - startY;

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || Math.abs(delta) < 2) {
    window.scrollTo({ top: clampedTarget, behavior: 'auto' });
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
    const eased = easeInOutCubic(progress);

    window.scrollTo({ top: startY + delta * eased, behavior: 'auto' });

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
