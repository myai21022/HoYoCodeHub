import { useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronDown,
  Globe,
  Inbox,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  WifiOff,
  X,
} from 'lucide-react';
import { GAME_ORDER, GAMES } from '../config/games';
import { EASE_APPLE, SPRING_SNAPPY, STATUS_PANEL_VARIANTS } from '../config/motion';
import { t } from '../data/i18n';
import { AnimatedNumber } from './AnimatedNumber';
import { CollabCard } from './CollabCard';
import { GameTabs } from './GameTabs';
import type {
  CollabCategory,
  CollabEntry,
  CollabFormat,
  CollabRegion,
  GameFilter,
  Locale,
  LocalizedNote,
  SavedCollabsMap,
} from '../types';

type StatusTab = 'active' | 'ended';
type FormatFilter = 'all' | CollabFormat;
type CategoryFilter = 'all' | CollabCategory;
type RegionFilter = 'ALL' | CollabRegion;

interface CollabsPageProps {
  locale: Locale;
  selectedGame: GameFilter;
  allCollabs: CollabEntry[];
  nowMs: number;
  savedCollabs: SavedCollabsMap;
  loading: boolean;
  error: string | null;
  mobileSearchOpen: boolean;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onSelectGame: (game: GameFilter) => void;
  onToggleSaved: (collab: CollabEntry) => void;
  onReload: () => void;
  onCloseMobileSearch: () => void;
}

function collectNoteHaystacks(note: LocalizedNote | null | undefined): string[] {
  if (!note) return [];
  return [
    note.zh,
    note.en,
    note.yueHK,
    note.zhHK,
    note.zhTW,
    note.zhCN,
    note.ja,
    note.ko,
  ]
    .filter((v): v is string => typeof v === 'string' && v.length > 0)
    .map((v) => v.toLowerCase());
}

function matchesSelectedGame(collab: CollabEntry, selectedGame: GameFilter): boolean {
  if (selectedGame === 'all') return true;
  if (collab.gameId === selectedGame) return true;
  return Boolean(collab.secondaryGameIds?.includes(selectedGame));
}

export function CollabsPage({
  locale,
  selectedGame,
  allCollabs,
  nowMs,
  savedCollabs,
  loading,
  error,
  mobileSearchOpen,
  searchInputRef,
  onSelectGame,
  onToggleSaved,
  onReload,
  onCloseMobileSearch,
}: CollabsPageProps) {
  const [statusTab, setStatusTab] = useState<StatusTab>('active');
  const [statusDirection, setStatusDirection] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('ALL');
  const [savedOnly, setSavedOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const mobileSearchRef = useRef<HTMLInputElement | null>(null);
  const showMobileSearch = mobileSearchOpen || searchQuery.length > 0;

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  const collabCountsByGame = useMemo(() => {
    const counts = { all: 0 } as Record<GameFilter, number>;
    for (const gameId of GAME_ORDER) {
      counts[gameId] = 0;
    }
    for (const collab of allCollabs) {
      if (collab.status === 'ended') continue;
      counts.all += 1;
      const seenGames = new Set<string>([collab.gameId]);
      counts[collab.gameId] += 1;
      for (const secId of collab.secondaryGameIds ?? []) {
        if (!seenGames.has(secId) && secId in counts) {
          seenGames.add(secId);
          counts[secId] += 1;
        }
      }
    }
    return counts;
  }, [allCollabs]);

  const scopedByGame = useMemo(() => {
    return allCollabs.filter((c) => matchesSelectedGame(c, selectedGame));
  }, [allCollabs, selectedGame]);

  const stats = useMemo(() => {
    let activeCount = 0;
    let upcomingCount = 0;
    let offlineCount = 0;
    let endedCount = 0;
    let savedCount = 0;
    for (const c of scopedByGame) {
      if (savedCollabs[c.id]) savedCount += 1;
      if (c.status === 'ended') {
        endedCount += 1;
        continue;
      }
      if (c.status === 'active') activeCount += 1;
      if (c.status === 'upcoming') upcomingCount += 1;
      if (c.format === 'offline') offlineCount += 1;
    }
    return {
      activeCount,
      upcomingCount,
      liveAndUpcomingCount: activeCount + upcomingCount,
      offlineCount,
      endedCount,
      savedCount,
    };
  }, [scopedByGame, savedCollabs]);

  const visibleCollabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedByGame.filter((collab) => {
      if (statusTab === 'active' && collab.status === 'ended') return false;
      if (statusTab === 'ended' && collab.status !== 'ended') return false;
      if (formatFilter !== 'all' && collab.format !== formatFilter) return false;
      if (categoryFilter !== 'all' && collab.category !== categoryFilter) return false;
      if (regionFilter !== 'ALL' && collab.region !== regionFilter) return false;
      if (savedOnly && !savedCollabs[collab.id]) return false;
      if (q) {
        const gameIds = [collab.gameId, ...(collab.secondaryGameIds ?? [])];
        const gameNames = gameIds.flatMap((id) => {
          const meta = GAMES[id];
          if (!meta) return [];
          return [
            meta.name[locale].toLowerCase(),
            meta.shortName[locale].toLowerCase(),
            meta.name['yue-HK'].toLowerCase(),
            meta.shortName['yue-HK'].toLowerCase(),
            meta.name.en.toLowerCase(),
          ];
        });
        const haystacks = [
          ...collectNoteHaystacks(collab.title),
          ...collectNoteHaystacks(collab.description),
          ...collectNoteHaystacks(collab.venue),
          ...(collab.partner ? [collab.partner.toLowerCase()] : []),
          ...collab.highlights.map((h) => h.toLowerCase()),
          ...gameNames,
        ];
        if (!haystacks.some((h) => h.includes(q))) return false;
      }
      return true;
    });
  }, [
    scopedByGame,
    statusTab,
    formatFilter,
    categoryFilter,
    regionFilter,
    savedOnly,
    searchQuery,
    savedCollabs,
    locale,
  ]);

  const handleChangeStatusTab = (next: StatusTab) => {
    if (next === statusTab) return;
    setStatusDirection(next === 'ended' ? 1 : -1);
    setStatusTab(next);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFormatFilter('all');
    setCategoryFilter('all');
    setRegionFilter('ALL');
    setSavedOnly(false);
    setMobileFiltersOpen(false);
    onCloseMobileSearch();
  };

  const secondaryFilterCount =
    (formatFilter !== 'all' ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (regionFilter !== 'ALL' ? 1 : 0);
  const hasActiveFilters = Boolean(searchQuery || savedOnly || secondaryFilterCount > 0);

  const currentMeta = selectedGame === 'all' ? null : GAMES[selectedGame];

  const formatOptions: Array<{ value: FormatFilter; label: string }> = [
    { value: 'all', label: t(locale, 'collabsFormatAll') },
    { value: 'online', label: t(locale, 'collabsFormatOnline') },
    { value: 'offline', label: t(locale, 'collabsFormatOffline') },
  ];

  const categoryOptions: Array<{ value: CategoryFilter; label: string }> = [
    { value: 'all', label: t(locale, 'collabsCatAll') },
    { value: 'crossover', label: t(locale, 'collabsCatCrossover') },
    { value: 'offline-event', label: t(locale, 'collabsCatOfflineEvent') },
    { value: 'platform-reward', label: t(locale, 'collabsCatPlatformReward') },
  ];

  const regionOptions: Array<{ value: RegionFilter; label: string }> = [
    { value: 'ALL', label: t(locale, 'collabsRegionAll') },
    { value: 'GLOBAL', label: t(locale, 'collabsRegionGLOBAL') },
    { value: 'HK-TW-MO', label: t(locale, 'collabsRegionHKTWMO') },
    { value: 'JP', label: t(locale, 'collabsRegionJP') },
    { value: 'ASIA', label: t(locale, 'collabsRegionASIA') },
    { value: 'NA-EU', label: t(locale, 'collabsRegionNAEU') },
    { value: 'CN', label: t(locale, 'collabsRegionCN') },
  ];

  const renderFilterControls = () => (
    <div className="collabs-toolbar__filters">
      <div className="collabs-filter-group" role="group" aria-label={t(locale, 'collabsFormatAll')}>
        {formatOptions.map((opt) => {
          const active = formatFilter === opt.value;
          return (
            <motion.button
              key={opt.value}
              id={`collab-format-${opt.value}`}
              type="button"
              className={`collabs-filter-pill ${active ? 'collabs-filter-pill--active' : ''}`}
              onClick={() => setFormatFilter(opt.value)}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_SNAPPY}
              aria-pressed={active}
            >
              {opt.label}
            </motion.button>
          );
        })}
      </div>

      <span className="collabs-filter-sep" aria-hidden="true" />

      <div className="collabs-filter-group" role="group" aria-label={t(locale, 'collabsCatAll')}>
        {categoryOptions.map((opt) => {
          const active = categoryFilter === opt.value;
          return (
            <motion.button
              key={opt.value}
              id={`collab-cat-${opt.value}`}
              type="button"
              className={`collabs-filter-pill ${active ? 'collabs-filter-pill--active' : ''}`}
              onClick={() => setCategoryFilter(opt.value)}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_SNAPPY}
              aria-pressed={active}
            >
              {opt.label}
            </motion.button>
          );
        })}
      </div>

      <div
        className={`filter-select-wrap collab-region-select ${regionFilter !== 'ALL' ? 'filter-select-wrap--active' : ''}`}
      >
        <Globe size={13} strokeWidth={2.2} className="filter-select-wrap__icon" aria-hidden="true" />
        <select
          id="collab-region-select"
          className="filter-select"
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value as RegionFilter)}
          aria-label={t(locale, 'collabsRegionLabel')}
        >
          {regionOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={13}
          strokeWidth={2.2}
          className="filter-select-wrap__chevron"
          aria-hidden="true"
        />
      </div>
    </div>
  );

  return (
    <div className="collabs-page">
      <GameTabs
        selected={selectedGame}
        locale={locale}
        unclaimedCounts={collabCountsByGame}
        activeTotals={collabCountsByGame}
        onSelect={onSelectGame}
      />

      {/* Collabs Context & Summary Strip */}
      <div className="context-strip collabs-context-strip">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selectedGame}
            className="context-strip__left"
            initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -8, filter: 'blur(3px)' }}
            transition={{ duration: 0.24, ease: EASE_APPLE }}
          >
            {currentMeta ? (
              <motion.img
                src={currentMeta.image}
                alt={currentMeta.name[locale]}
                className="context-strip__emblem"
                initial={{ scale: 0.9, rotate: -4 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={SPRING_SNAPPY}
              />
            ) : (
              <div className="context-strip__all-mark collabs-context-strip__mark" aria-hidden="true">
                <Sparkles size={24} strokeWidth={2.1} />
              </div>
            )}
            <div className="context-strip__info">
              <h2 className="context-strip__title">
                {currentMeta
                  ? `${currentMeta.name[locale]} · ${t(locale, 'collabsTitle')}`
                  : t(locale, 'collabsTitle')}
              </h2>
              <p className="context-strip__subtitle">{t(locale, 'collabsSubtitle')}</p>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="context-strip__right">
          <div className="context-stats collabs-stats">
            <div className="stat-item">
              <span className="stat-item__value stat-item__value--accent">
                <AnimatedNumber value={stats.activeCount} />
              </span>
              <span className="stat-item__label">{t(locale, 'collabsStatActive')}</span>
            </div>
            <div className="stat-item">
              <span className="stat-item__value">
                <AnimatedNumber value={stats.upcomingCount} />
              </span>
              <span className="stat-item__label">{t(locale, 'collabsStatUpcoming')}</span>
            </div>
            <div className="stat-item">
              <span className="stat-item__value">
                <AnimatedNumber value={stats.offlineCount} />
              </span>
              <span className="stat-item__label">{t(locale, 'collabsStatOffline')}</span>
            </div>
            <div className="stat-item">
              <span className="stat-item__value">
                <AnimatedNumber value={stats.savedCount} />
              </span>
              <span className="stat-item__label">{t(locale, 'collabsStatSaved')}</span>
            </div>
          </div>

          {currentMeta && (
            <motion.a
              href={currentMeta.portalUrl(locale)}
              target="_blank"
              rel="noopener noreferrer"
              className="portal-link-btn"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
            >
              <span>{t(locale, 'openOfficialSite')}</span>
              <ArrowUpRight size={15} strokeWidth={2.2} />
            </motion.a>
          )}
        </div>
      </div>

      {/* Mobile Compact Summary Strip (visible <= 640px) */}
      <div className="collabs-mobile-stats" aria-label={t(locale, 'collabsTitle')}>
        <div className="collabs-mobile-stat">
          <span className="collabs-mobile-stat__val">
            <AnimatedNumber value={stats.activeCount} />
          </span>
          <span className="collabs-mobile-stat__label">{t(locale, 'collabsStatActive')}</span>
        </div>
        <div className="collabs-mobile-stat">
          <span className="collabs-mobile-stat__val">
            <AnimatedNumber value={stats.upcomingCount} />
          </span>
          <span className="collabs-mobile-stat__label">{t(locale, 'collabsStatUpcoming')}</span>
        </div>
        <div className="collabs-mobile-stat">
          <span className="collabs-mobile-stat__val">
            <AnimatedNumber value={stats.offlineCount} />
          </span>
          <span className="collabs-mobile-stat__label">{t(locale, 'collabsStatOffline')}</span>
        </div>
        <div className="collabs-mobile-stat">
          <span className="collabs-mobile-stat__val">
            <AnimatedNumber value={stats.savedCount} />
          </span>
          <span className="collabs-mobile-stat__label">{t(locale, 'collabsStatSaved')}</span>
        </div>
      </div>

      {/* Dual-Row Toolbar */}
      <div className="collabs-toolbar">
        <div className="collabs-toolbar__top">
          <div
            className="segmented-control collabs-segmented"
            role="tablist"
            aria-label={t(locale, 'collabsTitle')}
          >
            <button
              id="collab-segment-active"
              type="button"
              role="tab"
              aria-selected={statusTab === 'active'}
              className={`segment-btn ${statusTab === 'active' ? 'segment-btn--active' : ''}`}
              onClick={() => handleChangeStatusTab('active')}
            >
              {statusTab === 'active' && (
                <motion.span
                  layoutId="collabsStatusPill"
                  className="segment-btn__thumb"
                  transition={SPRING_SNAPPY}
                />
              )}
              <span className="label-desktop">{t(locale, 'collabsTabActive')}</span>
              <span className="label-mobile">{t(locale, 'collabsTabActiveShort')}</span>
              <span className="segment-btn__count">
                <AnimatedNumber value={stats.liveAndUpcomingCount} />
              </span>
            </button>

            <button
              id="collab-segment-ended"
              type="button"
              role="tab"
              aria-selected={statusTab === 'ended'}
              className={`segment-btn ${statusTab === 'ended' ? 'segment-btn--active' : ''}`}
              onClick={() => handleChangeStatusTab('ended')}
            >
              {statusTab === 'ended' && (
                <motion.span
                  layoutId="collabsStatusPill"
                  className="segment-btn__thumb"
                  transition={SPRING_SNAPPY}
                />
              )}
              <span className="label-desktop">{t(locale, 'collabsTabEnded')}</span>
              <span className="label-mobile">{t(locale, 'collabsTabEndedShort')}</span>
              <span className="segment-btn__count">
                <AnimatedNumber value={stats.endedCount} />
              </span>
            </button>
          </div>

          <div className="collabs-toolbar__controls">
            <div className="search-box collabs-search-desktop">
              <Search size={15} className="search-box__icon" aria-hidden="true" />
              <input
                ref={searchInputRef}
                id="collab-search"
                type="search"
                className="search-box__input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && searchQuery) {
                    e.preventDefault();
                    setSearchQuery('');
                  }
                }}
                placeholder={t(locale, 'collabsSearchPlaceholder')}
                aria-label={t(locale, 'collabsSearchPlaceholder')}
              />
              <AnimatePresence>
                {searchQuery && (
                  <motion.button
                    type="button"
                    className="search-box__clear"
                    onClick={() => setSearchQuery('')}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={SPRING_SNAPPY}
                    aria-label={t(locale, 'clearSearchAria')}
                  >
                    <X size={13} />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              id="toggle-collabs-saved-only"
              type="button"
              className={`pill-toggle collabs-saved-toggle ${savedOnly ? 'pill-toggle--on' : ''}`}
              onClick={() => setSavedOnly((v) => !v)}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_SNAPPY}
              aria-pressed={savedOnly}
            >
              <Star
                size={13}
                strokeWidth={2.2}
                fill={savedOnly ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>{t(locale, 'collabsSavedOnly')}</span>
            </motion.button>

            <motion.button
              id="btn-collabs-mobile-filters"
              type="button"
              className={`collabs-mobile-filter-btn ${mobileFiltersOpen || secondaryFilterCount > 0 ? 'collabs-mobile-filter-btn--active' : ''}`}
              onClick={() => setMobileFiltersOpen((v) => !v)}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_SNAPPY}
              aria-expanded={mobileFiltersOpen}
            >
              <SlidersHorizontal size={13} strokeWidth={2.2} aria-hidden="true" />
              <span>{t(locale, 'filterBtn')}</span>
              {secondaryFilterCount > 0 && (
                <span className="collabs-mobile-filter-btn__count">{secondaryFilterCount}</span>
              )}
            </motion.button>
          </div>
        </div>

        {/* Collapsible Mobile Search Drawer */}
        <AnimatePresence initial={false}>
          {showMobileSearch && (
            <motion.div
              className="mobile-search-drawer"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: EASE_APPLE }}
            >
              <div className="search-box mobile-search-box">
                <Search size={15} className="search-box__icon" aria-hidden="true" />
                <input
                  ref={mobileSearchRef}
                  id="collab-search-mobile"
                  type="search"
                  className="search-box__input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.preventDefault();
                      setSearchQuery('');
                      onCloseMobileSearch();
                    }
                  }}
                  placeholder={t(locale, 'collabsSearchPlaceholder')}
                  aria-label={t(locale, 'collabsSearchPlaceholder')}
                />
                <button
                  type="button"
                  className="search-box__clear"
                  onClick={() => {
                    setSearchQuery('');
                    onCloseMobileSearch();
                  }}
                  aria-label={t(locale, 'clearSearchAria')}
                >
                  <X size={13} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop always-visible filter row */}
        <div className="collabs-toolbar__filters-desktop">{renderFilterControls()}</div>

        {/* Mobile collapsible filter drawer */}
        <AnimatePresence initial={false}>
          {mobileFiltersOpen && (
            <motion.div
              className="collabs-toolbar__filters-mobile"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: EASE_APPLE }}
            >
              {renderFilterControls()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Content States */}
      {loading ? (
        <div className="collabs-skeleton-grid" aria-label={t(locale, 'collabsLoadingText')}>
          <div className="collabs-skeleton-card" />
          <div className="collabs-skeleton-card" />
          <div className="collabs-skeleton-card" />
          <div className="collabs-skeleton-card" />
        </div>
      ) : error ? (
        <div className="state-card">
          <div className="state-card__icon">
            <WifiOff size={24} />
          </div>
          <h3 className="state-card__title">{t(locale, 'collabsErrorTitle')}</h3>
          <p className="state-card__desc">{t(locale, 'errorDesc')}</p>
          <button
            type="button"
            className="sheet-btn sheet-btn--primary"
            onClick={onReload}
          >
            <RotateCcw size={14} />
            <span>{t(locale, 'retryBtn')}</span>
          </button>
        </div>
      ) : (
        <AnimatePresence mode="wait" custom={statusDirection} initial={false}>
          <motion.div
            key={`${selectedGame}-${statusTab}`}
            custom={statusDirection}
            variants={STATUS_PANEL_VARIANTS}
            initial="enter"
            animate="center"
            exit="exit"
          >
            {visibleCollabs.length === 0 ? (
              <div className="state-card">
                <div className="state-card__icon collabs-state-icon">
                  <Inbox size={24} />
                </div>
                <h3 className="state-card__title">{t(locale, 'collabsEmptyTitle')}</h3>
                <p className="state-card__desc">{t(locale, 'collabsEmptyDesc')}</p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="sheet-btn"
                    onClick={handleResetFilters}
                  >
                    <RotateCcw size={14} />
                    <span>{t(locale, 'emptyResetBtn')}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="collabs-grid">
                <AnimatePresence initial={false} mode="popLayout">
                  {visibleCollabs.map((collab, idx) => (
                    <CollabCard
                      key={collab.id}
                      collab={collab}
                      index={idx}
                      locale={locale}
                      nowMs={nowMs}
                      saved={Boolean(savedCollabs[collab.id])}
                      onToggleSaved={onToggleSaved}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
