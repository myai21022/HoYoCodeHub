import { useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, EyeOff, Inbox, RotateCcw, Search, WifiOff, X } from 'lucide-react';
import { GAME_ORDER, GAMES } from '../config/games';
import { EASE_APPLE, SPRING_SNAPPY, STATUS_PANEL_VARIANTS } from '../config/motion';
import { t } from '../data/i18n';
import { localizeReward } from '../data/rewards';
import { AnimatedNumber } from './AnimatedNumber';
import { DiscordIcon } from './ActiveQuestBanner';
import { GameTabs } from './GameTabs';
import { QuestCard } from './QuestCard';
import type {
  CompletedQuestsMap,
  DiscordQuestEntry,
  GameFilter,
  Locale,
  QuestRewardKind,
  QuestStatus,
} from '../types';

type RewardFilter = 'all' | Exclude<QuestRewardKind, 'other'>;

interface QuestsPageProps {
  locale: Locale;
  selectedGame: GameFilter;
  allQuests: DiscordQuestEntry[];
  completedQuests: CompletedQuestsMap;
  loading: boolean;
  error: string | null;
  mobileSearchOpen: boolean;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onSelectGame: (game: GameFilter) => void;
  onToggleCompleted: (quest: DiscordQuestEntry) => void;
  onReload: () => void;
  onCloseMobileSearch: () => void;
}

export function QuestsPage({
  locale,
  selectedGame,
  allQuests,
  completedQuests,
  loading,
  error,
  mobileSearchOpen,
  searchInputRef,
  onSelectGame,
  onToggleCompleted,
  onReload,
  onCloseMobileSearch,
}: QuestsPageProps) {
  const [statusTab, setStatusTab] = useState<QuestStatus>('active');
  const [statusDirection, setStatusDirection] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [rewardFilter, setRewardFilter] = useState<RewardFilter>('all');
  const [hideCompleted, setHideCompleted] = useState(false);

  const mobileSearchRef = useRef<HTMLInputElement | null>(null);
  const showMobileSearch = mobileSearchOpen || searchQuery.length > 0;

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  const { questActiveTotals, questUncompletedCounts } = useMemo(() => {
    const totals = { all: 0 } as Record<GameFilter, number>;
    const todo = { all: 0 } as Record<GameFilter, number>;
    for (const gameId of GAME_ORDER) {
      totals[gameId] = 0;
      todo[gameId] = 0;
    }
    for (const quest of allQuests) {
      if (quest.status !== 'active') continue;
      totals.all += 1;
      totals[quest.gameId] += 1;
      if (!completedQuests[quest.id]) {
        todo.all += 1;
        todo[quest.gameId] += 1;
      }
    }
    return { questActiveTotals: totals, questUncompletedCounts: todo };
  }, [allQuests, completedQuests]);

  const scopedByGame = useMemo(() => {
    return selectedGame === 'all'
      ? allQuests
      : allQuests.filter((q) => q.gameId === selectedGame);
  }, [allQuests, selectedGame]);

  const scopedActiveCount = useMemo(
    () => scopedByGame.filter((q) => q.status === 'active').length,
    [scopedByGame]
  );
  const scopedExpiredCount = useMemo(
    () => scopedByGame.filter((q) => q.status === 'expired').length,
    [scopedByGame]
  );
  const scopedTodoCount = useMemo(
    () => scopedByGame.filter((q) => q.status === 'active' && !completedQuests[q.id]).length,
    [scopedByGame, completedQuests]
  );
  const scopedDoneCount = Math.max(0, scopedActiveCount - scopedTodoCount);

  const visibleQuests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedByGame.filter((quest) => {
      if (quest.status !== statusTab) return false;
      if (statusTab === 'active' && hideCompleted && completedQuests[quest.id]) return false;
      if (rewardFilter !== 'all' && !quest.rewards.some((r) => r.kind === rewardFilter)) {
        return false;
      }
      if (q) {
        const haystacks = [
          quest.title.toLowerCase(),
          quest.gameTitle.toLowerCase(),
          GAMES[quest.gameId].name[locale].toLowerCase(),
          GAMES[quest.gameId].shortName[locale].toLowerCase(),
          ...quest.rewards.map((r) => r.name.toLowerCase()),
          ...quest.rewards.flatMap((r) => r.inGameItems.map((i) => i.toLowerCase())),
          ...quest.rewards.flatMap((r) =>
            r.inGameItems.map((i) => localizeReward(i, locale).toLowerCase())
          ),
          ...quest.rewards.flatMap((r) =>
            r.inGameItems.map((i) => localizeReward(i, 'yue-HK').toLowerCase())
          ),
        ];
        if (!haystacks.some((h) => h.includes(q))) return false;
      }
      return true;
    });
  }, [scopedByGame, statusTab, hideCompleted, rewardFilter, searchQuery, completedQuests, locale]);

  const handleChangeStatusTab = (next: QuestStatus) => {
    if (next === statusTab) return;
    setStatusDirection(next === 'expired' ? 1 : -1);
    setStatusTab(next);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setRewardFilter('all');
    setHideCompleted(false);
    onCloseMobileSearch();
  };

  const hasActiveFilters = Boolean(searchQuery || rewardFilter !== 'all' || hideCompleted);
  const allDoneInView =
    statusTab === 'active' &&
    scopedActiveCount > 0 &&
    !searchQuery.trim() &&
    rewardFilter === 'all' &&
    hideCompleted &&
    visibleQuests.length === 0;

  const currentMeta = selectedGame === 'all' ? null : GAMES[selectedGame];
  const currentComingSoon = Boolean(currentMeta?.comingSoon && scopedActiveCount === 0);

  const rewardFilterOptions: Array<{ value: RewardFilter; label: string }> = [
    { value: 'all', label: t(locale, 'questsFilterAll') },
    { value: 'in-game-code', label: t(locale, 'questsFilterCode') },
    { value: 'orbs', label: t(locale, 'questsFilterOrbs') },
    { value: 'collectible', label: t(locale, 'questsFilterCollectible') },
  ];

  return (
    <div className="quests-page">
      <GameTabs
        selected={selectedGame}
        locale={locale}
        unclaimedCounts={questUncompletedCounts}
        activeTotals={questActiveTotals}
        onSelect={onSelectGame}
      />

      {/* Quests Context Strip (replaces GameTabs' code-oriented context strip) */}
      <div className="context-strip quests-context-strip">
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
              <div className="context-strip__all-mark quests-context-strip__mark" aria-hidden="true">
                <DiscordIcon size={26} />
              </div>
            )}
            <div className="context-strip__info">
              <h2 className="context-strip__title">
                {currentMeta ? `${currentMeta.name[locale]} · ${t(locale, 'questsTitle')}` : t(locale, 'questsTitle')}
              </h2>
              <p className="context-strip__subtitle">{t(locale, 'questsSubtitle')}</p>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="context-strip__right">
          {currentComingSoon ? (
            <span className="context-soon-pill">{t(locale, 'comingSoonLaunchTag')}</span>
          ) : (
            <div className="context-stats">
              <div className="stat-item">
                <span className="stat-item__value quests-stat-value--discord">
                  <AnimatedNumber value={scopedTodoCount} />
                </span>
                <span className="stat-item__label">{t(locale, 'questsStatTodo')}</span>
              </div>
              <div className="stat-item">
                <span className="stat-item__value">
                  <AnimatedNumber value={scopedDoneCount} />
                </span>
                <span className="stat-item__label">{t(locale, 'questsStatDone')}</span>
              </div>
              <div className="stat-item">
                <span className="stat-item__value">
                  <AnimatedNumber value={scopedActiveCount} />
                </span>
                <span className="stat-item__label">{t(locale, 'questsStatActive')}</span>
              </div>
            </div>
          )}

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
              <span>
                {t(
                  locale,
                  currentMeta.redeemMode === 'in-game' || currentMeta.comingSoon
                    ? 'openOfficialSite'
                    : 'openOfficialPortal'
                )}
              </span>
              <ArrowUpRight size={15} strokeWidth={2.2} />
            </motion.a>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="quests-filter-bar">
        <div className="quests-filter-bar__top">
          <div className="segmented-control quests-segmented" role="tablist" aria-label={t(locale, 'questsTitle')}>
            <button
              id="quest-segment-active"
              type="button"
              role="tab"
              aria-selected={statusTab === 'active'}
              className={`segment-btn ${statusTab === 'active' ? 'segment-btn--active' : ''}`}
              onClick={() => handleChangeStatusTab('active')}
            >
              {statusTab === 'active' && (
                <motion.span
                  layoutId="questStatusSegmentThumb"
                  className="segment-btn__thumb"
                  transition={SPRING_SNAPPY}
                />
              )}
              <span className="label-desktop">{t(locale, 'questsTabActive')}</span>
              <span className="label-mobile">{t(locale, 'questsTabActiveShort')}</span>
              <span className="segment-btn__count">
                <AnimatedNumber value={scopedActiveCount} />
              </span>
            </button>

            <button
              id="quest-segment-expired"
              type="button"
              role="tab"
              aria-selected={statusTab === 'expired'}
              className={`segment-btn ${statusTab === 'expired' ? 'segment-btn--active' : ''}`}
              onClick={() => handleChangeStatusTab('expired')}
            >
              {statusTab === 'expired' && (
                <motion.span
                  layoutId="questStatusSegmentThumb"
                  className="segment-btn__thumb"
                  transition={SPRING_SNAPPY}
                />
              )}
              <span className="label-desktop">{t(locale, 'questsTabExpired')}</span>
              <span className="label-mobile">{t(locale, 'questsTabExpiredShort')}</span>
              <span className="segment-btn__count">
                <AnimatedNumber value={scopedExpiredCount} />
              </span>
            </button>
          </div>

          <div className="quests-filter-bar__controls">
            <div className="search-box quests-search-desktop">
              <Search size={15} className="search-box__icon" aria-hidden="true" />
              <input
                ref={searchInputRef}
                id="quest-search"
                type="search"
                className="search-box__input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t(locale, 'questsSearchPlaceholder')}
                aria-label={t(locale, 'questsSearchPlaceholder')}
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

            {statusTab === 'active' && (
              <motion.button
                id="toggle-hide-completed-quests"
                type="button"
                className={`pill-toggle quests-hide-toggle ${hideCompleted ? 'pill-toggle--on pill-toggle--discord' : ''}`}
                onClick={() => setHideCompleted((v) => !v)}
                whileTap={{ scale: 0.95 }}
                transition={SPRING_SNAPPY}
                aria-pressed={hideCompleted}
              >
                <EyeOff size={14} strokeWidth={2.1} />
                <span>{t(locale, 'questsHideCompleted')}</span>
              </motion.button>
            )}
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
                  id="quest-search-mobile"
                  type="search"
                  className="search-box__input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t(locale, 'questsSearchPlaceholder')}
                  aria-label={t(locale, 'questsSearchPlaceholder')}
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

        {/* Reward-Kind Pills */}
        <div className="quests-filter-pills" role="group" aria-label={t(locale, 'questsFilterAll')}>
          {rewardFilterOptions.map((opt) => {
            const active = rewardFilter === opt.value;
            return (
              <motion.button
                key={opt.value}
                id={`quest-filter-${opt.value}`}
                type="button"
                className={`quest-filter-pill ${active ? 'quest-filter-pill--active' : ''}`}
                onClick={() => setRewardFilter(opt.value)}
                whileTap={{ scale: 0.95 }}
                transition={SPRING_SNAPPY}
                aria-pressed={active}
              >
                {opt.label}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Main List States */}
      {loading ? (
        <div className="quests-skeleton-grid" aria-label={t(locale, 'questsLoadingText')}>
          <div className="quests-skeleton-card" />
          <div className="quests-skeleton-card" />
          <div className="quests-skeleton-card" />
          <div className="quests-skeleton-card" />
        </div>
      ) : error ? (
        <div className="state-card">
          <div className="state-card__icon">
            <WifiOff size={24} />
          </div>
          <h3 className="state-card__title">{t(locale, 'questsErrorTitle')}</h3>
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
            {visibleQuests.length === 0 ? (
              <div className="state-card">
                <div className="state-card__icon quests-state-icon">
                  <Inbox size={24} />
                </div>
                <h3 className="state-card__title">{t(locale, 'questsEmptyTitle')}</h3>
                <p className="state-card__desc">
                  {t(locale, allDoneInView ? 'questsEmptyAllDoneDesc' : 'questsEmptyActiveDesc')}
                </p>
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
              <div className="quests-grid">
                <AnimatePresence initial={false} mode="popLayout">
                  {visibleQuests.map((quest, idx) => (
                    <QuestCard
                      key={quest.id}
                      quest={quest}
                      index={idx}
                      locale={locale}
                      completed={Boolean(completedQuests[quest.id])}
                      onToggleCompleted={onToggleCompleted}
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
