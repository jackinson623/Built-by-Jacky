import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMailtoUrl, isInquiryValid, validateInquiry } from './validation';

test('validateInquiry flags empty and malformed fields', () => {
  const errors = validateInquiry({
    name: 'A',
    email: 'not-an-email',
    siteOrHandle: '',
    goal: 'short',
  });

  assert.equal(isInquiryValid(errors), false);
  assert.ok(errors.name);
  assert.ok(errors.email);
  assert.ok(errors.siteOrHandle);
  assert.ok(errors.goal);
});

test('validateInquiry accepts valid sprint inquiries', () => {
  const errors = validateInquiry({
    name: 'Maya Lin',
    email: 'maya@atelier.co',
    siteOrHandle: 'Metro Wrap Co',
    goal: 'Looking to reactivate about 40 stalled van wrap quotes.',
  });

  assert.equal(isInquiryValid(errors), true);
  assert.deepEqual(errors, {});
});

test('buildMailtoUrl encodes recipient, subject, and body', () => {
  const url = buildMailtoUrl({
    name: 'Maya Lin',
    email: 'maya@atelier.co',
    siteOrHandle: 'atelier.co',
    goal: 'Homepage redesign idea',
  });

  assert.ok(url.startsWith('mailto:jackinson6435@gmail.com?subject='));
  assert.ok(url.includes(encodeURIComponent('Maya Lin')));
  assert.ok(url.includes(encodeURIComponent('atelier.co')));
});
