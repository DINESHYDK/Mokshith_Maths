import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { getGullyStage, pickGreeting } from '../../engine/index.js';
import { GullyFace } from '../ui/Mascot.jsx';

const SHOW_MS = 9000;

/** Gully's hello on top of a tab. It leaves on its own and never blocks play. */
export function GreetingCard({ profile, onSeen }) {
  const [card, setCard] = useState(() => pickGreeting(profile));
  const profileRef = useRef(profile);
  profileRef.current = profile;

  // A phone can keep the app open for days, so look again each time he comes back to it.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') setCard((now) => pickGreeting(profileRef.current) ?? now);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  useEffect(() => {
    if (!card) return undefined;
    onSeen(card.seen);
    const timer = setTimeout(() => setCard(null), SHOW_MS);
    return () => clearTimeout(timer);
  }, [card]);

  if (!card) return null;
  return (
    <aside className={`hello-card hello-card--${card.kind}`} role="status">
      <GullyFace stage={getGullyStage(profile.worldProgress)} pose={card.pose} size={58} />
      <div>
        <b>{card.title}</b>
        <p>{card.text}</p>
      </div>
      <button type="button" onClick={() => setCard(null)} aria-label="Close">
        <X size={20} strokeWidth={2.75} aria-hidden="true" />
      </button>
    </aside>
  );
}
