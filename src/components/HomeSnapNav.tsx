import { motion } from 'motion/react';
import { HOME_SLIDE_IDS } from '../config/home';
import { SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import type { Locale } from '../types';

interface HomeSnapNavProps {
  locale: Locale;
  activeSlide: number;
  onJumpToSlide: (slideIndex: number) => void;
}

export function HomeSnapNav({ locale, activeSlide, onJumpToSlide }: HomeSnapNavProps) {
  const labels = [
    t(locale, 'homeSlideNavHero'),
    t(locale, 'homeSlideNavAbout'),
    t(locale, 'homeSlideNavApi'),
    t(locale, 'homeSlideNavDisclaimer'),
  ];

  return (
    <nav className="home-snap-nav" aria-label="Home sections">
      {HOME_SLIDE_IDS.map((id, idx) => {
        const isActive = activeSlide === idx;
        return (
          <button
            key={id}
            id={`snap-dot-${idx}`}
            type="button"
            className={`home-snap-nav__item ${isActive ? 'home-snap-nav__item--active' : ''}`}
            onClick={() => onJumpToSlide(idx)}
            aria-label={labels[idx]}
            aria-current={isActive ? 'location' : undefined}
          >
            <span className="home-snap-nav__tooltip">{labels[idx]}</span>
            <span className="home-snap-nav__dot-track">
              {isActive && (
                <motion.span
                  layoutId="activeSnapDot"
                  className="home-snap-nav__dot-active"
                  transition={SPRING_SNAPPY}
                />
              )}
              {!isActive && <span className="home-snap-nav__dot" />}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
