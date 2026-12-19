import { ArrowUpRight, Zap } from 'lucide-react';

/**
 * Floating Rounded Lavender Footer
 * Implements design.md Section 4, 5E & 6.5 (diagonal arrow hover).
 */
export function AppFooter({ onOpenCoach, onBackToTop }) {
  const handleTop = () => {
    if (onBackToTop) {
      onBackToTop();
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="app-footer">
      <div className="app-footer__brand">
        <div className="app-footer__mark" aria-hidden="true">
          <Zap size={24} strokeWidth={2.75} fill="currentColor" />
        </div>
        <span className="app-footer__wordmark">MathSpark</span>
      </div>

      <nav className="app-footer__links" aria-label="Footer navigation">
        <button type="button" className="app-footer__link" onClick={handleTop}>
          <span>Back to Top</span>
          <ArrowUpRight className="app-footer__arrow" size={16} strokeWidth={2.75} aria-hidden="true" />
        </button>

        <button type="button" className="app-footer__link" onClick={onOpenCoach}>
          <span>Coach View</span>
          <ArrowUpRight className="app-footer__arrow" size={16} strokeWidth={2.75} aria-hidden="true" />
        </button>

        <a className="app-footer__link" href="#design-system">
          <span>Parents &amp; Safety</span>
          <ArrowUpRight className="app-footer__arrow" size={16} strokeWidth={2.75} aria-hidden="true" />
        </a>
      </nav>
    </footer>
  );
}
