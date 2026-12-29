import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Inbox, RotateCcw, WifiOff } from 'lucide-react';
import { GAMES } from '../config/games';
import { STATUS_PANEL_VARIANTS } from '../config/motion';
import { t } from '../data/i18n';
import { isPremiumReward, localizeReward } from '../data/rewards';
import { isCodeCompatibleWithServer, sortVisibleCodes } from '../utils/server';
import { ActiveQuestBanner } from './ActiveQuestBanner';
import { CodeCard } from './CodeCard';
import { FilterBar } from './FilterBar';
import { GameTabs } from './GameTabs';
import { MobileFilterSheet } from './MobileFilterSheet';
import type {
  CodeSortMode,
  CodeStatus,
  DiscordQuestEntry,
  FlattenedCodeEntry,
  GameFilter,
  GameId,
  Locale,
  RedeemedMap,
  ServerFilter,
} from '../types';

interface CodesPageProps {
  locale: Locale;
  selectedGame: GameFilter;
  serverFilter: ServerFilter;
  allCodes: FlattenedCodeEntry[];
  redeemed: RedeemedMap;
  activeTotals: Record<GameFilter, number>;
  unclaimedCounts: Record<GameFilter, number>;
  bannerQuests: DiscordQuestEntry[];
  loading: boolean;
  error: string | null;
  mobileFilterOpen: boolean;
  mobileSearchOpen: boolean;
  searchInputRef: RefObject<HTMLInputElement | null>;
  resetActiveSignal: number;
  onSelectGame: (game: GameFilter) => void;
  onChangeServerFilter: (next: ServerFilter) => void;
  onOpenQuests: (game: GameFilter) => void;
  onToggleRedeemed: (entry: FlattenedCodeEntry) => void;
  onCopyCode: (entry: FlattenedCodeEntry) => Promise<boolean>;
  onOpenRedeem: (entry: FlattenedCodeEntry) => void;
  onOpenGuide: (gameId: GameId) => void;
  onReload: () => void;
  onOpenMobileFilter: () => void;
  onCloseMobileFilter: () => void;
  onCloseMobileSearch: () => void;
  onSearchActiveChange: (active: boolean) => void;
  onBatchCopied: (items: Array<{ gameId: GameId; code: string }>) => void;
  onNotify: (kind: 'success' | 'warning' | 'info', message: string) => void;
}

export function CodesPage({
  locale,
  selectedGame,
  serverFilter,
  allCodes,
  redeemed,
  activeTotals,
  unclaimedCounts,
  bannerQuests,
  loading,
  error,
  mobileFilterOpen,
  mobileSearchOpen,
  searchInputRef,
  resetActiveSignal,
  onSelectGame,
  onChangeServerFilter,
  onOpenQuests,
  onToggleRedeemed,
  onCopyCode,
  onOpenRedeem,
  onOpenGuide,
  onReload,
  onOpenMobileFilter,
  onCloseMobileFilter,
  onCloseMobileSearch,
  onSearchActiveChange,
  onBatchCopied,
  onNotify,
}: CodesPageProps) {
  const [statusTab, setStatusTab] = useState<CodeStatus>('active');
  const [statusDirection, setStatusDirection] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [hideRedeemed, setHideRedeemed] = useState(false);
  const [premiumOnly, setPremiumOnly] = useState(false);
  const [datedOnly, setDatedOnly] = useState(false);
  const [sortMode, setSortMode] = useState<CodeSortMode>('expiry-soon');
  const [copiedAll, setCopiedAll] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [prevResetSignal, setPrevResetSignal] = useState(resetActiveSignal);

  const copiedAllTimerRef = useRef<number | null>(null);

  if (resetActiveSignal !== prevResetSignal) {
    setPrevResetSignal(resetActiveSignal);
    setStatusTab('active');
    setStatusDirection(-1);
  }

  useEffect(() => {
    onSearchActiveChange(searchQuery.length > 0);
  }, [searchQuery, onSearchActiveChange]);

  useEffect(() => {
    return () => {
      if (copiedAllTimerRef.current !== null) {
        window.clearTimeout(copiedAllTimerRef.current);
      }
      onSearchActiveChange(false);
      onCloseMobileFilter();
    };
  }, [onCloseMobileFilter, onSearchActiveChange]);

  const handleChangeStatusTab = (next: CodeStatus) => {
    if (next === statusTab) return;
    setStatusDirection(next === 'expired' ? 1 : -1);
    setStatusTab(next);
  };

  // Game-scoped lists before search/toggle filters
  const scopedByGame = useMemo(() => {
    return selectedGame === 'all'
      ? allCodes
      : allCodes.filter((c) => c.gameId === selectedGame);
  }, [allCodes, selectedGame]);

  const scopedActiveCount = useMemo(
    () => scopedByGame.filter((c) => c.status === 'active').length,
    [scopedByGame]
  );
  const scopedExpiredCount = useMemo(
    () => scopedByGame.filter((c) => c.status === 'expired').length,
    [scopedByGame]
  );

  const datedCount = useMemo(
    () =>
      scopedByGame.filter(
        (entry) =>
          entry.status === 'active' &&
          isCodeCompatibleWithServer(entry, serverFilter) &&
          Boolean(entry.expiresAt) &&
          !entry.permanent
      ).length,
    [scopedByGame, serverFilter]
  );

  // Final filtered list for rendering
  const visibleCodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = scopedByGame.filter((entry) => {
      if (entry.status !== statusTab) return false;
      if (!isCodeCompatibleWithServer(entry, serverFilter)) return false;
      if (statusTab === 'active' && hideRedeemed && redeemed[entry.key]) return false;
      if (statusTab === 'active' && datedOnly && (!entry.expiresAt || entry.permanent)) return false;
      if (premiumOnly && !entry.rewards.some((r) => isPremiumReward(r))) return false;
      if (q) {
        const gameMeta = GAMES[entry.gameId];
        const haystacks = [
          entry.code.toLowerCase(),
          gameMeta.name[locale].toLowerCase(),
          gameMeta.shortName[locale].toLowerCase(),
          gameMeta.name['yue-HK'].toLowerCase(),
          gameMeta.shortName['yue-HK'].toLowerCase(),
          (entry.servers || []).join(' ').toLowerCase(),
          entry.note?.zh?.toLowerCase() ?? '',
          entry.note?.en?.toLowerCase() ?? '',
          entry.note?.yueHK?.toLowerCase() ?? '',
          entry.note?.zhHK?.toLowerCase() ?? '',
          entry.note?.zhTW?.toLowerCase() ?? '',
          entry.note?.zhCN?.toLowerCase() ?? '',
          entry.note?.ja?.toLowerCase() ?? '',
          entry.note?.ko?.toLowerCase() ?? '',
          ...entry.rewards.map((r) => r.toLowerCase()),
          ...entry.rewards.map((r) => localizeReward(r, locale).toLowerCase()),
          ...entry.rewards.map((r) => localizeReward(r, 'yue-HK').toLowerCase()),
        ];
        if (!haystacks.some((h) => h.includes(q))) return false;
      }
      return true;
    });
    return statusTab === 'active' ? sortVisibleCodes(filtered, sortMode) : filtered;
  }, [
    scopedByGame,
    statusTab,
    serverFilter,
    hideRedeemed,
    datedOnly,
    premiumOnly,
    searchQuery,
    redeemed,
    locale,
    sortMode,
  ]);

  const unclaimedVisibleCodes = useMemo(
    () => visibleCodes.filter((c) => c.status === 'active' && !redeemed[c.key]),
    [visibleCodes, redeemed]
  );

  const handleCopyAllUnclaimed = useCallback(async () => {
    if (unclaimedVisibleCodes.length === 0) {
      onNotify('info', t(locale, 'nothingToCopy'));
      return;
    }
    const items = unclaimedVisibleCodes.map((c) => ({ gameId: c.gameId, code: c.code }));
    const text = unclaimedVisibleCodes.map((c) => c.code).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAll(true);
      onBatchCopied(items);
      onNotify('success', t(locale, 'copyAllDone', { count: unclaimedVisibleCodes.length }));
      if (copiedAllTimerRef.current !== null) {
        window.clearTimeout(copiedAllTimerRef.current);
      }
      copiedAllTimerRef.current = window.setTimeout(() => {
        setCopiedAll(false);
        copiedAllTimerRef.current = null;
      }, 1800);
    } catch {
      onNotify('warning', t(locale, 'toastCopyFailed'));
    }
  }, [locale, onBatchCopied, onNotify, unclaimedVisibleCodes]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setHideRedeemed(false);
    setPremiumOnly(false);
    setDatedOnly(false);
    setSortMode('expiry-soon');
    onChangeServerFilter('all');
    onCloseMobileSearch();
  };

  const hasSecondaryFilters = datedOnly || sortMode !== 'expiry-soon' || serverFilter !== 'all';
  const hasActiveFilters = Boolean(
    searchQuery || hideRedeemed || premiumOnly || hasSecondaryFilters
  );
  const allClaimedInView =
    statusTab === 'active' &&
    scopedActiveCount > 0 &&
    !searchQuery.trim() &&
    !premiumOnly &&
    !datedOnly &&
    serverFilter === 'all' &&
    hideRedeemed &&
    visibleCodes.length === 0;

  const mobileFilterSheet = (
    <MobileFilterSheet
      open={mobileFilterOpen}
      locale={locale}
      selectedGame={selectedGame}
      statusTab={statusTab}
      hideRedeemed={hideRedeemed}
      premiumOnly={premiumOnly}
      datedOnly={datedOnly}
      datedCount={datedCount}
      sortMode={sortMode}
      serverFilter={serverFilter}
      hasActiveFilters={hasActiveFilters}
      onClose={onCloseMobileFilter}
      onToggleHideRedeemed={() => setHideRedeemed((v) => !v)}
      onTogglePremiumOnly={() => setPremiumOnly((v) => !v)}
      onToggleDatedOnly={() => setDatedOnly((v) => !v)}
      onChangeSortMode={setSortMode}
      onChangeServerFilter={onChangeServerFilter}
      onResetFilters={handleResetFilters}
    />
  );

  return (
    <>
      <GameTabs
        selected={selectedGame}
        locale={locale}
        unclaimedCounts={unclaimedCounts}
        activeTotals={activeTotals}
        onSelect={onSelectGame}
      />

      <ActiveQuestBanner
        locale={locale}
        selectedGame={selectedGame}
        quests={bannerQuests}
        dismissed={bannerDismissed}
        onOpenQuests={onOpenQuests}
        onDismiss={() => setBannerDismissed(true)}
      />

      <FilterBar
        locale={locale}
        statusTab={statusTab}
        activeCount={scopedActiveCount}
        expiredCount={scopedExpiredCount}
        searchQuery={searchQuery}
        hideRedeemed={hideRedeemed}
        premiumOnly={premiumOnly}
        datedOnly={datedOnly}
        datedCount={datedCount}
        sortMode={sortMode}
        serverFilter={serverFilter}
        hasSecondaryFilters={hasSecondaryFilters}
        unclaimedVisibleCount={unclaimedVisibleCodes.length}
        copiedAll={copiedAll}
        mobileSearchOpen={mobileSearchOpen}
        searchInputRef={searchInputRef}
        onChangeStatusTab={handleChangeStatusTab}
        onChangeSearch={setSearchQuery}
        onToggleHideRedeemed={() => setHideRedeemed((v) => !v)}
        onTogglePremiumOnly={() => setPremiumOnly((v) => !v)}
        onToggleDatedOnly={() => setDatedOnly((v) => !v)}
        onChangeSortMode={setSortMode}
        onChangeServerFilter={onChangeServerFilter}
        onResetFilters={handleResetFilters}
        onCopyAllUnclaimed={() => void handleCopyAllUnclaimed()}
        onOpenMobileFilter={onOpenMobileFilter}
        onCloseMobileSearch={onCloseMobileSearch}
      />

      {loading ? (
        <div className="skeleton-grid" aria-label={t(locale, 'loadingText')}>
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
          <div className="skeleton-card" />
        </div>
      ) : error ? (
        <div className="state-card">
          <div className="state-card__icon">
            <WifiOff size={24} />
          </div>
          <h3 className="state-card__title">{t(locale, 'errorTitle')}</h3>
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
            {selectedGame !== 'all' &&
            GAMES[selectedGame].comingSoon &&
            statusTab === 'active' &&
            visibleCodes.length === 0 &&
            !hasActiveFilters ? (
              <div
                className="state-card state-card--coming-soon"
                data-card-game={selectedGame}
              >
                <img
                  src={GAMES[selectedGame].image}
                  alt=""
                  className="state-card__emblem"
                />
                <span className="meta-badge meta-badge--soon coming-soon-pill">
                  {t(locale, 'comingSoonLaunchTag')}
                </span>
                <h3 className="state-card__title">
                  {t(locale, 'comingSoonEmptyTitle', {
                    game: GAMES[selectedGame].name[locale],
                  })}
                </h3>
                <p className="state-card__desc">{t(locale, 'comingSoonEmptyDesc')}</p>
                <a
                  href={GAMES[selectedGame].portalUrl(locale)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sheet-btn sheet-btn--primary"
                  style={{ textDecoration: 'none', marginTop: 4 }}
                >
                  <span>
                    {t(locale, 'comingSoonCta', {
                      game: GAMES[selectedGame].shortName[locale],
                    })}
                  </span>
                  <ArrowUpRight size={15} />
                </a>
              </div>
            ) : visibleCodes.length === 0 ? (
              <div className="state-card">
                <div className="state-card__icon">
                  <Inbox size={24} />
                </div>
                <h3 className="state-card__title">{t(locale, 'emptyTitle')}</h3>
                <p className="state-card__desc">
                  {t(locale, allClaimedInView ? 'emptyDescAllClaimed' : 'emptyDescActive')}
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
              <div className="codes-grid">
                <AnimatePresence initial={false} mode="popLayout">
                  {visibleCodes.map((entry, idx) => (
                    <CodeCard
                      key={entry.key}
                      entry={entry}
                      index={idx}
                      locale={locale}
                      showGameChip={selectedGame === 'all'}
                      redeemed={Boolean(redeemed[entry.key])}
                      onToggleRedeemed={onToggleRedeemed}
                      onCopy={onCopyCode}
                      onOpenRedeem={onOpenRedeem}
                      onOpenGuide={onOpenGuide}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {typeof document !== 'undefined'
        ? createPortal(mobileFilterSheet, document.body)
        : mobileFilterSheet}
    </>
  );
}
