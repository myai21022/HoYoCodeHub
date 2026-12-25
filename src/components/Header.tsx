import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  DatabaseBackup,
  Moon,
  MoreHorizontal,
  Search,
  Sparkles,
  Sun,
} from 'lucide-react';
import { SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import { formatDateShort } from '../utils/date';
import { LanguagePopover } from './LanguagePopover';
import type { AppPage, Locale, LocaleMode, Theme } from '../types';

interface HeaderProps {
  page: AppPage;
  locale: Locale;
  localeMode: LocaleMode;
  detectedCountry: string | null;
  theme: Theme;
  updatedAt: string | null;
  activeQuestsCount: number;
  activeCollabsCount: number;
  mobileSearchActive: boolean;
  onNavigatePage: (page: AppPage) => void;
  onSelectLocale: (next: Locale) => void;
  onSelectAutoLocale: () => void;
  onToggleTheme: () => void;
  onOpenGuide: () => void;
  onOpenBackup: () => void;
  onToggleMobileSearch: () => void;
  onOpenMobileMenu: () => void;
}

export function Header({
  page,
  locale,
  localeMode,
  detectedCountry,
  theme,
  updatedAt,
  activeQuestsCount,
  activeCollabsCount,
  mobileSearchActive,
  onNavigatePage,
  onSelectLocale,
  onSelectAutoLocale,
  onToggleTheme,
  onOpenGuide,
  onOpenBackup,
  onToggleMobileSearch,
  onOpenMobileMenu,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <button
          id="brand-home-link"
          type="button"
          className="brand-group brand-group--interactive"
          onClick={() => onNavigatePage('home')}
          aria-label={t(locale, 'navHome')}
        >
          <motion.span
            className="brand-mark"
            whileHover={{ rotate: 12, scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            transition={SPRING_SNAPPY}
            aria-hidden="true"
          >
            <Sparkles size={18} strokeWidth={2.2} />
          </motion.span>
          <span className="brand-text">
            <span className="brand-title">{t(locale, 'brandTitle')}</span>
            <span className="brand-meta">
              {updatedAt
                ? `${t(locale, 'lastUpdated')} ${formatDateShort(updatedAt, locale)}`
                : t(locale, 'brandSubtitle')}
            </span>
          </span>
        </button>

        {/* Centered Apple-style Route Pill (Desktop & Tablet) */}
        <nav className="header-nav" aria-label="Primary navigation">
          <button
            id="nav-home"
            type="button"
            className={`header-nav__btn ${page === 'home' ? 'header-nav__btn--active' : ''}`}
            aria-current={page === 'home' ? 'page' : undefined}
            onClick={() => onNavigatePage('home')}
          >
            {page === 'home' && (
              <motion.span
                layoutId="navRoutePill"
                className="header-nav__pill"
                transition={SPRING_SNAPPY}
              />
            )}
            <span>{t(locale, 'navHome')}</span>
          </button>

          <button
            id="nav-codes"
            type="button"
            className={`header-nav__btn ${page === 'codes' ? 'header-nav__btn--active' : ''}`}
            aria-current={page === 'codes' ? 'page' : undefined}
            onClick={() => onNavigatePage('codes')}
          >
            {page === 'codes' && (
              <motion.span
                layoutId="navRoutePill"
                className="header-nav__pill"
                transition={SPRING_SNAPPY}
              />
            )}
            <span>{t(locale, 'navCodes')}</span>
          </button>

          <button
            id="nav-quests"
            type="button"
            className={`header-nav__btn ${page === 'quests' ? 'header-nav__btn--active' : ''}`}
            aria-current={page === 'quests' ? 'page' : undefined}
            onClick={() => onNavigatePage('quests')}
          >
            {page === 'quests' && (
              <motion.span
                layoutId="navRoutePill"
                className="header-nav__pill"
                transition={SPRING_SNAPPY}
              />
            )}
            <span>{t(locale, 'navQuestsShort')}</span>
            {activeQuestsCount > 0 && (
              <span className="header-nav__badge">{activeQuestsCount}</span>
            )}
          </button>

          <button
            id="nav-collabs"
            type="button"
            className={`header-nav__btn ${page === 'collabs' ? 'header-nav__btn--active' : ''}`}
            aria-current={page === 'collabs' ? 'page' : undefined}
            onClick={() => onNavigatePage('collabs')}
          >
            {page === 'collabs' && (
              <motion.span
                layoutId="navRoutePill"
                className="header-nav__pill"
                transition={SPRING_SNAPPY}
              />
            )}
            <span>{t(locale, 'navCollabs')}</span>
            {activeCollabsCount > 0 && (
              <span className="header-nav__badge header-nav__badge--collabs">
                {activeCollabsCount}
              </span>
            )}
          </button>
        </nav>

        {/* Desktop & Tablet Actions */}
        <div className="header-actions header-actions--desktop">
          <motion.button
            id="btn-open-guide"
            type="button"
            className="header-btn header-btn--icon-desktop"
            onClick={onOpenGuide}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_SNAPPY}
            aria-label={t(locale, 'guideBtn')}
            title={t(locale, 'guideBtn')}
          >
            <BookOpen size={15} strokeWidth={2.1} />
            <span className="header-btn__label">{t(locale, 'guideBtn')}</span>
          </motion.button>

          <motion.button
            id="btn-open-backup"
            type="button"
            className="header-btn header-btn--icon-desktop"
            onClick={onOpenBackup}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_SNAPPY}
            aria-label={t(locale, 'backupBtn')}
            title={t(locale, 'backupBtn')}
          >
            <DatabaseBackup size={15} strokeWidth={2.1} />
            <span className="header-btn__label">{t(locale, 'backupBtn')}</span>
          </motion.button>

          <LanguagePopover
            locale={locale}
            localeMode={localeMode}
            detectedCountry={detectedCountry}
            onSelectLocale={onSelectLocale}
            onSelectAutoLocale={onSelectAutoLocale}
          />

          <motion.button
            id="btn-toggle-theme"
            type="button"
            className="header-btn header-btn--icon"
            onClick={onToggleTheme}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            aria-label={t(locale, theme === 'light' ? 'themeToDarkAria' : 'themeToLightAria')}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                transition={SPRING_SNAPPY}
                style={{ display: 'grid', placeItems: 'center' }}
              >
                {theme === 'light' ? <Moon size={16} strokeWidth={2.1} /> : <Sun size={16} strokeWidth={2.1} />}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Minimalist Mobile Actions (Search + More Menu) */}
        <div className="header-actions header-actions--mobile">
          <motion.button
            id="btn-mobile-search"
            type="button"
            className={`header-btn header-btn--icon ${mobileSearchActive ? 'header-btn--active' : ''}`}
            onClick={onToggleMobileSearch}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            aria-label={t(locale, 'mobileSearchAria')}
            aria-expanded={mobileSearchActive}
          >
            <Search size={16} strokeWidth={2.2} />
          </motion.button>

          <motion.button
            id="btn-mobile-menu"
            type="button"
            className="header-btn header-btn--icon"
            onClick={onOpenMobileMenu}
            whileTap={{ scale: 0.92 }}
            transition={SPRING_SNAPPY}
            aria-label={t(locale, 'mobileMenuAria')}
          >
            <MoreHorizontal size={18} strokeWidth={2.2} />
          </motion.button>
        </div>
      </div>
    </header>
  );
}
