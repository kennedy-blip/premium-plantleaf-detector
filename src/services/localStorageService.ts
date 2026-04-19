import { ScanRecord } from '../types';

const STORAGE_KEY = 'leafwise_scan_history';
const MAX_RECORDS = 50;

export const saveScanRecord = (record: ScanRecord): void => {
  try {
    const existing = getScanHistory();
    const updated = [record, ...existing].slice(0, MAX_RECORDS);
    // Compress image for storage (just keep thumbnail)
    const compressed = updated.map((r) => ({
      ...r,
      imageUrl: r.imageUrl.length > 50000 ? r.imageUrl.substring(0, 50000) : r.imageUrl,
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(compressed));
  } catch {
    console.warn('Could not save scan to history');
  }
};

export const getScanHistory = (): ScanRecord[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return parsed.map((r: any) => ({
      ...r,
      timestamp: new Date(r.timestamp),
    }));
  } catch {
    return [];
  }
};

export const deleteScanRecord = (id: string): void => {
  const existing = getScanHistory();
  const updated = existing.filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const clearHistory = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

export const getOutbreakData = (): Record<string, number> => {
  const history = getScanHistory();
  const counts: Record<string, number> = {};
  history.forEach((r) => {
    if (r.result.diseaseName && r.result.diseaseName !== 'Healthy Plant') {
      counts[r.result.diseaseName] = (counts[r.result.diseaseName] || 0) + 1;
    }
  });
  return counts;
};
