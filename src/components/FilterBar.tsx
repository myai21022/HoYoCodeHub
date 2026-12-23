import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, EyeOff, Search, Sparkles, X } from 'lucide-react';
import type { RefObject } from 'react';
import { SPRING_SNAPPY } from '../config/motion';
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
  searchInputRef: RefObject<HTMLInputElement | null>;
  onChangeStatusTab: (next: CodeStatus) => void;
  onChangeSearch: (value: string) => void;
  onToggleHideRedeemed: () => void;
  onTogglePremiumOnly: () => void;
  onCopyAllUnclaimed: () => void;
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
  searchInputRef,
  onChangeStatusTab,
  onChangeSearch,
  onToggleHideRedeemed,
  onTogglePremiumOnly,
  onCopyAllUnclaimed,
}: FilterBarProps) {
  return (
    <div className="filter-bar">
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
          <span>{t(locale, 'tabActive')}</span>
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
          <span>{t(locale, 'tabExpired')}</span>
          <span className="segment-btn__count">{expiredCount}</span>
        </button>
      </div>

      {/* Search + Quick Filters */}
      <div className="filter-controls">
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
