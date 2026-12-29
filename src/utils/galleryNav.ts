/**
 * Pure index helpers for interactive project screenshot galleries.
 */

export function clampSlideIndex(index: number, count: number): number {
  if (!Number.isFinite(count) || count <= 0) return 0;
  if (!Number.isFinite(index)) return 0;
  const rounded = Math.trunc(index);
  return Math.min(count - 1, Math.max(0, rounded));
}

export function stepSlideIndex(current: number, delta: number, count: number): number {
  if (!Number.isFinite(count) || count <= 0) return 0;
  const safeCurrent = clampSlideIndex(current, count);
  const safeDelta = Number.isFinite(delta) ? Math.trunc(delta) : 0;
  return (((safeCurrent + safeDelta) % count) + count) % count;
}

export function formatSlideCounter(index: number, count: number): string {
  const total = Math.max(0, Math.trunc(Number.isFinite(count) ? count : 0));
  if (total === 0) return '00 / 00';
  const current = clampSlideIndex(index, total) + 1;
  return `${String(current).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
}
