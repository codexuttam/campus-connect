const FORMULA_TRIGGER_REGEX = /^[\s]*[=+@\t\r]/;
const DANGEROUS_MINUS_REGEX = /^[\s]*-(?![0-9]+(?:\.[0-9]+)?\s*$)/;

/**
 * Neutralizes spreadsheet formula injection (CSV / DDE attacks) per OWASP guidance
 * while preserving clean RFC-4180 double-quote escaping and pure negative numbers.
 */
export function sanitizeCsvCell(val: string): string {
  const raw = String(val ?? '').replace(/\u0000/g, '');
  if (FORMULA_TRIGGER_REGEX.test(raw) || DANGEROUS_MINUS_REGEX.test(raw)) {
    return `'${raw}`;
  }
  return raw;
}

export function buildCsvString(headers: string[], rows: string[][]): string {
  const escapeCell = (val: string) => `"${sanitizeCsvCell(val).replace(/"/g, '""')}"`;
  return [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');
}
