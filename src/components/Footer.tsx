import { ArrowUpRight, Sparkles } from 'lucide-react';
import { GAME_ORDER, GAMES } from '../config/games';
import { t } from '../data/i18n';
import { getOverallApiStatus } from '../utils/apiStatus';
import { formatDateShort } from '../utils/date';
import type { CodesDataset, GameFilter, Locale } from '../types';

const CURRENT_YEAR = new Date().getFullYear();

interface FooterProps {
  locale: Locale;
  dataset: CodesDataset | null;
  onNavigateHome: (sectionId?: string) => void;
  onSelectGameCodes: (game: GameFilter) => void;
  onOpenQuests: () => void;
  onOpenCollabs: () => void;
  onOpenGuide: () => void;
  onOpenBackup: () => void;
}

export function Footer({
  locale,
  dataset,
  onNavigateHome,
  onSelectGameCodes,
  onOpenQuests,
  onOpenCollabs,
  onOpenGuide,
  onOpenBackup,
}: FooterProps) {
  const overall = getOverallApiStatus(dataset);
  const year = CURRENT_YEAR;

  const statusText =
    overall === 'ok'
      ? t(locale, 'apiStatusOk')
      : overall === 'partial'
        ? t(locale, 'apiStatusPartial')
        : overall === 'seed'
          ? t(locale, 'apiStatusSeed')
          : t(locale, 'apiStatusUnavailable');

  return (
    <footer id="site-footer" className="site-footer">
      <div className="container">
        <div className="footer-grid">
          {/* Column 1: Brand & Sync Status */}
          <div className="footer-brand-col">
            <button
              type="button"
              className="footer-brand"
              onClick={() => onNavigateHome()}
            >
              <span className="brand-mark brand-mark--sm" aria-hidden="true">
                <Sparkles size={15} strokeWidth={2.2} />
              </span>
              <span className="footer-brand__title">{t(locale, 'brandTitle')}</span>
            </button>
            <p className="footer-brand__desc">{t(locale, 'brandSubtitle')}</p>
            <button
              type="button"
              className={`footer-status-pill footer-status-pill--${overall}`}
              onClick={() => onNavigateHome('home-api')}
            >
              <span className="status-dot" aria-hidden="true" />
              <span>
                {t(locale, 'footerSyncStatusLabel')}: {statusText}
              </span>
            </button>
            {dataset?.updatedAt && (
              <span className="footer-sync-time">
                {t(locale, 'lastUpdated')} {formatDateShort(dataset.updatedAt, locale)}
              </span>
            )}
          </div>

          {/* Column 2: Games Directory */}
          <div className="footer-col">
            <h3 className="footer-col__title">{t(locale, 'footerColGames')}</h3>
            <ul className="footer-links">
              <li>
                <button
                  type="button"
                  className="footer-link"
                  onClick={() => onSelectGameCodes('all')}
                >
                  {t(locale, 'footerAllGames')}
                </button>
              </li>
              {GAME_ORDER.map((gameId) => (
                <li key={gameId}>
                  <button
                    type="button"
                    className="footer-link"
                    onClick={() => onSelectGameCodes(gameId)}
                  >
                    {GAMES[gameId].name[locale]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Official Redemption Portals */}
          <div className="footer-col">
            <h3 className="footer-col__title">{t(locale, 'footerColPortals')}</h3>
            <ul className="footer-links">
              {GAME_ORDER.map((gameId) => (
                <li key={gameId}>
                  <a
                    href={GAMES[gameId].portalUrl(locale)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-link footer-link--external"
                  >
                    <span>{GAMES[gameId].shortName[locale]}</span>
                    <ArrowUpRight size={13} strokeWidth={2.2} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Site Tools */}
          <div className="footer-col">
            <h3 className="footer-col__title">{t(locale, 'footerColTools')}</h3>
            <ul className="footer-links">
              <li>
                <button type="button" className="footer-link" onClick={() => onNavigateHome()}>
                  {t(locale, 'footerHomeLink')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="footer-link"
                  onClick={() => onSelectGameCodes('all')}
                >
                  {t(locale, 'footerCodesLink')}
                </button>
              </li>
              <li>
                <button type="button" className="footer-link" onClick={onOpenQuests}>
                  {t(locale, 'footerQuestsLink')}
                </button>
              </li>
              <li>
                <button type="button" className="footer-link" onClick={onOpenCollabs}>
                  {t(locale, 'footerCollabsLink')}
                </button>
              </li>
              <li>
                <button type="button" className="footer-link" onClick={onOpenGuide}>
                  {t(locale, 'guideBtn')}
                </button>
              </li>
              <li>
                <button type="button" className="footer-link" onClick={onOpenBackup}>
                  {t(locale, 'backupBtn')}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{t(locale, 'footerCopyright', { year })}</span>
          <span>{t(locale, 'footerSyncHint')}</span>
        </div>
      </div>
    </footer>
  );
}
