import { GAME_ORDER } from '../config/games';
import type { AppPage, GameFilter, GameId } from '../types';

export interface ParsedRoute {
  page: AppPage;
  game: GameFilter;
}

/**
 * Parse URL hash routes for static hosting compatibility.
 * Desktop defaults to 'home' on empty/#/, while mobile defaults to 'codes'.
 */
export function parseRouteHash(hash: string, isDesktop: boolean): ParsedRoute {
  const cleaned = (hash || '').replace(/^#/, '').replace(/^\/+|\/+$/g, '').toLowerCase();

  if (!cleaned) {
    return {
      page: isDesktop ? 'home' : 'codes',
      game: 'all',
    };
  }

  if (cleaned === 'home') {
    return { page: 'home', game: 'all' };
  }

  if (cleaned === 'codes') {
    return { page: 'codes', game: 'all' };
  }

  if (cleaned.startsWith('codes/')) {
    const slug = cleaned.slice('codes/'.length);
    if ((GAME_ORDER as string[]).includes(slug)) {
      return { page: 'codes', game: slug as GameId };
    }
    return { page: 'codes', game: 'all' };
  }

  if (cleaned === 'quests') {
    return { page: 'quests', game: 'all' };
  }

  if (cleaned.startsWith('quests/')) {
    const slug = cleaned.slice('quests/'.length);
    if ((GAME_ORDER as string[]).includes(slug)) {
      return { page: 'quests', game: slug as GameId };
    }
    return { page: 'quests', game: 'all' };
  }

  if (cleaned === 'collabs') {
    return { page: 'collabs', game: 'all' };
  }

  if (cleaned.startsWith('collabs/')) {
    const slug = cleaned.slice('collabs/'.length);
    if ((GAME_ORDER as string[]).includes(slug)) {
      return { page: 'collabs', game: slug as GameId };
    }
    return { page: 'collabs', game: 'all' };
  }

  return {
    page: isDesktop ? 'home' : 'codes',
    game: 'all',
  };
}

export function buildRouteHash(page: AppPage, game: GameFilter = 'all'): string {
  if (page === 'home') {
    return '#/home';
  }
  const prefix =
    page === 'quests' ? '#/quests' : page === 'collabs' ? '#/collabs' : '#/codes';
  if (game === 'all') {
    return prefix;
  }
  return `${prefix}/${game}`;
}
