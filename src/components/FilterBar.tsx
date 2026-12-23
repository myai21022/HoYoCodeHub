import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, EyeOff, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { EASE_APPLE, SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import type { CodeStatus, Locale } from '../types';

interface FilterBarProps {
  locale: Locale;
  statusTab: CodeStatus;
  activeCount: number;
  expiredCount: number;
  searchQuery: string;
  hideRedeemed: boolean;
  premiumOnly: boolean;
  unclaimedVisibleCount: number;
  copiedAll: boolean;
  mobileSearchOpen: boolean;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onChangeStatusTab: (next: CodeStatus) => void;
  onChangeSearch: (value: string) => void;
  onToggleHideRedeemed: () => void;
  onTogglePremiumOnly: () => void;
  onCopyAllUnclaimed: () => void;
  onOpenMobileFilter: () => void;
  onCloseMobileSearch: () => void;
}

export function FilterBar({
  locale,
  statusTab,
  activeCount,
  expiredCount,
  searchQuery,
  hideRedeemed,
  premiumOnly,
  unclaimedVisibleCount,
  copiedAll,
  mobileSearchOpen,
  searchInputRef,
  onChangeStatusTab,
  onChangeSearch,
  onToggleHideRedeemed,
  onTogglePremiumOnly,
  onCopyAllUnclaimed,
  onOpenMobileFilter,
  onCloseMobileSearch,
}: FilterBarProps) {
  const mobileSearchRef = useRef<HTMLInputElement | null>(null);
  const hasFilterDot = (statusTab === 'active' && hideRedeemed) || premiumOnly;
  const showMobileSearch = mobileSearchOpen || searchQuery.length > 0;

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  return (
    <div className="filter-bar">
      <div className="filter-bar__primary-row">
        {/* iOS Segmented Control */}
        <div className="segmented-control" role="tablist" aria-label="Status filter">
          <button
            id="segment-active"
            type="button"
            role="tab"
            aria-selected={statusTab === 'active'}
            className={`segment-btn ${statusTab === 'active' ? 'segment-btn--active' : ''}`}
            onClick={() => onChangeStatusTab('active')}
          >
            {statusTab === 'active' && (
              <motion.span
                layoutId="statusSegmentThumb"
                className="segment-btn__thumb"
                transition={SPRING_SNAPPY}
              />
            )}
            <span className="label-desktop">{t(locale, 'tabActive')}</span>
            <span className="label-mobile">{t(locale, 'tabActiveShort')}</span>
            <span className="segment-btn__count">{activeCount}</span>
          </button>

          <button
            id="segment-expired"
            type="button"
            role="tab"
            aria-selected={statusTab === 'expired'}
            className={`segment-btn ${statusTab === 'expired' ? 'segment-btn--active' : ''}`}
            onClick={() => onChangeStatusTab('expired')}
          >
            {statusTab === 'expired' && (
              <motion.span
                layoutId="statusSegmentThumb"
                className="segment-btn__thumb"
                transition={SPRING_SNAPPY}
              />
            )}
            <span className="label-desktop">{t(locale, 'tabExpired')}</span>
            <span className="label-mobile">{t(locale, 'tabExpiredShort')}</span>
            <span className="segment-btn__count">{expiredCount}</span>
          </button>
        </div>

        {/* Mobile Compact Actions (Filter Sheet + Copy All Icon) */}
        <div className="mobile-filter-actions">
          <motion.button
            id="btn-mobile-filter"
            type="button"
            className={`mobile-filter-btn ${hasFilterDot ? 'mobile-filter-btn--active' : ''}`}
            onClick={onOpenMobileFilter}
            whileTap={{ scale: 0.94 }}
            transition={SPRING_SNAPPY}
          >
            <SlidersHorizontal size={14} strokeWidth={2.2} />
            <span>{t(locale, 'filterBtn')}</span>
            {hasFilterDot && <span className="mobile-filter-dot" aria-hidden="true" />}
          </motion.button>

          {statusTab === 'active' && (
            <motion.button
              id="btn-copy-all-mobile"
              type="button"
              className="mobile-copy-all-btn"
              onClick={onCopyAllUnclaimed}
              whileTap={{ scale: 0.92 }}
              transition={SPRING_SNAPPY}
              aria-label={t(locale, 'copyAllUnclaimed')}
            >
              {copiedAll ? <Check size={16} strokeWidth={2.6} /> : <Copy size={16} strokeWidth={2.1} />}
            </motion.button>
          )}
        </div>
      </div>

      {/* Collapsible Mobile Search Drawer */}
      <AnimatePresence initial={false}>
        {showMobileSearch && (
          <motion.div
            className="mobile-search-drawer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE_APPLE }}
          >
            <div className="search-box mobile-search-box">
              <Search size={15} className="search-box__icon" aria-hidden="true" />
              <input
                ref={mobileSearchRef}
                id="code-search-mobile"
                type="search"
                className="search-box__input"
                value={searchQuery}
                onChange={(e) => onChangeSearch(e.target.value)}
                placeholder={t(locale, 'searchPlaceholder')}
                aria-label={t(locale, 'searchPlaceholder')}
              />
              <button
                type="button"
                className="search-box__clear"
                onClick={() => {
                  onChangeSearch('');
                  onCloseMobileSearch();
                }}
                aria-label={t(locale, 'clearSearchAria')}
              >
                <X size={13} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop & Tablet Controls (Unchanged) */}
      <div className="filter-controls filter-controls--desktop">
        <div className="search-box">
          <Search size={15} className="search-box__icon" aria-hidden="true" />
          <input
            ref={searchInputRef}
            id="code-search"
            type="search"
            className="search-box__input"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder={t(locale, 'searchPlaceholder')}
            aria-label={t(locale, 'searchPlaceholder')}
          />
          <AnimatePresence>
            {searchQuery && (
              <motion.button
                type="button"
                className="search-box__clear"
                onClick={() => onChangeSearch('')}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                transition={SPRING_SNAPPY}
                aria-label={t(locale, 'clearSearchAria')}
              >
                <X size={13} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {statusTab === 'active' && (
          <motion.button
            id="toggle-hide-redeemed"
            type="button"
            className={`pill-toggle ${hideRedeemed ? 'pill-toggle--on' : ''}`}
            onClick={onToggleHideRedeemed}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_SNAPPY}
            aria-pressed={hideRedeemed}
          >
            <EyeOff size={14} strokeWidth={2.1} />
            <span>{t(locale, 'hideRedeemed')}</span>
          </motion.button>
        )}

        <motion.button
          id="toggle-premium-only"
          type="button"
          className={`pill-toggle ${premiumOnly ? 'pill-toggle--on' : ''}`}
          onClick={onTogglePremiumOnly}
          whileTap={{ scale: 0.95 }}
          transition={SPRING_SNAPPY}
          aria-pressed={premiumOnly}
        >
          <Sparkles size={14} strokeWidth={2.1} />
          <span>{t(locale, 'premiumOnly')}</span>
        </motion.button>

        {statusTab === 'active' && (
          <motion.button
            id="btn-copy-all"
            type="button"
            className="copy-all-btn"
            onClick={onCopyAllUnclaimed}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_SNAPPY}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={copiedAll ? 'done' : 'copy'}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={SPRING_SNAPPY}
                style={{ display: 'inline-flex', alignItems: 'center' }}
              >
                {copiedAll ? <Check size={14} strokeWidth={2.6} /> : <Copy size={14} strokeWidth={2.2} />}
              </motion.span>
            </AnimatePresence>
            <span>
              {copiedAll
                ? t(locale, 'copyAllDone', { count: unclaimedVisibleCount })
                : t(locale, 'copyAllUnclaimed')}
            </span>
          </motion.button>
        )}
      </div>
    </div>
  );
}
