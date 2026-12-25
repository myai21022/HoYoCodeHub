import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  Clock,
  Copy,
  EyeOff,
  Globe,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { EASE_APPLE, SPRING_SNAPPY } from '../config/motion';
import { t, type TranslationKey } from '../data/i18n';
import type { CodeSortMode, CodeStatus, Locale, ServerFilter } from '../types';
import { SERVER_FILTER_OPTIONS } from '../utils/server';

const SERVER_OPTION_KEYS: Record<ServerFilter, TranslationKey> = {
  all: 'serverFilterAll',
  SEA: 'serverOptionSEA',
  SAR: 'serverOptionSAR',
  NA: 'serverOptionNA',
  EU: 'serverOptionEU',
  CN: 'serverOptionCN',
};

interface FilterBarProps {
  locale: Locale;
  statusTab: CodeStatus;
  activeCount: number;
  expiredCount: number;
  searchQuery: string;
  hideRedeemed: boolean;
  premiumOnly: boolean;
  datedOnly: boolean;
  datedCount: number;
  sortMode: CodeSortMode;
  serverFilter: ServerFilter;
  hasSecondaryFilters: boolean;
  unclaimedVisibleCount: number;
  copiedAll: boolean;
  mobileSearchOpen: boolean;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onChangeStatusTab: (next: CodeStatus) => void;
  onChangeSearch: (value: string) => void;
  onToggleHideRedeemed: () => void;
  onTogglePremiumOnly: () => void;
  onToggleDatedOnly: () => void;
  onChangeSortMode: (next: CodeSortMode) => void;
  onChangeServerFilter: (next: ServerFilter) => void;
  onResetFilters: () => void;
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
  datedOnly,
  datedCount,
  sortMode,
  serverFilter,
  hasSecondaryFilters,
  unclaimedVisibleCount,
  copiedAll,
  mobileSearchOpen,
  searchInputRef,
  onChangeStatusTab,
  onChangeSearch,
  onToggleHideRedeemed,
  onTogglePremiumOnly,
  onToggleDatedOnly,
  onChangeSortMode,
  onChangeServerFilter,
  onResetFilters,
  onCopyAllUnclaimed,
  onOpenMobileFilter,
  onCloseMobileSearch,
}: FilterBarProps) {
  const mobileSearchRef = useRef<HTMLInputElement | null>(null);
  const hasFilterDot =
    (statusTab === 'active' && hideRedeemed) ||
    premiumOnly ||
    datedOnly ||
    sortMode !== 'expiry-soon' ||
    serverFilter !== 'all';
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
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    onChangeSearch('');
                    onCloseMobileSearch();
                  }
                }}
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

      {/* Desktop & Tablet Controls (Primary Row) */}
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
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                onChangeSearch('');
              }
            }}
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

      {/* Desktop & Tablet Secondary Filter Subbar */}
      <div className="filter-subbar">
        <div className="filter-subbar__group">
          {statusTab === 'active' && (
            <>
              <motion.button
                id="toggle-dated-only"
                type="button"
                className={`pill-toggle pill-toggle--compact ${datedOnly ? 'pill-toggle--on' : ''}`}
                onClick={onToggleDatedOnly}
                whileTap={{ scale: 0.95 }}
                transition={SPRING_SNAPPY}
                aria-pressed={datedOnly}
              >
                <Clock size={13} strokeWidth={2.1} />
                <span>{t(locale, 'datedOnly')}</span>
                <span className="pill-toggle__count">{datedCount}</span>
              </motion.button>

              <label
                className={`filter-select-wrap ${sortMode !== 'expiry-soon' ? 'filter-select-wrap--active' : ''}`}
                htmlFor="select-sort-mode"
              >
                <ArrowUpDown size={13} strokeWidth={2.1} className="filter-select-wrap__icon" aria-hidden="true" />
                <select
                  id="select-sort-mode"
                  className="filter-select"
                  value={sortMode}
                  onChange={(e) => onChangeSortMode(e.target.value as CodeSortMode)}
                  aria-label={t(locale, 'sortLabel')}
                >
                  <option value="expiry-soon">{t(locale, 'sortExpirySoon')}</option>
                  <option value="newest">{t(locale, 'sortNewest')}</option>
                </select>
                <ChevronDown size={13} strokeWidth={2.1} className="filter-select-wrap__chevron" aria-hidden="true" />
              </label>
            </>
          )}

          <label
            className={`filter-select-wrap ${serverFilter !== 'all' ? 'filter-select-wrap--active' : ''}`}
            htmlFor="select-server-filter"
          >
            <Globe size={13} strokeWidth={2.1} className="filter-select-wrap__icon" aria-hidden="true" />
            <select
              id="select-server-filter"
              className="filter-select"
              value={serverFilter}
              onChange={(e) => onChangeServerFilter(e.target.value as ServerFilter)}
              aria-label={t(locale, 'serverLabel')}
            >
              {SERVER_FILTER_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {t(locale, SERVER_OPTION_KEYS[option])}
                </option>
              ))}
            </select>
            <ChevronDown size={13} strokeWidth={2.1} className="filter-select-wrap__chevron" aria-hidden="true" />
          </label>
        </div>

        {hasSecondaryFilters && (
          <motion.button
            id="btn-reset-filters-inline"
            type="button"
            className="filter-reset-btn"
            onClick={onResetFilters}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_SNAPPY}
          >
            <RotateCcw size={12} strokeWidth={2.2} />
            <span>{t(locale, 'emptyResetBtn')}</span>
          </motion.button>
        )}
      </div>
    </div>
  );
}
