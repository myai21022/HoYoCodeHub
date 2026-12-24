import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import type { CSSProperties } from 'react';
import type { MotionValue } from 'motion/react';
import { GAME_ORDER, GAMES } from '../config/games';
import { SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import type { GameFilter, GameId, Locale } from '../types';

interface AmbientIconConfig {
  id: GameId;
  className: string;
  size: number;
  blur: number;
  rotate: number;
  depth: number;
  duration: number;
  delay: number;
}

const AMBIENT_ICONS: AmbientIconConfig[] = [
  { id: 'genshin', className: 'hero-ambient__pos--tl', size: 80, blur: 7, rotate: -11, depth: 1.0, duration: 14, delay: -2 },
  { id: 'hsr', className: 'hero-ambient__pos--ml', size: 64, blur: 8, rotate: 9, depth: -0.75, duration: 16, delay: -6 },
  { id: 'zzz', className: 'hero-ambient__pos--bl', size: 72, blur: 9, rotate: -8, depth: 0.7, duration: 13, delay: -4 },
  { id: 'petit-planet', className: 'hero-ambient__pos--tr', size: 84, blur: 8, rotate: 12, depth: -0.9, duration: 15, delay: -1 },
  { id: 'hi3', className: 'hero-ambient__pos--mr', size: 64, blur: 9, rotate: -10, depth: 0.85, duration: 17, delay: -8 },
  { id: 'tot', className: 'hero-ambient__pos--br', size: 74, blur: 7, rotate: 8, depth: -0.65, duration: 12.5, delay: -3 },
  { id: 'hna', className: 'hero-ambient__pos--tc', size: 54, blur: 10, rotate: -6, depth: 0.5, duration: 16.5, delay: -5 },
];

interface AmbientIconItemProps {
  config: AmbientIconConfig;
  springX: MotionValue<number>;
  springY: MotionValue<number>;
}

function AmbientIconItem({ config, springX, springY }: AmbientIconItemProps) {
  const x = useTransform(springX, (v) => v * config.depth);
  const y = useTransform(springY, (v) => v * config.depth);

  const floatStyle = {
    width: `${config.size}px`,
    height: `${config.size}px`,
    filter: `blur(${config.blur}px)`,
    animationDuration: `${config.duration}s`,
    animationDelay: `${config.delay}s`,
    '--ambient-rot': `${config.rotate}deg`,
  } as CSSProperties;

  return (
    <motion.div className={`hero-ambient__item ${config.className}`} style={{ x, y }}>
      <div className="hero-ambient__float" style={floatStyle}>
        <img src={GAMES[config.id].image} alt="" className="hero-ambient__img" draggable={false} />
      </div>
    </motion.div>
  );
}

export function HeroAmbientIcons() {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 110, damping: 24, mass: 0.7 });
  const springY = useSpring(rawY, { stiffness: 110, damping: 24, mass: 0.7 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    const handlePointerMove = (e: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const nx = (e.clientX / w - 0.5) * 2;
      const ny = (e.clientY / h - 0.5) * 2;
      rawX.set(nx * 8);
      rawY.set(ny * 8);
    };

    const handlePointerLeave = () => {
      rawX.set(0);
      rawY.set(0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', handlePointerLeave);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [rawX, rawY]);

  return (
    <div className="hero-ambient" aria-hidden="true">
      {AMBIENT_ICONS.map((cfg) => (
        <AmbientIconItem key={cfg.id} config={cfg} springX={springX} springY={springY} />
      ))}
    </div>
  );
}

export interface HeroIconMarqueeProps {
  locale: Locale;
  activeTotals: Record<GameFilter, number>;
  unclaimedCounts: Record<GameFilter, number>;
  onSelectGameCodes: (game: GameFilter) => void;
}

const MARQUEE_HALF: GameId[] = [...GAME_ORDER, ...GAME_ORDER];

export function HeroIconMarquee({
  locale,
  activeTotals,
  unclaimedCounts,
  onSelectGameCodes,
}: HeroIconMarqueeProps) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const renderGroup = (groupIdx: number) => (
    <div
      key={groupIdx}
      className={`hero-marquee__group ${groupIdx === 1 ? 'hero-marquee__group--dup' : ''}`}
      aria-hidden={groupIdx === 1 ? true : undefined}
    >
      {MARQUEE_HALF.map((gameId, idx) => {
        const game = GAMES[gameId];
        const isDuplicate = groupIdx === 1 || idx >= GAME_ORDER.length;
        const slotKey = `${groupIdx}-${idx}-${gameId}`;
        const activeCount = activeTotals[gameId] ?? 0;
        const unclaimedCount = unclaimedCounts[gameId] ?? 0;
        const isComingSoon = Boolean(game.comingSoon && activeCount === 0);
        const badgeText = isComingSoon
          ? t(locale, 'comingSoonShort')
          : t(
              locale,
              unclaimedCount < activeCount ? 'homeCardUnclaimedCount' : 'homeCardActiveCount',
              { count: unclaimedCount < activeCount ? unclaimedCount : activeCount }
            );
        const tooltipLabel = `${game.shortName[locale]} · ${badgeText}`;
        const isActive = hoveredKey === slotKey;
        const waveClass = idx % 2 === 0 ? 'hero-marquee__wave--even' : 'hero-marquee__wave--odd';

        return (
          <div
            key={slotKey}
            className={`hero-marquee__slot ${isDuplicate ? 'hero-marquee__slot--dup' : ''}`}
          >
            <div className={`hero-marquee__wave ${waveClass}`}>
              <div
                className={`hero-marquee__item ${isActive ? 'hero-marquee__item--active' : ''}`}
                data-card-game={gameId}
                onMouseEnter={() => setHoveredKey(slotKey)}
                onMouseLeave={() => setHoveredKey((prev) => (prev === slotKey ? null : prev))}
                onFocus={() => setHoveredKey(slotKey)}
                onBlur={() => setHoveredKey((prev) => (prev === slotKey ? null : prev))}
              >
                <div className="hero-marquee__tooltip" role="tooltip" aria-hidden={!isActive}>
                  <span>{tooltipLabel}</span>
                </div>
                <motion.button
                  type="button"
                  className="hero-marquee__btn"
                  data-card-game={gameId}
                  onClick={() => onSelectGameCodes(gameId)}
                  aria-label={`${game.name[locale]} · ${badgeText}`}
                  aria-hidden={isDuplicate ? true : undefined}
                  tabIndex={isDuplicate ? -1 : 0}
                  whileHover={{ scale: 1.18, y: -6 }}
                  whileFocus={{ scale: 1.18, y: -6 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                >
                  <img
                    src={game.image}
                    alt=""
                    className="hero-marquee__img"
                    draggable={false}
                  />
                </motion.button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="hero-marquee">
      <div className="hero-marquee__track">
        {renderGroup(0)}
        {renderGroup(1)}
      </div>
    </div>
  );
}
