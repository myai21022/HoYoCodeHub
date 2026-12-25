import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Calendar,
  CalendarClock,
  ChevronDown,
  Clock,
  Gift,
  Globe,
  Handshake,
  MapPin,
  Sparkles,
  Star,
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
import { resolveLocalizedNote, t } from '../data/i18n';
import { formatDateOnly, getExpiryInfo } from '../utils/date';
import type {
  CollabCategory,
  CollabEntry,
  CollabRegion,
  Locale,
} from '../types';

interface CollabCardProps {
  collab: CollabEntry;
  index: number;
  locale: Locale;
  nowMs: number;
  saved: boolean;
  onToggleSaved: (collab: CollabEntry) => void;
}

const SPARKLE_ANGLES = [0, 60, 120, 180, 240, 300];

function sanitizeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    // ignore invalid URL
  }
  return null;
}

function getRegionLabel(region: CollabRegion, locale: Locale): string {
  switch (region) {
    case 'GLOBAL':
      return t(locale, 'collabsRegionGLOBAL');
    case 'HK-TW-MO':
      return t(locale, 'collabsRegionHKTWMO');
    case 'JP':
      return t(locale, 'collabsRegionJP');
    case 'ASIA':
      return t(locale, 'collabsRegionASIA');
    case 'NA-EU':
      return t(locale, 'collabsRegionNAEU');
    case 'CN':
      return t(locale, 'collabsRegionCN');
  }
}

function getCategoryLabel(category: CollabCategory, locale: Locale): string {
  switch (category) {
    case 'crossover':
      return t(locale, 'collabsCatCrossover');
    case 'offline-event':
      return t(locale, 'collabsCatOfflineEvent');
    case 'platform-reward':
      return t(locale, 'collabsCatPlatformReward');
  }
}

function renderCategoryIcon(category: CollabCategory) {
  switch (category) {
    case 'crossover':
      return <Handshake size={11} strokeWidth={2.3} aria-hidden="true" />;
    case 'offline-event':
      return <Sparkles size={11} strokeWidth={2.3} aria-hidden="true" />;
    case 'platform-reward':
      return <Gift size={11} strokeWidth={2.3} aria-hidden="true" />;
  }
}

export function CollabCard({
  collab,
  index,
  locale,
  nowMs,
  saved,
  onToggleSaved,
}: CollabCardProps) {
  const [imgError, setImgError] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const game = GAMES[collab.gameId];
  const secondaryGames = (collab.secondaryGameIds ?? [])
    .filter((id) => id !== collab.gameId && Boolean(GAMES[id]))
    .map((id) => GAMES[id]);
  const allGames = [game, ...secondaryGames];

  const title = resolveLocalizedNote(collab.title, locale) ?? collab.id;
  const description = resolveLocalizedNote(collab.description, locale);
  const venue = resolveLocalizedNote(collab.venue, locale);
  const howToJoin = resolveLocalizedNote(collab.howToJoin, locale);
  const hasDetails = Boolean(description || howToJoin);

  const safeBannerUrl = sanitizeExternalUrl(collab.bannerUrl);
  const safeOfficialUrl = sanitizeExternalUrl(collab.officialUrl);

  const isEnded = collab.status === 'ended';
  const isUpcoming = collab.status === 'upcoming';
  const expiry =
    collab.status === 'active' && collab.endsAt
      ? getExpiryInfo(collab.endsAt, nowMs)
      : { isSoon: false, hoursLeft: null, daysLeft: null };

  let periodText: string | null = null;
  if (collab.startsAt && collab.endsAt) {
    periodText = t(locale, 'questPeriodRange', {
      start: formatDateOnly(collab.startsAt, locale),
      end: formatDateOnly(collab.endsAt, locale),
    });
  } else if (collab.startsAt) {
    periodText = t(
      locale,
      isUpcoming ? 'collabPeriodStartsOn' : 'collabPeriodOngoing',
      { start: formatDateOnly(collab.startsAt, locale) }
    );
  } else if (collab.endsAt) {
    periodText = formatDateOnly(collab.endsAt, locale);
  }

  const handleSaveClick = () => {
    if (!saved) {
      setBurstKey((prev) => prev + 1);
    }
    onToggleSaved(collab);
  };

  const cardClass = [
    'collab-card',
    `collab-card--${collab.status}`,
    saved && !isEnded ? 'collab-card--saved' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <motion.article
      layout="position"
      custom={index}
      variants={isEnded ? EXPIRED_CARD_VARIANTS : ACTIVE_CARD_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
      whileHover={isEnded ? undefined : { y: -2 }}
      transition={{ layout: SPRING_FLUID }}
      className={cardClass}
      data-card-game={collab.gameId}
      data-collab-id={collab.id}
    >
      {/* 16:9 Banner Cover */}
      <div className="collab-card__hero">
        {safeBannerUrl && !imgError ? (
          <img
            src={safeBannerUrl}
            alt={title}
            loading="lazy"
            decoding="async"
            className="collab-card__hero-img"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="collab-card__hero-fallback" data-card-game={collab.gameId}>
            <div className="collab-card__fallback-icons">
              {allGames.slice(0, 3).map((g) => (
                <img
                  key={g.id}
                  src={g.image}
                  alt=""
                  className="collab-card__fallback-emblem"
                />
              ))}
            </div>
            {collab.partner && (
              <span className="collab-card__fallback-partner">{collab.partner}</span>
            )}
          </div>
        )}
        <div className="collab-card__hero-scrim" aria-hidden="true" />

        <div className="collab-card__hero-top">
          <div className="collab-card__hero-pills">
            <span
              className={`collab-banner-pill collab-banner-pill--${collab.format}`}
            >
              {collab.format === 'offline' ? (
                <MapPin size={11} strokeWidth={2.4} aria-hidden="true" />
              ) : (
                <Globe size={11} strokeWidth={2.4} aria-hidden="true" />
              )}
              <span>
                {t(
                  locale,
                  collab.format === 'offline' ? 'collabsFormatOffline' : 'collabsFormatOnline'
                )}
              </span>
            </span>
            <span className="collab-banner-pill collab-banner-pill--region">
              {getRegionLabel(collab.region, locale)}
            </span>
          </div>

          {isEnded ? (
            <motion.span
              className="expired-stamp collab-card__stamp"
              variants={STAMP_VARIANTS}
              initial="initial"
              animate="animate"
            >
              {t(locale, 'collabStatusEnded')}
            </motion.span>
          ) : isUpcoming ? (
            <span className="collab-banner-pill collab-banner-pill--upcoming">
              <CalendarClock size={11} strokeWidth={2.4} aria-hidden="true" />
              <span>{t(locale, 'collabStatusUpcoming')}</span>
            </span>
          ) : expiry.isSoon ? (
            <span className="meta-badge meta-badge--soon collab-banner-pill collab-banner-pill--soon">
              <Clock size={11} strokeWidth={2.4} aria-hidden="true" />
              <span>
                {expiry.hoursLeft !== null && expiry.hoursLeft <= 48
                  ? t(locale, 'hoursLeft', { hours: Math.max(1, expiry.hoursLeft) })
                  : expiry.daysLeft !== null
                    ? t(locale, 'daysLeft', { days: Math.max(1, expiry.daysLeft) })
                    : t(locale, 'badgeExpiringSoon')}
              </span>
            </span>
          ) : (
            <span className="collab-banner-pill collab-banner-pill--active">
              <span className="collab-live-dot" aria-hidden="true" />
              <span>{t(locale, 'collabStatusActive')}</span>
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="collab-card__body">
        <div className="collab-card__meta-row">
          <div className="collab-card__games">
            {allGames.map((g, gIdx) => (
              <span
                key={g.id}
                className={`game-chip collab-card__game-chip ${gIdx > 0 ? 'collab-card__game-chip--secondary' : ''}`}
                data-card-game={g.id}
              >
                <img src={g.image} alt="" />
                <span>{g.shortName[locale]}</span>
              </span>
            ))}
          </div>

          <span className={`collab-category-chip collab-category-chip--${collab.category}`}>
            {renderCategoryIcon(collab.category)}
            <span>{getCategoryLabel(collab.category, locale)}</span>
          </span>
        </div>

        <h3 className="collab-card__title">{title}</h3>

        {collab.partner && (
          <div className="collab-card__partner">
            <span className="collab-card__meta-label">{t(locale, 'collabPartnerLabel')}</span>
            <span className="collab-card__partner-name">{collab.partner}</span>
          </div>
        )}

        {(periodText || venue) && (
          <div className="collab-card__info-list">
            {periodText && (
              <div className="collab-card__info-row">
                <Calendar size={13} strokeWidth={2.2} className="collab-card__info-icon" aria-hidden="true" />
                <span className="collab-card__period">{periodText}</span>
              </div>
            )}
            {venue && (
              <div className="collab-card__info-row">
                <MapPin size={13} strokeWidth={2.2} className="collab-card__info-icon" aria-hidden="true" />
                <span className="collab-card__venue">
                  <span className="collab-card__meta-label">{t(locale, 'collabVenueLabel')}</span>{' '}
                  <span>{venue}</span>
                </span>
              </div>
            )}
          </div>
        )}

        {collab.highlights.length > 0 && (
          <div className="collab-highlights">
            {collab.highlights.map((item, hIdx) => (
              <span key={`${item}-${hIdx}`} className="collab-highlight-chip">
                {item}
              </span>
            ))}
          </div>
        )}

        {hasDetails && (
          <div className="collab-card__details">
            <button
              type="button"
              className="collab-card__details-toggle"
              aria-expanded={detailsOpen}
              onClick={() => setDetailsOpen((prev) => !prev)}
            >
              <span>
                {t(locale, detailsOpen ? 'questDetailsCollapse' : 'questDetailsToggle')}
              </span>
              <motion.span
                className="collab-card__details-chevron"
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
                  className="collab-card__details-wrap"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: EASE_APPLE }}
                >
                  <div className="collab-card__details-text">
                    {description && <p>{description}</p>}
                    {howToJoin && <p className="collab-card__howto">{howToJoin}</p>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Footer Row */}
      <div className="collab-card__footer">
        <div className="collab-card__footer-left">
          <motion.button
            type="button"
            className={`collab-save-btn ${saved ? 'collab-save-btn--saved' : ''}`}
            onClick={handleSaveClick}
            whileTap={{ scale: 0.84 }}
            animate={saved ? { scale: [1, 1.18, 1] } : { scale: 1 }}
            transition={SPRING_CELEBRATE}
            aria-pressed={saved}
            aria-label={t(locale, saved ? 'collabUnsaveAria' : 'collabSaveAria', {
              title,
            })}
          >
            <Star
              size={15}
              strokeWidth={2.2}
              fill={saved ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
            <AnimatePresence>
              {burstKey > 0 && saved && (
                <span
                  key={burstKey}
                  aria-hidden="true"
                  className="collab-save-burst"
                >
                  {SPARKLE_ANGLES.map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    const tx = Math.cos(rad) * 18;
                    const ty = Math.sin(rad) * 18;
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
        </div>

        <div className="collab-card__actions">
          {safeOfficialUrl && (
            <motion.a
              href={safeOfficialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="collab-btn collab-btn--official"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_SNAPPY}
            >
              <span>{t(locale, 'collabOpenOfficial')}</span>
              <ArrowUpRight size={13} strokeWidth={2.3} />
            </motion.a>
          )}
        </div>
      </div>
    </motion.article>
  );
}
