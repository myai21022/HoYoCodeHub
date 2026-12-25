import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, BookOpen, Check, Clock, Copy, Globe, Infinity as InfinityIcon, Sparkles } from 'lucide-react';
import { buildRedeemUrl, GAMES } from '../config/games';
import {
  ACTIVE_CARD_VARIANTS,
  EXPIRED_CARD_VARIANTS,
  SPRING_CELEBRATE,
  SPRING_FLUID,
  SPRING_SNAPPY,
  STAMP_VARIANTS,
} from '../config/motion';
import { resolveLocalizedNote, t } from '../data/i18n';
import { isPremiumReward, localizeReward } from '../data/rewards';
import { formatDateOnly, formatDateShort, formatMonthDay, getExpiryInfo, isNewCode } from '../utils/date';
import { getRestrictedServerBadgeLabel } from '../utils/server';
import type { FlattenedCodeEntry, GameId, Locale } from '../types';

interface CodeCardProps {
  entry: FlattenedCodeEntry;
  index: number;
  locale: Locale;
  showGameChip: boolean;
  redeemed: boolean;
  onToggleRedeemed: (entry: FlattenedCodeEntry) => void;
  onCopy: (entry: FlattenedCodeEntry) => Promise<boolean>;
  onOpenRedeem: (entry: FlattenedCodeEntry) => void;
  onOpenGuide: (gameId: GameId) => void;
}

const SPARKLE_ANGLES = [0, 60, 120, 180, 240, 300];

export function CodeCard({
  entry,
  index,
  locale,
  showGameChip,
  redeemed,
  onToggleRedeemed,
  onCopy,
  onOpenRedeem,
  onOpenGuide,
}: CodeCardProps) {
  const [copied, setCopied] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const game = GAMES[entry.gameId];
  const isExpired = entry.status === 'expired';
  const expiredDateIso = entry.expiredAt || entry.expiresAt;
  const formattedExpiredDate = formatDateOnly(expiredDateIso, locale);
  const formattedExpiredMonthDay = formatMonthDay(expiredDateIso, locale);
  const hasValidExpiry = entry.expiresAt !== null && Number.isFinite(Date.parse(entry.expiresAt));
  const fresh = !isExpired && isNewCode(entry.firstSeenAt);
  const expiry =
    !isExpired && !entry.permanent && hasValidExpiry
      ? getExpiryInfo(entry.expiresAt)
      : { isSoon: false, hoursLeft: null, daysLeft: null };
  const redeemUrl = buildRedeemUrl(entry.gameId, entry.code, locale);
  const noteText = resolveLocalizedNote(entry.note, locale);
  const regionalBadgeLabel = getRestrictedServerBadgeLabel(entry, locale);

  const handleCheckClick = () => {
    const willBeChecked = !redeemed;
    if (willBeChecked) {
      setBurstKey((prev) => prev + 1);
    }
    onToggleRedeemed(entry);
  };

  const handleCopyClick = async () => {
    const ok = await onCopy(entry);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const cardClass = [
    'code-card',
    isExpired ? 'code-card--expired' : 'code-card--active',
    fresh && !redeemed ? 'code-card--new' : '',
    redeemed && !isExpired ? 'code-card--redeemed' : '',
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
      data-card-game={entry.gameId}
      data-code={entry.code}
    >
      {/* Header Row (Desktop & Tablet): Game Chip + Status Badges / Expired Stamp */}
      <div className="code-card__top">
        <div className="code-card__meta-left">
          {showGameChip && (
            <span className="game-chip">
              <img src={game.image} alt="" />
              <span>{game.shortName[locale]}</span>
            </span>
          )}

          {fresh && !redeemed && (
            <span className="meta-badge meta-badge--new">
              <Sparkles size={11} strokeWidth={2.5} />
              {t(locale, 'badgeNew')}
            </span>
          )}

          {entry.permanent && !isExpired && (
            <span className="meta-badge meta-badge--permanent">
              <InfinityIcon size={11} strokeWidth={2.4} />
              {t(locale, 'badgePermanent')}
            </span>
          )}

          {regionalBadgeLabel && (
            <span className="meta-badge meta-badge--regional">
              <Globe size={11} strokeWidth={2.3} />
              {regionalBadgeLabel}
            </span>
          )}

          {expiry.isSoon && !redeemed && (
            <span className="meta-badge meta-badge--soon">
              <Clock size={11} strokeWidth={2.4} />
              {expiry.hoursLeft !== null && expiry.hoursLeft <= 48
                ? t(locale, 'hoursLeft', { hours: Math.max(1, expiry.hoursLeft) })
                : t(locale, 'badgeExpiringSoon')}
            </span>
          )}

          {redeemed && !isExpired && (
            <span className="meta-badge meta-badge--redeemed">
              <Check size={11} strokeWidth={2.8} />
              {t(locale, 'badgeRedeemed')}
            </span>
          )}
        </div>

        {isExpired && (
          <motion.span
            className="expired-stamp"
            variants={STAMP_VARIANTS}
            initial="initial"
            animate="animate"
          >
            {t(locale, 'badgeExpired')}
          </motion.span>
        )}
      </div>

      {/* Code Row: Apple Reminders Checkbox + Monospace Code Box */}
      <div className="code-card__code-row">
        {!isExpired && (
          <motion.button
            type="button"
            className={`check-btn ${redeemed ? 'check-btn--checked' : ''}`}
            onClick={handleCheckClick}
            whileTap={{ scale: 0.84 }}
            animate={redeemed ? { scale: [1, 1.18, 1] } : { scale: 1 }}
            transition={SPRING_CELEBRATE}
            aria-pressed={redeemed}
            aria-label={t(locale, redeemed ? 'unmarkRedeemedAria' : 'markRedeemedAria', {
              code: entry.code,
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
                  pathLength: redeemed ? 1 : 0,
                  opacity: redeemed ? 1 : 0,
                }}
                transition={SPRING_CELEBRATE}
              />
            </svg>

            {/* Micro sparkle burst when newly checked off */}
            <AnimatePresence>
              {burstKey > 0 && redeemed && (
                <span key={burstKey} aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none' }}>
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
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      />
                    );
                  })}
                </span>
              )}
            </AnimatePresence>
          </motion.button>
        )}

        <div className="code-display" title={entry.code}>
          <AnimatePresence>
            {copied && (
              <motion.span
                className="code-display__flash"
                initial={{ opacity: 0.9, scaleX: 0 }}
                animate={{ opacity: 0, scaleX: 1 }}
                exit={{ opacity: 0 }}
                style={{ transformOrigin: 'left center' }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
          </AnimatePresence>

          <span className="code-display__text-wrap">
            <span className="code-display__text">{entry.code}</span>
            <motion.span
              className="code-strikethrough"
              aria-hidden="true"
              initial={false}
              animate={{
                scaleX: isExpired || redeemed ? 1 : 0,
                opacity: isExpired || redeemed ? 0.72 : 0,
              }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            />
          </span>

          {/* Compact inline badges shown on mobile (<= 640px) only */}
          <span className="code-inline-meta">
            {isExpired ? (
              <motion.span
                className="expired-stamp expired-stamp--inline"
                variants={STAMP_VARIANTS}
                initial="initial"
                animate="animate"
              >
                {t(locale, 'badgeExpired')}
              </motion.span>
            ) : fresh && !redeemed ? (
              <span className="meta-badge meta-badge--new meta-badge--inline">{t(locale, 'badgeNew')}</span>
            ) : null}
          </span>
        </div>
      </div>

      {/* Rewards Chips (on mobile includes compact game icon dot when viewing All + expiry pill) */}
      <div className={`rewards-list${entry.rewards.length === 0 ? ' rewards-list--empty-desktop' : ''}`}>
        {showGameChip && (
          <span className="mobile-game-chip" aria-hidden="true">
            <img src={game.image} alt="" />
          </span>
        )}
        {entry.rewards.map((reward, rIdx) => {
          const premium = !isExpired && isPremiumReward(reward);
          return (
            <span
              key={`${reward}-${rIdx}`}
              className={`reward-chip ${premium ? 'reward-chip--premium' : ''}`}
            >
              {premium && <Sparkles size={11} strokeWidth={2.4} aria-hidden="true" />}
              <span>{localizeReward(reward, locale)}</span>
            </span>
          );
        })}
        {isExpired ? (
          <span
            className="mobile-expiry-pill mobile-expiry-pill--expired"
            title={formatDateShort(expiredDateIso, locale) || undefined}
          >
            {formattedExpiredMonthDay
              ? t(locale, 'expiredShort', { date: formattedExpiredMonthDay })
              : t(locale, 'badgeExpired')}
          </span>
        ) : entry.permanent ? (
          <span className="mobile-expiry-pill mobile-expiry-pill--permanent">
            <InfinityIcon size={10} strokeWidth={2.4} aria-hidden="true" />
            <span>{t(locale, 'expiryPermanent')}</span>
          </span>
        ) : hasValidExpiry && expiry.isSoon && !redeemed ? (
          <span
            className="mobile-expiry-pill mobile-expiry-pill--soon"
            title={formatDateShort(entry.expiresAt, locale) || undefined}
          >
            <Clock size={10} strokeWidth={2.4} aria-hidden="true" />
            <span>
              {expiry.hoursLeft !== null && expiry.hoursLeft <= 48
                ? t(locale, 'hoursLeft', { hours: Math.max(1, expiry.hoursLeft) })
                : t(locale, 'expiresShort', { date: formatMonthDay(entry.expiresAt, locale) })}
            </span>
          </span>
        ) : hasValidExpiry ? (
          <span
            className="mobile-expiry-pill mobile-expiry-pill--dated"
            title={formatDateShort(entry.expiresAt, locale) || undefined}
          >
            <Clock size={10} strokeWidth={2.2} aria-hidden="true" />
            <span>{t(locale, 'expiresShort', { date: formatMonthDay(entry.expiresAt, locale) })}</span>
          </span>
        ) : (
          <span
            className="mobile-expiry-pill mobile-expiry-pill--unknown"
            title={t(locale, 'expiryUnknownTooltip')}
          >
            {t(locale, 'expiryUnknownShort')}
          </span>
        )}
      </div>

      {noteText && <p className="code-note">{noteText}</p>}

      {/* Footer: Date / Expiry + Action Buttons (display: contents on mobile so actions sit inline with code) */}
      <div className="code-card__footer">
        {isExpired ? (
          <span
            className="code-date-info"
            title={formatDateShort(expiredDateIso, locale) || undefined}
          >
            <Clock size={12} strokeWidth={2.1} aria-hidden="true" />
            <span>
              {formattedExpiredDate
                ? t(locale, 'expiredOn', { date: formattedExpiredDate })
                : t(locale, 'badgeExpired')}
            </span>
          </span>
        ) : entry.permanent ? (
          <span className="code-date-info code-date-info--permanent">
            <InfinityIcon size={12} strokeWidth={2.2} aria-hidden="true" />
            <span>{t(locale, 'expiryPermanent')}</span>
          </span>
        ) : hasValidExpiry ? (
          <span
            className={`code-date-info ${expiry.isSoon && !redeemed ? 'code-date-info--soon' : ''}`}
            title={formatDateShort(entry.expiresAt, locale) || undefined}
          >
            <Clock size={12} strokeWidth={2.1} aria-hidden="true" />
            <span>
              {`${t(locale, 'expiresOn', { date: formatDateOnly(entry.expiresAt, locale) })}${
                expiry.hoursLeft !== null && expiry.hoursLeft <= 48
                  ? ` · ${t(locale, 'hoursLeft', { hours: Math.max(1, expiry.hoursLeft) })}`
                  : expiry.daysLeft !== null && expiry.daysLeft > 0
                    ? ` · ${t(locale, 'daysLeft', { days: expiry.daysLeft })}`
                    : ''
              }`}
            </span>
          </span>
        ) : (
          <span
            className="code-date-info code-date-info--unknown"
            title={t(locale, 'expiryUnknownTooltip')}
          >
            <Clock size={12} strokeWidth={2.1} aria-hidden="true" />
            <span>{t(locale, 'expiryUnknown')}</span>
          </span>
        )}

        <div className="code-actions">
          <motion.button
            type="button"
            className={`btn-copy ${copied ? 'btn-copy--done' : ''}`}
            onClick={() => void handleCopyClick()}
            whileTap={{ scale: 0.93 }}
            transition={SPRING_SNAPPY}
            aria-label={t(locale, copied ? 'copied' : 'copy')}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={copied ? 'check' : 'copy'}
                initial={{ scale: 0.5, rotate: -25, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0.5, rotate: 25, opacity: 0 }}
                transition={SPRING_SNAPPY}
                style={{ display: 'inline-flex', alignItems: 'center' }}
              >
                {copied ? <Check size={13} strokeWidth={2.7} /> : <Copy size={13} strokeWidth={2.1} />}
              </motion.span>
            </AnimatePresence>
            <span className="label-desktop">{t(locale, copied ? 'copied' : 'copy')}</span>
          </motion.button>

          {!isExpired &&
            (game.redeemMode === 'in-game' ? (
              <motion.button
                type="button"
                className="btn-redeem btn-redeem--guide"
                onClick={() => onOpenGuide(entry.gameId)}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.94 }}
                transition={SPRING_SNAPPY}
              >
                <BookOpen size={13} strokeWidth={2.2} />
                <span className="label-desktop">{t(locale, 'redeemInGame')}</span>
                <span className="label-mobile">{t(locale, 'redeemInGameShort')}</span>
              </motion.button>
            ) : (
              <motion.a
                href={redeemUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-redeem"
                onClick={() => onOpenRedeem(entry)}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.94 }}
                transition={SPRING_SNAPPY}
              >
                <span className="label-desktop">{t(locale, 'redeem')}</span>
                <span className="label-mobile">{t(locale, 'redeemShort')}</span>
                <ArrowUpRight size={14} strokeWidth={2.4} />
              </motion.a>
            ))}
        </div>
      </div>
    </motion.article>
  );
}
