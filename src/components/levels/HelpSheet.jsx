import { useEffect, useRef, useState } from 'react';
import { HandHelping, Image, ListChecks, Share2 } from 'lucide-react';
import { Mascot } from '../ui/Mascot.jsx';
import { MathText } from '../ui/MathText.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { MathVisual } from './MathVisual.jsx';

const describe = (q) => [q.text, q.eq].filter(Boolean).join(' ');
/** A picture question says nothing useful without its picture. */
const needsPicture = (q) => Boolean(q.visual);

/** Stepped help: a nudge, then a picture, then the working, then Ask for Help. */
export function HelpSheet({ question, tries, afterMiss, startWith = 'nudge', onClose, onGotIt }) {
  const [view, setView] = useState(startWith);
  const [shared, setShared] = useState('');
  const headRef = useRef(null);
  const { help } = question;

  useEffect(() => {
    headRef.current?.focus();
  }, [view]);

  const share = async () => {
    const text = [
      'Can you help me with this maths question?',
      describe(question),
      tries.length ? `I answered: ${tries.join(', then ')}` : null,
      `How to explain it: ${help.explain}`,
    ]
      .filter(Boolean)
      .join('\n');
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setShared('Copied! Now paste it in a message.');
    } catch (err) {
      if (err?.name !== 'AbortError') setShared('Sharing did not work. Show this screen to someone instead.');
    }
  };

  const titles = {
    nudge: afterMiss ? 'Dot ball. Have another look!' : 'Here is a hint',
    picture: 'See it in a picture',
    working: 'Step by step',
    help: 'Ask for Help',
  };

  return (
    <div className="lv-sheet" role="dialog" aria-modal="true" aria-labelledby="lv-sheet-title">
      <div className="lv-sheet__card">
        <h2 id="lv-sheet-title" ref={headRef} tabIndex={-1}>{titles[view]}</h2>

        {view === 'help' ? (
          <div className="lv-help">
            <div><b>The question</b><p><MathText>{describe(question)}</MathText></p><MathVisual visual={question.visual} /></div>
            {tries.length ? <div><b>I answered</b><p>{tries.join(', then ')}</p></div> : null}
            <div><b>How to explain it</b><p><MathText>{help.explain}</MathText></p></div>
            <div><b>The working</b><p><MathText>{help.working}</MathText></p></div>
          </div>
        ) : (
          <>
            {question.eq ? <p className="lv-sheet__eq"><MathText>{question.eq}</MathText></p> : <p className="lv-sheet__q"><MathText>{question.text}</MathText></p>}
            <div className="lv-sheet__say">
              <span className="lv-sheet__gully"><Mascot size={78} mood="thinking" interactive={false} still /></span>
              <p className="lv-sheet__text"><MathText>{view === 'working' ? help.working : help.nudge}</MathText></p>
            </div>
            {view === 'picture' ? <MathVisual visual={help.picture} /> : null}
          </>
        )}

        {shared ? <p className="lv-sheet__note" role="status">{shared}</p> : null}

        <div className="lv-sheet__actions">
          {view === 'help' ? (
            <>
              <TactileButton fullWidth variant="outline-dark" onClick={share}>
                <Share2 size={18} strokeWidth={2.6} aria-hidden="true" /> Share
              </TactileButton>
              <TactileButton fullWidth className="lv-btn" onClick={onGotIt}>I get it now</TactileButton>
            </>
          ) : (
            <>
              <div className="lv-sheet__more">
                {view === 'nudge' ? (
                  <button type="button" onClick={() => setView('picture')}>
                    <Image size={18} strokeWidth={2.5} aria-hidden="true" /> Picture
                  </button>
                ) : null}
                {view !== 'working' ? (
                  <button type="button" onClick={() => setView('working')}>
                    <ListChecks size={18} strokeWidth={2.5} aria-hidden="true" /> Working
                  </button>
                ) : null}
                <button type="button" onClick={() => setView('help')}>
                  <HandHelping size={18} strokeWidth={2.5} aria-hidden="true" /> Ask for Help
                </button>
              </div>
              <TactileButton fullWidth className="lv-btn" onClick={onClose}>{afterMiss ? 'Try again' : 'Back to the question'}</TactileButton>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
