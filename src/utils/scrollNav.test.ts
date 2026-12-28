import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeScrollDurationMs,
  easeInOutCubic,
  getActiveSectionId,
} from './scrollNav.ts';

test('computeScrollDurationMs scales smoothly with distance and clamps bounds', () => {
  assert.equal(computeScrollDurationMs(0), 0);
  assert.equal(computeScrollDurationMs(1), 0);
  assert.equal(computeScrollDurationMs(100), 404);
  assert.equal(computeScrollDurationMs(-100), 404);
  assert.equal(computeScrollDurationMs(1000), 620);
  assert.equal(computeScrollDurationMs(6000), 920);
  assert.equal(computeScrollDurationMs(-6000), 920);
});

test('easeInOutCubic stays bounded and symmetric', () => {
  assert.equal(easeInOutCubic(-0.2), 0);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.equal(easeInOutCubic(1.4), 1);
  assert.ok(easeInOutCubic(0.25) < 0.25);
  assert.ok(easeInOutCubic(0.75) > 0.75);
});

test('getActiveSectionId tracks sections bidirectionally and respects bottom anchor', () => {
  const sections = [
    { id: 'showcase', top: 760 },
    { id: 'work', top: 1620 },
    { id: 'compare', top: 2480 },
    { id: 'process', top: 3250 },
    { id: 'contact', top: 3980 },
  ];

  // Near top before showcase
  assert.equal(getActiveSectionId(sections, 0, 72, 900, 4800), 'showcase');
  // Scrolled into work
  assert.equal(getActiveSectionId(sections, 1520, 72, 900, 4800), 'work');
  // Scrolled back up into showcase
  assert.equal(getActiveSectionId(sections, 900, 72, 900, 4800), 'showcase');
  // At very bottom activates final section
  assert.equal(getActiveSectionId(sections, 3890, 72, 900, 4800), 'contact');
  // Empty safety
  assert.equal(getActiveSectionId([], 0, 72, 900, 4800), '');
});
