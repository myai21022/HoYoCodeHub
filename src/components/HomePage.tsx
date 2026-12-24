import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  DatabaseBackup,
  GitBranch,
  Lock,
  RefreshCw,
  Scale,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Ticket,
} from 'lucide-react';
import { GAME_ORDER, GAMES } from '../config/games';
import { EASE_APPLE, SPRING_FLUID, SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import { formatDateShort } from '../utils/date';
import { AnimatedNumber } from './AnimatedNumber';
import { DiscordIcon } from './ActiveQuestBanner';
import { Footer } from './Footer';
import { getOverallApiStatus, getQuestsApiStatus } from '../utils/apiStatus';
import type { CodesDataset, GameFilter, GameId, Locale, QuestsDataset } from '../types';

interface HomePageProps {
  locale: Locale;
  dataset: CodesDataset | null;
  questsDataset: QuestsDataset | null;
  activeQuestsCount: number;
  expiredQuestsCount: number;
  activeTotals: Record<GameFilter, number>;
  unclaimedCounts: Record<GameFilter, number>;
  expiredTotals: Record<GameId, number>;
  pendingSectionId: string | null;
  onClearPendingSection: () => void;
  onActiveSlideChange: (slideIndex: number) => void;
  onScrollerReady: (el: HTMLDivElement | null) => void;
  onSelectGameCodes: (game: GameFilter) => void;
  onOpenQuests: (game?: GameFilter) => void;
  onNavigateHome: (sectionId?: string) => void;
  onOpenGuide: () => void;
  onOpenBackup: () => void;
}

const SLIDE_IDS = ['home-hero', 'home-about', 'home-api', 'home-disclaimer'] as const;

export function HomePage({
  locale,
  dataset,
  questsDataset,
  activeQuestsCount,
  expiredQuestsCount,
  activeTotals,
  unclaimedCounts,
  expiredTotals,
  pendingSectionId,
  onClearPendingSection,
  onActiveSlideChange,
  onScrollerReady,
  onSelectGameCodes,
  onOpenQuests,
  onNavigateHome,
  onOpenGuide,
  onOpenBackup,
}: HomePageProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [visitedSlides, setVisitedSlides] = useState<Set<number>>(() => new Set([0]));

  // Expose scroller ref to parent App so fixed HomeSnapNav rail can control smooth scrolling
  useEffect(() => {
    onScrollerReady(scrollerRef.current);
    return () => onScrollerReady(null);
  }, [onScrollerReady]);

  // Observe visible slide inside the snap scroller
  useEffect(() => {
    const rootEl = scrollerRef.current;
    if (!rootEl) return;

    const sections = SLIDE_IDS.map((id) => rootEl.querySelector<HTMLElement>(`#${id}`)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestIdx = -1;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestIdx = SLIDE_IDS.indexOf(entry.target.id as (typeof SLIDE_IDS)[number]);
          }
        }
        if (bestIdx >= 0) {
          onActiveSlideChange(bestIdx);
          setVisitedSlides((prev) => {
            if (prev.has(bestIdx)) return prev;
            const next = new Set(prev);
            next.add(bestIdx);
            return next;
          });
        }
      },
      {
        root: window.innerWidth >= 860 ? rootEl : null,
        threshold: [0.35, 0.55, 0.75],
      }
    );

    for (const section of sections) {
      observer.observe(section);
    }
    return () => observer.disconnect();
  }, [onActiveSlideChange]);

  // Scroll to requested section when navigated via Footer or external action
  useEffect(() => {
    if (!pendingSectionId) return;
    const target = scrollerRef.current?.querySelector<HTMLElement>(`#${pendingSectionId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    onClearPendingSection();
  }, [pendingSectionId, onClearPendingSection]);

  const scrollToSlide = (id: string) => {
    const target = scrollerRef.current?.querySelector<HTMLElement>(`#${id}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const overallStatus = getOverallApiStatus(dataset);
  const hoyoDetail = dataset?.sourceDetails?.['hoyo-codes'];
  const hoyoverseDetail = dataset?.sourceDetails?.['hoyoverse-api'];
  const manualDetail = dataset?.sourceDetails?.manual;
  const questsApiStatus = getQuestsApiStatus(questsDataset);
  const questDetail = questsDataset?.sourceDetails?.discordquest;
  const questManualDetail = questsDataset?.sourceDetails?.manual;

  const overallLabel =
    overallStatus === 'ok'
      ? t(locale, 'apiOverallOk')
      : overallStatus === 'partial'
        ? t(locale, 'apiOverallPartial')
        : overallStatus === 'seed'
          ? t(locale, 'apiOverallSeed')
          : t(locale, 'apiOverallUnavailable');

  const formatStatusBadge = (status?: string) => {
    if (status === 'ok') return t(locale, 'apiStatusOk');
    if (status === 'partial') return t(locale, 'apiStatusPartial');
    if (status === 'seed') return t(locale, 'apiStatusSeed');
    return t(locale, 'apiStatusUnavailable');
  };

  const formatEndpointHost = (endpoint?: string, fallback?: string) => {
    const raw = endpoint || fallback || '';
    try {
      return new URL(raw).host;
    } catch {
      return raw;
    }
  };

  const isRevealed = (idx: number) => visitedSlides.has(idx);

  return (
    <div ref={scrollerRef} className="home-snap-scroller">
      {/* ====================================================================
          Slide 1: Full-Viewport Editorial Hero + 2x2 Four-Game Entry Grid
          ==================================================================== */}
      <section id="home-hero" className="home-slide home-slide--hero">
        <div className="container home-slide__inner">
          <div className="home-hero-grid">
            <motion.div
              className="home-hero-copy"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: EASE_APPLE }}
            >
              <span className="home-eyebrow">{t(locale, 'homeHeroEyebrow')}</span>
              <h1 className="home-hero-title">{t(locale, 'homeHeroTitle')}</h1>
              <p className="home-hero-subtitle">{t(locale, 'homeHeroSubtitle')}</p>

              <div className="home-hero-actions">
                <motion.button
                  id="home-cta-codes"
                  type="button"
                  className="home-cta home-cta--primary"
                  onClick={() => onSelectGameCodes('all')}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                >
                  <span>{t(locale, 'homeHeroCtaPrimary')}</span>
                  <ArrowRight size={17} strokeWidth={2.4} />
                </motion.button>

                <motion.button
                  type="button"
                  className="home-cta home-cta--secondary"
                  onClick={onOpenGuide}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                >
                  <BookOpen size={16} strokeWidth={2.2} />
                  <span>{t(locale, 'homeHeroCtaSecondary')}</span>
                </motion.button>
              </div>

              <div className="home-hero-stats">
                <div className="home-stat-pill">
                  <span className="home-stat-pill__val">
                    <AnimatedNumber value={activeTotals.all} />
                  </span>
                  <span className="home-stat-pill__label">{t(locale, 'homeStatActive')}</span>
                </div>
                <span className="home-stat-divider" aria-hidden="true" />
                <div className="home-stat-pill">
                  <span className="home-stat-pill__val">{GAME_ORDER.length}</span>
                  <span className="home-stat-pill__label">{t(locale, 'homeStatGames')}</span>
                </div>
                <span className="home-stat-divider" aria-hidden="true" />
                <div className="home-stat-pill">
                  <Clock size={14} strokeWidth={2.2} className="home-stat-pill__icon" />
                  <span className="home-stat-pill__label">{t(locale, 'homeStatInterval')}</span>
                </div>
                <span className="home-stat-divider" aria-hidden="true" />
                <button
                  id="home-stat-quests"
                  type="button"
                  className="home-stat-pill home-stat-pill--link home-stat-pill--discord"
                  onClick={() => onOpenQuests('all')}
                >
                  <DiscordIcon size={14} className="home-stat-pill__discord-icon" />
                  <span className="home-stat-pill__val">
                    <AnimatedNumber value={activeQuestsCount} />
                  </span>
                  <span className="home-stat-pill__label">{t(locale, 'homeStatQuests')}</span>
                </button>
              </div>
            </motion.div>

            {/* 7-Game Quick Entry Grid */}
            <div className="home-games-grid">
              {GAME_ORDER.map((gameId, idx) => {
                const game = GAMES[gameId];
                const activeCount = activeTotals[gameId] ?? 0;
                const unclaimedCount = unclaimedCounts[gameId] ?? 0;
                const isComingSoon = Boolean(game.comingSoon && activeCount === 0);
                return (
                  <motion.button
                    key={gameId}
                    id={`home-card-${gameId}`}
                    type="button"
                    className={`home-game-card ${game.comingSoon ? 'home-game-card--coming-soon' : ''}`}
                    data-card-game={gameId}
                    onClick={() => onSelectGameCodes(gameId)}
                    initial={{ opacity: 0, y: 20, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      delay: 0.08 + idx * 0.05,
                      duration: 0.44,
                      ease: EASE_APPLE,
                    }}
                    whileHover={{ y: -4, scale: 1.015 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <img src={game.image} alt={game.name[locale]} className="home-game-card__img" />
                    <div className="home-game-card__meta">
                      <span className="home-game-card__name">{game.name[locale]}</span>
                      {isComingSoon ? (
                        <div className="home-game-card__badges">
                          <span className="home-game-card__badge">{t(locale, 'comingSoonBadge')}</span>
                          <span className="home-game-card__sub">
                            {t(locale, 'comingSoonLaunchTag')}
                          </span>
                        </div>
                      ) : (
                        <span className="home-game-card__badge">
                          {t(
                            locale,
                            unclaimedCount < activeCount
                              ? 'homeCardUnclaimedCount'
                              : 'homeCardActiveCount',
                            {
                              count: unclaimedCount < activeCount ? unclaimedCount : activeCount,
                            }
                          )}
                        </span>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <motion.button
            type="button"
            className="home-scroll-hint"
            onClick={() => scrollToSlide('home-about')}
            animate={{ y: [0, 5, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span>{t(locale, 'homeScrollHint')}</span>
            <ChevronDown size={16} strokeWidth={2.2} />
          </motion.button>
        </div>
      </section>

      {/* ====================================================================
          Slide 2: Full-Viewport Website Introduction
          ==================================================================== */}
      <section id="home-about" className="home-slide home-slide--alt">
        <div className="container home-slide__inner">
          <motion.div
            className="home-section-head"
            initial={false}
            animate={isRevealed(1) ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.45, ease: EASE_APPLE }}
          >
            <span className="home-eyebrow">{t(locale, 'homeAboutEyebrow')}</span>
            <h2 className="home-section-title">{t(locale, 'homeAboutTitle')}</h2>
            <p className="home-section-lead">{t(locale, 'homeAboutLead')}</p>
          </motion.div>

          <div className="home-features-grid">
            {[
              {
                id: 'redeem',
                icon: Ticket,
                title: t(locale, 'homeFeature1Title'),
                desc: t(locale, 'homeFeature1Desc'),
              },
              {
                id: 'sync',
                icon: RefreshCw,
                title: t(locale, 'homeFeature2Title'),
                desc: t(locale, 'homeFeature2Desc'),
              },
              {
                id: 'local',
                icon: DatabaseBackup,
                title: t(locale, 'homeFeature3Title'),
                desc: t(locale, 'homeFeature3Desc'),
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.id}
                  className="home-feature-card"
                  initial={false}
                  animate={isRevealed(1) ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
                  transition={{
                    delay: isRevealed(1) ? 0.08 + idx * 0.08 : 0,
                    duration: 0.44,
                    ease: EASE_APPLE,
                  }}
                  whileHover={{ y: -3 }}
                >
                  <div className="home-feature-card__icon" aria-hidden="true">
                    <Icon size={22} strokeWidth={2} />
                  </div>
                  <h3 className="home-feature-card__title">{item.title}</h3>
                  <p className="home-feature-card__desc">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            className="home-flow-strip"
            initial={false}
            animate={isRevealed(1) ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ delay: isRevealed(1) ? 0.28 : 0, duration: 0.42, ease: EASE_APPLE }}
          >
            <div className="home-flow-step">
              <span className="home-flow-step__num">01</span>
              <span>{t(locale, 'homeFlowStep1')}</span>
            </div>
            <ArrowRight size={15} className="home-flow-arrow" aria-hidden="true" />
            <div className="home-flow-step">
              <span className="home-flow-step__num">02</span>
              <span>{t(locale, 'homeFlowStep2')}</span>
            </div>
            <ArrowRight size={15} className="home-flow-arrow" aria-hidden="true" />
            <div className="home-flow-step">
              <span className="home-flow-step__num">03</span>
              <span>{t(locale, 'homeFlowStep3')}</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ====================================================================
          Slide 3: Full-Viewport Live API Status
          ==================================================================== */}
      <section id="home-api" className="home-slide">
        <div className="container home-slide__inner">
          <motion.div
            className="home-section-head home-section-head--split"
            initial={false}
            animate={isRevealed(2) ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.45, ease: EASE_APPLE }}
          >
            <div>
              <span className="home-eyebrow">{t(locale, 'homeApiEyebrow')}</span>
              <h2 className="home-section-title">{t(locale, 'homeApiTitle')}</h2>
              <p className="home-section-lead">{t(locale, 'homeApiLead')}</p>
            </div>
            <div className="home-api-overall">
              <span className={`api-status-badge api-status-badge--${overallStatus}`}>
                <span className="status-dot" aria-hidden="true" />
                <span>{overallLabel}</span>
              </span>
              <span className="home-api-overall__meta">
                {dataset?.updatedAt
                  ? `${t(locale, 'apiLastSyncedAt', { time: formatDateShort(dataset.updatedAt, locale) })} · `
                  : ''}
                {t(locale, 'apiSyncCadence')}
              </span>
            </div>
          </motion.div>

          <div className="home-api-grid">
            {/* hoyo-codes */}
            <motion.div
              className="home-api-card"
              initial={false}
              animate={isRevealed(2) ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
              transition={{ delay: isRevealed(2) ? 0.06 : 0, duration: 0.42, ease: EASE_APPLE }}
            >
              <div className="home-api-card__top">
                <div className="home-api-card__title-group">
                  <Activity size={18} strokeWidth={2.1} className="home-api-card__icon" />
                  <div>
                    <h3 className="home-api-card__title">hoyo-codes</h3>
                    <span className="home-api-card__host">
                      {formatEndpointHost(hoyoDetail?.endpoint, 'https://hoyo-codes.seria.moe')}
                    </span>
                  </div>
                </div>
                <span
                  className={`api-status-badge api-status-badge--${
                    hoyoDetail?.status ?? dataset?.sourceStatus?.['hoyo-codes'] ?? 'seed'
                  }`}
                >
                  <span className="status-dot" aria-hidden="true" />
                  <span>
                    {formatStatusBadge(hoyoDetail?.status ?? dataset?.sourceStatus?.['hoyo-codes'])}
                  </span>
                </span>
              </div>
              <p className="home-api-card__desc">{t(locale, 'apiSourceHoyoDesc')}</p>
              <div className="home-api-metrics">
                <div>
                  <span className="home-api-metrics__label">{t(locale, 'apiGamesCovered')}</span>
                  <span className="home-api-metrics__val">
                    {hoyoDetail ? `${hoyoDetail.okGames} / ${hoyoDetail.totalGames}` : '4 / 4'}
                  </span>
                </div>
                <div>
                  <span className="home-api-metrics__label">{t(locale, 'apiAvgLatency')}</span>
                  <span className="home-api-metrics__val">
                    {hoyoDetail?.avgLatencyMs != null
                      ? `${hoyoDetail.avgLatencyMs} ms`
                      : t(locale, 'apiLatencyUnknown')}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* hoyoverse-api */}
            <motion.div
              className="home-api-card"
              initial={false}
              animate={isRevealed(2) ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
              transition={{ delay: isRevealed(2) ? 0.14 : 0, duration: 0.42, ease: EASE_APPLE }}
            >
              <div className="home-api-card__top">
                <div className="home-api-card__title-group">
                  <Server size={18} strokeWidth={2.1} className="home-api-card__icon" />
                  <div>
                    <h3 className="home-api-card__title">hoyoverse-api</h3>
                    <span className="home-api-card__host">
                      {formatEndpointHost(
                        hoyoverseDetail?.endpoint,
                        'https://api.ennead.cc/mihoyo'
                      )}
                    </span>
                  </div>
                </div>
                <span
                  className={`api-status-badge api-status-badge--${
                    hoyoverseDetail?.status ?? dataset?.sourceStatus?.['hoyoverse-api'] ?? 'seed'
                  }`}
                >
                  <span className="status-dot" aria-hidden="true" />
                  <span>
                    {formatStatusBadge(
                      hoyoverseDetail?.status ?? dataset?.sourceStatus?.['hoyoverse-api']
                    )}
                  </span>
                </span>
              </div>
              <p className="home-api-card__desc">{t(locale, 'apiSourceHoyoverseDesc')}</p>
              <div className="home-api-metrics">
                <div>
                  <span className="home-api-metrics__label">{t(locale, 'apiGamesCovered')}</span>
                  <span className="home-api-metrics__val">
                    {hoyoverseDetail
                      ? `${hoyoverseDetail.okGames} / ${hoyoverseDetail.totalGames}`
                      : '6 / 6'}
                  </span>
                </div>
                <div>
                  <span className="home-api-metrics__label">{t(locale, 'apiAvgLatency')}</span>
                  <span className="home-api-metrics__val">
                    {hoyoverseDetail?.avgLatencyMs != null
                      ? `${hoyoverseDetail.avgLatencyMs} ms`
                      : t(locale, 'apiLatencyUnknown')}
                  </span>
                </div>
                {hoyoverseDetail?.fallbackUsed && (
                  <span className="meta-badge meta-badge--regional">
                    {t(locale, 'apiFallbackBadge')}
                  </span>
                )}
              </div>
            </motion.div>

            {/* Discord Quests */}
            <motion.div
              className="home-api-card home-api-card--discord"
              initial={false}
              animate={isRevealed(2) ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
              transition={{ delay: isRevealed(2) ? 0.2 : 0, duration: 0.42, ease: EASE_APPLE }}
            >
              <div className="home-api-card__top">
                <div className="home-api-card__title-group">
                  <DiscordIcon size={18} className="home-api-card__icon home-api-card__icon--discord" />
                  <div>
                    <h3 className="home-api-card__title">{t(locale, 'apiSourceQuestsTitle')}</h3>
                    <span className="home-api-card__host">api.discordquest.com · aamiaa</span>
                  </div>
                </div>
                <span className={`api-status-badge api-status-badge--${questsApiStatus}`}>
                  <span className="status-dot" aria-hidden="true" />
                  <span>{formatStatusBadge(questsApiStatus)}</span>
                </span>
              </div>
              <p className="home-api-card__desc">{t(locale, 'apiSourceQuestsDesc')}</p>
              <div className="home-api-metrics">
                <div>
                  <span className="home-api-metrics__label">{t(locale, 'apiQuestsTracked')}</span>
                  <span className="home-api-metrics__val">
                    {t(locale, 'apiQuestsActiveSummary', {
                      active: activeQuestsCount,
                      expired: expiredQuestsCount,
                    })}
                  </span>
                </div>
                <div>
                  <span className="home-api-metrics__label">{t(locale, 'apiAvgLatency')}</span>
                  <span className="home-api-metrics__val">
                    {questDetail?.latencyMs != null
                      ? `${questDetail.latencyMs} ms`
                      : t(locale, 'apiLatencyUnknown')}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* manual overrides */}
            <motion.div
              className="home-api-card"
              initial={false}
              animate={isRevealed(2) ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
              transition={{ delay: isRevealed(2) ? 0.26 : 0, duration: 0.42, ease: EASE_APPLE }}
            >
              <div className="home-api-card__top">
                <div className="home-api-card__title-group">
                  <SlidersHorizontal size={18} strokeWidth={2.1} className="home-api-card__icon" />
                  <div>
                    <h3 className="home-api-card__title">{t(locale, 'apiSourceManualTitle')}</h3>
                    <span className="home-api-card__host">
                      data/manual-codes.json · data/manual-quests.json
                    </span>
                  </div>
                </div>
                <span className="api-status-badge api-status-badge--priority">
                  <GitBranch size={12} strokeWidth={2.3} />
                  <span>{t(locale, 'apiStatusPriority')}</span>
                </span>
              </div>
              <p className="home-api-card__desc">{t(locale, 'apiSourceManualDesc')}</p>
              <div className="home-api-metrics">
                <div>
                  <span className="home-api-metrics__label">{t(locale, 'apiActiveNode')}</span>
                  <span className="home-api-metrics__val">
                    {t(locale, 'apiManualOverridesCount', {
                      count: (manualDetail?.overrideCount ?? 0) + (questManualDetail?.overrideCount ?? 0),
                    })}
                  </span>
                </div>
                <div>
                  <span className="home-api-metrics__label">forceExpire</span>
                  <span className="home-api-metrics__val">
                    {t(locale, 'apiManualExpireCount', {
                      count:
                        (manualDetail?.forceExpireCount ?? 0) +
                        (questManualDetail?.forceExpireCount ?? 0),
                    })}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 7-Game Coverage Bar */}
          <motion.div
            className="home-coverage-grid"
            initial={false}
            animate={isRevealed(2) ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ delay: isRevealed(2) ? 0.26 : 0, duration: 0.4, ease: EASE_APPLE }}
          >
            {GAME_ORDER.map((gameId) => {
              const game = GAMES[gameId];
              const active = activeTotals[gameId] ?? 0;
              const expired = expiredTotals[gameId] ?? 0;
              const isComingSoon = Boolean(game.comingSoon && active === 0 && expired === 0);
              return (
                <button
                  key={gameId}
                  type="button"
                  className={`home-coverage-item ${game.comingSoon ? 'home-coverage-item--coming-soon' : ''}`}
                  onClick={() => onSelectGameCodes(gameId)}
                >
                  <img src={game.image} alt="" />
                  <div className="home-coverage-item__info">
                    <strong>{game.shortName[locale]}</strong>
                    <span>
                      {isComingSoon
                        ? `${t(locale, 'comingSoonBadge')} · ${t(locale, 'comingSoonLaunchTag')}`
                        : `${t(locale, 'homeCardActiveCount', { count: active })} · ${t(
                            locale,
                            'apiExpiredArchived',
                            { count: expired }
                          )}`}
                    </span>
                  </div>
                  <ArrowRight size={14} className="home-coverage-item__arrow" />
                </button>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ====================================================================
          Slide 4: Full-Viewport Disclaimer & Privacy Notice
          ==================================================================== */}
      <section id="home-disclaimer" className="home-slide home-slide--alt">
        <div className="container home-slide__inner">
          <motion.div
            className="home-section-head"
            initial={false}
            animate={isRevealed(3) ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.45, ease: EASE_APPLE }}
          >
            <span className="home-eyebrow">{t(locale, 'homeDisclaimerEyebrow')}</span>
            <h2 className="home-section-title">{t(locale, 'homeDisclaimerTitle')}</h2>
            <p className="home-section-lead">{t(locale, 'homeDisclaimerLead')}</p>
          </motion.div>

          <div className="home-disclaimer-grid">
            {[
              {
                id: 'unofficial',
                icon: ShieldCheck,
                title: t(locale, 'disclaimer1Title'),
                desc: t(locale, 'disclaimer1Desc'),
              },
              {
                id: 'trademark',
                icon: Scale,
                title: t(locale, 'disclaimer2Title'),
                desc: t(locale, 'disclaimer2Desc'),
              },
              {
                id: 'validity',
                icon: CheckCircle2,
                title: t(locale, 'disclaimer3Title'),
                desc: t(locale, 'disclaimer3Desc'),
              },
              {
                id: 'privacy',
                icon: Lock,
                title: t(locale, 'disclaimer4Title'),
                desc: t(locale, 'disclaimer4Desc'),
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.id}
                  className="home-disclaimer-card"
                  initial={false}
                  animate={isRevealed(3) ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{
                    delay: isRevealed(3) ? 0.08 + idx * 0.06 : 0,
                    duration: 0.42,
                    ease: EASE_APPLE,
                  }}
                >
                  <div className="home-disclaimer-card__head">
                    <Icon size={18} strokeWidth={2.1} className="home-disclaimer-card__icon" />
                    <h3>{item.title}</h3>
                  </div>
                  <p>{item.desc}</p>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            className="home-disclaimer-cta-row"
            initial={false}
            animate={isRevealed(3) ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ delay: isRevealed(3) ? 0.28 : 0, duration: 0.4, ease: EASE_APPLE }}
          >
            <motion.button
              type="button"
              className="home-cta home-cta--primary"
              onClick={() => onSelectGameCodes('all')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_FLUID}
            >
              <span>{t(locale, 'homeDisclaimerCta')}</span>
              <ArrowRight size={17} strokeWidth={2.4} />
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* Shared Multi-Column Footer (natural height, NOT full-screen) */}
      <div className="home-footer-snap">
        <Footer
          locale={locale}
          dataset={dataset}
          onNavigateHome={onNavigateHome}
          onSelectGameCodes={onSelectGameCodes}
          onOpenQuests={() => onOpenQuests('all')}
          onOpenGuide={onOpenGuide}
          onOpenBackup={onOpenBackup}
        />
      </div>
    </div>
  );
}

interface HomeSnapNavProps {
  locale: Locale;
  activeSlide: number;
  onJumpToSlide: (slideIndex: number) => void;
}

export function HomeSnapNav({ locale, activeSlide, onJumpToSlide }: HomeSnapNavProps) {
  const labels = [
    t(locale, 'homeSlideNavHero'),
    t(locale, 'homeSlideNavAbout'),
    t(locale, 'homeSlideNavApi'),
    t(locale, 'homeSlideNavDisclaimer'),
  ];

  return (
    <nav className="home-snap-nav" aria-label="Home sections">
      {SLIDE_IDS.map((id, idx) => {
        const isActive = activeSlide === idx;
        return (
          <button
            key={id}
            id={`snap-dot-${idx}`}
            type="button"
            className={`home-snap-nav__item ${isActive ? 'home-snap-nav__item--active' : ''}`}
            onClick={() => onJumpToSlide(idx)}
            aria-label={labels[idx]}
            aria-current={isActive ? 'location' : undefined}
          >
            <span className="home-snap-nav__tooltip">{labels[idx]}</span>
            <span className="home-snap-nav__dot-track">
              {isActive && (
                <motion.span
                  layoutId="activeSnapDot"
                  className="home-snap-nav__dot-active"
                  transition={SPRING_SNAPPY}
                />
              )}
              {!isActive && <span className="home-snap-nav__dot" />}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
