import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MAX_CSV_BYTES,
  MAX_CSV_ROWS,
  createInitialOnboardValues,
  extractGuideSlug,
  getYouTubeEmbedUrl,
  normalizeWorkerUrl,
  parseQuotesCsv,
  resolveAppRoute,
  validateOnboardStep,
} from './quoteback';

test('normalizeWorkerUrl strips trailing slashes and rejects non-http values', () => {
  assert.equal(
    normalizeWorkerUrl('https://quoteback.example.workers.dev///'),
    'https://quoteback.example.workers.dev',
  );
  assert.equal(normalizeWorkerUrl('  '), '');
  assert.equal(normalizeWorkerUrl('ftp://invalid.example'), '');
  assert.equal(normalizeWorkerUrl(undefined), '');
});

test('resolveAppRoute handles /onboard, /privacy, /guides, trailing slashes, and home fallback', () => {
  assert.equal(resolveAppRoute('/onboard'), 'onboard');
  assert.equal(resolveAppRoute('/onboard/'), 'onboard');
  assert.equal(resolveAppRoute('/privacy'), 'privacy');
  assert.equal(resolveAppRoute('/PRIVACY/'), 'privacy');
  assert.equal(resolveAppRoute('/guides'), 'guides');
  assert.equal(resolveAppRoute('/guides/sign-shop-quote-follow-up'), 'guides');
  assert.equal(extractGuideSlug('/guides'), null);
  assert.equal(extractGuideSlug('/guides/sign-shop-quote-follow-up/'), 'sign-shop-quote-follow-up');
  assert.equal(resolveAppRoute('/'), 'home');
  assert.equal(resolveAppRoute('/anything-else'), 'home');
});

test('parseQuotesCsv parses quoted fields and counts data rows accurately', () => {
  const csv = [
    'First Name,Email,Project,Amount',
    '"Smith, Jordan",jordan@example.com,"Sprinter van wrap, full","$5,800"',
    'Alex Chen,alex@example.com,Storefront channel letters,$9800',
    ',,,',
  ].join('\n');

  const res = parseQuotesCsv(csv);
  assert.equal(res.ok, true);
  assert.deepEqual(res.headers, ['First Name', 'Email', 'Project', 'Amount']);
  assert.equal(res.rowCount, 2);
  assert.equal(res.truncated, false);
  assert.equal(res.rows[0][0], 'Smith, Jordan');
  assert.equal(res.rows[0][2], 'Sprinter van wrap, full');
});

test('getYouTubeEmbedUrl parses watch, short, and embed links safely', () => {
  assert.equal(getYouTubeEmbedUrl(''), '');
  assert.equal(getYouTubeEmbedUrl('https://example.com/video'), '');
  assert.equal(
    getYouTubeEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1',
  );
  assert.equal(
    getYouTubeEmbedUrl('https://youtu.be/dQw4w9WgXcQ'),
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1',
  );
});

test('parseQuotesCsv enforces 2MB limit, 500-row cap, and unclosed quotes', () => {
  const tooBig = parseQuotesCsv('a,b\n1,2', MAX_CSV_BYTES + 1);
  assert.equal(tooBig.ok, false);
  assert.match(tooBig.error ?? '', /2MB/);

  const unclosed = parseQuotesCsv('Name,Email\n"Jordan,jordan@example.com');
  assert.equal(unclosed.ok, false);

  const manyRows = ['Name,Email', ...Array.from({ length: MAX_CSV_ROWS + 20 }, (_, i) => `Lead ${i},lead${i}@ex.com`)].join('\n');
  const capped = parseQuotesCsv(manyRows);
  assert.equal(capped.ok, true);
  assert.equal(capped.rowCount, MAX_CSV_ROWS);
  assert.equal(capped.truncated, true);
});

test('validateOnboardStep validates shop footer details, DNS fields, and 60-day compliance checkbox', () => {
  const blank = createInitialOnboardValues('');
  const step0Errors = validateOnboardStep(0, blank);
  assert.ok(step0Errors.businessName);
  assert.ok(step0Errors.ownerName);
  assert.ok(step0Errors.replyEmail);
  assert.ok(step0Errors.shopStreetAddress);
  assert.ok(step0Errors.primaryCityArea);

  const validStep0 = {
    ...blank,
    businessName: 'Metro Wrap Co',
    ownerName: 'Mike Torres',
    replyEmail: 'mike@metrowrapco.com',
    shopStreetAddress: '4120 SE Hawthorne Blvd, Portland, OR 97214',
    primaryCityArea: 'Portland metro',
  };
  assert.deepEqual(validateOnboardStep(0, validStep0), {});

  const step1Errors = validateOnboardStep(1, { ...validStep0, fromDisplayName: '', sendingPrefix: '' });
  assert.ok(step1Errors.fromDisplayName);
  assert.ok(step1Errors.sendingPrefix);
  assert.deepEqual(
    validateOnboardStep(1, { ...validStep0, fromDisplayName: 'Mike at Metro Wrap Co' }),
    {},
  );

  assert.deepEqual(validateOnboardStep(2, validStep0), {});

  const step3Errors = validateOnboardStep(3, validStep0);
  assert.ok(step3Errors.complianceConfirmed);

  assert.deepEqual(
    validateOnboardStep(3, { ...validStep0, complianceConfirmed: true }),
    {},
  );
});
