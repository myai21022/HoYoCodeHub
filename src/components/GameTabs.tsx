import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, Layers } from 'lucide-react';
import { GAME_ORDER, GAMES } from '../config/games';
import { EASE_APPLE, SPRING_FLUID, SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import { AnimatedNumber } from './AnimatedNumber';
import type { GameFilter, GameId, Locale } from '../types';

interface GameTabsProps {
  selected: GameFilter;
  locale: Locale;
  unclaimedCounts: Record<GameFilter, number>;
  activeTotals: Record<GameFilter, number>;
  onSelect: (game: GameFilter) => void;
}

export function GameTabs({
  selected,
  locale,
  unclaimedCounts,
  activeTotals,
  onSelect,
}: GameTabsProps) {
  const tabRefs = useRef<Partial<Record<GameFilter, HTMLButtonElement | null>>>({});

  useEffect(() => {
    const activeTab = tabRefs.current[selected];
    if (activeTab && typeof activeTab.scrollIntoView === 'function') {
      activeTab.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
    }
  }, [selected]);

  const currentMeta = selected === 'all' ? null : GAMES[selected];
  const currentTotal = activeTotals[selected] ?? 0;
  const currentUnclaimed = unclaimedCounts[selected] ?? 0;
  const currentClaimed = Math.max(0, currentTotal - currentUnclaimed);
  const currentComingSoon = Boolean(currentMeta?.comingSoon && currentTotal === 0);

  return (
    <section className="game-tabs-wrapper" aria-label={t(locale, 'allGames')}>
      <nav className="game-tabs" role="tablist">
        <button
          ref={(el) => {
            tabRefs.current.all = el;
          }}
          id="tab-game-all"
          type="button"
          role="tab"
          aria-selected={selected === 'all'}
          className={`game-tab game-tab--all ${selected === 'all' ? 'game-tab--active' : ''}`}
          onClick={() => onSelect('all')}
        >
          {selected === 'all' && (
            <motion.span
              layoutId="activeGamePill"
              className="game-tab__pill"
              transition={SPRING_FLUID}
            />
          )}
          <span className="game-tab__icon-wrap">
            <span className="game-tab__icon" aria-hidden="true">
              <Layers size={16} strokeWidth={2.2} />
            </span>
            <span
              className={`game-tab__badge game-tab__badge--corner ${
                unclaimedCounts.all === 0 && activeTotals.all > 0 ? 'game-tab__badge--done' : ''
              }`}
            >
              {unclaimedCounts.all === 0 && activeTotals.all > 0 ? (
                <Check size={10} strokeWidth={3} />
              ) : (
                <AnimatedNumber value={unclaimedCounts.all} />
              )}
            </span>
          </span>
          <span className="game-tab__label">
            <span className="label-desktop">{t(locale, 'allGames')}</span>
            <span className="label-mobile">{t(locale, 'allGamesShort')}</span>
          </span>
          <span
            className={`game-tab__badge game-tab__badge--inline ${
              unclaimedCounts.all === 0 && activeTotals.all > 0 ? 'game-tab__badge--done' : ''
            }`}
          >
            {unclaimedCounts.all === 0 && activeTotals.all > 0 ? (
              <Check size={12} strokeWidth={2.8} />
            ) : (
              <AnimatedNumber value={unclaimedCounts.all} />
            )}
          </span>
        </button>

        {GAME_ORDER.map((gameId: GameId) => {
          const game = GAMES[gameId];
          const isSelected = selected === gameId;
          const left = unclaimedCounts[gameId] ?? 0;
          const total = activeTotals[gameId] ?? 0;
          const allDone = left === 0 && total > 0;
          const isComingSoon = Boolean(game.comingSoon && total === 0);

          return (
            <button
              key={gameId}
              ref={(el) => {
                tabRefs.current[gameId] = el;
              }}
              id={`tab-game-${gameId}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`game-tab ${isSelected ? 'game-tab--active' : ''}`}
              onClick={() => onSelect(gameId)}
            >
              {isSelected && (
                <motion.span
                  layoutId="activeGamePill"
                  className="game-tab__pill"
                  transition={SPRING_FLUID}
                />
              )}
              <span className="game-tab__icon-wrap">
                <motion.img
                  src={game.image}
                  alt=""
                  className="game-tab__avatar"
                  animate={{ scale: isSelected ? 1.07 : 1 }}
                  transition={SPRING_SNAPPY}
                />
                <span
                  className={`game-tab__badge game-tab__badge--corner ${
                    allDone ? 'game-tab__badge--done' : isComingSoon ? 'game-tab__badge--soon' : ''
                  }`}
                >
                  {allDone ? (
                    <Check size={10} strokeWidth={3} />
                  ) : isComingSoon ? (
                    t(locale, 'comingSoonShort')
                  ) : (
                    <AnimatedNumber value={left} />
                  )}
                </span>
              </span>
              <span className="game-tab__label">
                <span className="label-desktop">{game.shortName[locale]}</span>
                <span className="label-mobile">{game.mobileLabel[locale]}</span>
              </span>
              <span
                className={`game-tab__badge game-tab__badge--inline ${
                  allDone ? 'game-tab__badge--done' : isComingSoon ? 'game-tab__badge--soon' : ''
                }`}
              >
                {allDone ? (
                  <Check size={12} strokeWidth={2.8} />
                ) : isComingSoon ? (
                  t(locale, 'comingSoonShort')
                ) : (
                  <AnimatedNumber value={left} />
                )}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Blur-to-sharp cross-dissolve context header (Desktop & Tablet only; hidden on compact mobile) */}
      <div className="context-strip" style={{ marginTop: 14 }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selected}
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
              <div className="context-strip__all-mark" aria-hidden="true">
                <Layers size={26} strokeWidth={2} />
              </div>
            )}
            <div className="context-strip__info">
              <h2 className="context-strip__title">
                {currentMeta ? currentMeta.name[locale] : t(locale, 'allGames')}
              </h2>
              <p className="context-strip__subtitle">
                {currentMeta ? currentMeta.tagline[locale] : t(locale, 'allGamesTagline')}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="context-strip__right">
          {currentComingSoon ? (
            <span className="context-soon-pill">{t(locale, 'comingSoonLaunchTag')}</span>
          ) : (
            <div className="context-stats">
              <div className="stat-item">
                <span className="stat-item__value stat-item__value--accent">
                  <AnimatedNumber value={currentUnclaimed} />
                </span>
                <span className="stat-item__label">{t(locale, 'heroUnclaimedUnit')}</span>
              </div>
              <div className="stat-item">
                <span className="stat-item__value">
                  <AnimatedNumber value={currentClaimed} />
                </span>
                <span className="stat-item__label">{t(locale, 'heroClaimedUnit')}</span>
              </div>
              <div className="stat-item">
                <span className="stat-item__value">
                  <AnimatedNumber value={currentTotal} />
                </span>
                <span className="stat-item__label">{t(locale, 'heroActiveUnit')}</span>
              </div>
            </div>
          )}

          {currentMeta && (
            <motion.a
              id="btn-official-portal"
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
    </section>
  );
}
