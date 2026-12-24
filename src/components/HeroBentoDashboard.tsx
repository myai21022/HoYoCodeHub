import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, CheckCircle2, Clock, Copy, Sparkles } from 'lucide-react';
import { GAME_ORDER, GAMES } from '../config/games';
import { EASE_APPLE, SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import { extractPremiumAmount, isPremiumReward, localizeReward, splitReward } from '../data/rewards';
import { formatDateShort, formatMonthDay, getExpiryInfo } from '../utils/date';
import { DiscordIcon } from './ActiveQuestBanner';
import type {
  CompletedQuestsMap,
  DiscordQuestEntry,
  FlattenedCodeEntry,
  GameFilter,
  GameId,
  Locale,
  RedeemedMap,
} from '../types';

export interface HeroBentoDashboardProps {
  locale: Locale;
  allCodes: FlattenedCodeEntry[];
  redeemed: RedeemedMap;
  activeTotals: Record<GameFilter, number>;
  unclaimedCounts: Record<GameFilter, number>;
  activeQuests: DiscordQuestEntry[];
  completedQuests: CompletedQuestsMap;
  onSelectGameCodes: (game: GameFilter) => void;
  onOpenQuests: (game?: GameFilter) => void;
  onCopyCode: (entry: FlattenedCodeEntry) => Promise<boolean>;
}

interface PrimaryCurrencySpec {
  gameId: GameId;
  pattern: RegExp;
  labelKey: string;
}

const PRIMARY_CURRENCY_SPECS: PrimaryCurrencySpec[] = [
  { gameId: 'genshin', pattern: /^Primogems?\b|原石|원석/i, labelKey: 'Primogem' },
  { gameId: 'hsr', pattern: /^Stellar\s*Jades?\b|星瓊|星琼|星玉|성옥/i, labelKey: 'Stellar Jade' },
  { gameId: 'zzz', pattern: /^Polychromes?\b|菲林|ポリクローム|폴리크롬/i, labelKey: 'Polychrome' },
  { gameId: 'petit-planet', pattern: /^Lucasprouts?\b|露芽|ルカの芽|루아/i, labelKey: 'Lucasprout' },
  { gameId: 'hi3', pattern: /^Crystals?\b|水晶|수정/i, labelKey: 'Crystals' },
  { gameId: 'tot', pattern: /^S-?Chips?\b|未名晶片|ステラウェハ|미림\s*칩/i, labelKey: 'S-Chip' },
];

const CURRENCY_SPEC_BY_GAME = new Map<GameId, PrimaryCurrencySpec>(
  PRIMARY_CURRENCY_SPECS.map((spec) => [spec.gameId, spec])
);

const RING_SIZE = 72;
const RING_STROKE = 6;
const RING_RADIUS = (RING_SIZE - RING_STROKE * 2) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function getValidTimestamp(iso: string | null): number | null {
  if (!iso) return null;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? null : ms;
}

function getQuestTaskDurationLabel(quest: DiscordQuestEntry, locale: Locale): string | null {
  if (quest.tasks.length === 0) return null;
  const firstTask = quest.tasks[0];
  if (!firstTask || firstTask.targetSeconds <= 0) return null;
  if (firstTask.targetSeconds >= 60) {
    return t(locale, 'questDurationMin', { minutes: Math.round(firstTask.targetSeconds / 60) });
  }
  return t(locale, 'questDurationSec', { seconds: Math.max(1, firstTask.targetSeconds) });
}

export function HeroBentoDashboard({
  locale,
  allCodes,
  redeemed,
  activeTotals,
  unclaimedCounts,
  activeQuests,
  completedQuests,
  onSelectGameCodes,
  onOpenQuests,
  onCopyCode,
}: HeroBentoDashboardProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [failedHeroUrl, setFailedHeroUrl] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const totalActive = activeTotals.all ?? 0;
  const totalUnclaimed = unclaimedCounts.all ?? 0;
  const claimedCount = Math.max(0, totalActive - totalUnclaimed);
  const pct = totalActive > 0 ? Math.round((claimedCount / totalActive) * 100) : 0;
  const isAllClaimed = totalUnclaimed === 0 && totalActive > 0;
  const targetOffset = RING_CIRCUMFERENCE * (1 - pct / 100);

  const currencyChips = useMemo(() => {
    const totals = new Map<GameId, number>();
    for (const entry of allCodes) {
      if (entry.status !== 'active' || redeemed[entry.key]) continue;
      const spec = CURRENCY_SPEC_BY_GAME.get(entry.gameId);
      if (!spec) continue;
      for (const raw of entry.rewards) {
        if (!isPremiumReward(raw)) continue;
        const { name } = splitReward(raw);
        if (!spec.pattern.test(name)) continue;
        const amount = extractPremiumAmount(raw);
        if (amount > 0) {
          totals.set(entry.gameId, (totals.get(entry.gameId) ?? 0) + amount);
        }
      }
    }

    return Array.from(totals.entries())
      .filter(([, sum]) => sum > 0)
      .sort((a, b) => {
        if (b[1] !== a[1]) return b[1] - a[1];
        return GAME_ORDER.indexOf(a[0]) - GAME_ORDER.indexOf(b[0]);
      })
      .slice(0, 4)
      .map(([gameId, sum]) => {
        const spec = CURRENCY_SPEC_BY_GAME.get(gameId)!;
        const formattedQty = sum.toLocaleString('en-US');
        return {
          gameId,
          amount: sum,
          label: localizeReward(`${spec.labelKey} ×${formattedQty}`, locale),
        };
      });
  }, [allCodes, redeemed, locale]);

  const urgentCodes = useMemo(() => {
    const candidates = allCodes.filter((entry) => entry.status === 'active' && !redeemed[entry.key]);
    if (candidates.length === 0) return [];

    const sorted = [...candidates].sort((a, b) => {
      const expA = getValidTimestamp(a.expiresAt);
      const expB = getValidTimestamp(b.expiresAt);
      if (expA !== null && expB !== null && expA !== expB) return expA - expB;
      if (expA !== null && expB === null) return -1;
      if (expA === null && expB !== null) return 1;

      const premA = a.rewards.some((r) => isPremiumReward(r));
      const premB = b.rewards.some((r) => isPremiumReward(r));
      if (premA !== premB) return premA ? -1 : 1;

      const seenA = getValidTimestamp(a.firstSeenAt) ?? 0;
      const seenB = getValidTimestamp(b.firstSeenAt) ?? 0;
      return seenB - seenA;
    });

    const first = sorted[0];
    if (sorted.length === 1) return [first];

    const distinctSecond = sorted.find((entry, idx) => idx > 0 && entry.gameId !== first.gameId);
    return [first, distinctSecond ?? sorted[1]];
  }, [allCodes, redeemed]);

  const spotlightQuest = useMemo(() => {
    if (activeQuests.length === 0) return null;
    return activeQuests.find((q) => !completedQuests[q.id]) ?? activeQuests[0];
  }, [activeQuests, completedQuests]);

  const allQuestsCompleted =
    activeQuests.length > 0 && activeQuests.every((q) => Boolean(completedQuests[q.id]));

  const handleCopy = async (entry: FlattenedCodeEntry) => {
    const ok = await onCopyCode(entry);
    if (!ok) return;
    setCopiedKey(entry.key);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey((prev) => (prev === entry.key ? null : prev));
    }, 1600);
  };

  const showQuestHero = Boolean(
    spotlightQuest?.heroImageUrl && failedHeroUrl !== spotlightQuest.heroImageUrl
  );
  const spotlightDuration = spotlightQuest ? getQuestTaskDurationLabel(spotlightQuest, locale) : null;
  const spotlightGame = spotlightQuest ? GAMES[spotlightQuest.gameId] : null;
  const spotlightSubtitle = spotlightGame
    ? spotlightDuration
      ? `${spotlightGame.shortName[locale]} · ${spotlightDuration}`
      : spotlightGame.shortName[locale]
    : '';

  return (
    <div className="hero-bento">
      {/* Card 1: Progress Ring & Live Unclaimed Primary Pull Currency */}
      <motion.div
        className="bento-card bento-card--progress"
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.06, duration: 0.44, ease: EASE_APPLE }}
      >
        <div className="bento-card__head">
          <h2 className="bento-card__title">
            <Sparkles size={13} strokeWidth={2.2} className="bento-card__head-icon" aria-hidden="true" />
            <span>{t(locale, 'bentoProgressTitle')}</span>
          </h2>
        </div>

        <div className="bento-progress-body">
          <div className="bento-ring-col">
            <div className="bento-ring" role="img" aria-label={`${pct}%`}>
              <svg
                className="bento-ring__svg"
                width={RING_SIZE}
                height={RING_SIZE}
                viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                aria-hidden="true"
              >
                <circle
                  className="bento-ring__track"
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  fill="none"
                  strokeWidth={RING_STROKE}
                />
                <motion.circle
                  className={`bento-ring__arc ${isAllClaimed ? 'bento-ring__arc--complete' : ''}`}
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  fill="none"
                  strokeWidth={RING_STROKE}
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  initial={{ strokeDashoffset: RING_CIRCUMFERENCE, strokeOpacity: 0 }}
                  animate={{
                    strokeDashoffset: targetOffset,
                    strokeOpacity: pct > 0 ? 1 : 0,
                  }}
                  transition={{ duration: 0.9, delay: 0.14, ease: EASE_APPLE }}
                />
              </svg>
              <span className="bento-ring__pct">{pct}%</span>
            </div>
            <span className="bento-ring-col__caption">
              {t(locale, 'bentoClaimedProgress', { claimed: claimedCount, total: totalActive })}
            </span>
          </div>

          {isAllClaimed ? (
            <div className="bento-all-claimed">
              <CheckCircle2 size={20} strokeWidth={2.2} className="bento-all-claimed__icon" aria-hidden="true" />
              <div className="bento-all-claimed__copy">
                <strong>{t(locale, 'bentoAllClaimedTitle')}</strong>
                <span>{t(locale, 'bentoAllClaimedDesc')}</span>
              </div>
            </div>
          ) : (
            <div className="bento-currencies">
              {currencyChips.map((chip) => {
                const game = GAMES[chip.gameId];
                return (
                  <motion.button
                    key={chip.gameId}
                    type="button"
                    className="bento-currency-chip"
                    data-card-game={chip.gameId}
                    onClick={() => onSelectGameCodes(chip.gameId)}
                    whileHover={{ y: -1.5, scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    title={`${game.name[locale]} · ${chip.label}`}
                  >
                    <img src={game.image} alt="" className="bento-currency-chip__icon" />
                    <span className="bento-currency-chip__label">{chip.label}</span>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>

      <div className="hero-bento__bottom">
        {/* Card 2: Latest / Expiring Soon Quick Copy */}
        <motion.div
          className="bento-card bento-card--urgent"
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.14, duration: 0.44, ease: EASE_APPLE }}
        >
          <div className="bento-card__head">
            <h2 className="bento-card__title">
              <Clock size={13} strokeWidth={2.2} className="bento-card__head-icon" aria-hidden="true" />
              <span>{t(locale, 'bentoUrgentTitle')}</span>
            </h2>
          </div>

          {urgentCodes.length === 0 ? (
            <div className="bento-empty-state">
              <span>{t(locale, 'bentoUrgentEmpty')}</span>
            </div>
          ) : (
            <div className="bento-urgent-list">
              {urgentCodes.map((entry) => {
                const game = GAMES[entry.gameId];
                const isCopied = copiedKey === entry.key;
                const firstReward =
                  entry.rewards.length > 0
                    ? localizeReward(entry.rewards[0], locale)
                    : game.shortName[locale];
                const hasValidExpiry = !entry.permanent && getValidTimestamp(entry.expiresAt) !== null;
                const expiry = hasValidExpiry
                  ? getExpiryInfo(entry.expiresAt)
                  : { isSoon: false, hoursLeft: null, daysLeft: null };
                const expiryTagLabel = hasValidExpiry
                  ? expiry.isSoon && expiry.hoursLeft !== null && expiry.hoursLeft <= 48
                    ? t(locale, 'hoursLeft', { hours: Math.max(1, expiry.hoursLeft) })
                    : t(locale, 'expiresShort', { date: formatMonthDay(entry.expiresAt, locale) })
                  : entry.permanent
                    ? t(locale, 'expiryPermanent')
                    : t(locale, 'expiryUnknownShort');
                const expiryTagClass = hasValidExpiry
                  ? expiry.isSoon
                    ? 'bento-urgent-row__exp-tag bento-urgent-row__exp-tag--soon'
                    : 'bento-urgent-row__exp-tag bento-urgent-row__exp-tag--dated'
                  : entry.permanent
                    ? 'bento-urgent-row__exp-tag bento-urgent-row__exp-tag--permanent'
                    : 'bento-urgent-row__exp-tag bento-urgent-row__exp-tag--unknown';
                const expiryTagTitle = hasValidExpiry
                  ? formatDateShort(entry.expiresAt, locale) || undefined
                  : entry.permanent
                    ? undefined
                    : t(locale, 'expiryUnknownTooltip');

                return (
                  <div key={entry.key} className="bento-urgent-row" data-card-game={entry.gameId}>
                    <button
                      type="button"
                      className="bento-urgent-row__main"
                      onClick={() => onSelectGameCodes(entry.gameId)}
                    >
                      <img src={game.image} alt="" className="bento-urgent-row__icon" />
                      <div className="bento-urgent-row__meta">
                        <div className="bento-urgent-row__code-wrap">
                          <span className="bento-urgent-row__code">{entry.code}</span>
                          {hasValidExpiry && expiry.isSoon && (
                            <Clock
                              size={11}
                              strokeWidth={2.4}
                              className="bento-urgent-row__exp-icon"
                              aria-label={formatDateShort(entry.expiresAt, locale)}
                            />
                          )}
                        </div>
                        <div className="bento-urgent-row__sub">
                          <span className="bento-urgent-row__reward">{firstReward}</span>
                          <span className={expiryTagClass} title={expiryTagTitle}>
                            {expiryTagLabel}
                          </span>
                        </div>
                      </div>
                    </button>

                    <motion.button
                      type="button"
                      className={`bento-urgent-row__copy ${isCopied ? 'bento-urgent-row__copy--copied' : ''}`}
                      onClick={() => void handleCopy(entry)}
                      aria-label={t(locale, 'bentoCopyAria', { code: entry.code })}
                      whileTap={{ scale: 0.9 }}
                      transition={SPRING_SNAPPY}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {isCopied ? (
                          <motion.span
                            key="check"
                            className="bento-copy-glyph"
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.6 }}
                            transition={{ duration: 0.14 }}
                          >
                            <Check size={14} strokeWidth={2.6} />
                          </motion.span>
                        ) : (
                          <motion.span
                            key="copy"
                            className="bento-copy-glyph"
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.6 }}
                            transition={{ duration: 0.14 }}
                          >
                            <Copy size={13} strokeWidth={2.2} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Card 3: Active Discord Quests Spotlight */}
        <motion.div
          className="bento-card bento-card--quests"
          data-card-game={spotlightQuest?.gameId}
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.44, ease: EASE_APPLE }}
        >
          <div className="bento-card__head">
            <h2 className="bento-card__title bento-card__title--truncate">
              <DiscordIcon size={14} className="bento-card__discord-icon" />
              <span>{t(locale, 'bentoQuestsTitle')}</span>
            </h2>
            {activeQuests.length > 0 && (
              <span className="bento-quests-badge">
                {t(locale, 'bentoQuestsActiveBadge', { count: activeQuests.length })}
              </span>
            )}
          </div>

          {spotlightQuest ? (
            <>
              <div
                className={`bento-quest-thumb ${showQuestHero ? '' : 'bento-quest-thumb--fallback'}`}
                data-card-game={spotlightQuest.gameId}
              >
                {showQuestHero ? (
                  <img
                    src={spotlightQuest.heroImageUrl!}
                    alt={spotlightQuest.title}
                    className="bento-quest-thumb__img"
                    loading="lazy"
                    onError={() => setFailedHeroUrl(spotlightQuest.heroImageUrl)}
                  />
                ) : (
                  <img
                    src={GAMES[spotlightQuest.gameId].image}
                    alt=""
                    className="bento-quest-thumb__icon"
                  />
                )}
              </div>

              <div className="bento-quest-info">
                <strong className="bento-quest-title" title={spotlightQuest.title}>
                  {spotlightQuest.title}
                </strong>
                <span className="bento-quest-sub">{spotlightSubtitle}</span>
                {allQuestsCompleted && (
                  <span className="bento-quest-done-pill">
                    <CheckCircle2 size={11} strokeWidth={2.4} aria-hidden="true" />
                    <span>{t(locale, 'bentoQuestsAllDone')}</span>
                  </span>
                )}
              </div>
            </>
          ) : (
            <div className="bento-empty-state">
              <span>{t(locale, 'bentoQuestsEmpty')}</span>
            </div>
          )}

          <motion.button
            type="button"
            className="bento-quest-cta"
            onClick={() => onOpenQuests('all')}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
          >
            <span>{t(locale, 'bentoQuestsCta')}</span>
            <ArrowRight size={14} strokeWidth={2.4} />
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
