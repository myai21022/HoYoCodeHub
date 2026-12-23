import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, DatabaseBackup, Globe, Moon, Sparkles, Sun } from 'lucide-react';
import { SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import { formatDateShort } from '../utils/date';
import type { Locale, Theme } from '../types';

interface HeaderProps {
  locale: Locale;
  theme: Theme;
  updatedAt: string | null;
  onToggleLocale: () => void;
  onToggleTheme: () => void;
  onOpenGuide: () => void;
  onOpenBackup: () => void;
}

export function Header({
  locale,
  theme,
  updatedAt,
  onToggleLocale,
  onToggleTheme,
  onOpenGuide,
  onOpenBackup,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="brand-group">
          <motion.div
            className="brand-mark"
            whileHover={{ rotate: 12, scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            transition={SPRING_SNAPPY}
            aria-hidden="true"
          >
            <Sparkles size={18} strokeWidth={2.2} />
          </motion.div>
          <div className="brand-text">
            <h1 className="brand-title">{t(locale, 'brandTitle')}</h1>
            <span className="brand-meta">
              {updatedAt
                ? `${t(locale, 'lastUpdated')} ${formatDateShort(updatedAt, locale)}`
                : t(locale, 'brandSubtitle')}
            </span>
          </div>
        </div>

        <div className="header-actions">
          <motion.button
            id="btn-open-guide"
            type="button"
            className="header-btn"
            onClick={onOpenGuide}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_SNAPPY}
            aria-label={t(locale, 'guideBtn')}
          >
            <BookOpen size={15} strokeWidth={2.1} />
            <span className="header-btn__label">{t(locale, 'guideBtn')}</span>
          </motion.button>

          <motion.button
            id="btn-open-backup"
            type="button"
            className="header-btn"
            onClick={onOpenBackup}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_SNAPPY}
            aria-label={t(locale, 'backupBtn')}
          >
            <DatabaseBackup size={15} strokeWidth={2.1} />
            <span className="header-btn__label">{t(locale, 'backupBtn')}</span>
          </motion.button>

          <motion.button
            id="btn-toggle-locale"
            type="button"
            className="header-btn"
            onClick={onToggleLocale}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_SNAPPY}
            aria-label={t(locale, 'langToggleAria')}
          >
            <Globe size={15} strokeWidth={2.1} />
            <span>{t(locale, 'langToggle')}</span>
          </motion.button>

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
      </div>
    </header>
  );
}
