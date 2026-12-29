import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import { GAME_ORDER, GAMES } from '../config/games';
import { GAME_GUIDE_STEPS } from '../config/gameGuides';
import { EASE_APPLE, SHEET_BACKDROP_VARIANTS, SHEET_SURFACE_VARIANTS, SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import type { GameId, Locale } from '../types';

interface GuideModalProps {
  open: boolean;
  locale: Locale;
  initialGame: GameId;
  onClose: () => void;
}

export function GuideModal({ open, locale, initialGame, onClose }: GuideModalProps) {
  const [activeGame, setActiveGame] = useState<GameId>(initialGame);
  const [prevOpen, setPrevOpen] = useState(open);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setActiveGame(initialGame);
    }
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const game = GAMES[activeGame];
  const steps = GAME_GUIDE_STEPS[activeGame][locale];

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
            id="modal-guide"
            role="dialog"
            aria-modal="true"
            aria-labelledby="guide-modal-title"
            className="sheet-dialog"
            variants={SHEET_SURFACE_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <div className="sheet-grabber" aria-hidden="true" />
            <div className="sheet-header">
              <div>
                <h2 id="guide-modal-title" className="sheet-title">
                  {t(locale, 'guideTitle')}
                </h2>
                <p className="sheet-subtitle">{t(locale, 'guideSubtitle')}</p>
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

            <div className="sheet-body">
              <div className="guide-tabs" role="tablist">
                {GAME_ORDER.map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={activeGame === id}
                    className={`guide-tab ${activeGame === id ? 'guide-tab--active' : ''}`}
                    onClick={() => setActiveGame(id)}
                  >
                    <img src={GAMES[id].image} alt="" />
                    <span>{GAMES[id].shortName[locale]}</span>
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeGame}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2, ease: EASE_APPLE }}
                  style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                >
                  {steps.web.length > 0 && (
                    <div className="guide-card">
                      <h4>{t(locale, 'guideWebHeading')}</h4>
                      <ol>
                        {steps.web.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {steps.inGame.length > 0 && (
                    <div className="guide-card">
                      <h4>{t(locale, 'guideInGameHeading')}</h4>
                      <ol>
                        {steps.inGame.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}

                  <a
                    href={game.portalUrl(locale)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sheet-btn sheet-btn--primary"
                    style={{ alignSelf: 'flex-start', textDecoration: 'none' }}
                  >
                    <span>
                      {t(
                        locale,
                        game.redeemMode === 'in-game' || game.comingSoon
                          ? 'guideOpenOfficialSite'
                          : 'guideOpenPortal',
                        { game: game.shortName[locale] }
                      )}
                    </span>
                    <ArrowUpRight size={15} />
                  </a>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
