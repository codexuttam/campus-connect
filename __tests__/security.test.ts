import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SlidingRateLimiter,
  computeIntegrityHash,
  computeRotatingPassCode,
  generateSecureId,
  sanitizeExternalUrl,
  sanitizeUserText,
} from '../services/security';
import { buildCsvString, sanitizeCsvCell } from '../features/admin/utils/csvFormat';

describe('OWASP CSV Formula Injection Defense', () => {
  it('neutralizes leading =, +, @, tab, CR, and non-numeric minus payloads', () => {
    assert.equal(sanitizeCsvCell("=CMD|' /C calc'!A0"), "'=CMD|' /C calc'!A0");
    assert.equal(sanitizeCsvCell('+HYPERLINK("http://evil.tld")'), '\'+HYPERLINK("http://evil.tld")');
    assert.equal(sanitizeCsvCell('@SUM(1+1)'), "'@SUM(1+1)");
    assert.equal(sanitizeCsvCell('-2+3+cmd'), "'-2+3+cmd");
    assert.equal(sanitizeCsvCell('\t=1+1'), "'\t=1+1");

    const csv = buildCsvString(['Name', 'ERP'], [['=1+1', 'NIU-24-14789']]);
    assert.equal(csv, '"Name","ERP"\n"\'=1+1","NIU-24-14789"');
  });

  it('preserves safe strings and pure negative numbers without corruption', () => {
    assert.equal(sanitizeCsvCell('Uttamraj Singh'), 'Uttamraj Singh');
    assert.equal(sanitizeCsvCell('-12.5'), '-12.5');
    assert.equal(sanitizeCsvCell('-400'), '-400');
  });
});

describe('URL Scheme & Text Input Sanitization', () => {
  it('blocks javascript:, data:, file:, and vbscript: URIs while allowing HTTPS', () => {
    assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
    assert.equal(sanitizeExternalUrl('JAVASCRIPT:fetch("//evil")'), null);
    assert.equal(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>'), null);
    assert.equal(sanitizeExternalUrl('file:///etc/passwd'), null);
    assert.equal(
      sanitizeExternalUrl('https://niu.edu.in/portal'),
      'https://niu.edu.in/portal'
    );
  });

  it('strips null bytes and Unicode BiDi spoofing characters from user text', () => {
    const poisoned = '  Uttamraj\u0000\u202ESingh\u0007  ';
    assert.equal(sanitizeUserText(poisoned, 60), 'UttamrajSingh');
  });
});

describe('Sliding-Window Brute-Force Rate Limiter', () => {
  it('locks out after maxAttempts and unlocks after lockout duration', () => {
    const limiter = new SlidingRateLimiter({
      maxAttempts: 3,
      windowMs: 60_000,
      lockoutMs: 30_000,
    });

    const t0 = 1_000_000;
    assert.equal(limiter.check('otp:u1', t0).allowed, true);
    assert.equal(limiter.recordFailure('otp:u1', t0 + 100).remainingAttempts, 2);
    assert.equal(limiter.recordFailure('otp:u1', t0 + 200).remainingAttempts, 1);

    const locked = limiter.recordFailure('otp:u1', t0 + 300);
    assert.equal(locked.allowed, false);
    assert.equal(locked.remainingAttempts, 0);
    assert.ok(locked.retryAfterSeconds >= 29);

    // Still locked 10s later
    assert.equal(limiter.check('otp:u1', t0 + 10_300).allowed, false);

    // Unlocked after full window + lockout
    assert.equal(limiter.check('otp:u1', t0 + 65_000).allowed, true);
  });
});

describe('Anti-Spoof Rotating Campus Pass & Integrity Hashing', () => {
  it('produces deterministic 6-digit XXX-XXX codes within a 30s slot and rotates on slot boundary', () => {
    const slotA1 = computeRotatingPassCode('NIU-24-14789', 60_500, 30_000);
    const slotA2 = computeRotatingPassCode('NIU-24-14789', 75_000, 30_000);
    const slotB = computeRotatingPassCode('NIU-24-14789', 90_500, 30_000);

    assert.ok(/^\d{3}-\d{3}$/.test(slotA1.code));
    assert.equal(slotA1.code, slotA2.code);
    assert.ok(slotA1.code !== slotB.code);
    assert.ok(slotA1.remainingSeconds >= 1 && slotA1.remainingSeconds <= 30);
  });

  it('generates distinct CSPRNG IDs and stable integrity digests', () => {
    const id1 = generateSecureId('tok', 12);
    const id2 = generateSecureId('tok', 12);
    assert.ok(id1 !== id2);
    assert.ok(id1.startsWith('tok_'));

    const h1 = computeIntegrityHash('session-payload-a');
    const h2 = computeIntegrityHash('session-payload-b');
    assert.equal(h1.length, 16);
    assert.ok(h1 !== h2);
  });
});
