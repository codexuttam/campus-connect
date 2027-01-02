/**
 * NIU Connect Security, Sanitization, Rate-Limiting & Anti-Spoof Core
 *
 * Pure TypeScript module (zero React Native runtime imports) so both app bundles
 * and Node unit tests validate identical security invariants.
 */

declare const __DEV__: boolean | undefined;

export function isDevRuntime(): boolean {
  if (typeof __DEV__ !== 'undefined') {
    return Boolean(__DEV__);
  }
  const proc = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process;
  return Boolean(proc && proc.env?.NODE_ENV !== 'production');
}

/**
 * Dual 32-bit FNV-1a + DJB2 hex digest for fast deterministic integrity signing
 * and offline time-windowed verification codes.
 */
export function computeIntegrityHash(payload: string): string {
  let fnv = 0x811c9dc5;
  let djb = 5381;

  for (let i = 0; i < payload.length; i++) {
    const code = payload.charCodeAt(i);
    fnv ^= code;
    fnv = Math.imul(fnv, 0x01000193);
    djb = (Math.imul(djb, 33) ^ code) >>> 0;
  }

  const left = (fnv >>> 0).toString(16).padStart(8, '0');
  const right = (djb >>> 0).toString(16).padStart(8, '0');
  return `${left}${right}`;
}

let fallbackCounter = 0;

/**
 * Generates high-entropy identifiers and session tokens using Web Crypto CSPRNG
 * (`crypto.getRandomValues`) when available.
 */
export function generateSecureId(prefix = 'niu', byteLength = 12): string {
  const safeLen = Math.max(6, Math.min(32, byteLength));
  const cryptoObj =
    typeof globalThis !== 'undefined' ? (globalThis as { crypto?: Crypto }).crypto : undefined;

  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const bytes = new Uint8Array(safeLen);
    cryptoObj.getRandomValues(bytes);
    let hex = '';
    for (let i = 0; i < bytes.length; i++) {
      hex += bytes[i].toString(16).padStart(2, '0');
    }
    return `${prefix}_${hex}`;
  }

  fallbackCounter = (fallbackCounter + 1) & 0xffff;
  const stamp = Date.now().toString(36);
  const digest = computeIntegrityHash(`${prefix}:${Date.now()}:${fallbackCounter}`);
  return `${prefix}_${stamp}_${digest}`;
}

// Strips null bytes, C0/C1 control chars (preserving \n and \t), and Unicode BiDi override chars
const UNSAFE_TEXT_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g;

/**
 * Sanitizes user-authored text against null-byte injection, invisible control chars,
 * and right-to-left override spoofing.
 */
export function sanitizeUserText(input: string, maxLength = 2000): string {
  if (typeof input !== 'string') return '';
  return input.replace(UNSAFE_TEXT_REGEX, '').trim().slice(0, maxLength);
}

/**
 * Validates external URLs against XSS/local-file URI schemes (`javascript:`, `data:`, `file:`, `vbscript:`).
 * Enforces `https://` except `http://localhost` / `http://127.0.0.1` when `allowHttpInDev` is enabled in dev.
 */
export function sanitizeExternalUrl(
  rawUrl: string,
  options: { allowHttpInDev?: boolean } = { allowHttpInDev: true }
): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || UNSAFE_TEXT_REGEX.test(trimmed)) return null;

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();

    if (protocol === 'https:') {
      return parsed.toString();
    }

    if (
      protocol === 'http:' &&
      options.allowHttpInDev !== false &&
      isDevRuntime() &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return parsed.toString();
    }

    return null;
  } catch {
    return null;
  }
}

export interface RateLimitStatus {
  allowed: boolean;
  remainingAttempts: number;
  retryAfterSeconds: number;
}

interface BucketEntry {
  failures: number[];
  lockedUntil: number;
}

/**
 * Sliding-window brute-force limiter for OTP verification, Admin step-up PIN,
 * and sensitive client actions.
 */
export class SlidingRateLimiter {
  private readonly buckets = new Map<string, BucketEntry>();
  private readonly maxAttempts: number;
  private readonly windowMs: number;
  private readonly lockoutMs: number;

  constructor(config: { maxAttempts: number; windowMs: number; lockoutMs?: number }) {
    this.maxAttempts = Math.max(1, config.maxAttempts);
    this.windowMs = Math.max(1000, config.windowMs);
    this.lockoutMs = config.lockoutMs ?? this.windowMs;
  }

  check(key: string, nowMs = Date.now()): RateLimitStatus {
    const entry = this.buckets.get(key);
    if (!entry) {
      return {
        allowed: true,
        remainingAttempts: this.maxAttempts,
        retryAfterSeconds: 0,
      };
    }

    if (entry.lockedUntil > nowMs) {
      return {
        allowed: false,
        remainingAttempts: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((entry.lockedUntil - nowMs) / 1000)),
      };
    }

    const cutoff = nowMs - this.windowMs;
    const recent = entry.failures.filter((ts) => ts > cutoff);
    entry.failures = recent;

    if (recent.length >= this.maxAttempts) {
      entry.lockedUntil = nowMs + this.lockoutMs;
      return {
        allowed: false,
        remainingAttempts: 0,
        retryAfterSeconds: Math.max(1, Math.ceil(this.lockoutMs / 1000)),
      };
    }

    return {
      allowed: true,
      remainingAttempts: Math.max(0, this.maxAttempts - recent.length),
      retryAfterSeconds: 0,
    };
  }

  recordFailure(key: string, nowMs = Date.now()): RateLimitStatus {
    const current = this.check(key, nowMs);
    if (!current.allowed) return current;

    const entry = this.buckets.get(key) ?? { failures: [], lockedUntil: 0 };
    entry.failures.push(nowMs);

    if (entry.failures.length >= this.maxAttempts) {
      entry.lockedUntil = nowMs + this.lockoutMs;
    }

    this.buckets.set(key, entry);
    return this.check(key, nowMs);
  }

  reset(key: string): void {
    this.buckets.delete(key);
  }
}

export interface RotatingPassState {
  code: string;
  remainingSeconds: number;
  windowSeconds: number;
  progressPercent: number;
}

/**
 * Generates a deterministic 30-second rotating verification code for NIU Digital IDs
 * and campus event passes so static screenshots cannot be replayed at entry gates.
 */
export function computeRotatingPassCode(
  seed: string,
  nowMs = Date.now(),
  windowMs = 30_000
): RotatingPassState {
  const safeWindow = Math.max(5_000, windowMs);
  const slot = Math.floor(nowMs / safeWindow);
  const elapsedMs = ((nowMs % safeWindow) + safeWindow) % safeWindow;
  const remainingMs = safeWindow - elapsedMs;

  const digest = computeIntegrityHash(`${seed || 'niu-scholar'}:${slot}:niu-gate-v1`);
  const numeric = parseInt(digest.slice(0, 8), 16) % 1_000_000;
  const sixDigits = String(numeric).padStart(6, '0');
  const code = `${sixDigits.slice(0, 3)}-${sixDigits.slice(3, 6)}`;

  const windowSeconds = Math.round(safeWindow / 1000);
  const remainingSeconds = Math.max(1, Math.ceil(remainingMs / 1000));
  const progressPercent = Math.max(
    0,
    Math.min(100, Math.round((remainingMs / safeWindow) * 100))
  );

  return {
    code,
    remainingSeconds,
    windowSeconds,
    progressPercent,
  };
}
