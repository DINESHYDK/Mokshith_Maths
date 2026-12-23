import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Lightbulb, Timer, Volume2, VolumeX } from 'lucide-react';
import { isRight, makeQuestion } from '../../engine/index.js';
import { playCorrectChime, playGentleOops, playKeyPop } from '../../utils/sound.js';
import { ThumbNumpad } from '../gameplay/ThumbNumpad.jsx';
import { MathText } from '../ui/MathText.jsx';
import { Mascot } from '../ui/Mascot.jsx';
import { Rival } from '../ui/Rival.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { HelpSheet } from './HelpSheet.jsx';
import { MathVisual } from './MathVisual.jsx';

const CHEERS = ['Great shot!', 'Lovely!', 'Well played!', 'You got it!', 'Super!'];
const RIGHT_WRONG = [
  { value: 'yes', label: 'She is right' },
  { value: 'no', label: 'Not right' },
];

/** Where Gully sits. A question that does not fit moves on to the next seat. */
const SEATS = [
  { at: 'above', tip: true },
  { at: 'corner', tip: true },
  { at: 'above', tip: false }, // Hint still shows the same tip
  { at: 'corner', tip: false },
];

/** Bring round to a clock the way a scoreboard shows it. */
const mmss = (ms) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/**
 * Plays one round of map questions. There is no clock unless `timeLimitMs` is given (boss only),
 * and running out of time never ends the round.
 */
export function LevelRound({ title, kind, world, questions, timeLimitMs = null, soundEnabled, onToggleSound, onFinish, onExit }) {
  const [list, setList] = useState(questions);
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [status, setStatus] = useState('idle'); // idle | right | wrong
  const [tries, setTries] = useState([]);
  const [helped, setHelped] = useState(false); // got a replacement question after Ask for Help
  const [sheet, setSheet] = useState(null); // null | 'hint' | 'miss'
  const [leaving, setLeaving] = useState(false);
  const [message, setMessage] = useState('');
  const [timeLeft, setTimeLeft] = useState(timeLimitMs);

  // Refs guard against double taps landing before React re-renders.
  const lockRef = useRef(false);
  const typedRef = useRef('');
  const triesRef = useRef([]);
  const assistedRef = useRef(null); // null | 'hint' | 'helped'
  const activeMsRef = useRef(0);
  const usedMsRef = useRef(0);
  const resultsRef = useRef([]);
  const runRef = useRef(0);
  const finishedRef = useRef(false);
  const timerRef = useRef(null);

  const q = list[index];
  const guided = kind === 'learn' || kind === 'reteach';
  const strict = kind === 'goal' || kind === 'innings';
  const canHint = !strict || tries.length > 0 || helped;
  const boss = kind === 'innings'; // she and the rival face each other from the corners

  const questionRef = useRef(null);
  const [fit, setFit] = useState({ id: null, seat: 0 });
  const seat = boss ? 1 : fit.id === q.id ? fit.seat : 0;
  const { at, tip } = SEATS[seat];
  const cheerOnTop = at === 'corner' && status === 'right'; // no spare room under the question
  useLayoutEffect(() => {
    const el = questionRef.current;
    if (!boss && el.scrollHeight > el.clientHeight + 1 && seat < SEATS.length - 1) setFit({ id: q.id, seat: seat + 1 });
  }, [boss, q.id, seat, fit, tries.length]);
  useEffect(() => {
    const refit = () => setFit({ id: null, seat: 0 });
    window.addEventListener('resize', refit);
    document.fonts?.ready.then(refit);
    return () => window.removeEventListener('resize', refit);
  }, []);

  const paused = Boolean(sheet) || leaving || status !== 'idle';

  useEffect(() => () => clearTimeout(timerRef.current), []);

  // Counts thinking time only: not while help is open, between questions, or in another app.
  useEffect(() => {
    if (paused) return undefined;
    let last = Date.now();
    const tick = () => {
      const now = Date.now();
      const delta = document.hidden ? 0 : Math.min(now - last, 1000);
      last = now;
      activeMsRef.current += delta;
      if (timeLimitMs) {
        usedMsRef.current += delta;
        setTimeLeft(Math.max(0, timeLimitMs - usedMsRef.current));
      }
    };
    const id = setInterval(tick, 200);
    return () => {
      clearInterval(id);
      tick();
    };
  }, [paused, index, timeLimitMs]);

  const clearTyped = () => {
    typedRef.current = '';
    setTyped('');
  };

  const nextQuestion = useCallback(() => {
    if (index + 1 >= list.length) {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish(resultsRef.current, timeLimitMs ? usedMsRef.current <= timeLimitMs : false);
      return;
    }
    typedRef.current = '';
    triesRef.current = [];
    assistedRef.current = null;
    activeMsRef.current = 0;
    setTyped('');
    setTries([]);
    setHelped(false);
    setMessage('');
    setStatus('idle');
    setIndex(index + 1);
    lockRef.current = false;
  }, [index, list.length, onFinish, timeLimitMs]);

  const answer = useCallback(
    (value) => {
      if (lockRef.current) return;
      lockRef.current = true;

      if (value === q.answer || (q.input === 'pad' && q.keys && isRight(q, value))) {
        const firstTry = triesRef.current.length === 0 && !assistedRef.current;
        const hintOnly = triesRef.current.length === 0 && assistedRef.current === 'hint';
        runRef.current = firstTry ? runRef.current + 1 : 0;
        // The effect cleanup adds the last slice of time, so read it once the pause lands.
        setStatus('right');
        const isSix = runRef.current > 0 && runRef.current % 3 === 0;
        setMessage(isSix ? 'SIX! 3 in a row!' : firstTry ? CHEERS[index % CHEERS.length] : 'You worked it out!');
        playCorrectChime(soundEnabled, isSix);
        timerRef.current = setTimeout(() => {
          resultsRef.current = [
            ...resultsRef.current,
            { skill: q.skill, fact: q.fact, factKey: q.factKey, correctFirstTry: firstTry, hintOnly, responseMs: Math.round(activeMsRef.current) },
          ];
          nextQuestion();
        }, 850);
        return;
      }

      runRef.current = 0;
      const said = q.input === 'truefalse' ? RIGHT_WRONG.find((o) => o.value === value).label : q.input === 'choice' && q.ask ? q.ask.replace('?', value) : value;
      triesRef.current = [...triesRef.current, said];
      setTries(triesRef.current);
      setStatus('wrong');
      playGentleOops(soundEnabled);
      timerRef.current = setTimeout(() => {
        clearTyped();
        setStatus('idle');
        setSheet('miss');
        lockRef.current = false;
      }, 520);
    },
    [index, nextQuestion, q, soundEnabled]
  );

  const typeDigit = useCallback(
    (d) => {
      const before = typedRef.current;
      // With an extra key the same amount can be typed in a longer way, like 6/8 for 3/4.
      const room = q.keys ? Math.max(6, q.answer.length + 1) : q.answer.length;
      if (lockRef.current || sheet || leaving || q.input !== 'pad' || before.length >= room) return;
      if (d === q.keys && (before.includes(d) || (!before && d !== '.'))) return;
      playKeyPop(soundEnabled);
      typedRef.current += d;
      setTyped(typedRef.current);
      // Correct answers are accepted at once. Wrong ones wait until every digit is in,
      // or for the tick when he may be typing a longer form.
      const now = typedRef.current;
      if (q.keys ? isRight(q, now) || (q.keys === '.' && now.length >= q.answer.length && !now.endsWith('.')) : now.length === q.answer.length) answer(now);
    },
    [answer, leaving, q, sheet, soundEnabled]
  );

  const backspace = useCallback(() => {
    if (lockRef.current || sheet || leaving) return;
    typedRef.current = typedRef.current.slice(0, -1);
    setTyped(typedRef.current);
  }, [leaving, sheet]);

  const submit = useCallback(() => {
    if (!sheet && !leaving && typedRef.current) answer(typedRef.current);
  }, [answer, leaving, sheet]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^\d$/.test(e.key) || (q.keys && e.key === q.keys)) typeDigit(e.key);
      else if (e.key === 'Backspace') backspace();
      else if (e.key === 'Enter' && e.target === document.body) submit();
      else if (e.key === 'Escape') {
        if (sheet) setSheet(null);
        else setLeaving((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [backspace, q.keys, sheet, submit, typeDigit]);

  // The phone's Back button asks first, so a slip of the thumb never loses a round.
  useEffect(() => {
    const onBack = (e) => {
      e.preventDefault();
      if (sheet) setSheet(null);
      else setLeaving((v) => !v);
    };
    window.addEventListener('app-back', onBack);
    return () => window.removeEventListener('app-back', onBack);
  }, [sheet]);

  const openHint = () => {
    if (lockRef.current) return;
    assistedRef.current ??= 'hint';
    setSheet('hint');
  };

  /** After Ask for Help he gets a similar question, so he can show he understands. */
  const gotIt = () => {
    const exclude = new Set(list.map((item) => item.factKey));
    const fresh = makeQuestion({ skill: q.skill, format: q.format, difficulty: q.difficulty, exclude, id: `${q.id}-again` });
    setList((items) => items.map((item, i) => (i === index ? fresh : item)));
    assistedRef.current = 'helped';
    setHelped(true);
    // A new question starts clean, or an old wrong answer could block the right choice.
    triesRef.current = [];
    setTries([]);
    clearTyped();
    setSheet(null);
    setMessage('Here is a similar one.');
  };

  const options = q.input === 'truefalse' ? RIGHT_WRONG : q.options?.map((o) => ({ value: o, label: q.ask ? q.ask.replace('?', o) : o }));
  const longest = options ? Math.max(...options.map((o) => o.label.length)) : 0;
  const sum = q.eq ?? (q.input === 'pad' ? q.ask ?? '?' : null);
  const slot = (
    <span className={`lv-slot lv-slot--${status}`} style={{ minWidth: `${Math.max(1.6, Math.max(q.answer.length, typed.length) * 0.72 + 0.7)}em` }} aria-label={typed ? `Your answer: ${typed}` : 'Answer'}>
      {typed || '?'}
    </span>
  );

  return (
    <div className="gp-inner">
      <div className="gp-hud">
        <button type="button" className="gp-icon-btn" onClick={() => setLeaving(true)} aria-label="Leave this round">
          <ArrowLeft size={20} strokeWidth={2.75} aria-hidden="true" />
        </button>
        <span className="lv-title">{title}</span>
        <button type="button" className="gp-icon-btn" onClick={onToggleSound} aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}>
          {soundEnabled ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}
        </button>
      </div>

      <div className="lv-progress">
        <div className="lv-progress__track" role="progressbar" aria-label="Round progress" aria-valuemin={0} aria-valuemax={list.length} aria-valuenow={index}>
          <i style={{ width: `${((index + (status === 'right' ? 1 : 0)) / list.length) * 100}%` }} />
        </div>
        <span>{index + 1} of {list.length}</span>
      </div>

      {timeLimitMs ? (
        <div className={`lv-clock ${timeLeft === 0 ? 'lv-clock--off' : ''}`}>
          <Timer size={16} strokeWidth={2.6} aria-hidden="true" />
          {timeLeft > 0 ? (
            <>
              <span className="lv-clock__track"><i style={{ width: `${(timeLeft / timeLimitMs) * 100}%` }} /></span>
              <b>{mmss(timeLeft)}</b>
            </>
          ) : (
            <span role="status">Clock off. You can still win!</span>
          )}
        </div>
      ) : null}

      <section className={`lv-stage lv-stage--${status} lv-stage--${at} ${boss || seat === SEATS.length - 1 ? 'lv-stage--tight' : ''}`} key={`stage-${q.id}-${tries.length}`} aria-live="polite">
        <div className="lv-stage__top">
          <span style={{ visibility: sheet ? 'hidden' : 'visible' }}>
            <Mascot size={at === 'corner' ? 54 : window.innerHeight <= 680 ? 62 : 76} mood={status === 'right' ? 'happy' : status === 'wrong' ? 'oops' : 'idle'} interactive={false} still />
          </span>
          {cheerOnTop ? <p className="lv-message lv-message--right">{message}</p> : canHint ? (
            <button type="button" className="lv-hint-btn" onClick={openHint}>
              <Lightbulb size={18} strokeWidth={2.6} aria-hidden="true" /> Hint
            </button>
          ) : null}
          {boss ? <Rival world={world} size={56} mood={status === 'right' ? 'surprised' : 'idle'} /> : null}
        </div>
        <div className="lv-question" ref={questionRef}>
          {q.text ? <p className={q.eq ? 'lv-question__small' : 'lv-question__text'}><MathText>{q.text}</MathText></p> : null}
          <MathVisual visual={q.visual} />
          {sum ? (
            <p className={`lv-eq ${sum.length > 17 ? 'lv-eq--long lv-eq--wrap' : sum.length > 13 ? 'lv-eq--long' : ''}`}><MathText slot={q.input === 'pad' ? slot : null}>{sum}</MathText></p>
          ) : null}
        </div>
        <p className={`lv-message ${status === 'right' && !cheerOnTop ? 'lv-message--right' : ''}`}>
          {(!cheerOnTop && message) || (guided && (status === 'idle' || cheerOnTop) && tip ? <span><MathText>{q.help.nudge}</MathText></span> : '')}
        </p>
      </section>

      <div className="gp-numpad-wrap">
        {q.input === 'pad' ? (
          <ThumbNumpad onDigit={typeDigit} onBackspace={backspace} onSubmit={submit} canSubmit={typed.length > 0} extraKey={q.keys} />
        ) : (
          <div className={`lv-options ${options.length === 4 ? 'lv-options--four' : ''} ${longest > 11 ? 'lv-options--tiny' : longest > 7 ? 'lv-options--small' : ''}`}>
            {options.map((o) => {
              const wasWrong = tries.includes(o.label);
              return (
                <button
                  key={o.value}
                  type="button"
                  className={`lv-option ${status === 'right' && o.value === q.answer ? 'lv-option--right' : ''}`}
                  disabled={wasWrong}
                  onClick={() => {
                    if (!sheet && !leaving) answer(o.value);
                  }}
                >
                  <span><MathText>{o.label}</MathText></span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {sheet ? (
        <HelpSheet key={`help-${q.id}-${tries.length}`} question={q} tries={tries} afterMiss={sheet === 'miss'} onClose={() => setSheet(null)} onGotIt={gotIt} />
      ) : null}

      {leaving ? (
        <div className="lv-sheet" role="dialog" aria-modal="true" aria-labelledby="lv-leave">
          <div className="lv-sheet__card">
            <h2 id="lv-leave">Take a break?</h2>
            <p className="lv-sheet__text">Your finished rounds are saved. This round will start again next time with new questions.</p>
            <div className="lv-sheet__actions">
              <TactileButton fullWidth className="lv-btn" onClick={() => setLeaving(false)}>Keep playing</TactileButton>
              <TactileButton fullWidth variant="outline-dark" onClick={onExit}>Go to the map</TactileButton>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
