import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Gift as GiftIcon, Grid3x3, Lock, Star, Trophy } from 'lucide-react';
import { GULLY_STAGES, WORLDS } from '../../engine/index.js';
import { canSeeGift } from '../../cloud/cloud.js';
import { loadRecordings, playBatHit, playGrowing, playGrown, playNemesisFanfare, playSparkle, playStarLand, playStep, playUnlock } from '../../utils/sound.js';
import { WorldArt } from '../home/WorldArt.jsx';
import { gullyArt } from '../ui/Mascot.jsx';
import { rivalArt } from '../ui/Rival.jsx';
import { GIFT_ART, Gift } from './Gift.jsx';
import cup from '../../assets/cup.webp';
import lane from '../../assets/scenes/lane-morning.webp';
import nets from '../../assets/scenes/nets-evening.webp';
import stadium from '../../assets/scenes/stadium-dream.webp';
import './WorldFinished.css';

const calmMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches; // she does not walk then

/** Each part: how long before it moves on by itself (null waits for a tap), and its sounds as [ms, play]. */
const PARTS = {
  ball: { ms: 4800, cues: [[1265, playBatHit]] },
  stars: { ms: 6000, cues: [0, 1, 2].map((i) => [600 + i * 420, (on) => playStarLand(on, i), i]) },
  grow: { ms: 9000, cues: [[1100, playGrowing], [3600, playGrown]] },
  next: { ms: null, cues: [] }, // NextWorld times its own sounds from her walk
  cup: { ms: null, cues: [[900, playNemesisFanfare], [2600, playSparkle]] },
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
        <i className="wf-boost" />
        <Pic src={gullyArt(world + 1, 'happy')} className="is-new" />
      </div>
      <i className="wf-ring" />
      <i className="wf-ring wf-ring--land" />
      <Confetti at={4.6} />
      <div className="wf-head wf-head--before" style={{ '--leave': '3.2s' }} aria-hidden="true"><p className="wf-title">Something is happening…</p></div>
      <div className="wf-head wf-head--after" style={{ '--come': '4.7s' }}>
        <h1>{name}!</h1>
        <p>Gully grew because of you.</p>
      </div>
      <ul className="wf-kit">{kit.map((item, i) => <li key={item} style={{ '--i': i }}>{item}</li>)}</ul>
    </>
  );
}

/** Her way to the next world: [leaves the ground, lands, height in px, part of the way]. The last two are the leap and a happy hop. */
const HOPS = [
  ...[0, 1, 2, 3, 4].map((i) => [700 + i * 400, 1010 + i * 400, 26, (i + 1) / 5]),
  [2920, 3500, 74, 'top'],
  [4060, 4440, 30, 'top'],
];
const WALK_MS = 4700;
const SOUND_LEAD_MS = 20; // a phone needs a moment to make a sound

function NextWorld({ world, w, h, soundEnabled }) {
  const next = WORLDS[world];
  const small = h <= 780; // the same limit as in WorldFinished.css
  const [startY, endY] = small ? [h * 0.67, h * 0.41] : [h * 0.69, h * 0.4];
  const half = small ? 56 : 79; // of the new world's tile
  const curve = [[w * 0.3, startY], [w * 0.3, h * 0.5], [w * 0.66, h * 0.56], [w * 0.66, endY]];
  const road = `M${curve[0]}C${curve[1]} ${curve[2]} ${curve[3]}`;
  const topX = curve[3][0];
  const topY = endY - half + 6;
  const walkRef = useRef(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  // She moves only while she is in the air, and each sound is timed from this same animation.
  useEffect(() => {
    if (calmMotion()) {
      const timer = setTimeout(() => playUnlock(soundRef.current), 600);
      return () => clearTimeout(timer);
    }
    const at = (t) => [0, 1].map((k) => (1 - t) ** 3 * curve[0][k] + 3 * (1 - t) ** 2 * t * curve[1][k] + 3 * (1 - t) * t * t * curve[2][k] + t ** 3 * curve[3][k]);
    // Even steps along the road, up to just below the new world.
    const points = [at(0)];
    for (let t = 0.01; t < 1 && at(t)[1] > endY + half + 16; t += 0.01) points.push(at(t));
    const far = points.reduce((sum, p, i) => [...sum, i ? sum[i - 1] + Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) : 0], []);
    const along = (part) => points[far.findIndex((d) => d >= far.at(-1) * part - 0.01)];

    const time = (ms) => ms / WALK_MS;
    const move = ([x, y]) => `${x - topX}px ${y - topY}px`;
    const go = [{ offset: 0, translate: move(points[0]) }];
    const jump = [{ offset: 0, transform: 'none' }];
    HOPS.forEach(([up, down, high, to]) => {
      const crouch = high > 50 ? 180 : 50;
      go.push({ offset: time(up), translate: go.at(-1).translate }, { offset: time(down), translate: to === 'top' ? '0px 0px' : move(along(to)) });
      jump.push(
        { offset: time(up - crouch - 1), transform: 'none' },
        { offset: time(up - 1), transform: high > 50 ? 'scale(1.16, 0.8)' : 'scale(1.06, 0.93)', easing: 'ease-out' },
        { offset: time((up + down) / 2), transform: `translateY(${-high}px) scale(0.96, 1.05)`, easing: 'ease-in' },
        { offset: time(down), transform: 'none', easing: 'ease-out' },
        { offset: time(down + 35), transform: high > 50 ? 'scale(1.2, 0.76)' : 'scale(1.1, 0.88)' },
      );
      // The next crouch starts from this squash when the hops are close together.
      const following = HOPS.find(([later]) => later > down);
      if (!following || following[0] - down > 130) jump.push({ offset: time(down + 110), transform: 'none' });
    });
    jump.sort((a, b) => a.offset - b.offset);
    const walk = walkRef.current.animate(go, { duration: WALK_MS, fill: 'backwards' });
    const hops = walkRef.current.firstChild.animate(jump, { duration: WALK_MS });

    let timers = [];
    let gone = false;
    walk.ready.then(() => {
      if (gone) return;
      const later = (ms, play) => timers.push(setTimeout(play, Math.max(0, ms - SOUND_LEAD_MS - walk.currentTime)));
      HOPS.forEach(([, down, high], i) => later(down, () => playStep(soundRef.current, i, high > 50)));
      later(3560, () => playUnlock(soundRef.current));
    }, () => {});
    return () => {
      gone = true;
      timers.forEach(clearTimeout);
      timers = [];
      walk.cancel();
      hops.cancel();
    };
  }, [w, h]);

  return (
    <>
      <svg className="wf-road" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <path d={road} stroke="rgba(255,255,255,0.12)" />
        <path d={road} stroke="var(--next)" strokeOpacity="0.55" pathLength="1" className="is-lit" />
      </svg>
      <div className="wf-head wf-head--before" style={{ '--leave': '2.6s' }} aria-hidden="true"><p className="wf-title">A new world!</p></div>
      <div className="wf-head wf-head--after" style={{ '--come': '4.5s', '--w': next.color }}>
        <h1>{next.title}</h1>
        <p>{next.topic}</p>
      </div>
      <span className="wf-node wf-node--from"><WorldArt num={world} /></span>
      <span className="wf-node wf-node--to"><WorldArt num={world + 1} /></span>
      <Lock className="wf-lock" strokeWidth={2.5} aria-hidden="true" />
      <div ref={walkRef} className="wf-walk" style={{ left: topX, top: topY }}><Pic src={gullyArt(world + 1, 'happy')} /></div>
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
 * World 10 ends with a real gift, for one account only (docs/CLOUD_PLAN.md). `giftOnly` opens just that, so he can see it again.
 */
export function WorldFinished({ world, outcome, totalStars, name, giftOnly = false, soundEnabled, onDone }) {
  const last = world === WORLDS.length;
  const [hasGift] = useState(canSeeGift);
  const parts = giftOnly ? ['gift'] : last ? ['ball', 'stars', 'cup', ...(hasGift ? ['gift'] : [])] : ['ball', 'stars', 'grow', 'next'];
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
    if (!giftOnly) loadRecordings();
    // Load the later pictures now, so nothing pops in half way.
    const later = last
      ? [cup, GIFT_ART, gullyArt(10, 'thinking'), ...WORLDS.flatMap((x) => [gullyArt(x.num, 'happy'), rivalArt(x.num, 'clap')])]
      : [gullyArt(world), gullyArt(world + 1), gullyArt(world + 1, 'happy'), rivalArt(world, 'clap'), rivalArt(world + 1)];
    for (const src of later) new Image().src = src;
    return () => window.removeEventListener('resize', measure);
  }, [giftOnly, last, world]);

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
      ) : part === 'cup' && hasGift ? (
        <button type="button" className="wf__go" onClick={goOn}>
          Wait, what is that? <GiftIcon size={22} strokeWidth={2.5} aria-hidden="true" />
        </button>
      ) : part === 'gift' && !giftOpened ? null : (
        <button type="button" className="wf__go" onClick={onDone}>
          {next ? `Go to ${next.title}` : giftOnly ? 'Close' : hasGift ? "Let's go and get it!" : 'Back to the map'} {giftOnly ? null : <ArrowRight size={20} strokeWidth={2.75} aria-hidden="true" />}
        </button>
      )}
    </section>
  );
}
