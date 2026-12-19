import { ArrowUpRight, Shield, Zap } from 'lucide-react';

/**
 * Floating Rounded Lavender Footer
 * Trimmed to only relevant actions for the single-panel hub (Coach View).
 */
export function AppFooter({ onOpenCoach }) {
  return (
    <footer className="app-footer">
      <div className="app-footer__brand">
        <div className="app-footer__mark" aria-hidden="true">
          <Zap size={24} strokeWidth={2.75} fill="currentColor" />
        </div>
        <div>
          <div className="app-footer__wordmark">MokshithSpark</div>
          <div className="app-footer__tagline">Built just for Mokshith&apos;s Class 5 brain</div>
        </div>
      </div>

      <nav className="app-footer__links" aria-label="Footer navigation">
        <button type="button" className="app-footer__link app-footer__link--pill" onClick={onOpenCoach}>
          <Shield size={16} strokeWidth={2.6} aria-hidden="true" />
          <span>Coach View</span>
          <ArrowUpRight className="app-footer__arrow" size={16} strokeWidth={2.75} aria-hidden="true" />
        </button>
      </nav>
    </footer>
  );
}
