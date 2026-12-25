import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Copy, Download, Star, Trash2, Upload, X } from 'lucide-react';
import { GAME_ORDER, GAMES } from '../config/games';
import { SHEET_BACKDROP_VARIANTS, SHEET_SURFACE_VARIANTS, SPRING_SNAPPY } from '../config/motion';
import { t } from '../data/i18n';
import { DiscordIcon } from './ActiveQuestBanner';
import type { BackupPayload, GameId, Locale, RedeemedMap } from '../types';

interface BackupModalProps {
  open: boolean;
  locale: Locale;
  redeemed: RedeemedMap;
  completedQuestsCount: number;
  savedCollabsCount: number;
  onClose: () => void;
  onCreatePayload: () => BackupPayload;
  onImport: (
    jsonText: string,
    mode: 'merge' | 'replace'
  ) => { ok: boolean; count: number; questCount?: number; collabCount?: number };
  onClearGame: (gameId: GameId) => void;
  onClearAll: () => void;
  onNotify: (kind: 'success' | 'warning' | 'info', message: string) => void;
}

export function BackupModal({
  open,
  locale,
  redeemed,
  completedQuestsCount,
  savedCollabsCount,
  onClose,
  onCreatePayload,
  onImport,
  onClearGame,
  onClearAll,
  onNotify,
}: BackupModalProps) {
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [pasteText, setPasteText] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (!open && confirmClearAll) {
      setConfirmClearAll(false);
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

  const countByGame = (gameId: GameId) =>
    Object.keys(redeemed).filter((k) => k.startsWith(`${gameId}:`)).length;

  const totalCount = Object.keys(redeemed).length;

  const handleDownload = () => {
    const payload = onCreatePayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hoyocodehub-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify('success', t(locale, 'toastBackupExported'));
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(onCreatePayload(), null, 2));
      onNotify('success', t(locale, 'toastBackupCopied'));
    } catch {
      onNotify('warning', t(locale, 'toastCopyFailed'));
    }
  };

  const handleImportText = (raw: string) => {
    const res = onImport(raw, importMode);
    if (res.ok) {
      setPasteText('');
      const parts = [t(locale, 'toastBackupImported', { count: res.count })];
      if (res.questCount && res.questCount > 0) {
        parts.push(t(locale, 'backupQuestsCount', { count: res.questCount }));
      }
      if (res.collabCount && res.collabCount > 0) {
        parts.push(t(locale, 'backupCollabsCount', { count: res.collabCount }));
      }
      onNotify('success', parts.join(' · '));
    } else {
      onNotify('warning', t(locale, 'toastBackupError'));
    }
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleImportText(reader.result);
      }
    };
    reader.readAsText(file);
  };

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
            id="modal-backup"
            role="dialog"
            aria-modal="true"
            aria-labelledby="backup-modal-title"
            className="sheet-dialog"
            variants={SHEET_SURFACE_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <div className="sheet-grabber" aria-hidden="true" />
            <div className="sheet-header">
              <div>
                <h2 id="backup-modal-title" className="sheet-title">
                  {t(locale, 'backupTitle')}
                </h2>
                <p className="sheet-subtitle">{t(locale, 'backupSubtitle')}</p>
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
              <div className="sheet-section">
                <div className="sheet-section__head">
                  <span>{t(locale, 'backupSummaryTitle')}</span>
                  <span>{t(locale, 'backupTotalCount', { count: totalCount })}</span>
                </div>
                <div className="backup-game-rows">
                  {GAME_ORDER.map((gameId) => {
                    const count = countByGame(gameId);
                    return (
                      <div key={gameId} className="backup-game-row">
                        <span className="backup-game-row__name">
                          <img src={GAMES[gameId].image} alt="" />
                          <span>{GAMES[gameId].shortName[locale]}</span>
                        </span>
                        <span className="backup-game-row__right">
                          <span>{count}</span>
                          {count > 0 && (
                            <button
                              type="button"
                              className="sheet-btn sheet-btn--danger sheet-btn--tiny"
                              onClick={() => {
                                onClearGame(gameId);
                                onNotify('info', t(locale, 'toastCleared'));
                              }}
                            >
                              {t(locale, 'backupClearGame')}
                            </button>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="backup-quests-row">
                  <span className="backup-quests-row__name">
                    <span className="backup-quests-row__icon" aria-hidden="true">
                      <DiscordIcon size={14} />
                    </span>
                    <span>{t(locale, 'backupQuestsSummary')}</span>
                  </span>
                  <span className="backup-quests-row__count">
                    {t(locale, 'backupQuestsCount', { count: completedQuestsCount })}
                  </span>
                </div>
                <div className="backup-collabs-row">
                  <span className="backup-collabs-row__name">
                    <span className="backup-collabs-row__icon" aria-hidden="true">
                      <Star size={13} strokeWidth={2.3} fill="currentColor" />
                    </span>
                    <span>{t(locale, 'backupCollabsSummary')}</span>
                  </span>
                  <span className="backup-collabs-row__count">
                    {t(locale, 'backupCollabsCount', { count: savedCollabsCount })}
                  </span>
                </div>
              </div>

              <div className="sheet-section">
                <div className="sheet-section__head">
                  <span>{t(locale, 'backupExportSection')}</span>
                </div>
                <div className="btn-row">
                  <motion.button
                    type="button"
                    className="sheet-btn sheet-btn--primary"
                    onClick={handleDownload}
                    whileTap={{ scale: 0.96 }}
                  >
                    <Download size={15} />
                    <span>{t(locale, 'backupDownloadBtn')}</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    className="sheet-btn"
                    onClick={() => void handleCopyJson()}
                    whileTap={{ scale: 0.96 }}
                  >
                    <Copy size={15} />
                    <span>{t(locale, 'backupCopyBtn')}</span>
                  </motion.button>
                </div>
              </div>

              <div className="sheet-section">
                <div className="sheet-section__head">
                  <span>{t(locale, 'backupImportSection')}</span>
                </div>
                <div className="radio-group">
                  <label className="radio-option">
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'merge'}
                      onChange={() => setImportMode('merge')}
                    />
                    <span>{t(locale, 'backupImportModeMerge')}</span>
                  </label>
                  <label className="radio-option">
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                    />
                    <span>{t(locale, 'backupImportModeReplace')}</span>
                  </label>
                </div>
                <div className="btn-row">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      handleFileChange(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    className="sheet-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={15} />
                    <span>{t(locale, 'backupUploadFile')}</span>
                  </button>
                </div>
                <textarea
                  className="sheet-textarea"
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={t(locale, 'backupPastePlaceholder')}
                />
                {pasteText.trim() && (
                  <button
                    type="button"
                    className="sheet-btn sheet-btn--primary"
                    onClick={() => handleImportText(pasteText)}
                    style={{ alignSelf: 'flex-start' }}
                  >
                    {t(locale, 'backupImportPasteBtn')}
                  </button>
                )}
              </div>

              {totalCount > 0 && (
                <div className="sheet-section">
                  <div className="sheet-section__head">
                    <span>{t(locale, 'backupClearSection')}</span>
                  </div>
                  <button
                    type="button"
                    className="sheet-btn sheet-btn--danger"
                    style={{ alignSelf: 'flex-start' }}
                    onClick={() => {
                      if (!confirmClearAll) {
                        setConfirmClearAll(true);
                        return;
                      }
                      onClearAll();
                      setConfirmClearAll(false);
                      onNotify('info', t(locale, 'toastCleared'));
                    }}
                  >
                    <Trash2 size={15} />
                    <span>
                      {t(locale, confirmClearAll ? 'backupClearConfirm' : 'backupClearAll')}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
