import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { WICKETS, WORLDS, dealMatch, matchKey, runsFor, scoreMatch, worldOfSkill } from '../../engine/index.js';
import { playCorrectChime, playGentleOops, playKeyPop, playNemesisFanfare } from '../../utils/sound.js';
import { HelpSheet } from '../levels/HelpSheet.jsx';
import { AnswerPad, QuestionBody, accepts, sayAnswer, typeKey } from '../levels/QuestionParts.jsx';
import { MathText } from '../ui/MathText.jsx';
import { GullyFace, GullyStage } from '../ui/Mascot.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { MatchResult } from './MatchResult.jsx';
import nets from '../../assets/scenes/nets-evening.webp';
import '../gameplay/Gameplay.css';
import '../levels/Levels.css';
import './Arcade.css';

const TICK_MS = 100;

const mmss = (ms) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const describeAnswer = (q) => {
  if (q.input === 'truefalse') return q.answer === 'yes' ? 'This one was right.' : 'This one was not right.';
  return q.input === 'choice' && q.ask ? q.ask.replace('?', q.answer) : `The answer is ${q.answer}.`;
};

/**
 * Plays any Arcade match, then shows the result.
 * With a set number of questions a miss gives a hint and a second try. With a clock the clock stops while
 * he sees the answer, and when time is up he still gets to finish the ball he is on.
 */
export function MatchPlay({ match, arcade, open, levelFacts, stage, soundEnabled, onToggleSound, onFinish, onAgain, onDone, onQuit }) {
  const [unit, size] = match.len;
  const timed = unit === 'm';
  const total = timed ? size * 60000 : 0;
  const [deal] = useState(() => dealMatch({ match, open, levelFacts }));
  const [q, setQ] = useState(() => deal([]));
  const [count, setCount] = useState(3); // 3, 2, 1, 0 is "Play!", then null
  const [typed, setTyped] = useState('');
  const [tries, setTries] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | right | wrong | shown (the answer, after a miss)
  const [results, setResults] = useState([]);
  const [call, setCall] = useState(null); // runs just scored
  const [help, setHelp] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [timeLeft, setTimeLeft] = useState(total);
  const [outcome, setOutcome] = useState(null);
  const [before] = useState(() => arcade.bests[matchKey(match)]?.runs);

  // Refs guard against double taps landing before React re-renders.
  const lockRef = useRef(false);
  const typedRef = useRef('');
  const triesRef = useRef([]);
  const resultsRef = useRef([]);
  const rowRef = useRef(0);
  const timeRef = useRef(total);
  const thinkRef = useRef(0);
  const flushRef = useRef(null);
  const timerRef = useRef(null);
  const doneRef = useRef(false);

  const blocked = count !== null || help || leaving || Boolean(outcome);
  const score = scoreMatch(results);
  const misses = results.filter((r) => !r.runs).length;

  useEffect(() => () => clearTimeout(timerRef.current), []);

  useEffect(() => {
    if (count === null) return undefined;
    const id = setTimeout(() => setCount(count ? count - 1 : null), count === 3 ? 750 : 600);
    return () => clearTimeout(id);
  }, [count]);

  // The clock stops while he sees an answer, asks to leave, or opens another app.
  const running = !blocked && (status === 'idle' || (timed && status === 'right'));
  useEffect(() => {
    if (!running) return undefined;
    let last = Date.now();
    const tick = () => {
      const now = Date.now();
      const delta = document.hidden ? 0 : Math.min(now - last, 1000);
      last = now;
      if (!lockRef.current) thinkRef.current += delta;
      if (!timed) return;
      timeRef.current = Math.max(0, timeRef.current - delta);
      setTimeLeft(timeRef.current);
    };
    flushRef.current = tick;
    const id = setInterval(tick, TICK_MS);
    return () => {
      clearInterval(id);
      tick();
    };
  }, [running, timed]);

  const goOn = useCallback(() => {
    if (doneRef.current) return;
    const played = resultsRef.current;
    const over = unit === 'q' ? played.length >= size : timed ? timeRef.current <= 0 : played.filter((r) => !r.runs).length >= WICKETS;
    if (over) {
      doneRef.current = true;
      const end = onFinish(played);
      setOutcome(end);
      setLeaving(false);
      if (end.isBest || end.fixed.length) playNemesisFanfare(soundEnabled);
      return;
    }
    typedRef.current = '';
    triesRef.current = [];
    thinkRef.current = 0;
    setTyped('');
    setTries([]);
    setCall(null);
    setStatus('idle');
    setQ(deal(played));
    lockRef.current = false;
  }, [deal, onFinish, size, soundEnabled, timed, unit]);

  // The timers below must use the newest goOn, as sound may be switched while they wait.
  const goOnRef = useRef(goOn);
  goOnRef.current = goOn;

  const answer = useCallback((value) => {
    if (lockRef.current || blocked) return;
    flushRef.current?.();
    lockRef.current = true;
    const record = (right) => {
      const first = right && triesRef.current.length === 0;
      rowRef.current = first ? rowRef.current + 1 : 0;
      const runs = runsFor({ right, first, row: rowRef.current });
      resultsRef.current = [...resultsRef.current, { skill: q.skill, fact: q.fact, factKey: q.factKey, first, runs, responseMs: Math.round(thinkRef.current) }];
      setResults(resultsRef.current);
      setCall(runs);
      return runs;
    };

    if (accepts(q, value)) {
      const runs = record(true);
      setStatus('right');
      playCorrectChime(soundEnabled, runs === 6);
      timerRef.current = setTimeout(() => goOnRef.current(), timed ? 520 : 850);
      return;
    }
    playGentleOops(soundEnabled);
    setStatus('wrong');
    const again = q.secondTry && triesRef.current.length === 0;
    triesRef.current = [...triesRef.current, sayAnswer(q, value)];
    setTries(triesRef.current);
    if (again) rowRef.current = 0;
    else record(false);
    timerRef.current = setTimeout(() => {
      if (again) {
        typedRef.current = '';
        setTyped('');
        setStatus('idle');
        setHelp(true);
        lockRef.current = false;
        return;
      }
      setStatus('shown');
      if (timed) timerRef.current = setTimeout(() => goOnRef.current(), 1500);
    }, 480);
  }, [blocked, q, soundEnabled, timed]);

  const typeDigit = useCallback((key) => {
    if (lockRef.current || blocked) return;
    const next = typeKey(q, typedRef.current, key);
    if (!next) return;
    playKeyPop(soundEnabled);
    typedRef.current = next.typed;
    setTyped(next.typed);
    if (next.check) answer(next.typed);
  }, [answer, blocked, q, soundEnabled]);

  const backspace = useCallback(() => {
    if (lockRef.current || blocked) return;
    typedRef.current = typedRef.current.slice(0, -1);
    setTyped(typedRef.current);
  }, [blocked]);

  const submit = useCallback(() => {
    if (typedRef.current) answer(typedRef.current);
  }, [answer]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || outcome) return;
      if (/^\d$/.test(e.key) || (q.keys && e.key === q.keys)) typeDigit(e.key);
      else if (e.key === 'Backspace') backspace();
      else if (e.key === 'Enter' && e.target === document.body) submit();
      else if (e.key === 'Escape') {
        if (help) setHelp(false);
        else setLeaving((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [backspace, help, outcome, q.keys, submit, typeDigit]);

  // The phone's Back button asks first, so a slip of the thumb never loses a match.
  useEffect(() => {
    if (outcome) return undefined;
    const onBack = (e) => {
      e.preventDefault();
      if (help) setHelp(false);
      else setLeaving((v) => !v);
    };
    window.addEventListener('app-back', onBack);
    return () => window.removeEventListener('app-back', onBack);
  }, [help, outcome]);

  // A big picture gets more room: first Gully steps aside, then the row of balls does.
  const bodyRef = useRef(null);
  const [fit, setFit] = useState({ id: null, step: 0 });
  const step = fit.id === q.id ? fit.step : 0;
  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (el && el.scrollHeight > el.clientHeight + 1 && step < 2) setFit({ id: q.id, step: step + 1 });
  }, [q.id, step, outcome, tries.length]);
  useEffect(() => {
    const refit = () => setFit({ id: null, step: 0 });
    window.addEventListener('resize', refit);
    document.fonts?.ready.then(refit);
    return () => window.removeEventListener('resize', refit);
  }, []);

  if (outcome) return <MatchResult match={match} results={results} outcome={outcome} stage={stage} onAgain={onAgain} onDone={onDone} />;

  const world = WORLDS[worldOfSkill(q.skill) - 1];
  const toBeat = before && match.id !== 'nets' ? (score.runs > before ? 'New best!' : `${before - score.runs + 1} to beat your best`) : null;
  const lastBall = timed && timeLeft <= 0;
  const isOver = (unit === 'q' && results.length >= size) || (unit === 'w' && misses >= WICKETS);
  const shout = call && status === 'right' ? <b className={`ak-call ak-call--${call}`}>{call === 6 ? 'SIX!' : call === 4 ? 'FOUR!' : '1 run!'}</b> : null;
  const tip = tries.length && status === 'idle' ? 'Have another go!' : '';
  const ball = Math.min(size, results.length + (status === 'idle' || (status === 'wrong' && call === null) ? 1 : 0));

  return (
    <GullyStage.Provider value={stage}>
      <div className="gp-shell lv-shell ak ak-play" style={{ '--w': world.color, '--w-ink': world.ink, '--scene': `url(${nets})` }}>
        <div className="gp-inner">
          <header className="ak-bar">
            <button type="button" className="ak-round" onClick={() => setLeaving(true)} aria-label="Stop this match"><X size={22} strokeWidth={2.75} aria-hidden="true" /></button>
            <button type="button" className="ak-round" onClick={onToggleSound} aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}>{soundEnabled ? <Volume2 size={20} aria-hidden="true" /> : <VolumeX size={20} aria-hidden="true" />}</button>
            <div className="ak-score"><b key={score.runs}>{score.runs}</b><small>{toBeat ?? (score.runs === 1 ? 'run' : 'runs')}</small></div>
            <div className={`ak-left ${timed && timeLeft < 10000 ? 'is-low' : ''}`}>
              {unit === 'w' ? <span role="img" aria-label={`${WICKETS - misses} wickets left`}>{[0, 1, 2].map((i) => <i key={i} className={`ak-stump ${i < misses ? 'is-out' : ''}`} />)}</span>
                : timed ? (lastBall ? 'Last!' : mmss(timeLeft)) : `${ball}/${size}`}
            </div>
          </header>
          {unit === 'w' ? null : <div className="ak-line"><i style={{ width: `${(timed ? timeLeft / total : results.length / size) * 100}%` }} /></div>}

          {step < 2 ? (
            <div className="ak-over" role="img" aria-label={`Last balls: ${results.slice(-6).map((r) => r.runs).join(', ') || 'none yet'}`}>
              {results.length ? results.slice(-6).map((r, i, six) => <span key={results.length - six.length + i} className={`ak-ball ak-ball--${r.runs}`}>{r.runs || '•'}</span>) : <small>First ball. Here it comes!</small>}
            </div>
          ) : null}

          <section className={`lv-stage lv-stage--${status === 'shown' ? 'wrong' : status} ak-stage ${step ? 'lv-stage--tight' : ''}`} key={q.id} aria-live="polite">
            {shout ? <i className={`ak-fly ak-fly--${call}`} /> : null}
            <QuestionBody q={q} typed={typed} status={status === 'shown' ? 'wrong' : status} bodyRef={bodyRef} />
            {step ? shout : <p className="ak-tip"><GullyFace stage={stage} size={52} pose={status === 'right' ? 'happy' : status === 'idle' ? 'idle' : 'oops'} />{shout ?? <span>{tip}</span>}</p>}
          </section>

          <div className="gp-numpad-wrap">
            {status === 'shown' ? (
              <div className="ak-shown" role="status">
                <b><MathText>{describeAnswer(q)}</MathText></b>
                {timed ? <p>You will get the next one!</p> : (
                  <>
                    <p><MathText>{q.help.working}</MathText></p>
                    <TactileButton fullWidth className="lv-btn" onClick={() => { if (!leaving) goOn(); }}>{isOver ? 'See my score' : 'Next ball'}</TactileButton>
                  </>
                )}
              </div>
            ) : <AnswerPad q={q} typed={typed} status={status} tries={tries} onKey={typeDigit} onBackspace={backspace} onSubmit={submit} onPick={answer} />}
          </div>
        </div>

        {count !== null ? <div className="ak-ready" role="status"><GullyFace stage={stage} size={150} pose="happy" /><p>{match.name}</p><b key={count}>{count || 'Play!'}</b></div> : null}
        {help ? <HelpSheet question={q} tries={tries} afterMiss onClose={() => setHelp(false)} onGotIt={() => setHelp(false)} /> : null}
        {leaving ? (
          <div className="lv-sheet" role="dialog" aria-modal="true" aria-labelledby="ak-leave">
            <div className="lv-sheet__card">
              <h2 id="ak-leave">Stop this match?</h2>
              <p className="lv-sheet__text">The runs in this match will not be saved.</p>
              <div className="lv-sheet__actions">
                <TactileButton fullWidth className="lv-btn" onClick={() => setLeaving(false)}>Keep playing</TactileButton>
                <TactileButton fullWidth variant="outline-dark" onClick={onQuit}>Stop</TactileButton>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </GullyStage.Provider>
  );
}
