import type { CodesDataset } from '../types';

export type OverallApiStatus = 'ok' | 'partial' | 'unavailable' | 'seed';

export function getOverallApiStatus(dataset: CodesDataset | null): OverallApiStatus {
  if (!dataset) return 'seed';
  const statuses = [
    dataset.sourceDetails?.['hoyo-codes']?.status ?? dataset.sourceStatus?.['hoyo-codes'],
    dataset.sourceDetails?.['hoyoverse-api']?.status ?? dataset.sourceStatus?.['hoyoverse-api'],
  ].filter(Boolean);
  if (statuses.length === 0 || statuses.every((s) => s === 'seed')) return 'seed';
  if (statuses.every((s) => s === 'ok')) return 'ok';
  if (statuses.some((s) => s === 'ok' || s === 'partial')) return 'partial';
  return 'unavailable';
}
