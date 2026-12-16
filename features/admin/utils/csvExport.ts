import { Platform } from 'react-native';
import { shareContent } from '../../../services/share';

export function buildCsvString(headers: string[], rows: string[][]): string {
  const escapeCell = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
  return [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n');
}

export async function downloadOrShareCsv(
  filename: string,
  headers: string[],
  rows: string[][]
): Promise<'downloaded' | 'shared'> {
  const csv = buildCsvString(headers, rows);

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return 'downloaded';
    } catch {
      // Fallback to native share helper below
    }
  }

  await shareContent({
    title: filename,
    message: csv,
  });
  return 'shared';
}
