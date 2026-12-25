import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, Sparkles, X } from 'lucide-react';
import { SPRING_GENTLE, SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import type { DynamicIslandToast, Locale, PendingRedeemPrompt } from '../types';

interface DynamicIslandBarProps {
  locale: Locale;
  toast: DynamicIslandToast | null;
  prompt: PendingRedeemPrompt | null;
  onConfirmPrompt: (prompt: PendingRedeemPrompt) => void;
  onDismissPrompt: () => void;
}

/**
 * Apple Dynamic Island-inspired floating pill anchored at the bottom center.
 * Smoothly morphs between concise toast alerts and an interactive post-redeem prompt.
 */
export function DynamicIslandBar({
  locale,
  toast,
  prompt,
  onConfirmPrompt,
  onDismissPrompt,
}: DynamicIslandBarProps) {
  const activeMode = prompt ? 'prompt' : toast ? 'toast' : null;

  return (
    <div className="island-anchor" aria-live="polite" aria-atomic="true">
      <AnimatePresence mode="wait">
        {activeMode === 'prompt' && prompt && (
          <motion.div
            key={`prompt-${prompt.key}`}
            layout
            className="dynamic-island"
            initial={{ opacity: 0, y: 28, scale: 0.78 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 22, scale: 0.84 }}
            transition={SPRING_GENTLE}
          >
            <span className="dynamic-island__icon dynamic-island__icon--success">
              <Sparkles size={15} strokeWidth={2.2} />
            </span>
            <span className="dynamic-island__text">
              {prompt.kind === 'batch'
                ? t(locale, 'promptBatchCopied', { count: prompt.items.length })
                : t(locale, 'promptJustOpened', { code: prompt.code })}
            </span>
            <motion.button
              type="button"
              className="dynamic-island__btn"
              onClick={() => onConfirmPrompt(prompt)}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_SNAPPY}
            >
              {t(locale, prompt.kind === 'batch' ? 'promptBatchMarkBtn' : 'promptMarkBtn')}
            </motion.button>
            <button
              type="button"
              className="dynamic-island__dismiss"
              onClick={onDismissPrompt}
              aria-label={t(locale, 'promptDismissAria')}
            >
              <X size={13} />
            </button>
          </motion.div>
        )}

        {activeMode === 'toast' && toast && (
          <motion.div
            key={`toast-${toast.id}`}
            layout
            className="dynamic-island"
            initial={{ opacity: 0, y: 24, scale: 0.82 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.88 }}
            transition={SPRING_SNAPPY}
          >
            <span className={`dynamic-island__icon dynamic-island__icon--${toast.kind}`}>
              {toast.kind === 'success' && <CheckCircle2 size={15} strokeWidth={2.3} />}
              {toast.kind === 'warning' && <AlertCircle size={15} strokeWidth={2.3} />}
              {toast.kind === 'info' && <Info size={15} strokeWidth={2.3} />}
            </span>
            <span className="dynamic-island__text">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
