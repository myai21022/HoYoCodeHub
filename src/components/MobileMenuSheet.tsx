import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  ChevronRight,
  DatabaseBackup,
  Globe,
  Home,
  Moon,
  Sun,
  Ticket,
  X,
} from 'lucide-react';
import { SHEET_BACKDROP_VARIANTS, SHEET_SURFACE_VARIANTS, SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import { getOverallApiStatus } from '../utils/apiStatus';
import { formatDateShort } from '../utils/date';
import type { AppPage, CodesDataset, Locale, Theme } from '../types';

interface MobileMenuSheetProps {
  open: boolean;
  page: AppPage;
  locale: Locale;
  theme: Theme;
  dataset: CodesDataset | null;
  onClose: () => void;
  onToggleTheme: () => void;
  onToggleLocale: () => void;
  onNavigatePage: (page: AppPage) => void;
  onOpenGuide: () => void;
  onOpenBackup: () => void;
}

export function MobileMenuSheet({
  open,
  page,
  locale,
  theme,
  dataset,
  onClose,
  onToggleTheme,
  onToggleLocale,
  onNavigatePage,
  onOpenGuide,
  onOpenBackup,
}: MobileMenuSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const overall = getOverallApiStatus(dataset);
  const statusText =
    overall === 'ok'
      ? t(locale, 'apiStatusOk')
      : overall === 'partial'
        ? t(locale, 'apiStatusPartial')
        : overall === 'seed'
          ? t(locale, 'apiStatusSeed')
          : t(locale, 'apiStatusUnavailable');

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
            id="sheet-mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-menu-title"
            className="sheet-dialog mobile-sheet"
            variants={SHEET_SURFACE_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <div className="sheet-grabber" aria-hidden="true" />
            <div className="sheet-header mobile-sheet__header">
              <div>
                <h2 id="mobile-menu-title" className="sheet-title">
                  {t(locale, 'mobileMenuTitle')}
                </h2>
                <p className="mobile-sheet__sync-meta">
                  <span className={`mobile-status-dot mobile-status-dot--${overall}`} aria-hidden="true" />
                  <span>{statusText}</span>
                  {dataset?.updatedAt && (
                    <span> · {t(locale, 'lastUpdated')} {formatDateShort(dataset.updatedAt, locale)}</span>
                  )}
                </p>
              </div>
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
                <button
                  id="mobile-menu-theme"
                  type="button"
                  className="ios-list-row"
                  onClick={onToggleTheme}
                >
                  <span className="ios-list-row__left">
                    <span className="ios-list-row__icon" aria-hidden="true">
                      {theme === 'light' ? <Sun size={16} /> : <Moon size={16} />}
                    </span>
                    <span className="ios-list-row__label">{t(locale, 'themeLabel')}</span>
                  </span>
                  <span className="ios-list-row__right">
                    <span className="ios-list-row__value">
                      {t(locale, theme === 'light' ? 'themeLight' : 'themeDark')}
                    </span>
                    <ChevronRight size={16} className="ios-list-row__chevron" />
                  </span>
                </button>

                <button
                  id="mobile-menu-locale"
                  type="button"
                  className="ios-list-row"
                  onClick={onToggleLocale}
                >
                  <span className="ios-list-row__left">
                    <span className="ios-list-row__icon" aria-hidden="true">
                      <Globe size={16} />
                    </span>
                    <span className="ios-list-row__label">{t(locale, 'languageLabel')}</span>
                  </span>
                  <span className="ios-list-row__right">
                    <span className="ios-list-row__value">{t(locale, 'languageCurrent')}</span>
                    <ChevronRight size={16} className="ios-list-row__chevron" />
                  </span>
                </button>
              </div>

              <div className="ios-list-group">
                <button
                  id="mobile-menu-page"
                  type="button"
                  className="ios-list-row"
                  onClick={() => {
                    onClose();
                    onNavigatePage(page === 'codes' ? 'home' : 'codes');
                  }}
                >
                  <span className="ios-list-row__left">
                    <span className="ios-list-row__icon" aria-hidden="true">
                      {page === 'codes' ? <Home size={16} /> : <Ticket size={16} />}
                    </span>
                    <span className="ios-list-row__label">
                      {t(locale, page === 'codes' ? 'goHomeLabel' : 'goCodesLabel')}
                    </span>
                  </span>
                  <ChevronRight size={16} className="ios-list-row__chevron" />
                </button>

                <button
                  id="mobile-menu-guide"
                  type="button"
                  className="ios-list-row"
                  onClick={() => {
                    onClose();
                    onOpenGuide();
                  }}
                >
                  <span className="ios-list-row__left">
                    <span className="ios-list-row__icon" aria-hidden="true">
                      <BookOpen size={16} />
                    </span>
                    <span className="ios-list-row__label">{t(locale, 'guideBtn')}</span>
                  </span>
                  <ChevronRight size={16} className="ios-list-row__chevron" />
                </button>

                <button
                  id="mobile-menu-backup"
                  type="button"
                  className="ios-list-row"
                  onClick={() => {
                    onClose();
                    onOpenBackup();
                  }}
                >
                  <span className="ios-list-row__left">
                    <span className="ios-list-row__icon" aria-hidden="true">
                      <DatabaseBackup size={16} />
                    </span>
                    <span className="ios-list-row__label">{t(locale, 'backupBtn')}</span>
                  </span>
                  <ChevronRight size={16} className="ios-list-row__chevron" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
