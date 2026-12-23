import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
import { Inbox, RotateCcw, WifiOff } from 'lucide-react';
import { GAME_ORDER } from './config/games';
import { SPRING_GENTLE, STATUS_PANEL_VARIANTS } from './config/motion';
import { t } from './data/i18n';
import { isPremiumReward, localizeReward } from './data/rewards';
import { useCodes } from './hooks/useCodes';
import { usePreferences } from './hooks/usePreferences';
import { useRedeemed } from './hooks/useRedeemed';
import { BackupModal } from './components/BackupModal';
import { CodeCard } from './components/CodeCard';
import { DynamicIslandBar } from './components/DynamicIslandBar';
import { FilterBar } from './components/FilterBar';
import { GameTabs } from './components/GameTabs';
import { GuideModal } from './components/GuideModal';
import { Header } from './components/Header';
import type {
  CodeStatus,
  DynamicIslandToast,
  FlattenedCodeEntry,
  GameFilter,
  GameId,
  PendingRedeemPrompt,
} from './types';

export default function App() {
  const { locale, theme, toggleLocale, toggleTheme } = usePreferences();
  const { dataset, allCodes, loading, error, reload } = useCodes();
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

  const [selectedGame, setSelectedGame] = useState<GameFilter>('all');
  const [statusTab, setStatusTab] = useState<CodeStatus>('active');
  const [statusDirection, setStatusDirection] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [hideRedeemed, setHideRedeemed] = useState(false);
  const [premiumOnly, setPremiumOnly] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);

  const [guideOpen, setGuideOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [toast, setToast] = useState<DynamicIslandToast | null>(null);
  const [prompt, setPrompt] = useState<PendingRedeemPrompt | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const anyModalOpen = guideOpen || backupOpen;

  // Apply dynamic per-game palette smoothly on <html>
  useEffect(() => {
    document.documentElement.dataset.game = selectedGame;
  }, [selectedGame]);

  // Keyboard shortcut "/" to focus search input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen) return;
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (e.key === '/' && !isEditable) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [anyModalOpen]);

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

  const handleChangeStatusTab = (next: CodeStatus) => {
    if (next === statusTab) return;
    setStatusDirection(next === 'expired' ? 1 : -1);
    setStatusTab(next);
  };

  // Counts per game for tabs & context banner
  const { activeTotals, unclaimedCounts } = useMemo(() => {
    const totals: Record<GameFilter, number> = {
      all: 0,
      genshin: 0,
      hsr: 0,
      zzz: 0,
      'petit-planet': 0,
    };
    const unclaimed: Record<GameFilter, number> = {
      all: 0,
      genshin: 0,
      hsr: 0,
      zzz: 0,
      'petit-planet': 0,
    };
    for (const entry of allCodes) {
      if (entry.status !== 'active') continue;
      totals.all += 1;
      totals[entry.gameId] += 1;
      if (!redeemed[entry.key]) {
        unclaimed.all += 1;
        unclaimed[entry.gameId] += 1;
      }
    }
    return { activeTotals: totals, unclaimedCounts: unclaimed };
  }, [allCodes, redeemed]);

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
          ...entry.rewards.map((r) => r.toLowerCase()),
          ...entry.rewards.map((r) => localizeReward(r, 'zh-Hant').toLowerCase()),
        ];
        if (!haystacks.some((h) => h.includes(q))) return false;
      }
      return true;
    });
  }, [scopedByGame, statusTab, hideRedeemed, premiumOnly, searchQuery, redeemed]);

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
      if (entry.status !== 'active' || isRedeemed(entry.gameId, entry.code)) return;
      setPrompt({ gameId: entry.gameId, code: entry.code, key: entry.key });
    },
    [isRedeemed]
  );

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
  };

  const guideInitialGame: GameId = selectedGame === 'all' ? GAME_ORDER[0] : selectedGame;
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
            locale={locale}
            theme={theme}
            updatedAt={dataset?.updatedAt ?? null}
            onToggleLocale={toggleLocale}
            onToggleTheme={toggleTheme}
            onOpenGuide={() => setGuideOpen(true)}
            onOpenBackup={() => setBackupOpen(true)}
          />

          <main className="main-content container">
            <GameTabs
              selected={selectedGame}
              locale={locale}
              unclaimedCounts={unclaimedCounts}
              activeTotals={activeTotals}
              onSelect={setSelectedGame}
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
              searchInputRef={searchInputRef}
              onChangeStatusTab={handleChangeStatusTab}
              onChangeSearch={setSearchQuery}
              onToggleHideRedeemed={() => setHideRedeemed((v) => !v)}
              onTogglePremiumOnly={() => setPremiumOnly((v) => !v)}
              onCopyAllUnclaimed={() => void handleCopyAllUnclaimed()}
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
                  {visibleCodes.length === 0 ? (
                    <div className="state-card">
                      <div className="state-card__icon">
                        <Inbox size={24} />
                      </div>
                      <h3 className="state-card__title">{t(locale, 'emptyTitle')}</h3>
                      <p className="state-card__desc">
                        {t(locale, allClaimedInView ? 'emptyDescAllClaimed' : 'emptyDescActive')}
                      </p>
                      {(searchQuery || hideRedeemed || premiumOnly) && (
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
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </main>

          <footer className="site-footer">
            <div className="container footer-inner">
              <span>{t(locale, 'footerDisclaimer')}</span>
              <span>{t(locale, 'footerSyncHint')}</span>
            </div>
          </footer>
        </motion.div>

        <DynamicIslandBar
          locale={locale}
          toast={toast}
          prompt={prompt}
          onConfirmPrompt={handleConfirmPrompt}
          onDismissPrompt={() => setPrompt(null)}
        />

        <BackupModal
          open={backupOpen}
          locale={locale}
          redeemed={redeemed}
          onClose={() => setBackupOpen(false)}
          onCreatePayload={createBackupPayload}
          onImport={importBackup}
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
