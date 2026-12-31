/**
 * Pure capacity ratio parser for NIU Connect Campus Hub cards
 * (Hackathons, Events, Webinars).
 *
 * Parses strings like "412 / 500" or "745 / 1,000" into numeric counts
 * and a clamped 0..100 fill percentage.
 */
export interface CapacityRatio {
  current: number;
  capacity: number;
  percent: number;
}

export function parseCapacityRatio(raw: string): CapacityRatio {
  const parts = raw.split('/').map((part) => {
    const digits = part.replace(/[^0-9]/g, '');
    return digits ? Number(digits) : 0;
  });

  if (parts.length < 2 || parts[1] <= 0) {
    return { current: parts[0] || 0, capacity: 0, percent: 0 };
  }

  const current = Math.max(0, parts[0]);
  const capacity = parts[1];
  const percent = Math.max(0, Math.min(100, Math.round((current / capacity) * 100)));

  return { current, capacity, percent };
}
