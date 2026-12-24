import { useLayoutEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { TactileButton } from '../ui/TactileButton.jsx';
import '../onboarding/Landing.css';

/** Signing in, for a player who has an account: the stadium, the crossed bats, and one green button. `children` are the name and password. */
export function SignInCard({ children, busy, onSubmit, onBack, onForgot, onNew, onSkip }) {
  useLayoutEffect(() => { window.scrollTo(0, 0); }, []); // the public page may have been scrolled down
  return (
    <main className="landing landing--card">
      <form className="landing-card" noValidate onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
        <div className="landing-art">
          {onBack ? <button type="button" className="ld-back" onClick={onBack} aria-label="Back"><ArrowLeft size={22} strokeWidth={2.75} aria-hidden="true" /></button> : null}
          <img src="/icons/icon.svg" alt="" draggable="false" />
        </div>
        <div className="landing-copy">
          <b>Gully Maths</b>
          <h1>Welcome back!</h1>
          <p>Sign in, and your stars come back too.</p>
          {children}
          <TactileButton type="submit" variant="lime" size="lg" fullWidth disabled={busy}>{busy ? 'One moment...' : 'Sign in'}</TactileButton>
          <div className="ld-links">
            <button type="button" onClick={onForgot}>I forgot my password</button>
            <button type="button" onClick={onNew}>New here? Make an account</button>
            {onSkip ? <button type="button" onClick={onSkip}>Test copy: play without signing in</button> : null}
          </div>
        </div>
      </form>
    </main>
  );
}
