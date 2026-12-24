import { useEffect, useRef, useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { WORLDS } from '../engine/index.js';
import { canSeeGift } from '../cloud/cloud.js';
import { WorldFinished } from '../components/levels/WorldFinished.jsx';
import { TactileButton } from '../components/ui/TactileButton.jsx';
import { soundDelay } from '../utils/sound.js';
import './PlaytestPanel.css';

const SAMPLE = { stars: 3, correct: 22, total: 24, brainScoreDelta: 30, beatClock: true, newLights: 9 };

/** The Test button on the map, and its tools. */
export default function PlaytestPanel({ soundEnabled, name, profile, onOpenWorld, onReset, onWarmUp, onReplayOnboarding }) {
  const [world, setWorld] = useState(null); // the celebration being watched
  const [delay, setDelay] = useState(0);
  const dialogRef = useRef(null);
  const run = (action) => () => {
    dialogRef.current.close();
    action();
  };

  useEffect(() => {
    const title = document.title;
    document.title = `TEST - ${title}`;
    return () => { document.title = title; };
  }, []);

  return (
    <>
      <button type="button" className="playtest-btn" onClick={() => { setDelay(soundDelay()); dialogRef.current.showModal(); }}>
        <FlaskConical size={18} strokeWidth={2.6} aria-hidden="true" /> Test
      </button>
      <dialog ref={dialogRef} className="playtest-card" aria-labelledby="playtest-title">
        <h2 id="playtest-title">Test tools</h2>
        <p>Every level is open. No real player's progress is changed here.</p>
        {delay ? <p>Sound delay on this phone: about {delay} ms.</p> : null}
        <p id="playtest-worlds">Watch a world being finished:</p>
        <div className="playtest-worlds" role="group" aria-labelledby="playtest-worlds">
          {WORLDS.map((w) => <button key={w.id} type="button" onClick={run(() => setWorld(w.num))}>{w.num}</button>)}
        </div>
        {/* The gift is a surprise, so shared demo accounts never see it. */}
        {canSeeGift() ? <TactileButton fullWidth onClick={run(() => setWorld('gift'))}>Watch the real gift</TactileButton> : null}
        <TactileButton fullWidth onClick={run(onReset)}>Reset test progress</TactileButton>
        <TactileButton fullWidth variant="outline-dark" onClick={run(onReplayOnboarding)}>Replay onboarding</TactileButton>
        {onWarmUp ? <TactileButton fullWidth variant="outline-dark" onClick={run(onWarmUp)}>Play the old warm-up</TactileButton> : null}
        <TactileButton fullWidth variant="outline-dark" onClick={run(() => navigator.clipboard?.writeText(JSON.stringify(profile, null, 2)))}>Copy the save</TactileButton>
        <TactileButton fullWidth variant="outline-dark" onClick={() => dialogRef.current.close()}>Close</TactileButton>
      </dialog>
      {world ? <WorldFinished world={world === 'gift' ? WORLDS.length : world} giftOnly={world === 'gift'} name={name} outcome={SAMPLE} totalStars={world * 27} soundEnabled={soundEnabled} onDone={() => {
        setWorld(null);
        if (world < WORLDS.length) onOpenWorld(world + 1); // as in a real win
      }} /> : null}
    </>
  );
}
