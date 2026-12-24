import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
import { ArrowUpRight, Inbox, RotateCcw, WifiOff } from 'lucide-react';
import { GAME_ORDER, GAMES } from './config/games';
import { LOCALE_META } from './config/locales';
import { EASE_APPLE, SPRING_GENTLE, STATUS_PANEL_VARIANTS } from './config/motion';
import { t } from './data/i18n';
import { isPremiumReward, localizeReward } from './data/rewards';
import { useCodes } from './hooks/useCodes';
import { useCompletedQuests } from './hooks/useCompletedQuests';
import { usePreferences } from './hooks/usePreferences';
import { useQuests } from './hooks/useQuests';
import { useRedeemed } from './hooks/useRedeemed';
import { buildRouteHash, parseRouteHash } from './utils/routing';
import { ActiveQuestBanner } from './components/ActiveQuestBanner';
import { BackupModal } from './components/BackupModal';
import { CodeCard } from './components/CodeCard';
import { DynamicIslandBar } from './components/DynamicIslandBar';
import { FilterBar } from './components/FilterBar';
import { Footer } from './components/Footer';
import { GameTabs } from './components/GameTabs';
import { GuideModal } from './components/GuideModal';
import { Header } from './components/Header';
import { HomePage, HomeSnapNav } from './components/HomePage';
import { MobileFilterSheet } from './components/MobileFilterSheet';
import { MobileMenuSheet } from './components/MobileMenuSheet';
import { QuestsPage } from './components/QuestsPage';
import { SPRING_SNAPPY } from './config/motion';
import type {
  AppPage,
  CodeStatus,
  DiscordQuestEntry,
  DynamicIslandToast,
  FlattenedCodeEntry,
  GameFilter,
  GameId,
  Locale,
  PendingRedeemPrompt,
} from './types';

const DESKTOP_BREAKPOINT = 860;
const HOME_SLIDE_IDS = ['home-hero', 'home-about', 'home-api', 'home-disclaimer'] as const;

function getInitialRoute() {
  const isDesktop =
    typeof window !== 'undefined' ? window.innerWidth >= DESKTOP_BREAKPOINT : true;
  const hash = typeof window !== 'undefined' ? window.location.hash : '';
  return parseRouteHash(hash, isDesktop);
}

export default function App() {
  const initialRoute = useMemo(() => getInitialRoute(), []);
  const { locale, localeMode, detectedCountry, theme, setLocale, setAutoLocale, toggleTheme } =
    usePreferences();
  const { dataset, allCodes, loading, error, reload } = useCodes();
  const {
    dataset: questsDataset,
    allQuests,
    loading: questsLoading,
    error: questsError,
    reload: reloadQuests,
  } = useQuests();
  const {
    redeemed,
    isRedeemed,
    toggleRedeemed,
    markRedeemed,
    clearGame,
    clearAll,
    createBackupPayload,
    importBackup,
  } = useRedeemed();
  const {
    completedQuests,
    toggleQuestCompleted,
    importCompletedQuests,
  } = useCompletedQuests();

  const [page, setPage] = useState<AppPage>(initialRoute.page);
  const [selectedGame, setSelectedGame] = useState<GameFilter>(initialRoute.game);
  const [statusTab, setStatusTab] = useState<CodeStatus>('active');
  const [statusDirection, setStatusDirection] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [hideRedeemed, setHideRedeemed] = useState(false);
  const [premiumOnly, setPremiumOnly] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const [activeSlide, setActiveSlide] = useState(0);
  const [pendingSectionId, setPendingSectionId] = useState<string | null>(null);
  const homeScrollerRef = useRef<HTMLDivElement | null>(null);

  const [guideOpen, setGuideOpen] = useState(false);
  const [guideGameOverride, setGuideGameOverride] = useState<GameId | null>(null);
  const [backupOpen, setBackupOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [questMobileSearchOpen, setQuestMobileSearchOpen] = useState(false);
  const [toast, setToast] = useState<DynamicIslandToast | null>(null);
  const [prompt, setPrompt] = useState<PendingRedeemPrompt | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const questSearchInputRef = useRef<HTMLInputElement | null>(null);

  const anyModalOpen = guideOpen || backupOpen || mobileMenuOpen || mobileFilterOpen;

  // Apply dynamic per-game palette and page state smoothly on <html>
  useEffect(() => {
    document.documentElement.dataset.game = page === 'home' ? 'all' : selectedGame;
    document.documentElement.dataset.page = page;
  }, [page, selectedGame]);

  // Listen to browser hash back/forward navigation
  useEffect(() => {
    const onHashChange = () => {
      const next = parseRouteHash(window.location.hash, window.innerWidth >= DESKTOP_BREAKPOINT);
      setPage(next.page);
      setSelectedGame(next.game);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigatePage = useCallback((nextPage: AppPage, nextGame: GameFilter = selectedGame) => {
    const resolvedGame = nextPage === 'home' ? 'all' : nextGame;
    setPage(nextPage);
    setSelectedGame(resolvedGame);
    if (nextPage === 'home') {
      setActiveSlide(0);
    }
    const nextHash = buildRouteHash(nextPage, resolvedGame);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    if (nextPage === 'codes' || nextPage === 'quests') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedGame]);

  const handleNavigateHome = useCallback(
    (sectionId?: string) => {
      if (page === 'home') {
        if (sectionId) {
          setPendingSectionId(sectionId);
        } else {
          homeScrollerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
          setActiveSlide(0);
        }
        return;
      }
      setPage('home');
      setActiveSlide(0);
      setPendingSectionId(sectionId ?? null);
      const nextHash = buildRouteHash('home', 'all');
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      if (!sectionId) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    },
    [page]
  );

  const handleToggleMobileSearch = useCallback(() => {
    if (page === 'quests') {
      setQuestMobileSearchOpen((prev) => !prev);
      return;
    }
    if (page !== 'codes') {
      setPage('codes');
      setMobileSearchOpen(true);
      const nextHash = buildRouteHash('codes', selectedGame);
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    setMobileSearchOpen((prev) => !prev);
  }, [page, selectedGame]);

  const handleSelectGameCodes = useCallback((game: GameFilter) => {
    setSelectedGame(game);
    setStatusTab('active');
    setPage('codes');
    const nextHash = buildRouteHash('codes', game);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectTabInCodes = useCallback((game: GameFilter) => {
    setSelectedGame(game);
    const nextHash = buildRouteHash('codes', game);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  const handleOpenQuests = useCallback((game: GameFilter = 'all') => {
    setSelectedGame(game);
    setPage('quests');
    const nextHash = buildRouteHash('quests', game);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectTabInQuests = useCallback((game: GameFilter) => {
    setSelectedGame(game);
    const nextHash = buildRouteHash('quests', game);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  const handleJumpToSlide = useCallback((slideIndex: number) => {
    const id = HOME_SLIDE_IDS[slideIndex];
    if (!id) return;
    const el = homeScrollerRef.current?.querySelector<HTMLElement>(`#${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleScrollerReady = useCallback((el: HTMLDivElement | null) => {
    homeScrollerRef.current = el;
  }, []);

  const handleClearPendingSection = useCallback(() => {
    setPendingSectionId(null);
  }, []);

  // Keyboard shortcut "/" to focus search input on Codes or Quests page
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen || page === 'home') return;
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (e.key === '/' && !isEditable) {
        e.preventDefault();
        if (page === 'quests') {
          questSearchInputRef.current?.focus();
        } else {
          searchInputRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [anyModalOpen, page]);

  const notify = useCallback((kind: 'success' | 'warning' | 'info', message: string) => {
    toastSeqRef.current += 1;
    setToast({ id: toastSeqRef.current, kind, message });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  const handleSelectLocale = useCallback(
    (next: Locale) => {
      setLocale(next);
      notify('info', t(next, 'toastLocaleChanged', { lang: LOCALE_META[next].nativeName }));
    },
    [notify, setLocale]
  );

  const handleSelectAutoLocale = useCallback(async () => {
    const resolved = await setAutoLocale();
    notify('info', t(resolved, 'toastLocaleAuto', { lang: LOCALE_META[resolved].nativeName }));
  }, [notify, setAutoLocale]);

  const handleChangeStatusTab = (next: CodeStatus) => {
    if (next === statusTab) return;
    setStatusDirection(next === 'expired' ? 1 : -1);
    setStatusTab(next);
  };

  // Counts per game for tabs, Home hero cards, API coverage, & context banner
  const { activeTotals, unclaimedCounts, expiredTotals } = useMemo(() => {
    const totals = { all: 0 } as Record<GameFilter, number>;
    const unclaimed = { all: 0 } as Record<GameFilter, number>;
    const expired = {} as Record<GameId, number>;
    for (const gameId of GAME_ORDER) {
      totals[gameId] = 0;
      unclaimed[gameId] = 0;
      expired[gameId] = 0;
    }
    for (const entry of allCodes) {
      if (entry.status === 'expired') {
        expired[entry.gameId] += 1;
        continue;
      }
      totals.all += 1;
      totals[entry.gameId] += 1;
      if (!redeemed[entry.key]) {
        unclaimed.all += 1;
        unclaimed[entry.gameId] += 1;
      }
    }
    return { activeTotals: totals, unclaimedCounts: unclaimed, expiredTotals: expired };
  }, [allCodes, redeemed]);

  const { activeQuests, activeQuestsCount, expiredQuestsCount, bannerQuests } = useMemo(() => {
    let active = 0;
    let expired = 0;
    const activeList: DiscordQuestEntry[] = [];
    const banner: DiscordQuestEntry[] = [];
    for (const quest of allQuests) {
      if (quest.status === 'expired') {
        expired += 1;
        continue;
      }
      active += 1;
      activeList.push(quest);
      if (!completedQuests[quest.id] && (selectedGame === 'all' || quest.gameId === selectedGame)) {
        banner.push(quest);
      }
    }
    return {
      activeQuests: activeList,
      activeQuestsCount: active,
      expiredQuestsCount: expired,
      bannerQuests: banner,
    };
  }, [allQuests, completedQuests, selectedGame]);

  const completedQuestsCount = useMemo(
    () => Object.keys(completedQuests).length,
    [completedQuests]
  );

  const handleToggleQuestCompleted = useCallback(
    (quest: DiscordQuestEntry) => {
      const checked = toggleQuestCompleted(quest.id);
      notify(
        checked ? 'success' : 'info',
        t(locale, checked ? 'toastQuestCompleted' : 'toastQuestUncompleted', {
          title: quest.title,
        })
      );
    },
    [locale, notify, toggleQuestCompleted]
  );

  const handleCreateBackupPayload = useCallback(
    () => createBackupPayload(completedQuests),
    [completedQuests, createBackupPayload]
  );

  const handleImportBackup = useCallback(
    (jsonText: string, mode: 'merge' | 'replace') => {
      const res = importBackup(jsonText, mode);
      if (res.ok && res.completedQuests) {
        importCompletedQuests(res.completedQuests, mode);
      }
      return res;
    },
    [importBackup, importCompletedQuests]
  );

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

  // Final filtered list for rendering
  const visibleCodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedByGame.filter((entry) => {
      if (entry.status !== statusTab) return false;
      if (statusTab === 'active' && hideRedeemed && redeemed[entry.key]) return false;
      if (premiumOnly && !entry.rewards.some((r) => isPremiumReward(r))) return false;
      if (q) {
        const haystacks = [
          entry.code.toLowerCase(),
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
  }, [scopedByGame, statusTab, hideRedeemed, premiumOnly, searchQuery, redeemed, locale]);

  const unclaimedVisibleCodes = useMemo(
    () => visibleCodes.filter((c) => c.status === 'active' && !redeemed[c.key]),
    [visibleCodes, redeemed]
  );

  const handleToggleRedeemed = useCallback(
    (entry: FlattenedCodeEntry) => {
      const checked = toggleRedeemed(entry.gameId, entry.code);
      if (prompt?.key === entry.key && checked) {
        setPrompt(null);
      }
      notify(
        checked ? 'success' : 'info',
        t(locale, checked ? 'toastRedeemed' : 'toastUnredeemed', { code: entry.code })
      );
    },
    [locale, notify, prompt, toggleRedeemed]
  );

  const handleCopyCode = useCallback(
    async (entry: FlattenedCodeEntry): Promise<boolean> => {
      try {
        await navigator.clipboard.writeText(entry.code);
        notify(
          entry.status === 'expired' ? 'warning' : 'success',
          t(locale, entry.status === 'expired' ? 'toastCopiedExpired' : 'toastCopied', {
            code: entry.code,
          })
        );
        return true;
      } catch {
        notify('warning', t(locale, 'toastCopyFailed'));
        return false;
      }
    },
    [locale, notify]
  );

  const handleOpenRedeem = useCallback(
    (entry: FlattenedCodeEntry) => {
      if (GAMES[entry.gameId].redeemMode === 'web-paste') {
        navigator.clipboard?.writeText(entry.code).then(
          () => notify('success', t(locale, 'toastCopiedOpenPortal', { code: entry.code })),
          () => notify('warning', t(locale, 'toastCopyFailed'))
        );
      }
      if (entry.status !== 'active' || isRedeemed(entry.gameId, entry.code)) return;
      setPrompt({ gameId: entry.gameId, code: entry.code, key: entry.key });
    },
    [isRedeemed, locale, notify]
  );

  const handleOpenGuide = useCallback(() => {
    setGuideGameOverride(null);
    setGuideOpen(true);
  }, []);

  const handleOpenGuideForGame = useCallback((gameId: GameId) => {
    setGuideGameOverride(gameId);
    setGuideOpen(true);
  }, []);

  const handleConfirmPrompt = useCallback(
    (pending: PendingRedeemPrompt) => {
      markRedeemed(pending.gameId, pending.code);
      setPrompt(null);
      notify('success', t(locale, 'toastRedeemed', { code: pending.code }));
    },
    [locale, markRedeemed, notify]
  );

  const handleCopyAllUnclaimed = useCallback(async () => {
    if (unclaimedVisibleCodes.length === 0) {
      notify('info', t(locale, 'nothingToCopy'));
      return;
    }
    const text = unclaimedVisibleCodes.map((c) => c.code).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAll(true);
      notify('success', t(locale, 'copyAllDone', { count: unclaimedVisibleCodes.length }));
      window.setTimeout(() => setCopiedAll(false), 1800);
    } catch {
      notify('warning', t(locale, 'toastCopyFailed'));
    }
  }, [locale, notify, unclaimedVisibleCodes]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setHideRedeemed(false);
    setPremiumOnly(false);
    setMobileSearchOpen(false);
  };

  const guideInitialGame: GameId =
    guideGameOverride ?? (selectedGame === 'all' ? GAME_ORDER[0] : selectedGame);
  const hasActiveFilters = Boolean(searchQuery || hideRedeemed || premiumOnly);
  const allClaimedInView =
    statusTab === 'active' &&
    scopedActiveCount > 0 &&
    !searchQuery.trim() &&
    !premiumOnly &&
    hideRedeemed &&
    visibleCodes.length === 0;

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <motion.div
          className={`app-shell ${anyModalOpen ? 'app-shell--modal-open' : ''}`}
          animate={{
            scale: anyModalOpen ? 0.985 : 1,
            borderRadius: anyModalOpen ? 20 : 0,
          }}
          transition={SPRING_GENTLE}
        >
          <Header
            page={page}
            locale={locale}
            localeMode={localeMode}
            detectedCountry={detectedCountry}
            theme={theme}
            updatedAt={dataset?.updatedAt ?? null}
            activeQuestsCount={activeQuestsCount}
            mobileSearchActive={
              page === 'quests'
                ? questMobileSearchOpen
                : mobileSearchOpen || searchQuery.length > 0
            }
            onNavigatePage={(next) => (next === 'home' ? handleNavigateHome() : navigatePage(next))}
            onSelectLocale={handleSelectLocale}
            onSelectAutoLocale={() => void handleSelectAutoLocale()}
            onToggleTheme={toggleTheme}
            onOpenGuide={handleOpenGuide}
            onOpenBackup={() => setBackupOpen(true)}
            onToggleMobileSearch={handleToggleMobileSearch}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          <AnimatePresence mode="wait" initial={false}>
            {page === 'home' ? (
              <motion.div
                key="page-home"
                initial={{ opacity: 0, filter: 'blur(4px)' }}
                animate={{ opacity: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, filter: 'blur(3px)' }}
                transition={{ duration: 0.24, ease: EASE_APPLE }}
                className="page-view page-view--home"
              >
                <HomePage
                  locale={locale}
                  dataset={dataset}
                  questsDataset={questsDataset}
                  allCodes={allCodes}
                  redeemed={redeemed}
                  activeQuests={activeQuests}
                  completedQuests={completedQuests}
                  activeQuestsCount={activeQuestsCount}
                  expiredQuestsCount={expiredQuestsCount}
                  activeTotals={activeTotals}
                  unclaimedCounts={unclaimedCounts}
                  expiredTotals={expiredTotals}
                  pendingSectionId={pendingSectionId}
                  onClearPendingSection={handleClearPendingSection}
                  onActiveSlideChange={setActiveSlide}
                  onScrollerReady={handleScrollerReady}
                  onSelectGameCodes={handleSelectGameCodes}
                  onOpenQuests={handleOpenQuests}
                  onCopyCode={handleCopyCode}
                  onNavigateHome={handleNavigateHome}
                  onOpenGuide={handleOpenGuide}
                  onOpenBackup={() => setBackupOpen(true)}
                />
              </motion.div>
            ) : (
              <motion.div
                key="page-workspace"
                initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -8, filter: 'blur(3px)' }}
                transition={{ duration: 0.24, ease: EASE_APPLE }}
                className="page-view page-view--codes"
              >
                <main className="main-content container">
                  {/* Mobile-only 2-segment switcher so layoutId="mobilePagePill" glides smoothly */}
                  <div className="mobile-page-switch" role="tablist" aria-label="Section switcher">
                    <button
                      id="mobile-switch-codes"
                      type="button"
                      role="tab"
                      aria-selected={page === 'codes'}
                      className={`mobile-page-switch__btn ${page === 'codes' ? 'mobile-page-switch__btn--active' : ''}`}
                      onClick={() => navigatePage('codes', selectedGame)}
                    >
                      {page === 'codes' && (
                        <motion.span
                          layoutId="mobilePagePill"
                          className="mobile-page-switch__pill"
                          transition={SPRING_SNAPPY}
                        />
                      )}
                      <span>{t(locale, 'navCodes')}</span>
                    </button>

                    <button
                      id="mobile-switch-quests"
                      type="button"
                      role="tab"
                      aria-selected={page === 'quests'}
                      className={`mobile-page-switch__btn ${page === 'quests' ? 'mobile-page-switch__btn--active' : ''}`}
                      onClick={() => navigatePage('quests', selectedGame)}
                    >
                      {page === 'quests' && (
                        <motion.span
                          layoutId="mobilePagePill"
                          className="mobile-page-switch__pill"
                          transition={SPRING_SNAPPY}
                        />
                      )}
                      <span>{t(locale, 'navQuests')}</span>
                      {activeQuestsCount > 0 && (
                        <span className="mobile-page-switch__badge">{activeQuestsCount}</span>
                      )}
                    </button>
                  </div>

                  <AnimatePresence mode="wait" initial={false}>
                    {page === 'codes' ? (
                      <motion.div
                        key="subpage-codes"
                        initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: -6, filter: 'blur(3px)' }}
                        transition={{ duration: 0.2, ease: EASE_APPLE }}
                      >
                        <GameTabs
                          selected={selectedGame}
                          locale={locale}
                          unclaimedCounts={unclaimedCounts}
                          activeTotals={activeTotals}
                          onSelect={handleSelectTabInCodes}
                        />

                        <ActiveQuestBanner
                          locale={locale}
                          selectedGame={selectedGame}
                          quests={bannerQuests}
                          dismissed={bannerDismissed}
                          onOpenQuests={(game) => handleOpenQuests(game)}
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
                          unclaimedVisibleCount={unclaimedVisibleCodes.length}
                          copiedAll={copiedAll}
                          mobileSearchOpen={mobileSearchOpen}
                          searchInputRef={searchInputRef}
                          onChangeStatusTab={handleChangeStatusTab}
                          onChangeSearch={setSearchQuery}
                          onToggleHideRedeemed={() => setHideRedeemed((v) => !v)}
                          onTogglePremiumOnly={() => setPremiumOnly((v) => !v)}
                          onCopyAllUnclaimed={() => void handleCopyAllUnclaimed()}
                          onOpenMobileFilter={() => setMobileFilterOpen(true)}
                          onCloseMobileSearch={() => setMobileSearchOpen(false)}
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
                              onClick={() => void reload()}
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
                                        onToggleRedeemed={handleToggleRedeemed}
                                        onCopy={handleCopyCode}
                                        onOpenRedeem={handleOpenRedeem}
                                        onOpenGuide={handleOpenGuideForGame}
                                      />
                                    ))}
                                  </AnimatePresence>
                                </div>
                              )}
                            </motion.div>
                          </AnimatePresence>
                        )}
                      </motion.div>
                    ) : (
                      <motion.div
                        key="subpage-quests"
                        initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: -6, filter: 'blur(3px)' }}
                        transition={{ duration: 0.2, ease: EASE_APPLE }}
                      >
                        <QuestsPage
                          locale={locale}
                          selectedGame={selectedGame}
                          allQuests={allQuests}
                          completedQuests={completedQuests}
                          loading={questsLoading}
                          error={questsError}
                          mobileSearchOpen={questMobileSearchOpen}
                          searchInputRef={questSearchInputRef}
                          onSelectGame={handleSelectTabInQuests}
                          onToggleCompleted={handleToggleQuestCompleted}
                          onReload={() => void reloadQuests()}
                          onCloseMobileSearch={() => setQuestMobileSearchOpen(false)}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </main>

                <Footer
                  locale={locale}
                  dataset={dataset}
                  onNavigateHome={handleNavigateHome}
                  onSelectGameCodes={handleSelectGameCodes}
                  onOpenQuests={() => handleOpenQuests('all')}
                  onOpenGuide={handleOpenGuide}
                  onOpenBackup={() => setBackupOpen(true)}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Right-Side Scroll-Snap Navigation Rail (kept outside .app-shell so position:fixed never breaks) */}
        <AnimatePresence>
          {page === 'home' && !anyModalOpen && (
            <HomeSnapNav
              locale={locale}
              activeSlide={activeSlide}
              onJumpToSlide={handleJumpToSlide}
            />
          )}
        </AnimatePresence>

        <DynamicIslandBar
          locale={locale}
          toast={toast}
          prompt={prompt}
          onConfirmPrompt={handleConfirmPrompt}
          onDismissPrompt={() => setPrompt(null)}
        />

        <MobileMenuSheet
          open={mobileMenuOpen}
          page={page}
          locale={locale}
          localeMode={localeMode}
          detectedCountry={detectedCountry}
          theme={theme}
          dataset={dataset}
          activeQuestsCount={activeQuestsCount}
          onClose={() => setMobileMenuOpen(false)}
          onToggleTheme={toggleTheme}
          onSelectLocale={handleSelectLocale}
          onSelectAutoLocale={() => void handleSelectAutoLocale()}
          onNavigatePage={(next) => (next === 'home' ? handleNavigateHome() : navigatePage(next))}
          onOpenGuide={handleOpenGuide}
          onOpenBackup={() => setBackupOpen(true)}
        />

        <MobileFilterSheet
          open={mobileFilterOpen}
          locale={locale}
          selectedGame={selectedGame}
          statusTab={statusTab}
          hideRedeemed={hideRedeemed}
          premiumOnly={premiumOnly}
          hasActiveFilters={hasActiveFilters}
          onClose={() => setMobileFilterOpen(false)}
          onToggleHideRedeemed={() => setHideRedeemed((v) => !v)}
          onTogglePremiumOnly={() => setPremiumOnly((v) => !v)}
          onResetFilters={handleResetFilters}
        />

        <BackupModal
          open={backupOpen}
          locale={locale}
          redeemed={redeemed}
          completedQuestsCount={completedQuestsCount}
          onClose={() => setBackupOpen(false)}
          onCreatePayload={handleCreateBackupPayload}
          onImport={handleImportBackup}
          onClearGame={clearGame}
          onClearAll={clearAll}
          onNotify={notify}
        />

        <GuideModal
          open={guideOpen}
          locale={locale}
          initialGame={guideInitialGame}
          onClose={() => setGuideOpen(false)}
        />
      </LayoutGroup>
    </MotionConfig>
  );
}
