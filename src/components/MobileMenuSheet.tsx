import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  DatabaseBackup,
  Globe,
  Home,
  LocateFixed,
  Moon,
  Sparkles,
  Sun,
  Ticket,
  X,
} from 'lucide-react';
import { LOCALE_META, LOCALE_ORDER, mapCountryToLocale } from '../config/locales';
import { EASE_APPLE, SHEET_BACKDROP_VARIANTS, SHEET_SURFACE_VARIANTS, SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import { getOverallApiStatus } from '../utils/apiStatus';
import { formatDateShort } from '../utils/date';
import { DiscordIcon } from './ActiveQuestBanner';
import type { AppPage, CodesDataset, Locale, LocaleMode, Theme } from '../types';

interface MobileMenuSheetProps {
  open: boolean;
  page: AppPage;
  locale: Locale;
  localeMode: LocaleMode;
  detectedCountry: string | null;
  theme: Theme;
  dataset: CodesDataset | null;
  activeQuestsCount: number;
  activeCollabsCount: number;
  onClose: () => void;
  onToggleTheme: () => void;
  onSelectLocale: (next: Locale) => void;
  onSelectAutoLocale: () => void;
  onNavigatePage: (page: AppPage) => void;
  onOpenGuide: () => void;
  onOpenBackup: () => void;
}

export function MobileMenuSheet({
  open,
  page,
  locale,
  localeMode,
  detectedCountry,
  theme,
  dataset,
  activeQuestsCount,
  activeCollabsCount,
  onClose,
  onToggleTheme,
  onSelectLocale,
  onSelectAutoLocale,
  onNavigatePage,
  onOpenGuide,
  onOpenBackup,
}: MobileMenuSheetProps) {
  const [view, setView] = useState<'main' | 'language'>('main');
  const [prevOpen, setPrevOpen] = useState(open);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (!open) {
      setView('main');
    }
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (view === 'language') {
          setView('main');
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, view, onClose]);

  const overall = getOverallApiStatus(dataset);
  const statusText =
    overall === 'ok'
      ? t(locale, 'apiStatusOk')
      : overall === 'partial'
        ? t(locale, 'apiStatusPartial')
        : overall === 'seed'
          ? t(locale, 'apiStatusSeed')
          : t(locale, 'apiStatusUnavailable');

  const autoHint = detectedCountry
    ? `${t(locale, 'langAutoHint', { country: detectedCountry })} · ${LOCALE_META[mapCountryToLocale(detectedCountry)].shortBadge}`
    : t(locale, 'langAutoFallbackHint');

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
              {view === 'main' ? (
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
              ) : (
                <div className="mobile-sheet__header-left">
                  <motion.button
                    id="mobile-menu-back"
                    type="button"
                    className="mobile-sheet__back"
                    onClick={() => setView('main')}
                    whileTap={{ scale: 0.9 }}
                    transition={SPRING_SNAPPY}
                    aria-label={t(locale, 'langBackAria')}
                  >
                    <ChevronLeft size={18} strokeWidth={2.2} />
                  </motion.button>
                  <h2 id="mobile-menu-title" className="sheet-title">
                    {t(locale, 'langPickerTitle')}
                  </h2>
                </div>
              )}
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
              <AnimatePresence mode="wait" initial={false}>
                {view === 'main' ? (
                  <motion.div
                    key="mobile-view-main"
                    className="mobile-sheet__panel"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.2, ease: EASE_APPLE }}
                  >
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
                        onClick={() => setView('language')}
                      >
                        <span className="ios-list-row__left">
                          <span className="ios-list-row__icon" aria-hidden="true">
                            <Globe size={16} />
                          </span>
                          <span className="ios-list-row__label">{t(locale, 'languageLabel')}</span>
                        </span>
                        <span className="ios-list-row__right">
                          {localeMode === 'auto' && (
                            <span className="ios-badge-auto">{t(locale, 'langAutoBadge')}</span>
                          )}
                          <span className="ios-list-row__value">{LOCALE_META[locale].shortBadge}</span>
                          <ChevronRight size={16} className="ios-list-row__chevron" />
                        </span>
                      </button>
                    </div>

                    <div className="ios-list-group">
                      <button
                        id="mobile-menu-page-home"
                        type="button"
                        aria-current={page === 'home' ? 'page' : undefined}
                        className={`ios-list-row ${page === 'home' ? 'ios-list-row--selected' : ''}`}
                        onClick={() => {
                          onClose();
                          onNavigatePage('home');
                        }}
                      >
                        <span className="ios-list-row__left">
                          <span className="ios-list-row__icon" aria-hidden="true">
                            <Home size={16} />
                          </span>
                          <span className="ios-list-row__label">{t(locale, 'goHomeLabel')}</span>
                        </span>
                        <span className="ios-list-row__right">
                          {page === 'home' ? (
                            <Check size={16} strokeWidth={2.5} className="ios-list-row__check" />
                          ) : (
                            <ChevronRight size={16} className="ios-list-row__chevron" />
                          )}
                        </span>
                      </button>

                      <button
                        id="mobile-menu-page-codes"
                        type="button"
                        aria-current={page === 'codes' ? 'page' : undefined}
                        className={`ios-list-row ${page === 'codes' ? 'ios-list-row--selected' : ''}`}
                        onClick={() => {
                          onClose();
                          onNavigatePage('codes');
                        }}
                      >
                        <span className="ios-list-row__left">
                          <span className="ios-list-row__icon" aria-hidden="true">
                            <Ticket size={16} />
                          </span>
                          <span className="ios-list-row__label">{t(locale, 'goCodesLabel')}</span>
                        </span>
                        <span className="ios-list-row__right">
                          {page === 'codes' ? (
                            <Check size={16} strokeWidth={2.5} className="ios-list-row__check" />
                          ) : (
                            <ChevronRight size={16} className="ios-list-row__chevron" />
                          )}
                        </span>
                      </button>

                      <button
                        id="mobile-menu-page-quests"
                        type="button"
                        aria-current={page === 'quests' ? 'page' : undefined}
                        className={`ios-list-row ${page === 'quests' ? 'ios-list-row--selected' : ''}`}
                        onClick={() => {
                          onClose();
                          onNavigatePage('quests');
                        }}
                      >
                        <span className="ios-list-row__left">
                          <span className="ios-list-row__icon ios-list-row__icon--discord" aria-hidden="true">
                            <DiscordIcon size={16} />
                          </span>
                          <span className="ios-list-row__label">{t(locale, 'goQuestsLabel')}</span>
                        </span>
                        <span className="ios-list-row__right">
                          {activeQuestsCount > 0 && (
                            <span className="ios-badge-discord">{activeQuestsCount}</span>
                          )}
                          {page === 'quests' ? (
                            <Check size={16} strokeWidth={2.5} className="ios-list-row__check" />
                          ) : (
                            <ChevronRight size={16} className="ios-list-row__chevron" />
                          )}
                        </span>
                      </button>

                      <button
                        id="mobile-menu-page-collabs"
                        type="button"
                        aria-current={page === 'collabs' ? 'page' : undefined}
                        className={`ios-list-row ${page === 'collabs' ? 'ios-list-row--selected' : ''}`}
                        onClick={() => {
                          onClose();
                          onNavigatePage('collabs');
                        }}
                      >
                        <span className="ios-list-row__left">
                          <span className="ios-list-row__icon ios-list-row__icon--collabs" aria-hidden="true">
                            <Sparkles size={16} />
                          </span>
                          <span className="ios-list-row__label">{t(locale, 'goCollabsLabel')}</span>
                        </span>
                        <span className="ios-list-row__right">
                          {activeCollabsCount > 0 && (
                            <span className="ios-badge-collabs">{activeCollabsCount}</span>
                          )}
                          {page === 'collabs' ? (
                            <Check size={16} strokeWidth={2.5} className="ios-list-row__check" />
                          ) : (
                            <ChevronRight size={16} className="ios-list-row__chevron" />
                          )}
                        </span>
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
                  </motion.div>
                ) : (
                  <motion.div
                    key="mobile-view-language"
                    className="mobile-sheet__panel"
                    role="menu"
                    aria-label={t(locale, 'langPickerTitle')}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ duration: 0.2, ease: EASE_APPLE }}
                  >
                    <div className="ios-list-group">
                      <button
                        id="mobile-locale-auto"
                        type="button"
                        role="menuitemradio"
                        aria-checked={localeMode === 'auto'}
                        className={`ios-list-row ios-list-row--locale ${
                          localeMode === 'auto' ? 'ios-list-row--selected' : ''
                        }`}
                        onClick={() => {
                          onSelectAutoLocale();
                          onClose();
                        }}
                      >
                        <span className="ios-list-row__left">
                          <span className="ios-list-row__icon" aria-hidden="true">
                            <LocateFixed size={16} strokeWidth={2.1} />
                          </span>
                          <span className="ios-list-row__meta">
                            <span className="ios-list-row__label">{t(locale, 'langAutoOption')}</span>
                            <span className="ios-list-row__sub">{autoHint}</span>
                          </span>
                        </span>
                        <span className="ios-list-row__check" aria-hidden="true">
                          {localeMode === 'auto' && <Check size={16} strokeWidth={2.5} />}
                        </span>
                      </button>
                    </div>

                    <div className="ios-list-group">
                      {LOCALE_ORDER.map((code) => {
                        const meta = LOCALE_META[code];
                        const isSelected = localeMode === 'manual' && locale === code;
                        return (
                          <button
                            key={code}
                            id={`mobile-locale-${code}`}
                            type="button"
                            role="menuitemradio"
                            aria-checked={isSelected}
                            className={`ios-list-row ios-list-row--locale ${
                              isSelected ? 'ios-list-row--selected' : ''
                            }`}
                            onClick={() => {
                              onSelectLocale(code);
                              onClose();
                            }}
                          >
                            <span className="ios-list-row__meta">
                              <span className="ios-list-row__label">{meta.nativeName}</span>
                              <span className="ios-list-row__sub">{meta.subLabel}</span>
                            </span>
                            <span className="ios-list-row__check" aria-hidden="true">
                              {isSelected && <Check size={16} strokeWidth={2.5} />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

