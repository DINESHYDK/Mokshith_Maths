import { useEffect, useRef } from 'react';
import { FlaskConical } from 'lucide-react';
import { TactileButton } from '../components/ui/TactileButton.jsx';
import './PlaytestPanel.css';

/** The Test button on the map, and its two tools. */
export default function PlaytestPanel({ onReset, onReplayOnboarding }) {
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
      <button type="button" className="playtest-btn" onClick={() => dialogRef.current.showModal()}>
        <FlaskConical size={18} strokeWidth={2.6} aria-hidden="true" /> Test
      </button>
      <dialog ref={dialogRef} className="playtest-card" aria-labelledby="playtest-title">
        <h2 id="playtest-title">Playtest mode</h2>
        <p>Every built level is open. Real progress is saved separately and is not changed here.</p>
        <TactileButton fullWidth onClick={run(onReset)}>Reset test progress</TactileButton>
        <TactileButton fullWidth variant="outline-dark" onClick={run(onReplayOnboarding)}>Replay onboarding</TactileButton>
        <TactileButton fullWidth variant="outline-dark" onClick={() => dialogRef.current.close()}>Close</TactileButton>
      </dialog>
    </>
  );
}
