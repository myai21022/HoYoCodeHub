import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Globe, LocateFixed } from 'lucide-react';
import { LOCALE_META, LOCALE_ORDER, mapCountryToLocale } from '../config/locales';
import { SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import type { Locale, LocaleMode } from '../types';

interface LanguagePopoverProps {
  locale: Locale;
  localeMode: LocaleMode;
  detectedCountry: string | null;
  onSelectLocale: (next: Locale) => void;
  onSelectAutoLocale: () => void;
}

export function LanguagePopover({
  locale,
  localeMode,
  detectedCountry,
  onSelectLocale,
  onSelectAutoLocale,
}: LanguagePopoverProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const autoHint = detectedCountry
    ? `${t(locale, 'langAutoHint', { country: detectedCountry })} · ${LOCALE_META[mapCountryToLocale(detectedCountry)].shortBadge}`
    : t(locale, 'langAutoFallbackHint');

  return (
    <div ref={containerRef} className="lang-picker">
      <motion.button
        ref={triggerRef}
        id="btn-locale-picker"
        type="button"
        className={`header-btn lang-picker__trigger ${open ? 'header-btn--active' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.95 }}
        transition={SPRING_SNAPPY}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t(locale, 'langSelectAria')}
      >
        <Globe size={15} strokeWidth={2.1} aria-hidden="true" />
        <span className="lang-picker__badge">{LOCALE_META[locale].shortBadge}</span>
        <motion.span
          className="lang-picker__chevron"
          animate={{ rotate: open ? 180 : 0 }}
          transition={SPRING_SNAPPY}
          aria-hidden="true"
        >
          <ChevronDown size={13} strokeWidth={2.2} />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="lang-popover"
            role="menu"
            aria-label={t(locale, 'langPickerTitle')}
            style={{ transformOrigin: 'top right' }}
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={SPRING_SNAPPY}
          >
            <button
              id="locale-option-auto"
              type="button"
              role="menuitemradio"
              aria-checked={localeMode === 'auto'}
              className={`lang-popover__item lang-popover__item--auto ${
                localeMode === 'auto' ? 'lang-popover__item--active' : ''
              }`}
              onClick={() => {
                setOpen(false);
                onSelectAutoLocale();
              }}
            >
              <span className="lang-popover__auto-icon" aria-hidden="true">
                <LocateFixed size={14} strokeWidth={2.1} />
              </span>
              <span className="lang-popover__item-main">
                <span className="lang-popover__item-title">{t(locale, 'langAutoOption')}</span>
                <span className="lang-popover__item-sub">{autoHint}</span>
              </span>
              <span className="lang-popover__check" aria-hidden="true">
                {localeMode === 'auto' && <Check size={14} strokeWidth={2.5} />}
              </span>
            </button>

            <div className="lang-popover__divider" role="separator" />

            {LOCALE_ORDER.map((code) => {
              const meta = LOCALE_META[code];
              const isSelected = localeMode === 'manual' && locale === code;
              return (
                <button
                  key={code}
                  id={`locale-option-${code}`}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  className={`lang-popover__item ${isSelected ? 'lang-popover__item--active' : ''}`}
                  onClick={() => {
                    setOpen(false);
                    onSelectLocale(code);
                  }}
                >
                  <span className="lang-popover__item-main">
                    <span className="lang-popover__item-title">{meta.nativeName}</span>
                    <span className="lang-popover__item-sub">{meta.subLabel}</span>
                  </span>
                  <span className="lang-popover__check" aria-hidden="true">
                    {isSelected && <Check size={14} strokeWidth={2.5} />}
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
