import { AnimatePresence, motion } from 'motion/react';
import { SPRING_SNAPPY } from '../config/motion';

interface AnimatedNumberProps {
  value: number;
  className?: string;
}

/**
 * iOS Wallet / Stocks-style rolling numeric counter.
 * Each digit slides vertically when the value changes.
 */
export function AnimatedNumber({ value, className }: AnimatedNumberProps) {
  const digits = String(Math.max(0, value)).split('');
  return (
    <span className={className ? `animated-number ${className}` : 'animated-number'} aria-label={String(value)}>
      {digits.map((digit, pos) => (
        <span
          key={`${digits.length - pos}`}
          style={{
            display: 'inline-grid',
            overflow: 'hidden',
            height: '1.15em',
            placeItems: 'center',
          }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={digit}
              className="animated-number__digit"
              initial={{ y: '85%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={{ y: '-85%', opacity: 0 }}
              transition={SPRING_SNAPPY}
            >
              {digit}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}
