import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpDown,
  ArrowUpRight,
  ChevronDown,
  Clock,
  EyeOff,
  Globe,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { GAMES } from '../config/games';
import { SHEET_BACKDROP_VARIANTS, SHEET_SURFACE_VARIANTS, SPRING_SNAPPY } from '../config/motion';
import { t, type TranslationKey } from '../data/i18n';
import type { CodeSortMode, CodeStatus, GameFilter, Locale, ServerFilter } from '../types';
import { SERVER_FILTER_OPTIONS } from '../utils/server';

const SERVER_OPTION_KEYS: Record<ServerFilter, TranslationKey> = {
  all: 'serverFilterAll',
  SEA: 'serverOptionSEA',
  SAR: 'serverOptionSAR',
  NA: 'serverOptionNA',
  EU: 'serverOptionEU',
  CN: 'serverOptionCN',
};

interface MobileFilterSheetProps {
  open: boolean;
  locale: Locale;
  selectedGame: GameFilter;
  statusTab: CodeStatus;
  hideRedeemed: boolean;
  premiumOnly: boolean;
  datedOnly: boolean;
  datedCount: number;
  sortMode: CodeSortMode;
  serverFilter: ServerFilter;
  hasActiveFilters: boolean;
  onClose: () => void;
  onToggleHideRedeemed: () => void;
  onTogglePremiumOnly: () => void;
  onToggleDatedOnly: () => void;
  onChangeSortMode: (next: CodeSortMode) => void;
  onChangeServerFilter: (next: ServerFilter) => void;
  onResetFilters: () => void;
}

export function MobileFilterSheet({
  open,
  locale,
  selectedGame,
  statusTab,
  hideRedeemed,
  premiumOnly,
  datedOnly,
  datedCount,
  sortMode,
  serverFilter,
  hasActiveFilters,
  onClose,
  onToggleHideRedeemed,
  onTogglePremiumOnly,
  onToggleDatedOnly,
  onChangeSortMode,
  onChangeServerFilter,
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

                {statusTab === 'active' && (
                  <button
                    id="mobile-filter-dated-only"
                    type="button"
                    className="ios-list-row"
                    aria-pressed={datedOnly}
                    onClick={onToggleDatedOnly}
                  >
                    <span className="ios-list-row__left">
                      <span className="ios-list-row__icon" aria-hidden="true">
                        <Clock size={16} />
                      </span>
                      <span className="ios-list-row__label">{t(locale, 'datedOnly')}</span>
                    </span>
                    <span className="ios-list-row__right">
                      <span className="pill-toggle__count">{datedCount}</span>
                      <span className={`ios-switch ${datedOnly ? 'ios-switch--on' : ''}`} aria-hidden="true">
                        <span className="ios-switch__thumb" />
                      </span>
                    </span>
                  </button>
                )}
              </div>

              <div className="ios-list-group">
                {statusTab === 'active' && (
                  <label className="ios-list-row ios-list-row--select" htmlFor="mobile-filter-sort">
                    <span className="ios-list-row__left">
                      <span className="ios-list-row__icon" aria-hidden="true">
                        <ArrowUpDown size={16} />
                      </span>
                      <span className="ios-list-row__label">{t(locale, 'sortLabel')}</span>
                    </span>
                    <span className="ios-inline-select-wrap">
                      <select
                        id="mobile-filter-sort"
                        className="ios-inline-select"
                        value={sortMode}
                        onChange={(e) => onChangeSortMode(e.target.value as CodeSortMode)}
                      >
                        <option value="expiry-soon">{t(locale, 'sortExpirySoon')}</option>
                        <option value="newest">{t(locale, 'sortNewest')}</option>
                      </select>
                      <ChevronDown size={14} className="ios-inline-select__chevron" aria-hidden="true" />
                    </span>
                  </label>
                )}

                <label className="ios-list-row ios-list-row--select" htmlFor="mobile-filter-server">
                  <span className="ios-list-row__left">
                    <span className="ios-list-row__icon" aria-hidden="true">
                      <Globe size={16} />
                    </span>
                    <span className="ios-list-row__label">{t(locale, 'serverLabel')}</span>
                  </span>
                  <span className="ios-inline-select-wrap">
                    <select
                      id="mobile-filter-server"
                      className="ios-inline-select"
                      value={serverFilter}
                      onChange={(e) => onChangeServerFilter(e.target.value as ServerFilter)}
                    >
                      {SERVER_FILTER_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {t(locale, SERVER_OPTION_KEYS[option])}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="ios-inline-select__chevron" aria-hidden="true" />
                  </span>
                </label>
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
