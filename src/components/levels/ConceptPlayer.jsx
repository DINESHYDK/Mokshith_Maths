import { useCallback, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { popOnce } from '../../utils/press.js';
import { playCorrectChime } from '../../utils/sound.js';
import { Mascot } from '../ui/Mascot.jsx';
import { MathText } from '../ui/MathText.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { MathVisual } from './MathVisual.jsx';
import { ConceptPlay } from './ConceptPlays.jsx';

/** A picture story: one idea on each screen, at his own speed. */
export function ConceptPlayer({ pages, finishLabel, soundEnabled, onFinish, onClose }) {
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState({});
  const page = pages[index];
  const waiting = Boolean(page.play) && !solved[index];
  const isLast = index === pages.length - 1;

  const handleDone = useCallback(() => {
    playCorrectChime(soundEnabled);
    setSolved((s) => ({ ...s, [index]: true }));
  }, [index, soundEnabled]);

  return (
    <div className="gp-inner">
      <div className="gp-hud">
        <button type="button" className="gp-icon-btn" onClick={onClose} aria-label="Close and go to the map">
          <X size={20} strokeWidth={2.75} aria-hidden="true" />
        </button>
        <div className="lv-dots" role="img" aria-label={`Page ${index + 1} of ${pages.length}`}>
          {pages.map((p, i) => (
            <span key={p.title} className={i === index ? 'is-on' : i < index ? 'is-done' : ''} />
          ))}
        </div>
        <Mascot size={52} mood={solved[index] ? 'happy' : 'idle'} interactive={false} still />
      </div>

      <section className="lv-concept" key={index} aria-live="polite">
        <div className="lv-concept__body">
        <h1>{page.title}</h1>
        <p className="lv-concept__text"><MathText>{page.text}</MathText></p>
        <div className={`lv-concept__stage ${page.play ? '' : 'lv-concept__stage--picture'}`}>
          {page.play ? (
            <ConceptPlay
              play={page.play}
              onDone={handleDone}
              onTap={() => popOnce(soundEnabled)}
            />
          ) : (
            <MathVisual visual={page.visual} />
          )}
        </div>
        {page.done ? <p className={`lv-concept__done ${solved[index] ? 'is-shown' : ''}`}>{solved[index] ? <span><MathText>{page.done}</MathText></span> : ''}</p> : null}
        </div>
      </section>

      <div className="lv-nav">
        <button
          type="button"
          className="gp-icon-btn"
          disabled={index === 0}
          onClick={() => setIndex((i) => i - 1)}
          aria-label="Previous page"
        >
          <ArrowLeft size={20} strokeWidth={2.75} aria-hidden="true" />
        </button>
        <TactileButton
          size="lg"
          fullWidth
          className="lv-btn"
          disabled={waiting}
          onClick={() => (isLast ? onFinish() : setIndex((i) => i + 1))}
        >
          {waiting ? 'Do the task above' : isLast ? finishLabel : 'Next'}
          {waiting ? null : <ArrowRight size={18} strokeWidth={2.75} aria-hidden="true" />}
        </TactileButton>
      </div>
    </div>
  );
}
