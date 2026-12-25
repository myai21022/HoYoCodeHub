import type { CodesDataset, CollabsDataset, QuestsDataset } from '../types';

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

export function getQuestsApiStatus(questsDataset: QuestsDataset | null): OverallApiStatus {
  if (!questsDataset) return 'seed';
  const statuses = [
    questsDataset.sourceDetails?.discordquest?.status ?? questsDataset.sourceStatus?.discordquest,
    questsDataset.sourceDetails?.aamiaa?.status ?? questsDataset.sourceStatus?.aamiaa,
  ].filter(Boolean);
  if (statuses.length === 0 || statuses.every((s) => s === 'seed')) return 'seed';
  if (statuses.every((s) => s === 'ok')) return 'ok';
  if (statuses.some((s) => s === 'ok' || s === 'partial')) return 'partial';
  return 'unavailable';
}

export function getCollabsApiStatus(collabsDataset: CollabsDataset | null): OverallApiStatus {
  if (!collabsDataset) return 'seed';
  const status =
    collabsDataset.sourceDetails?.['hoyoverse-news']?.status ??
    collabsDataset.sourceStatus?.['hoyoverse-news'];
  if (!status || status === 'seed') return 'seed';
  if (status === 'ok') return 'ok';
  if (status === 'partial') return 'partial';
  return 'unavailable';
}
