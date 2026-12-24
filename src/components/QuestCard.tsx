import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleDot,
  Clock,
  Gamepad2,
  Gift,
  KeyRound,
  PlayCircle,
  Radio,
  Sparkles,
} from 'lucide-react';
import { GAMES } from '../config/games';
import {
  ACTIVE_CARD_VARIANTS,
  EASE_APPLE,
  EXPIRED_CARD_VARIANTS,
  SPRING_CELEBRATE,
  SPRING_FLUID,
  SPRING_SNAPPY,
  STAMP_VARIANTS,
} from '../config/motion';
import { t } from '../data/i18n';
import { isPremiumReward, localizeReward } from '../data/rewards';
import { formatDateOnly, getExpiryInfo } from '../utils/date';
import { DiscordIcon } from './ActiveQuestBanner';
import type { DiscordQuestEntry, Locale, QuestRewardKind, QuestTask, QuestTaskType } from '../types';

interface QuestCardProps {
  quest: DiscordQuestEntry;
  index: number;
  locale: Locale;
  completed: boolean;
  onToggleCompleted: (quest: DiscordQuestEntry) => void;
}

const SPARKLE_ANGLES = [0, 60, 120, 180, 240, 300];

type TaskActionGroup = 'play' | 'stream' | 'watch' | 'activity';

interface GroupedTaskChip {
  key: string;
  action: TaskActionGroup;
  targetSeconds: number;
  platforms: string[];
}

function getTaskMeta(
  taskType: QuestTaskType,
  locale: Locale
): { action: TaskActionGroup; platform: string | null } {
  switch (taskType) {
    case 'PLAY_ON_DESKTOP':
      return { action: 'play', platform: t(locale, 'questPlatformDesktop') };
    case 'PLAY_ON_MOBILE':
      return { action: 'play', platform: t(locale, 'questPlatformMobile') };
    case 'PLAY_ON_PLAYSTATION':
      return { action: 'play', platform: t(locale, 'questPlatformPlayStation') };
    case 'PLAY_ON_XBOX':
      return { action: 'play', platform: t(locale, 'questPlatformXbox') };
    case 'PLAY_ON_SWITCH':
      return { action: 'play', platform: t(locale, 'questPlatformSwitch') };
    case 'STREAM_ON_DESKTOP':
      return { action: 'stream', platform: t(locale, 'questPlatformDesktop') };
    case 'WATCH_VIDEO_ON_DESKTOP':
      return { action: 'watch', platform: t(locale, 'questPlatformDesktop') };
    case 'WATCH_VIDEO_ON_MOBILE':
      return { action: 'watch', platform: t(locale, 'questPlatformMobile') };
    case 'WATCH_VIDEO':
      return { action: 'watch', platform: null };
    case 'PLAY_ACTIVITY':
    case 'ACHIEVEMENT_IN_ACTIVITY':
      return { action: 'activity', platform: null };
    case 'COMPLETE_ACHIEVEMENT':
    case 'OTHER':
      return { action: 'play', platform: null };
  }
}

function groupQuestTasks(tasks: QuestTask[], locale: Locale): GroupedTaskChip[] {
  const map = new Map<string, GroupedTaskChip>();
  for (const task of tasks) {
    const { action, platform } = getTaskMeta(task.type, locale);
    const key = `${action}:${action === 'activity' ? 0 : task.targetSeconds}`;
    let existing = map.get(key);
    if (!existing) {
      existing = {
        key,
        action,
        targetSeconds: task.targetSeconds,
        platforms: [],
      };
      map.set(key, existing);
    }
    if (platform && !existing.platforms.includes(platform)) {
      existing.platforms.push(platform);
    }
  }
  return Array.from(map.values());
}

function formatTaskChipLabel(chip: GroupedTaskChip, locale: Locale): string {
  if (chip.action === 'activity') {
    const base = t(locale, 'questTaskActivity');
    return chip.platforms.length > 0 ? `${base} · ${chip.platforms.join(' / ')}` : base;
  }
  const duration =
    chip.targetSeconds >= 60
      ? t(locale, 'questDurationMin', { minutes: Math.round(chip.targetSeconds / 60) })
      : t(locale, 'questDurationSec', { seconds: Math.max(1, chip.targetSeconds) });

  const actionText =
    chip.action === 'stream'
      ? t(locale, 'questTaskStream', { duration })
      : chip.action === 'watch'
        ? t(locale, 'questTaskWatch', { duration })
        : t(locale, 'questTaskPlay', { duration });

  return chip.platforms.length > 0 ? `${actionText} · ${chip.platforms.join(' / ')}` : actionText;
}

function renderTaskIcon(action: TaskActionGroup) {
  switch (action) {
    case 'stream':
      return <Radio size={12} strokeWidth={2.3} aria-hidden="true" />;
    case 'watch':
      return <PlayCircle size={12} strokeWidth={2.3} aria-hidden="true" />;
    case 'activity':
      return <Sparkles size={12} strokeWidth={2.3} aria-hidden="true" />;
    case 'play':
      return <Gamepad2 size={12} strokeWidth={2.3} aria-hidden="true" />;
  }
}

function getRewardKindLabel(kind: QuestRewardKind, locale: Locale): string {
  switch (kind) {
    case 'in-game-code':
      return t(locale, 'questRewardTypeCode');
    case 'orbs':
      return t(locale, 'questRewardTypeOrbs');
    case 'collectible':
      return t(locale, 'questRewardTypeCollectible');
    case 'other':
      return t(locale, 'questRewardTypeOther');
  }
}

function renderRewardKindIcon(kind: QuestRewardKind) {
  switch (kind) {
    case 'in-game-code':
      return <KeyRound size={11} strokeWidth={2.4} aria-hidden="true" />;
    case 'orbs':
      return <CircleDot size={11} strokeWidth={2.4} aria-hidden="true" />;
    case 'collectible':
      return <Sparkles size={11} strokeWidth={2.4} aria-hidden="true" />;
    case 'other':
      return <Gift size={11} strokeWidth={2.4} aria-hidden="true" />;
  }
}

export function QuestCard({
  quest,
  index,
  locale,
  completed,
  onToggleCompleted,
}: QuestCardProps) {
  const [imgError, setImgError] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [openDetailsIdx, setOpenDetailsIdx] = useState<Record<number, boolean>>({});

  const game = GAMES[quest.gameId];
  const isExpired = quest.status === 'expired';
  const expiry = !isExpired
    ? getExpiryInfo(quest.expiresAt)
    : { isSoon: false, hoursLeft: null, daysLeft: null };
  const groupedTasks = groupQuestTasks(quest.tasks, locale);
  const codeReward = quest.rewards.find((r) => r.kind === 'in-game-code');
  const redeemPortalUrl = codeReward
    ? codeReward.redemptionLink || game.portalUrl(locale)
    : null;

  const handleCheckClick = () => {
    if (!completed) {
      setBurstKey((prev) => prev + 1);
    }
    onToggleCompleted(quest);
  };

  const toggleDetails = (idx: number) => {
    setOpenDetailsIdx((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const cardClass = [
    'quest-card',
    isExpired ? 'quest-card--expired' : 'quest-card--active',
    completed && !isExpired ? 'quest-card--completed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <motion.article
      layout="position"
      custom={index}
      variants={isExpired ? EXPIRED_CARD_VARIANTS : ACTIVE_CARD_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      whileHover={isExpired ? undefined : { y: -2 }}
      transition={{ layout: SPRING_FLUID }}
      className={cardClass}
      data-card-game={quest.gameId}
      data-quest-id={quest.id}
    >
      {/* 16:9 Hero Banner */}
      <div className="quest-card__hero">
        {quest.heroImageUrl && !imgError ? (
          <img
            src={quest.heroImageUrl}
            alt={quest.title}
            loading="lazy"
            className="quest-card__hero-img"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="quest-card__hero-fallback">
            <img src={game.image} alt="" className="quest-card__hero-emblem" />
          </div>
        )}
        <div className="quest-card__hero-scrim" aria-hidden="true" />

        <div className="quest-card__hero-top">
          <span className="game-chip quest-card__game-chip">
            <img src={game.image} alt="" />
            <span>{game.shortName[locale]}</span>
          </span>

          {isExpired ? (
            <motion.span
              className="expired-stamp quest-card__stamp"
              variants={STAMP_VARIANTS}
              initial="initial"
              animate="animate"
            >
              {t(locale, 'questBadgeEnded')}
            </motion.span>
          ) : completed ? (
            <span className="meta-badge meta-badge--redeemed quest-card__overlay-badge">
              <Check size={11} strokeWidth={2.8} />
              {t(locale, 'questBadgeCompleted')}
            </span>
          ) : expiry.isSoon ? (
            <span className="meta-badge meta-badge--soon quest-card__overlay-badge">
              <Clock size={11} strokeWidth={2.4} />
              {expiry.hoursLeft !== null && expiry.hoursLeft <= 48
                ? t(locale, 'hoursLeft', { hours: Math.max(1, expiry.hoursLeft) })
                : expiry.daysLeft !== null
                  ? t(locale, 'daysLeft', { days: Math.max(1, expiry.daysLeft) })
                  : t(locale, 'badgeExpiringSoon')}
            </span>
          ) : null}
        </div>
      </div>

      {/* Body */}
      <div className="quest-card__body">
        <div className="quest-card__head">
          <h3 className="quest-card__title">{quest.title}</h3>
          <span className="quest-card__period">
            {t(locale, 'questPeriodRange', {
              start: formatDateOnly(quest.startsAt, locale),
              end: formatDateOnly(quest.expiresAt, locale),
            })}
          </span>
        </div>

        {groupedTasks.length > 0 && (
          <div className="quest-tasks">
            {groupedTasks.map((chip) => (
              <span key={chip.key} className="quest-task-chip">
                {renderTaskIcon(chip.action)}
                <span>{formatTaskChipLabel(chip, locale)}</span>
              </span>
            ))}
          </div>
        )}

        {quest.rewards.length > 0 && (
          <div className="quest-rewards">
            {quest.rewards.map((reward, rIdx) => {
              const detailsOpen = Boolean(openDetailsIdx[rIdx]);
              return (
                <div key={`${reward.kind}-${reward.name}-${rIdx}`} className="quest-reward-block">
                  <div className="quest-reward-row">
                    <span className={`quest-reward-kind quest-reward-kind--${reward.kind}`}>
                      {renderRewardKindIcon(reward.kind)}
                      <span>{getRewardKindLabel(reward.kind, locale)}</span>
                    </span>
                    <span className="quest-reward__name">{reward.name}</span>
                    {reward.premiumOrbQuantity != null && reward.premiumOrbQuantity > 0 && (
                      <span className="quest-nitro-pill">
                        {t(locale, 'questNitroBonus', { orbs: reward.premiumOrbQuantity })}
                      </span>
                    )}
                  </div>

                  {reward.inGameItems.length > 0 && (
                    <div className="rewards-list">
                      {reward.inGameItems.map((item, iIdx) => {
                        const premium = !isExpired && isPremiumReward(item);
                        return (
                          <span
                            key={`${item}-${iIdx}`}
                            className={`reward-chip ${premium ? 'reward-chip--premium' : ''}`}
                          >
                            {premium && <Sparkles size={11} strokeWidth={2.4} aria-hidden="true" />}
                            <span>{localizeReward(item, locale)}</span>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {reward.redemptionInstructions && (
                    <div className="quest-details">
                      <button
                        type="button"
                        className="quest-details__toggle"
                        aria-expanded={detailsOpen}
                        onClick={() => toggleDetails(rIdx)}
                      >
                        <span>
                          {t(locale, detailsOpen ? 'questDetailsCollapse' : 'questDetailsToggle')}
                        </span>
                        <motion.span
                          className="quest-details__chevron"
                          animate={{ rotate: detailsOpen ? 180 : 0 }}
                          transition={SPRING_SNAPPY}
                          aria-hidden="true"
                        >
                          <ChevronDown size={14} strokeWidth={2.3} />
                        </motion.span>
                      </button>

                      <AnimatePresence initial={false}>
                        {detailsOpen && (
                          <motion.div
                            className="quest-details__panel-wrap"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: EASE_APPLE }}
                          >
                            <p className="quest-details__text">{reward.redemptionInstructions}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {(quest.rewardsExpireAt || codeReward) && (
          <div className="quest-meta-notes">
            {quest.rewardsExpireAt && (
              <span className="quest-meta-notes__item">
                {t(locale, 'questRewardExpiresOn', {
                  date: formatDateOnly(quest.rewardsExpireAt, locale),
                })}
              </span>
            )}
            {codeReward && (
              <p className="quest-per-account-hint">{t(locale, 'questPerAccountHint')}</p>
            )}
          </div>
        )}
      </div>

      {/* Bottom Action Row */}
      <div className="quest-card__footer">
        <div className="quest-card__footer-left">
          {!isExpired ? (
            <motion.button
              type="button"
              className={`check-btn ${completed ? 'check-btn--checked' : ''}`}
              onClick={handleCheckClick}
              whileTap={{ scale: 0.84 }}
              animate={completed ? { scale: [1, 1.18, 1] } : { scale: 1 }}
              transition={SPRING_CELEBRATE}
              aria-pressed={completed}
              aria-label={t(locale, completed ? 'questUnmarkDoneAria' : 'questMarkDoneAria', {
                title: quest.title,
              })}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <motion.path
                  d="M3.2 8.4L6.5 11.7L12.8 4.8"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={false}
                  animate={{
                    pathLength: completed ? 1 : 0,
                    opacity: completed ? 1 : 0,
                  }}
                  transition={SPRING_CELEBRATE}
                />
              </svg>

              <AnimatePresence>
                {burstKey > 0 && completed && (
                  <span
                    key={burstKey}
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'grid',
                      placeItems: 'center',
                      pointerEvents: 'none',
                    }}
                  >
                    {SPARKLE_ANGLES.map((deg) => {
                      const rad = (deg * Math.PI) / 180;
                      const tx = Math.cos(rad) * 20;
                      const ty = Math.sin(rad) * 20;
                      return (
                        <motion.span
                          key={deg}
                          className="check-sparkle-dot"
                          initial={{ x: 0, y: 0, scale: 0.9, opacity: 1 }}
                          animate={{ x: tx, y: ty, scale: 0, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.45, ease: EASE_APPLE }}
                        />
                      );
                    })}
                  </span>
                )}
              </AnimatePresence>
            </motion.button>
          ) : (
            <span className="quest-card__ended-label">{t(locale, 'questBadgeEnded')}</span>
          )}
        </div>

        <div className="quest-card__actions">
          {redeemPortalUrl && (
            <motion.a
              href={redeemPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="quest-btn quest-btn--secondary"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_SNAPPY}
            >
              <span>{t(locale, 'questOpenRedeemPortal')}</span>
              <ArrowUpRight size={13} strokeWidth={2.3} />
            </motion.a>
          )}

          <motion.a
            href={quest.discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="quest-btn quest-btn--discord"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.94 }}
            transition={SPRING_SNAPPY}
          >
            <DiscordIcon size={14} />
            <span className="label-desktop">{t(locale, 'questOpenDiscord')}</span>
            <span className="label-mobile">{t(locale, 'questOpenDiscordShort')}</span>
            <ArrowUpRight size={13} strokeWidth={2.3} />
          </motion.a>
        </div>
      </div>
    </motion.article>
  );
}
