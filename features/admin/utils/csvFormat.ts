export function buildCsvString(headers: string[], rows: string[][]): string {
  const escapeCell = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
  return [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');
}
