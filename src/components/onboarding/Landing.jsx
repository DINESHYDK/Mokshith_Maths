import { TactileButton } from '../ui/TactileButton.jsx';
import './Landing.css';

/** The first page for a new or logged-out player. Someone who has played on this phone goes straight to the map. */
export function Landing({ onStart, onSignIn }) {
  return (
    <main className="landing">
      <div className="landing-card">
        <div className="landing-art"><img src="/icons/icon.svg" alt="" draggable="false" /></div>
        <div className="landing-copy">
          <b>Gully Maths</b>
          <h1>Your first run starts here.</h1>
          <p>Play quick mental maths rounds, earn stars, and help Gully make it to the stadium.</p>
          <TactileButton variant="lime" size="lg" fullWidth onClick={onStart}>Start playing</TactileButton>
          {onSignIn ? <TactileButton variant="outline-dark" size="lg" fullWidth onClick={onSignIn}>Sign in</TactileButton> : null}
        </div>
      </div>
    </main>
  );
}
