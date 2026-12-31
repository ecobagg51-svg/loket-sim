import type { SaveData } from '../types/game';

export function exportSaveDataToFile(data: SaveData): void {
  const payload = JSON.stringify(data, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `loket-stasiun-save-y${data.year}-h${data.dayOfYear}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function parseImportedSaveJson(rawText: string): {
  ok: true;
  data: SaveData;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawText) as Partial<SaveData>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.version !== 'number' ||
      parsed.version < 1 ||
      parsed.version > 8 ||
      typeof parsed.year !== 'number' ||
      typeof parsed.dayOfYear !== 'number' ||
      typeof parsed.balance !== 'number'
    ) {
      return {
        ok: false,
        error: 'Struktur file cadangan tidak valid atau bukan save Loket Stasiun Simulator.',
      };
    }
    return { ok: true, data: parsed as SaveData };
  } catch {
    return { ok: false, error: 'File JSON rusak atau tidak dapat dibaca.' };
  }
}
