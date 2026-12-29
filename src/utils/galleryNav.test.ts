import assert from 'node:assert/strict';
import test from 'node:test';
import { clampSlideIndex, formatSlideCounter, stepSlideIndex } from './galleryNav';

test('clampSlideIndex keeps index within valid bounds', () => {
  assert.equal(clampSlideIndex(-2, 3), 0);
  assert.equal(clampSlideIndex(1, 3), 1);
  assert.equal(clampSlideIndex(9, 3), 2);
  assert.equal(clampSlideIndex(Number.NaN, 3), 0);
  assert.equal(clampSlideIndex(1, 0), 0);
});

test('stepSlideIndex wraps forward and backward cleanly', () => {
  assert.equal(stepSlideIndex(0, 1, 3), 1);
  assert.equal(stepSlideIndex(2, 1, 3), 0);
  assert.equal(stepSlideIndex(0, -1, 3), 2);
  assert.equal(stepSlideIndex(1, -1, 2), 0);
  assert.equal(stepSlideIndex(0, 1, 0), 0);
});

test('formatSlideCounter returns zero-padded 1-based counters', () => {
  assert.equal(formatSlideCounter(0, 3), '01 / 03');
  assert.equal(formatSlideCounter(2, 3), '03 / 03');
  assert.equal(formatSlideCounter(1, 2), '02 / 02');
  assert.equal(formatSlideCounter(0, 0), '00 / 00');
});
