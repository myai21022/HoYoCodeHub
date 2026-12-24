import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, EyeOff, RotateCcw, Sparkles, X } from 'lucide-react';
import { GAMES } from '../config/games';
import { SHEET_BACKDROP_VARIANTS, SHEET_SURFACE_VARIANTS, SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import type { CodeStatus, GameFilter, Locale } from '../types';

interface MobileFilterSheetProps {
  open: boolean;
  locale: Locale;
  selectedGame: GameFilter;
  statusTab: CodeStatus;
  hideRedeemed: boolean;
  premiumOnly: boolean;
  hasActiveFilters: boolean;
  onClose: () => void;
  onToggleHideRedeemed: () => void;
  onTogglePremiumOnly: () => void;
  onResetFilters: () => void;
}

export function MobileFilterSheet({
  open,
  locale,
  selectedGame,
  statusTab,
  hideRedeemed,
  premiumOnly,
  hasActiveFilters,
  onClose,
  onToggleHideRedeemed,
  onTogglePremiumOnly,
  onResetFilters,
}: MobileFilterSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const currentMeta = selectedGame === 'all' ? null : GAMES[selectedGame];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="sheet-overlay"
          variants={SHEET_BACKDROP_VARIANTS}
          initial="initial"
          animate="animate"
          exit="exit"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            id="sheet-mobile-filter"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-filter-title"
            className="sheet-dialog mobile-sheet"
            variants={SHEET_SURFACE_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <div className="sheet-grabber" aria-hidden="true" />
            <div className="sheet-header mobile-sheet__header">
              <h2 id="mobile-filter-title" className="sheet-title">
                {t(locale, 'filterSheetTitle')}
              </h2>
              <motion.button
                type="button"
                className="sheet-close-btn"
                onClick={onClose}
                whileTap={{ scale: 0.9 }}
                transition={SPRING_SNAPPY}
                aria-label={t(locale, 'closeBtn')}
              >
                <X size={16} />
              </motion.button>
            </div>

            <div className="sheet-body mobile-sheet__body">
              <div className="ios-list-group">
                {statusTab === 'active' && (
                  <button
                    id="mobile-filter-hide-redeemed"
                    type="button"
                    className="ios-list-row"
                    aria-pressed={hideRedeemed}
                    onClick={onToggleHideRedeemed}
                  >
                    <span className="ios-list-row__left">
                      <span className="ios-list-row__icon" aria-hidden="true">
                        <EyeOff size={16} />
                      </span>
                      <span className="ios-list-row__label">{t(locale, 'hideRedeemed')}</span>
                    </span>
                    <span className={`ios-switch ${hideRedeemed ? 'ios-switch--on' : ''}`} aria-hidden="true">
                      <span className="ios-switch__thumb" />
                    </span>
                  </button>
                )}

                <button
                  id="mobile-filter-premium-only"
                  type="button"
                  className="ios-list-row"
                  aria-pressed={premiumOnly}
                  onClick={onTogglePremiumOnly}
                >
                  <span className="ios-list-row__left">
                    <span className="ios-list-row__icon" aria-hidden="true">
                      <Sparkles size={16} />
                    </span>
                    <span className="ios-list-row__label">{t(locale, 'premiumOnly')}</span>
                  </span>
                  <span className={`ios-switch ${premiumOnly ? 'ios-switch--on' : ''}`} aria-hidden="true">
                    <span className="ios-switch__thumb" />
                  </span>
                </button>
              </div>

              {currentMeta && (
                <div className="ios-list-group">
                  <a
                    href={currentMeta.portalUrl(locale)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ios-list-row ios-list-row--link"
                    onClick={onClose}
                  >
                    <span className="ios-list-row__left">
                      <img src={currentMeta.image} alt="" className="ios-list-row__game-img" />
                      <span className="ios-list-row__label">
                        {t(
                          locale,
                          currentMeta.redeemMode === 'in-game' || currentMeta.comingSoon
                            ? 'guideOpenOfficialSite'
                            : 'guideOpenPortal',
                          { game: currentMeta.shortName[locale] }
                        )}
                      </span>
                    </span>
                    <ArrowUpRight size={16} className="ios-list-row__chevron" />
                  </a>
                </div>
              )}

              {hasActiveFilters && (
                <button
                  id="mobile-filter-reset"
                  type="button"
                  className="sheet-btn"
                  style={{ width: '100%' }}
                  onClick={() => {
                    onResetFilters();
                    onClose();
                  }}
                >
                  <RotateCcw size={15} />
                  <span>{t(locale, 'emptyResetBtn')}</span>
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
