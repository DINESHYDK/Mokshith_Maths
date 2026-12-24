import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, Volume2, VolumeX } from 'lucide-react';
import sleep from '../../assets/gully/stage-01-sleep.webp';
import drowsy from '../../assets/gully/stage-01-drowsy.webp';
import giggle from '../../assets/gully/stage-01-giggle.webp';
import wave from '../../assets/gully/stage-01-wave.webp';
import dream from '../../assets/gully/stage-01-dream.webp';
import idle from '../../assets/gully/stage-01-idle.webp';
import win from '../../assets/gully/stage-01-win.webp';
import night from '../../assets/scenes/lane-night.webp';
import dawn from '../../assets/scenes/lane-dawn.webp';
import morning from '../../assets/scenes/lane-morning.webp';
import stadium from '../../assets/scenes/stadium-dream.webp';
import { DAILY_QUESTIONS, OLDER_CLASS, classLabel } from '../../engine/index.js';
import {
  loadRecordings, playBatHit, playBoing, playCorrectChime, playDial, playDream, playGentleOops, playGiggle, playKeyPop,
  playNemesisFanfare, playSparkle, playSunrise, playSwish, playYawn,
} from '../../utils/sound.js';
import { ThumbNumpad } from '../gameplay/ThumbNumpad.jsx';
import { GullyFace } from '../ui/Mascot.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { GamifiedDial } from './GamifiedDial.jsx';
import '../gameplay/Gameplay.css';
import './WelcomeFlow.css';

const POSES = { sleep, drowsy, giggle, wave, dream, idle, win };
const SCENES = { night, dawn, morning, stadium };

/** A new player meets Gully. Editing from Coach View only changes the answers. */
export const WELCOME_STEPS = ['wake', 'name', 'dream', 'class', 'time', 'warm'];
const EDIT_STEPS = ['name', 'class', 'time'];
const SCENE_OF = { wake: 'night', name: 'night', dream: 'stadium', class: 'dawn', time: 'dawn', warm: 'morning' };

/** One tap each. The last tap wakes her. */
const WAKE = [
  { pose: 'sleep', say: '', title: 'Someone is asleep on Gully Lane', text: 'Tap her to wake her up.' },
  { pose: 'sleep', say: 'Zzz...', title: 'She is fast asleep!', text: 'Keep tapping.' },
  { pose: 'sleep', say: 'Mmm...', title: 'Did she move?', text: 'Keep tapping.' },
  { pose: 'drowsy', say: 'Five more minutes...', title: 'She talks in her sleep!', text: 'Tap again.' },
  { pose: 'giggle', say: 'Hee hee! That tickles!', title: 'It is working!', text: 'Two more taps.' },
  { pose: 'drowsy', say: "Okay, okay! I'm waking up!", title: 'Almost there!', text: 'One more tap!' },
];

/** What he hears on top of the bounce when she says something new. */
const VOICE = { drowsy: playYawn, giggle: playGiggle };

const CLASSES = [3, 4, 5, 6, 7, 8, OLDER_CLASS];
const MINUTES = [5, 10, 15, 20];
/** Players from before may have a time that is no longer on the dial. */
const nearestMinutes = (n) => MINUTES.find((m) => m >= n) ?? 20;

const AWAKE_MS = 1700; // Gully lights up the lane before she asks his name

const calmMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Three warm-up sums, just for fun. Nothing here is scored or saved. */
const WARM = [
  { sum: '4 + 3', answer: '7', ask: 'Show me three shots! No score, just fun.', cheer: 'What a shot!' },
  { sum: '9 − 4', answer: '5', ask: 'Nice! One more?', cheer: 'Howzat!' },
  { sum: '5 × 2', answer: '10', ask: 'Last ball!', cheer: 'Six runs!' },
];

export function WelcomeFlow({ player, editing: startsEditing, step, onStep, onBack, soundEnabled, onToggleSound, onFinish, onLogin }) {
  const [editing] = useState(startsEditing);
  const steps = editing ? EDIT_STEPS : WELCOME_STEPS;
  const at = Math.min(step, steps.length - 1);
  const page = steps[at];
  const shownName = player?.nickname || player?.name || '';

  const [name, setName] = useState(editing ? shownName : '');
  const [classLevel, setClassLevel] = useState(CLASSES.includes(player?.classLevel) ? player.classLevel : 5);
  const [minutes, setMinutes] = useState(nearestMinutes(player?.dailyMinutes ?? 5));
  const [taps, setTaps] = useState(0);
  const [awake, setAwake] = useState(false);
  const [jump, setJump] = useState(0);
  const [ball, setBall] = useState(0);
  const [typed, setTyped] = useState('');
  const [reply, setReply] = useState(null); // { say, right } after each warm-up sum

  // Refs guard against double taps landing before React re-renders.
  const askedRef = useRef(at);
  const shownAtRef = useRef(0);
  const tapsRef = useRef(0);
  const typedRef = useRef('');
  const lockRef = useRef(false);
  const doneRef = useRef(false);
  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);
  // Browsers allow sound only after a tap, and the button that turns it on is one.
  useEffect(() => {
    if (soundEnabled) loadRecordings();
  }, [soundEnabled]);

  // Every page starts clean, also when he comes back to it.
  useEffect(() => {
    askedRef.current = at;
    shownAtRef.current = Date.now();
    clearTimeout(timerRef.current);
    tapsRef.current = 0;
    typedRef.current = '';
    lockRef.current = false;
    setTaps(0);
    setAwake(false);
    setBall(0);
    setTyped('');
    setReply(null);
  }, [at]);

  // The second half of a double tap must not press a button on the page that just opened.
  const tooSoon = () => Date.now() - shownAtRef.current < 350;

  const who = name.trim();
  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    const answers = { classLevel, dailyMinutes: minutes };
    if (who !== shownName || !editing) Object.assign(answers, { name: who, nickname: '' });
    if (editing) playCorrectChime(soundEnabled, true);
    else playSparkle(soundEnabled);
    onFinish(answers);
  };

  const next = () => {
    if (askedRef.current !== at || tooSoon()) return;
    if (at + 1 >= steps.length) {
      finish();
      return;
    }
    askedRef.current = at + 1;
    onStep(at + 1);
  };

  const pressNext = () => {
    if (askedRef.current === at && !tooSoon() && at + 1 < steps.length) {
      playSwish(soundEnabled);
      if (steps[at + 1] === 'dream') playDream(soundEnabled);
    }
    next();
  };

  const tapGully = () => {
    if (awake) return;
    setJump((n) => n + 1);
    if (page !== 'wake') {
      playBoing(soundEnabled);
      return;
    }
    tapsRef.current += 1;
    if (tapsRef.current < WAKE.length) {
      playBoing(soundEnabled, tapsRef.current);
      VOICE[WAKE[tapsRef.current].pose]?.(soundEnabled);
      setTaps(tapsRef.current);
    } else if (tapsRef.current === WAKE.length) {
      playBoing(soundEnabled, tapsRef.current);
      playSunrise(soundEnabled);
      setAwake(true);
      timerRef.current = setTimeout(next, calmMotion() ? 900 : AWAKE_MS);
    }
  };

  const warmDone = ball >= WARM.length;
  const answerBall = (say, right) => {
    lockRef.current = true;
    setReply({ say, right });
    // A real bat for each right answer, and a fanfare for the last ball.
    if (!right) playGentleOops(soundEnabled);
    else {
      playBatHit(soundEnabled);
      if (ball + 1 >= WARM.length) playNemesisFanfare(soundEnabled);
      else playCorrectChime(soundEnabled);
    }
    timerRef.current = setTimeout(() => {
      typedRef.current = '';
      lockRef.current = false;
      setTyped('');
      setReply(null);
      setBall((n) => n + 1);
    }, 1000);
  };

  const typeDigit = (d) => {
    if (lockRef.current || warmDone || tooSoon()) return;
    playKeyPop(soundEnabled);
    typedRef.current += d;
    setTyped(typedRef.current);
    const { answer, cheer } = WARM[ball];
    if (typedRef.current === answer) answerBall(cheer, true);
    else if (typedRef.current.length >= answer.length) answerBall("Good try! We'll practise that.", false);
  };

  const erase = () => {
    if (lockRef.current) return;
    typedRef.current = typedRef.current.slice(0, -1);
    setTyped(typedRef.current);
  };

  // Pages have panels of different heights. Remember where things were, then glide to the new place.
  const view = `${page}-${warmDone}`;
  const sheetRef = useRef(null);
  const gullyRef = useRef(null);
  const viewRef = useRef(view);
  const before =
    viewRef.current !== view && sheetRef.current
      ? { sheet: sheetRef.current.getBoundingClientRect(), gully: gullyRef.current.getBoundingClientRect() }
      : null;
  useLayoutEffect(() => {
    viewRef.current = view;
    if (!before || calmMotion()) return;
    const glide = { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' };
    const sheetNow = sheetRef.current.getBoundingClientRect();
    const gullyNow = gullyRef.current.getBoundingClientRect();
    sheetRef.current.animate([{ transform: `translateY(${before.sheet.top - sheetNow.top}px)` }, { transform: 'none' }], glide);
    gullyRef.current.animate(
      [{ transform: `translateY(${before.gully.bottom - gullyNow.bottom}px) scale(${before.gully.width / gullyNow.width})` }, { transform: 'none' }],
      glide
    );
  }, [view]);

  let say = '';
  let pose = 'idle';
  let sheet = null;

  if (page === 'wake') {
    const w = WAKE[taps];
    say = awake ? "I'm awake!" : w.say;
    pose = awake ? 'win' : w.pose;
    sheet = (
      <>
        <h2>{awake ? 'You did it!' : w.title}</h2>
        <p>{awake ? 'Gully is awake.' : w.text}</p>
        <span className="wel-wake" role="img" aria-label={`${awake ? WAKE.length : taps} of ${WAKE.length} taps`}>
          {WAKE.map((_, i) => <i key={i} className={i < taps || awake ? 'is-on' : ''} />)}
        </span>
        {onLogin && !awake ? <button type="button" className="wel-skip" onClick={() => { if (!tooSoon()) onLogin(); }}>I already have an account</button> : null}
      </>
    );
  } else if (page === 'name') {
    say = who ? `${who}! I love that name.` : "Oh, hi! I'm Gully. What's your name?";
    pose = who ? 'win' : 'wave';
    sheet = (
      <form
        className="wel-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (who) pressNext();
        }}
      >
        <input className="wel-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={14} autoComplete="off" autoCapitalize="words" enterKeyHint="done" aria-label="Your name" placeholder="Your name" />
        <TactileButton type="submit" variant="lime" size="lg" fullWidth disabled={!who}>That&apos;s me!</TactileButton>
      </form>
    );
  } else if (page === 'dream') {
    say = "One day I'll play in a big stadium! But I can't count runs yet.";
    pose = 'dream';
    sheet = (
      <>
        <div className="wel-grow" aria-hidden="true">
          {[1, 2, 3, 4].map((stage) => <GullyFace key={stage} stage={stage} size={40 + stage * 9} />)}
        </div>
        <h2>Each time you beat a boss, she grows</h2>
        <TactileButton variant="lime" size="lg" fullWidth onClick={pressNext}>I&apos;ll help you, Gully!</TactileButton>
      </>
    );
  } else if (page === 'class') {
    say = `Which class are you in, ${who || 'friend'}?`;
    sheet = (
      <>
        <GamifiedDial options={CLASSES} value={classLevel} onChange={(v) => { playDial(soundEnabled, CLASSES.indexOf(v)); setClassLevel(v); }} label="Class" valueLabel={classLabel(classLevel)} subLabel="class" accent="lime" />
        <TactileButton variant="lime" size="lg" fullWidth onClick={pressNext}>Class {classLabel(classLevel)}</TactileButton>
      </>
    );
  } else if (page === 'time') {
    say = 'How long shall we play each day?';
    sheet = (
      <>
        <GamifiedDial options={MINUTES} value={minutes} onChange={(v) => { playDial(soundEnabled, MINUTES.indexOf(v) * 2); setMinutes(v); }} label="Minutes each day" valueLabel={String(minutes)} subLabel="minutes" accent="peach" />
        <p>About {DAILY_QUESTIONS[minutes]} questions a day</p>
        <TactileButton variant="lime" size="lg" fullWidth onClick={pressNext}>{editing ? 'Save' : `${minutes} minutes. Deal!`}</TactileButton>
      </>
    );
  } else if (warmDone) {
    say = `You're a natural, ${who || 'friend'}! Let's play.`;
    pose = 'win';
    sheet = (
      <>
        <h2>Good morning, Gully Lane!</h2>
        <p>Your first level is ready.</p>
        <TactileButton variant="lime" size="lg" fullWidth onClick={finish}>
          <Play size={19} strokeWidth={2.75} fill="currentColor" aria-hidden="true" /> Start the adventure
        </TactileButton>
      </>
    );
  } else {
    say = reply?.say ?? WARM[ball].ask;
    pose = reply?.right ? 'win' : 'idle';
    sheet = (
      <>
        <div className="wel-sum">
          {WARM[ball].sum} = <span className={reply?.right ? 'is-right' : ''} aria-label={typed ? `Your answer: ${typed}` : 'Answer'}>{typed || '?'}</span>
        </div>
        <div className="wel-pad"><ThumbNumpad onDigit={typeDigit} onBackspace={erase} /></div>
        <button type="button" className="wel-skip" onClick={() => !lockRef.current && !tooSoon() && answerBall("That's okay! We'll learn it.", false)}>I&apos;m not sure</button>
      </>
    );
  }

  return (
    <main className={`welcome welcome--${page} ${warmDone ? 'is-done' : ''} ${awake ? 'is-awake' : ''}`} aria-label={editing ? 'Edit player' : 'Meet Gully'}>
      {Object.entries(SCENES).map(([id, src]) => (
        <img key={id} src={src} alt="" draggable="false" className={`wel-scene wel-scene--${id} ${SCENE_OF[page] === id ? 'is-on' : ''}`} />
      ))}

      <header className="wel-top">
        {at > 0 || editing ? (
          <button type="button" className="wel-icon-btn" onClick={onBack} aria-label="Back"><ArrowLeft size={22} strokeWidth={2.75} aria-hidden="true" /></button>
        ) : <span className="wel-gap" />}
        <span className="wel-dots" role="img" aria-label={`Step ${at + 1} of ${steps.length}`}>
          {steps.map((s, i) => <i key={s} className={`${i <= at ? 'is-on' : ''} ${i === at ? 'is-me' : ''}`} />)}
        </span>
        <button type="button" className="wel-icon-btn" onClick={onToggleSound} aria-pressed={soundEnabled} aria-label="Sound">
          {soundEnabled ? <Volume2 size={21} strokeWidth={2.5} aria-hidden="true" /> : <VolumeX size={21} strokeWidth={2.5} aria-hidden="true" />}
        </button>
      </header>

      <div className="wel-lane">
        {say ? <h1 key={page === 'name' ? page : say} className="wel-say" aria-live="polite">{say}</h1> : null}
        <button ref={gullyRef} type="button" className="wel-gully" onPointerDown={(e) => { if (!e.button) tapGully(); }} onClick={(e) => { if (!e.detail) tapGully(); }} aria-label={page === 'wake' ? 'Gully is asleep. Tap to wake her.' : 'Gully'} style={page === 'wake' ? { '--awake': awake ? 1.08 : 0.72 + taps * 0.055 } : undefined}>
          {page === 'wake' && taps < 4 && !awake ? <span className="wel-zzz" aria-hidden="true">{taps < 2 ? 'z z z' : 'z'}</span> : null}
          {editing ? null : <span className="wel-light" aria-hidden="true" />}
          {/* The key restarts the wobble on every tap */}
          <span key={jump} className={`wel-gully__body ${jump ? (page === 'wake' && !awake ? 'is-wobble' : 'is-jump') : ''}`}>
            {Object.entries(POSES).map(([id, src]) => <img key={id} src={src} alt="" draggable="false" className={id === pose ? 'is-on' : ''} />)}
          </span>
        </button>
      </div>

      <section key={view} ref={sheetRef} className="wel-sheet">{sheet}</section>
    </main>
  );
}
