import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Gift as GiftIcon, Grid3x3, Lock, Star, Trophy } from 'lucide-react';
import { GULLY_STAGES, WORLDS } from '../../engine/index.js';
import { playBatHit, playGrowing, playGrown, playNemesisFanfare, playStarLand, playUnlock } from '../../utils/sound.js';
import { WorldArt } from '../home/WorldArt.jsx';
import { gullyArt } from '../ui/Mascot.jsx';
import { rivalArt } from '../ui/Rival.jsx';
import { GIFT_ART, Gift } from './Gift.jsx';
import cup from '../../assets/cup.webp';
import lane from '../../assets/scenes/lane-morning.webp';
import nets from '../../assets/scenes/nets-evening.webp';
import stadium from '../../assets/scenes/stadium-dream.webp';
import './WorldFinished.css';

/** Each part: how long before it moves on by itself (null waits for a tap), and its sounds as [ms, play]. */
const PARTS = {
  ball: { ms: 4800, cues: [[1330, playBatHit]] },
  stars: { ms: 6000, cues: [0, 1, 2].map((i) => [600 + i * 420, (on) => playStarLand(on, i), i]) },
  grow: { ms: 8200, cues: [[1300, playGrowing], [3850, playGrown]] },
  next: { ms: null, cues: [[1950, playUnlock]] },
  cup: { ms: null, cues: [[900, playNemesisFanfare], [2600, playGrown]] },
  gift: { ms: null, cues: [] },
};
const TAP_GUARD_MS = 450; // he may still be tapping from the last answer

const CONFETTI = Array.from({ length: 34 }, (_, n) => {
  const angle = (n / 34) * Math.PI * 2;
  const far = 130 + ((n * 53) % 120);
  return {
    '--n': n,
    '--k': ['#B8F26A', '#7DD3FC', '#D8B4FE', '#FDBA74', '#FDE047'][n % 5],
    '--x': `${Math.round(Math.cos(angle) * far)}px`,
    '--y': `${Math.round(Math.sin(angle) * far + 90)}px`,
    '--r': `${(n * 97) % 720}deg`,
  };
});

const Confetti = ({ at }) => (
  <div className="wf-bits" style={{ '--at': `${at}s` }} aria-hidden="true">
    {CONFETTI.map((style, n) => <i key={n} style={style} />)}
  </div>
);
const Pic = ({ src, className, style }) => <img src={src} alt="" draggable="false" className={className} style={style} />;
const sceneOf = (world) => (world === 1 ? lane : world === WORLDS.length ? stadium : nets);
const Scene = ({ world }) => <div className="wf-scene" style={{ backgroundImage: `url(${sceneOf(world)})` }} />;

function LastBall({ world, w, h }) {
  const path = `M${w * 0.74} ${h * 0.46}Q${w * 0.52} ${h * 0.5} ${w * 0.36} ${h * 0.66}Q${w * 0.55} ${h * 0.2} ${w * 0.86} ${-h * 0.1}`;
  return (
    <>
      <Scene world={world} />
      <div className="wf-head"><h1>Last ball!</h1></div>
      <div className="wf-boss">
        <Pic src={rivalArt(world, 'clap')} className="is-clap" />
        <Pic src={rivalArt(world)} className="is-idle" />
        <Pic src={rivalArt(world, 'surprised')} className="is-wow" />
      </div>
      <div className="wf-bat"><Pic src={gullyArt(world, 'happy')} /></div>
      <span className="wf-ball" style={{ offsetPath: `path('${path}')` }} aria-hidden="true" />
      <b className="wf-six">SIX!</b>
      <p className="wf-says">{WORLDS[world - 1].boss.loses}</p>
    </>
  );
}

function Stars({ world, outcome: o, totalStars }) {
  const { title, boss } = WORLDS[world - 1];
  return (
    <div className="wf-stars">
      <h1>{title} complete!</h1>
      <p>You beat {boss.name}!</p>
      <div className="wf-stars__row" role="img" aria-label={`${o.stars} of 3 stars`}>
        {[0, 1, 2].map((i) => (
          <Star key={i} className={i < o.stars ? 'is-on' : ''} style={{ '--i': i }} strokeWidth={1.4} aria-hidden="true" />
        ))}
      </div>
      <Confetti at={0.6 + o.stars * 0.42} />
      <p className="wf-stars__score"><b>{o.correct} of {o.total}</b> right on the first try</p>
      <ul>
        {o.beatClock ? <li><Trophy size={19} strokeWidth={2.5} aria-hidden="true" /> Speed Trophy</li> : null}
        {o.brainScoreDelta > 0 ? <li>Brain Score +{o.brainScoreDelta}</li> : null}
        {o.newLights > 0 ? <li><Grid3x3 size={18} strokeWidth={2.5} aria-hidden="true" /> Table Wall +{o.newLights}</li> : null}
        <li><Star size={18} fill="currentColor" aria-hidden="true" /> {totalStars} stars in all</li>
      </ul>
    </div>
  );
}

function Grows({ world }) {
  const { name, kit } = GULLY_STAGES[world];
  return (
    <>
      <div className="wf-spot" />
      <div className="wf-rays" />
      <div className="wf-halo" />
      <div className="wf-motes" aria-hidden="true">{CONFETTI.slice(0, 16).map((_, n) => <i key={n} style={{ '--n': n, '--a': `${n * 67}deg` }} />)}</div>
      <div className="wf-me">
        <Pic src={gullyArt(world)} className="is-old" />
        <Pic src={gullyArt(world)} className="is-glow-old" />
        <Pic src={gullyArt(world + 1)} className="is-glow-new" />
        <Pic src={gullyArt(world + 1, 'happy')} className="is-new" />
      </div>
      <Confetti at={4} />
      <div className="wf-head wf-head--before" style={{ '--leave': '3.6s' }} aria-hidden="true"><p className="wf-title">Something is happening…</p></div>
      <div className="wf-head wf-head--after" style={{ '--come': '4.3s' }}>
        <h1>{name}!</h1>
        <p>Gully grew because of you.</p>
      </div>
      <ul className="wf-kit">{kit.map((item, i) => <li key={item} style={{ '--i': i }}>{item}</li>)}</ul>
    </>
  );
}

function NextWorld({ world, w, h }) {
  const next = WORLDS[world];
  const start = h <= 680 ? 0.6 : 0.69;
  const end = h <= 680 ? 0.35 : 0.36;
  const road = `M${w * 0.3} ${h * start}C${w * 0.3} ${h * 0.5} ${w * 0.66} ${h * 0.56} ${w * 0.66} ${h * end}`;
  const walk = `M${w * 0.3} ${h * (start - 0.09)}C${w * 0.34} ${h * 0.5} ${w * 0.4} ${h * 0.5} ${w * 0.26} ${h * 0.4}`;
  return (
    <>
      <svg className="wf-road" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <path d={road} stroke="rgba(255,255,255,0.12)" />
        <path d={road} stroke="var(--next)" strokeOpacity="0.55" pathLength="1" className="is-lit" />
      </svg>
      <div className="wf-head wf-head--before" style={{ '--leave': '2.3s' }} aria-hidden="true"><p className="wf-title">A new world!</p></div>
      <div className="wf-head wf-head--after" style={{ '--come': '2.8s', '--w': next.color }}>
        <h1>{next.title}</h1>
        <p>{next.topic}</p>
      </div>
      <span className="wf-node wf-node--from"><WorldArt num={world} /></span>
      <span className="wf-node wf-node--to"><WorldArt num={world + 1} /></span>
      <Lock className="wf-lock" strokeWidth={2.5} aria-hidden="true" />
      <div className="wf-walk" style={{ offsetPath: `path('${walk}')` }}><Pic src={gullyArt(world + 1, 'happy')} /></div>
      <div className="wf-shade">
        <Pic src={rivalArt(world + 1)} />
        <p>Who is waiting here?</p>
      </div>
    </>
  );
}

/** World 10 has no next stage or world, so everyone comes back for the cup. */
function Cup() {
  return (
    <>
      <Scene world={WORLDS.length} />
      <div className="wf-rays wf-rays--cup" />
      <Confetti at={1.2} />
      <Confetti at={3.2} />
      <div className="wf-cup">
        <h1>Champions!</h1>
        <Pic src={cup} className="wf-cup__prize" />
        <p>You and Gully won the Champions Cup!</p>
        <div className="wf-team">{WORLDS.map((x, i) => <Pic key={x.id} src={gullyArt(x.num, 'happy')} style={{ '--i': i, '--at': '2s' }} />)}</div>
        <div className="wf-team">{WORLDS.map((x, i) => <Pic key={x.id} src={rivalArt(x.num, 'clap')} style={{ '--i': i, '--at': '2.8s' }} />)}</div>
      </div>
    </>
  );
}

const VIEWS = { ball: LastBall, stars: Stars, grow: Grows, next: NextWorld, cup: Cup, gift: Gift };

/**
 * FX-27: the celebration after the first win over a boss. It plays by itself, and a tap moves on.
 * His progress is already saved, so leaving early loses nothing.
 * World 10 ends with a real gift. `giftOnly` opens just that, so he can see it again.
 */
export function WorldFinished({ world, outcome, totalStars, name, giftOnly = false, soundEnabled, onDone }) {
  const last = world === WORLDS.length;
  const parts = giftOnly ? ['gift'] : last ? ['ball', 'stars', 'cup', 'gift'] : ['ball', 'stars', 'grow', 'next'];
  const [index, setIndex] = useState(0);
  const [giftOpened, setGiftOpened] = useState(false);
  const [size, setSize] = useState({ w: 360, h: 640 });
  const boxRef = useRef(null);
  const shownAt = useRef(0);
  const part = parts[index];
  const { ms, cues } = PARTS[part];
  const { color, ink } = WORLDS[world - 1];
  const next = WORLDS[world];

  const goOn = useCallback(() => setIndex((i) => Math.min(i + 1, parts.length - 1)), [parts.length]);
  const onTap = () => {
    if (ms && performance.now() - shownAt.current > TAP_GUARD_MS) goOn();
  };

  useEffect(() => {
    const measure = () => setSize({ w: boxRef.current.clientWidth, h: boxRef.current.clientHeight });
    measure();
    window.addEventListener('resize', measure);
    // Load the later pictures now, so nothing pops in half way.
    const later = last
      ? [cup, GIFT_ART, gullyArt(10, 'thinking'), ...WORLDS.flatMap((x) => [gullyArt(x.num, 'happy'), rivalArt(x.num, 'clap')])]
      : [gullyArt(world), gullyArt(world + 1), gullyArt(world + 1, 'happy'), rivalArt(world, 'clap'), rivalArt(world + 1)];
    for (const src of later) new Image().src = src;
    return () => window.removeEventListener('resize', measure);
  }, [last, world]);

  useEffect(() => {
    shownAt.current = performance.now();
    const timers = cues.filter(([, , star]) => star === undefined || star < outcome?.stars).map(([at, play]) => setTimeout(() => play(soundEnabled), at));
    if (ms) timers.push(setTimeout(goOn, ms));
    return () => timers.forEach(clearTimeout);
  }, [cues, goOn, ms, outcome?.stars, soundEnabled]);

  const View = VIEWS[part];
  return (
    <section
      ref={boxRef}
      className="wf"
      style={{ '--w': color, '--w-ink': ink, '--next': next?.color, '--next-ink': next?.ink }}
      onClick={onTap}
      aria-label="World finished"
    >
      <div className="wf__part" key={part} aria-live="polite">
        <View world={world} outcome={outcome} totalStars={totalStars} w={size.w} h={size.h} name={name} soundEnabled={soundEnabled} onOpened={() => setGiftOpened(true)} />
      </div>
      {ms ? (
        <button type="button" className="wf__tap">Tap to go on</button>
      ) : part === 'cup' ? (
        <button type="button" className="wf__go" onClick={goOn}>
          Wait, what is that? <GiftIcon size={22} strokeWidth={2.5} aria-hidden="true" />
        </button>
      ) : part === 'gift' && !giftOpened ? null : (
        <button type="button" className="wf__go" onClick={onDone}>
          {next ? `Go to ${next.title}` : giftOnly ? 'Close' : "Let's go and get it!"} {giftOnly ? null : <ArrowRight size={20} strokeWidth={2.75} aria-hidden="true" />}
        </button>
      )}
    </section>
  );
}
