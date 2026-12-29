import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
import { GAME_ORDER, GAMES } from './config/games';
import { HOME_SLIDE_IDS } from './config/home';
import { LOCALE_META } from './config/locales';
import { EASE_APPLE, SPRING_GENTLE, SPRING_SNAPPY } from './config/motion';
import { resolveLocalizedNote, t } from './data/i18n';
import { useAppleLiquidGlass } from './hooks/useAppleLiquidGlass';
import { useCodes } from './hooks/useCodes';
import { useCollabs } from './hooks/useCollabs';
import { useCompletedQuests } from './hooks/useCompletedQuests';
import { usePreferences } from './hooks/usePreferences';
import { useQuests } from './hooks/useQuests';
import { useRedeemed } from './hooks/useRedeemed';
import { useSavedCollabs } from './hooks/useSavedCollabs';
import { buildRouteHash, parseRouteHash } from './utils/routing';
import { DynamicIslandBar } from './components/DynamicIslandBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeSnapNav } from './components/HomeSnapNav';
import { MobileMenuSheet } from './components/MobileMenuSheet';
import type {
  AppPage,
  CollabEntry,
  DiscordQuestEntry,
  DynamicIslandToast,
  FlattenedCodeEntry,
  GameFilter,
  GameId,
  Locale,
  PendingRedeemPrompt,
} from './types';

const HomePage = lazy(() =>
  import('./components/HomePage').then((mod) => ({ default: mod.HomePage }))
);
const CodesPage = lazy(() =>
  import('./components/CodesPage').then((mod) => ({ default: mod.CodesPage }))
);
const QuestsPage = lazy(() =>
  import('./components/QuestsPage').then((mod) => ({ default: mod.QuestsPage }))
);
const CollabsPage = lazy(() =>
  import('./components/CollabsPage').then((mod) => ({ default: mod.CollabsPage }))
);
const GuideModal = lazy(() =>
  import('./components/GuideModal').then((mod) => ({ default: mod.GuideModal }))
);
const BackupModal = lazy(() =>
  import('./components/BackupModal').then((mod) => ({ default: mod.BackupModal }))
);

const DESKTOP_BREAKPOINT = 860;

function getInitialRoute() {
  const isDesktop =
    typeof window !== 'undefined' ? window.innerWidth >= DESKTOP_BREAKPOINT : true;
  const hash = typeof window !== 'undefined' ? window.location.hash : '';
  return parseRouteHash(hash, isDesktop);
}

export default function App() {
  const initialRoute = useMemo(() => getInitialRoute(), []);
  const [page, setPage] = useState<AppPage>(initialRoute.page);
  const [selectedGame, setSelectedGame] = useState<GameFilter>(initialRoute.game);
  const [codesResetActiveSignal, setCodesResetActiveSignal] = useState(0);
  const [codesSearchActive, setCodesSearchActive] = useState(false);

  const {
    locale,
    localeMode,
    detectedCountry,
    theme,
    serverFilter,
    setLocale,
    setAutoLocale,
    toggleTheme,
    setServerFilter,
  } = usePreferences();
  useAppleLiquidGlass();
  const { dataset, allCodes, loading, error, reload } = useCodes();
  const {
    dataset: questsDataset,
    allQuests,
    loading: questsLoading,
    error: questsError,
    reload: reloadQuests,
  } = useQuests({ deferIdle: page === 'collabs' });
  const {
    dataset: collabsDataset,
    allCollabs,
    nowMs: collabsNowMs,
    loading: collabsLoading,
    error: collabsError,
    reload: reloadCollabs,
  } = useCollabs({ deferIdle: page === 'codes' || page === 'quests' });
  const {
    redeemed,
    isRedeemed,
    toggleRedeemed,
    markRedeemed,
    markManyRedeemed,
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
  const {
    savedCollabs,
    toggleCollabSaved,
    importSavedCollabs,
  } = useSavedCollabs();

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
  const [collabMobileSearchOpen, setCollabMobileSearchOpen] = useState(false);
  const [toast, setToast] = useState<DynamicIslandToast | null>(null);
  const [prompt, setPrompt] = useState<PendingRedeemPrompt | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const batchPromptTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const questSearchInputRef = useRef<HTMLInputElement | null>(null);
  const collabSearchInputRef = useRef<HTMLInputElement | null>(null);

  const clearBatchPromptTimer = useCallback(() => {
    if (batchPromptTimerRef.current !== null) {
      window.clearTimeout(batchPromptTimerRef.current);
      batchPromptTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearBatchPromptTimer();
    };
  }, [clearBatchPromptTimer]);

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
    if (nextPage === 'codes' || nextPage === 'quests' || nextPage === 'collabs') {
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
    if (page === 'collabs') {
      setCollabMobileSearchOpen((prev) => !prev);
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
    setCodesResetActiveSignal((prev) => prev + 1);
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

  const handleOpenCollabs = useCallback((game: GameFilter = 'all') => {
    setSelectedGame(game);
    setPage('collabs');
    const nextHash = buildRouteHash('collabs', game);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectTabInCollabs = useCallback((game: GameFilter) => {
    setSelectedGame(game);
    const nextHash = buildRouteHash('collabs', game);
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

  // Keyboard shortcut "/" to focus search input on Codes, Quests, or Collabs page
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
        } else if (page === 'collabs') {
          collabSearchInputRef.current?.focus();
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
    async (next: Locale) => {
      const resolved = await setLocale(next);
      notify('info', t(resolved, 'toastLocaleChanged', { lang: LOCALE_META[resolved].nativeName }));
    },
    [notify, setLocale]
  );

  const handleSelectAutoLocale = useCallback(async () => {
    const resolved = await setAutoLocale();
    notify('info', t(resolved, 'toastLocaleAuto', { lang: LOCALE_META[resolved].nativeName }));
  }, [notify, setAutoLocale]);

  const handleOpenMobileFilter = useCallback(() => setMobileFilterOpen(true), []);
  const handleCloseMobileFilter = useCallback(() => setMobileFilterOpen(false), []);
  const handleCloseMobileSearch = useCallback(() => setMobileSearchOpen(false), []);
  const handleCodesSearchActiveChange = useCallback((active: boolean) => {
    setCodesSearchActive(active);
  }, []);

  const handleBatchCopied = useCallback(
    (items: Array<{ gameId: GameId; code: string }>) => {
      clearBatchPromptTimer();
      setPrompt({ kind: 'batch', items, key: `batch-${Date.now()}` });
      batchPromptTimerRef.current = window.setTimeout(() => {
        setPrompt((prev) => (prev?.kind === 'batch' ? null : prev));
        batchPromptTimerRef.current = null;
      }, 5000);
    },
    [clearBatchPromptTimer]
  );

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

  const { activeCollabsCount, collabsUpcomingCount } = useMemo(() => {
    let activeAndUpcoming = 0;
    let upcoming = 0;
    for (const collab of allCollabs) {
      if (collab.status === 'ended') continue;
      activeAndUpcoming += 1;
      if (collab.status === 'upcoming') {
        upcoming += 1;
      }
    }
    return { activeCollabsCount: activeAndUpcoming, collabsUpcomingCount: upcoming };
  }, [allCollabs]);

  const savedCollabsCount = useMemo(
    () => Object.keys(savedCollabs).length,
    [savedCollabs]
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

  const handleToggleCollabSaved = useCallback(
    (collab: CollabEntry) => {
      const saved = toggleCollabSaved(collab.id);
      const title = resolveLocalizedNote(collab.title, locale) ?? collab.id;
      notify(
        saved ? 'success' : 'info',
        t(locale, saved ? 'toastCollabSaved' : 'toastCollabUnsaved', { title })
      );
    },
    [locale, notify, toggleCollabSaved]
  );

  const handleCreateBackupPayload = useCallback(
    () => createBackupPayload(completedQuests, savedCollabs),
    [completedQuests, createBackupPayload, savedCollabs]
  );

  const handleImportBackup = useCallback(
    (jsonText: string, mode: 'merge' | 'replace') => {
      const res = importBackup(jsonText, mode);
      if (res.ok && res.completedQuests) {
        importCompletedQuests(res.completedQuests, mode);
      }
      if (res.ok && res.savedCollabs) {
        importSavedCollabs(res.savedCollabs, mode);
      }
      return res;
    },
    [importBackup, importCompletedQuests, importSavedCollabs]
  );

  const handleToggleRedeemed = useCallback(
    (entry: FlattenedCodeEntry) => {
      const checked = toggleRedeemed(entry.gameId, entry.code);
      if (prompt?.kind === 'single' && prompt.key === entry.key && checked) {
        clearBatchPromptTimer();
        setPrompt(null);
      }
      notify(
        checked ? 'success' : 'info',
        t(locale, checked ? 'toastRedeemed' : 'toastUnredeemed', { code: entry.code })
      );
    },
    [clearBatchPromptTimer, locale, notify, prompt, toggleRedeemed]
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
      clearBatchPromptTimer();
      setPrompt({ kind: 'single', gameId: entry.gameId, code: entry.code, key: entry.key });
    },
    [clearBatchPromptTimer, isRedeemed, locale, notify]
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
      clearBatchPromptTimer();
      if (pending.kind === 'batch') {
        markManyRedeemed(pending.items);
        setPrompt(null);
        notify('success', t(locale, 'toastBatchRedeemed', { count: pending.items.length }));
        return;
      }
      markRedeemed(pending.gameId, pending.code);
      setPrompt(null);
      notify('success', t(locale, 'toastRedeemed', { code: pending.code }));
    },
    [clearBatchPromptTimer, locale, markManyRedeemed, markRedeemed, notify]
  );

  const guideInitialGame: GameId =
    guideGameOverride ?? (selectedGame === 'all' ? GAME_ORDER[0] : selectedGame);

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
            activeCollabsCount={activeCollabsCount}
            mobileSearchActive={
              page === 'quests'
                ? questMobileSearchOpen
                : page === 'collabs'
                  ? collabMobileSearchOpen
                  : mobileSearchOpen || codesSearchActive
            }
            onNavigatePage={(next) => (next === 'home' ? handleNavigateHome() : navigatePage(next))}
            onSelectLocale={(next) => void handleSelectLocale(next)}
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
                <Suspense fallback={null}>
                  <HomePage
                    locale={locale}
                    dataset={dataset}
                    questsDataset={questsDataset}
                    collabsDataset={collabsDataset}
                    allCodes={allCodes}
                    redeemed={redeemed}
                    activeQuests={activeQuests}
                    completedQuests={completedQuests}
                    activeQuestsCount={activeQuestsCount}
                    expiredQuestsCount={expiredQuestsCount}
                    activeCollabsCount={activeCollabsCount}
                    collabsUpcomingCount={collabsUpcomingCount}
                    activeTotals={activeTotals}
                    unclaimedCounts={unclaimedCounts}
                    expiredTotals={expiredTotals}
                    pendingSectionId={pendingSectionId}
                    onClearPendingSection={handleClearPendingSection}
                    onActiveSlideChange={setActiveSlide}
                    onScrollerReady={handleScrollerReady}
                    onSelectGameCodes={handleSelectGameCodes}
                    onOpenQuests={handleOpenQuests}
                    onOpenCollabs={handleOpenCollabs}
                    onCopyCode={handleCopyCode}
                    onNavigateHome={handleNavigateHome}
                    onOpenGuide={handleOpenGuide}
                    onOpenBackup={() => setBackupOpen(true)}
                  />
                </Suspense>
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
                  {/* Mobile-only 3-segment switcher so layoutId="mobilePagePill" glides smoothly */}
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
                      <span>{t(locale, 'navQuestsShort')}</span>
                      {activeQuestsCount > 0 && (
                        <span className="mobile-page-switch__badge">{activeQuestsCount}</span>
                      )}
                    </button>

                    <button
                      id="mobile-switch-collabs"
                      type="button"
                      role="tab"
                      aria-selected={page === 'collabs'}
                      className={`mobile-page-switch__btn ${page === 'collabs' ? 'mobile-page-switch__btn--active' : ''}`}
                      onClick={() => navigatePage('collabs', selectedGame)}
                    >
                      {page === 'collabs' && (
                        <motion.span
                          layoutId="mobilePagePill"
                          className="mobile-page-switch__pill"
                          transition={SPRING_SNAPPY}
                        />
                      )}
                      <span>{t(locale, 'navCollabs')}</span>
                      {activeCollabsCount > 0 && (
                        <span className="mobile-page-switch__badge mobile-page-switch__badge--collabs">
                          {activeCollabsCount}
                        </span>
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
                        <Suspense fallback={null}>
                          <CodesPage
                            locale={locale}
                            selectedGame={selectedGame}
                            serverFilter={serverFilter}
                            allCodes={allCodes}
                            redeemed={redeemed}
                            activeTotals={activeTotals}
                            unclaimedCounts={unclaimedCounts}
                            bannerQuests={bannerQuests}
                            loading={loading}
                            error={error}
                            mobileFilterOpen={mobileFilterOpen}
                            mobileSearchOpen={mobileSearchOpen}
                            searchInputRef={searchInputRef}
                            resetActiveSignal={codesResetActiveSignal}
                            onSelectGame={handleSelectTabInCodes}
                            onChangeServerFilter={setServerFilter}
                            onOpenQuests={handleOpenQuests}
                            onToggleRedeemed={handleToggleRedeemed}
                            onCopyCode={handleCopyCode}
                            onOpenRedeem={handleOpenRedeem}
                            onOpenGuide={handleOpenGuideForGame}
                            onReload={() => void reload()}
                            onOpenMobileFilter={handleOpenMobileFilter}
                            onCloseMobileFilter={handleCloseMobileFilter}
                            onCloseMobileSearch={handleCloseMobileSearch}
                            onSearchActiveChange={handleCodesSearchActiveChange}
                            onBatchCopied={handleBatchCopied}
                            onNotify={notify}
                          />
                        </Suspense>
                      </motion.div>
                    ) : page === 'quests' ? (
                      <motion.div
                        key="subpage-quests"
                        initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: -6, filter: 'blur(3px)' }}
                        transition={{ duration: 0.2, ease: EASE_APPLE }}
                      >
                        <Suspense fallback={null}>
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
                        </Suspense>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="subpage-collabs"
                        initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: -6, filter: 'blur(3px)' }}
                        transition={{ duration: 0.2, ease: EASE_APPLE }}
                      >
                        <Suspense fallback={null}>
                          <CollabsPage
                            locale={locale}
                            selectedGame={selectedGame}
                            allCollabs={allCollabs}
                            nowMs={collabsNowMs}
                            savedCollabs={savedCollabs}
                            loading={collabsLoading}
                            error={collabsError}
                            mobileSearchOpen={collabMobileSearchOpen}
                            searchInputRef={collabSearchInputRef}
                            onSelectGame={handleSelectTabInCollabs}
                            onToggleSaved={handleToggleCollabSaved}
                            onReload={() => void reloadCollabs()}
                            onCloseMobileSearch={() => setCollabMobileSearchOpen(false)}
                          />
                        </Suspense>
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
                  onOpenCollabs={() => handleOpenCollabs('all')}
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
          onDismissPrompt={() => {
            clearBatchPromptTimer();
            setPrompt(null);
          }}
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
          activeCollabsCount={activeCollabsCount}
          onClose={() => setMobileMenuOpen(false)}
          onToggleTheme={toggleTheme}
          onSelectLocale={(next) => void handleSelectLocale(next)}
          onSelectAutoLocale={() => void handleSelectAutoLocale()}
          onNavigatePage={(next) => (next === 'home' ? handleNavigateHome() : navigatePage(next))}
          onOpenGuide={handleOpenGuide}
          onOpenBackup={() => setBackupOpen(true)}
        />

        <Suspense fallback={null}>
          <BackupModal
            open={backupOpen}
            locale={locale}
            redeemed={redeemed}
            completedQuestsCount={completedQuestsCount}
            savedCollabsCount={savedCollabsCount}
            onClose={() => setBackupOpen(false)}
            onCreatePayload={handleCreateBackupPayload}
            onImport={handleImportBackup}
            onClearGame={clearGame}
            onClearAll={clearAll}
            onNotify={notify}
          />
        </Suspense>

        <Suspense fallback={null}>
          <GuideModal
            open={guideOpen}
            locale={locale}
            initialGame={guideInitialGame}
            onClose={() => setGuideOpen(false)}
          />
        </Suspense>
      </LayoutGroup>
    </MotionConfig>
  );
}
