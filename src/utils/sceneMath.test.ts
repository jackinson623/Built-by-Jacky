import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clamp01,
  getCrossfadeState,
  getFloatingCardAnchor,
} from './sceneMath';

test('clamp01 bounds values and handles non-finite numbers', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(Number.NaN), 0);
});

test('getCrossfadeState holds each screen and smoothly blends opacity without zoom', () => {
  const start = getCrossfadeState(0);
  assert.equal(start.activeIndex, 0);
  assert.equal(start.opacities[0], 1);
  assert.equal(start.opacities[1], 0);
  assert.equal(start.opacities[2], 0);

  const midBlend = getCrossfadeState(0.32);
  assert.ok(midBlend.opacities[0] > 0.2 && midBlend.opacities[0] < 0.8);
  assert.ok(midBlend.opacities[1] > 0.2 && midBlend.opacities[1] < 0.8);
  assert.equal(midBlend.opacities[2], 0);

  const holdMiddle = getCrossfadeState(0.5);
  assert.equal(holdMiddle.activeIndex, 1);
  assert.equal(holdMiddle.opacities[1], 1);

  const end = getCrossfadeState(1);
  assert.equal(end.activeIndex, 2);
  assert.equal(end.opacities[2], 1);
  assert.equal(end.opacities[0], 0);
});

test('getFloatingCardAnchor opens left for right-side pins and stays inside bounds', () => {
  const rightPin = getFloatingCardAnchor(90, 46);
  assert.equal(rightPin.side, 'left');
  assert.ok(rightPin.cardLeft >= 4);
  assert.ok(rightPin.lineEndX < rightPin.lineStartX);

  const leftPin = getFloatingCardAnchor(18, 72);
  assert.equal(leftPin.side, 'right');
  assert.ok(leftPin.cardLeft + 30 <= 96);
  assert.ok(leftPin.lineEndX > leftPin.lineStartX);
});
