import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CalendarDays,
  Check,
  ChevronRight,
  CircleAlert,
  Clock,
  Flame,
  Lightbulb,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Target,
  TrendingUp,
} from 'lucide-react';
import { cleanName, makeCoachKey } from '../cloud/secrets.js';
import { MathText } from '../components/ui/MathText.jsx';
import { WORLDS } from '../engine/worlds/themes.js';
import { FILTERS, howItGoes, playedWhen, readPlayers, timeAgo } from './report.js';
import { TIPS } from './tips.js';

const PROBLEMS = {
  offline: 'The server does not answer. Check the internet and try again.',
  wrong: 'That name and password do not match.',
  'bad-name': 'That name and password do not match.',
  'too-many': 'Too many tries. Wait 15 minutes, then try again.',
};

/** Nothing from here is kept on the device: no storage, and the server marks every answer `no-store`. */
async function ask(method, path, body) {
  let res;
  let data;
  try {
    res = await fetch(`/api/coach/${path}`, {
      method,
      cache: 'no-store',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15_000),
    });
    data = await res.json();
  } catch {
    throw new Error('offline');
  }
  if (!res.ok) throw new Error(data.error);
  return data;
}

const Brand = () => (
  <div className="brand">
    <img src="/icons/icon.svg" alt="" />
    <span>Gully Maths<small>Coach Dashboard</small></span>
  </div>
);

function SignIn({ onDone }) {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setProblem('');
    try {
      await ask('POST', 'login', { name: cleanName(name), key: await makeCoachKey(name, password) });
      await onDone();
    } catch (error) {
      setProblem(PROBLEMS[error.message] ?? 'Something went wrong. Try again in a moment.');
      setBusy(false);
    }
  };
  return (
    <main className="gate">
      <form className="panel gate-card" onSubmit={submit}>
        <Brand />
        <h1>Coach sign in</h1>
        <p className="muted">For grown-ups. Player accounts do not work here.</p>
        <label>Coach name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" autoCapitalize="none" required /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></label>
        {problem ? <p className="problem" role="alert">{problem}</p> : null}
        <button type="submit" className="main-btn" disabled={busy}>{busy ? 'One moment...' : 'Sign in'}</button>
      </form>
    </main>
  );
}

const many = (n, word) => `${n.toLocaleString()} ${word}${n === 1 ? '' : 's'}`;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SHORT_DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SHOWN = 50; // rows at a time

const worldMeta = (num) => WORLDS[num - 1] ?? { title: `World ${num}`, color: '#7DD3FC', ink: '#082336' };

const statusTone = (week) => {
  if (week.questions < 8 || week.percent === null) return 'muted';
  if (week.percent >= 85) return 'great';
  if (week.percent >= 70) return 'good';
  return 'hard';
};

const Look = ({ look }) => (
  <span className={`look ${look.kind === 'new' ? 'is-quiet' : 'is-alert'}`}>
    {look.kind === 'new' ? null : <CircleAlert size={16} aria-hidden="true" />}
    <span>{look.text}</span>
  </span>
);

function Row({ player: p }) {
  const tone = statusTone(p.week);
  const goes = howItGoes(p.week, p.before);
  return (
    <li>
      <a className="row" href={`#${p.name}`}>
        <span className="who">
          <span className="avatar" aria-hidden="true">{p.name.slice(0, 1).toUpperCase()}</span>
          <span className="who__text">
            <b>{p.name}</b>
            <small>
              {playedWhen(p.ago)}
              {p.streak > 1 ? ` · ${p.streak}d streak` : ''}
              {p.now ? ` · ${p.now.title} L${p.now.level}` : ' · Champion'}
            </small>
          </span>
        </span>
        <span className="week">
          <span className="dots" aria-hidden="true">
            {p.dots.map((on, i) => <i key={i} className={on ? 'on' : ''} />)}
          </span>
          <small>{p.week.days}/7 days{p.week.questions ? ` · ${p.week.questions} Qs` : ''}</small>
        </span>
        <span className="state">
          {p.look && p.look.kind !== 'new' ? (
            <Look look={p.look} />
          ) : p.week.percent !== null ? (
            <span className={`pill pill--${tone}`}>{p.week.percent}% · {goes.word}</span>
          ) : (
            <span className="pill pill--muted">{p.look?.text ?? 'Just started'}</span>
          )}
        </span>
        <ChevronRight size={20} className="row__chev" aria-hidden="true" />
      </a>
    </li>
  );
}

function PlayerList({ players }) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [shown, setShown] = useState(SHOWN);
  const today = players.filter((p) => p.ago === 0).length;
  const activeWeek = players.filter((p) => p.week.days > 0).length;
  const needLook = players.filter(FILTERS[1].has).length;
  const text = search.trim().toLowerCase();
  const found = players.filter((p) => FILTERS.find((f) => f.id === filter).has(p) && p.name.includes(text));

  return (
    <main className="coach-main">
      <div className="page-head">
        <h1>{today ? `${today} of ${many(players.length, 'player')} practised today` : 'No one has practised yet today'}</h1>
        <p className="muted lead">
          {needLook ? `${many(needLook, 'player')} may need a look — shown at the top.` : 'Everyone looks on track right now.'} Open any player for details and coaching tips.
        </p>
      </div>

      <div className="overview-grid">
        <div className="panel stat-card stat-card--mint">
          <span className="stat-card__label"><Sparkles size={15} aria-hidden="true" /> Practised today</span>
          <strong className="stat-card__value">{today} <small>/ {players.length}</small></strong>
        </div>
        <div className="panel stat-card stat-card--sky">
          <span className="stat-card__label"><CalendarDays size={15} aria-hidden="true" /> Active this week</span>
          <strong className="stat-card__value">{activeWeek} <small>/ {players.length}</small></strong>
        </div>
        <div className={`panel stat-card ${needLook ? 'stat-card--amber' : 'stat-card--muted'}`}>
          <span className="stat-card__label"><CircleAlert size={15} aria-hidden="true" /> Need a look</span>
          <strong className="stat-card__value">{needLook}</strong>
        </div>
      </div>

      <div className="tools">
        <div className="chips" role="group" aria-label="Show">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); setShown(SHOWN); }}>
              {f.name} <span>{players.filter(f.has).length}</span>
            </button>
          ))}
        </div>
        <div className="search-box">
          <Search size={17} aria-hidden="true" />
          <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setShown(SHOWN); }} aria-label="Find a player by name" placeholder="Find a player" />
        </div>
      </div>

      {found.length ? (
        <ul className="panel list">{found.slice(0, shown).map((p) => <Row key={p.name} player={p} />)}</ul>
      ) : (
        <p className="panel empty-msg" role="status">{text ? 'No player here has that name.' : 'Nobody here right now.'}</p>
      )}
      {found.length > shown ? (
        <button type="button" className="soft-btn more" onClick={() => setShown(shown + SHOWN)}>
          Show more ({found.length - shown} left)
        </button>
      ) : null}
    </main>
  );
}

/** Darker to brighter: some questions, a good day, a big day. */
const shade = (n) => (n >= 40 ? 3 : n >= 15 ? 2 : 1);
const dayName = (date) => date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

function calendarRange(days) {
  if (!days.length) return '';
  const first = days[0].date;
  const last = days.at(-1).date;
  const fMonth = MONTHS[first.getMonth()];
  const lMonth = MONTHS[last.getMonth()];
  if (first.getFullYear() !== last.getFullYear()) {
    return `${fMonth} ${first.getFullYear()} – ${lMonth} ${last.getFullYear()}`;
  }
  return fMonth === lMonth ? `${lMonth} ${last.getFullYear()}` : `${fMonth} – ${lMonth} ${last.getFullYear()}`;
}

function dayInWords(d) {
  if (!d.rounds) return 'no practice';
  if (!d.questions) return `${many(d.rounds, 'round')}, all lessons`;
  return [many(d.rounds, 'round'), many(d.questions, 'question'), `${d.percent}% right first time`, d.minutes ? `about ${d.minutes} min` : null].filter(Boolean).join(', ');
}

function Calendar({ weeks }) {
  const all = weeks.flat().filter(Boolean);
  const firstKey = all[0]?.key;
  const latestActive = [...all].reverse().find((d) => d.rounds > 0);
  const [key, setKey] = useState(() => (all.at(-1)?.rounds ? all.at(-1).key : latestActive?.key ?? all.at(-1).key));
  const day = all.find((d) => d.key === key) ?? all.at(-1);
  const activeDays = all.filter((d) => d.rounds > 0).length;

  return (
    <div className="cal-wrap">
      <div className="cal-meta">
        <span className="cal-range">{calendarRange(all)}</span>
        <span className="cal-active">{activeDays} active {activeDays === 1 ? 'day' : 'days'}</span>
      </div>

      <div className="calendar">
        {DAYS.map((d) => <span key={d} className="cal-dow" aria-hidden="true">{d}</span>)}
        {weeks.flat().map((d, i) => {
          if (!d) return <span key={i} className="cal-future" aria-hidden="true" />;
          const showMonth = d.date.getDate() === 1 || d.key === firstKey;
          return (
            <button
              key={d.key}
              type="button"
              className={`cal-day ${d.rounds ? `s${shade(d.questions)}` : 's0'} ${showMonth ? 'has-month' : ''}`}
              aria-pressed={d.key === day.key}
              aria-current={d.today ? 'date' : undefined}
              aria-label={`${dayName(d.date)}: ${dayInWords(d)}`}
              onClick={() => setKey(d.key)}
            >
              {showMonth ? <em className="cal-month">{MONTHS[d.date.getMonth()]}</em> : null}
              <span>{d.date.getDate()}</span>
            </button>
          );
        })}
      </div>

      <div className="day-card" role="status" aria-live="polite">
        <div className="day-card__head">
          <b>{day.today ? `Today (${dayName(day.date)})` : dayName(day.date)}</b>
          {day.rounds ? (
            <span className="pill pill--great">Practised</span>
          ) : (
            <span className="pill pill--muted">No practice</span>
          )}
        </div>
        {day.rounds ? (
          day.questions ? (
            <dl className="day-stats">
              <div><dt>Questions</dt><dd>{day.questions.toLocaleString()}</dd></div>
              <div><dt>First-try</dt><dd>{day.percent}%</dd></div>
              <div><dt>Rounds</dt><dd>{day.rounds}</dd></div>
              <div><dt>Thinking</dt><dd>{day.minutes ? `${day.minutes}m` : '<1m'}</dd></div>
            </dl>
          ) : (
            <p className="muted">{many(day.rounds, 'round')}, all picture lessons.</p>
          )
        ) : (
          <p className="muted">Tap any shaded day above to see that day&apos;s practice details.</p>
        )}
      </div>

      <p className="key muted">
        <span>Questions/day:</span>
        <span><i className="s0" />None</span>
        <span><i className="s1" />1–14</span>
        <span><i className="s2" />15–39</span>
        <span><i className="s3" />40+</span>
      </p>
    </div>
  );
}

function Help({ player: p }) {
  if (!p.help.length) {
    return (
      <div className="help-empty">
        <Check size={22} aria-hidden="true" />
        <p>{p.week.questions || p.strong.length ? 'Nothing stands out as tricky right now! Ask them to show you a favourite trick from the game.' : 'After some practice, topics that need help will show up here with quick coaching tips.'}</p>
      </div>
    );
  }
  return (
    <ul className="help">
      {p.help.map((t) => {
        const w = worldMeta(t.world);
        const lowAcc = t.percent !== null && t.percent < 75;
        return (
          <li key={t.skill} className="help-item">
            <div className="help-item__head">
              <div>
                <span className="world-tag" style={{ '--w': w.color }}>
                  <i aria-hidden="true" />World {t.world} · {w.title}
                </span>
                <h3>{t.name}</h3>
              </div>
              {t.percent !== null ? (
                <span className={`pill ${lowAcc ? 'pill--coral' : 'pill--amber'}`}>
                  {t.percent}% <small>({t.right}/{t.questions})</small>
                </span>
              ) : (
                <span className="pill pill--amber">Repeated misses</span>
              )}
            </div>

            {t.percent !== null ? (
              <div className="bar-wrap">
                <div className="bar">
                  <i className={lowAcc ? 'is-coral' : 'is-amber'} style={{ width: `${t.percent}%` }} />
                </div>
                <small className="muted">
                  {t.right} of {t.questions} right first time (last 4 weeks)
                  {!lowAcc ? ' · Flagged because a few questions were missed more than once' : ''}
                </small>
              </div>
            ) : null}

            {t.missed.length ? (
              <div className="missed">
                <span className="missed__label">Practice these together:</span>
                <div className="missed__chips">
                  {t.missed.map((f) => (
                    <span key={f.display} className="fact-chip">
                      <b><MathText>{f.display}</MathText></b>
                      {f.misses > 1 ? <em title={`Missed ${f.misses} times`}>{f.misses}×</em> : null}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="tip-box">
              <Lightbulb size={18} aria-hidden="true" />
              <p><b>Try this trick:</b> {TIPS[t.skill]}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Strong({ strong }) {
  return (
    <ul className="strong-grid">
      {strong.map((t) => {
        const w = worldMeta(t.world);
        return (
          <li key={t.skill} className="strong-card">
            <div className="strong-card__top">
              <span className="strong-card__icon" aria-hidden="true"><Check size={16} strokeWidth={3} /></span>
              <div className="strong-card__title">
                <b>{t.name}</b>
                <small>World {t.world} · {w.title}</small>
              </div>
              <span className="pill pill--great">{t.percent}%</span>
            </div>
            <div className="strong-card__foot">
              <div className="bar bar--sm"><i className="is-mint" style={{ width: `${t.percent}%` }} /></div>
              <small>{t.right} of {t.questions} first try</small>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Journey({ player: p }) {
  const totalOutOf = p.worlds.reduce((s, w) => s + w.outOf, 0);
  const overallPct = totalOutOf ? Math.round((p.stars / totalOutOf) * 100) : 0;
  const nowWorld = p.now ? worldMeta(p.now.world) : null;

  return (
    <div className="journey">
      <div className="journey-head">
        <div>
          <h2 id="map">Journey through the game</h2>
          <p className="muted">10 worlds · 100 levels</p>
        </div>
        <div className="journey-total">
          <strong><Star size={17} aria-hidden="true" /> {p.stars} <small>/ {totalOutOf} stars ({overallPct}%)</small></strong>
          <div className="bar bar--sm"><i className="is-lime" style={{ width: `${overallPct}%` }} /></div>
        </div>
      </div>

      {p.now ? (
        <div className="journey-now" style={{ '--w': nowWorld.color }}>
          <span className="journey-now__badge">Currently playing</span>
          <p>
            <b>World {p.now.world}: {p.now.title}</b> — Level {p.now.level}: {p.now.name}
          </p>
          {p.now.tries >= 2 ? <span className="pill pill--amber">{p.now.tries} tries here</span> : null}
        </div>
      ) : (
        <div className="journey-now is-complete">
          <span className="journey-now__badge">Champion</span>
          <p><b>All 10 worlds are won!</b> Every boss beaten.</p>
        </div>
      )}

      <ol className="worlds">
        {p.worlds.map((w) => {
          const meta = worldMeta(w.num);
          const pct = w.outOf ? Math.round((w.stars / w.outOf) * 100) : 0;
          const isLocked = w.state === 'later' && !w.stars;
          return (
            <li key={w.num} className={`world-item is-${w.state}`} style={{ '--w': meta.color }} aria-current={w.state === 'now' ? 'step' : undefined}>
              <span className="world-item__num" aria-hidden="true">
                {w.state === 'done' ? <Check size={17} strokeWidth={3} /> : isLocked ? <Lock size={15} /> : w.num}
              </span>
              <div className="world-item__body">
                <div className="world-item__top">
                  <b>{w.title}</b>
                  {w.state === 'now' && p.now ? <span className="world-item__tag">Level {p.now.level}/10</span> : null}
                  {w.state === 'done' ? <span className="world-item__done">Cleared</span> : null}
                </div>
                <small className="world-item__topic">{w.topic}</small>
                {!isLocked ? (
                  <div className="world-item__progress">
                    <div className="bar bar--xs"><i style={{ width: `${pct}%`, background: w.state === 'done' ? 'var(--mint)' : 'var(--w)' }} /></div>
                    <small>{w.stars}/{w.outOf} ★</small>
                  </div>
                ) : null}
              </div>
              {isLocked ? <small className="world-item__locked">Locked</small> : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function PlayerPage({ player: p }) {
  const goes = howItGoes(p.week, p.before);
  const tone = statusTone(p.week);
  const last7 = p.calendar.flat().filter(Boolean).slice(-7);
  const perDay = p.week.days ? Math.round(p.week.questions / p.week.days) : 0;
  const totalOutOf = p.worlds.reduce((s, w) => s + w.outOf, 0);

  return (
    <main className="coach-main">
      <a className="back" href="#"><ArrowLeft size={18} aria-hidden="true" />All players</a>

      <header className="player-hero">
        <span className="avatar avatar--lg" aria-hidden="true">{p.name.slice(0, 1).toUpperCase()}</span>
        <div className="player-hero__info">
          <div className="player-hero__title">
            <h1>{p.name}</h1>
            <span className={`pill pill--${p.ago === 0 ? 'great' : p.ago !== null && p.ago >= 3 ? 'amber' : 'muted'}`}>
              {playedWhen(p.ago)}
            </span>
            {p.streak > 1 ? (
              <span className="pill pill--peach"><Flame size={14} aria-hidden="true" />{p.streak}-day streak</span>
            ) : null}
          </div>
          <p className="muted">Last saved online {timeAgo(p.synced)}.</p>
        </div>
      </header>

      {p.look && p.look.kind !== 'new' ? (
        <div className="alert-banner" role="status">
          <CircleAlert size={20} aria-hidden="true" />
          <div>
            <b>{p.look.text}</b>
            {p.look.kind === 'stuck' && TIPS[p.now.skill] ? <p>{p.now.name}: {TIPS[p.now.skill]}</p> : null}
          </div>
        </div>
      ) : null}

      <section className="kpi-grid" aria-label="Weekly summary">
        <article className={`panel kpi kpi--${tone}`}>
          <div className="kpi__head">
            <span><TrendingUp size={16} aria-hidden="true" /> How it is going</span>
            {p.week.percent !== null ? <span className={`pill pill--${tone}`}>{p.week.percent}%</span> : null}
          </div>
          <strong className="kpi__val">{goes.word}</strong>
          <p className="kpi__sub">{p.week.percent !== null ? `${p.week.percent}% first try. ` : ''}{goes.note}</p>
        </article>

        <article className="panel kpi kpi--sky">
          <div className="kpi__head">
            <span><CalendarDays size={16} aria-hidden="true" /> Last 7 days</span>
            <span className="kpi__badge">{p.week.days}/7</span>
          </div>
          <strong className="kpi__val">{p.week.days} of 7 days</strong>
          <div className="week-strip" aria-label="Days practised in the last 7 days">
            {last7.map((d) => (
              <span key={d.key} className={`week-pill ${d.rounds ? 'is-on' : ''} ${d.today ? 'is-today' : ''}`} title={`${dayName(d.date)}: ${dayInWords(d)}`}>
                {SHORT_DAYS[d.date.getDay()]}
              </span>
            ))}
          </div>
        </article>

        <article className="panel kpi kpi--lavender">
          <div className="kpi__head">
            <span><Clock size={16} aria-hidden="true" /> Practice effort</span>
          </div>
          <strong className="kpi__val">{p.week.questions ? p.week.questions.toLocaleString() : '0'} <small>questions</small></strong>
          <p className="kpi__sub">
            {p.week.questions
              ? `${p.week.minutes ? `~${p.week.minutes} min thinking` : 'Under 1 min'}${perDay ? ` · ~${perDay}/active day` : ''}`
              : p.week.days ? 'Only picture lessons this week.' : 'No rounds played this week.'}
          </p>
        </article>

        <article className="panel kpi kpi--peach">
          <div className="kpi__head">
            <span><Star size={16} aria-hidden="true" /> Game progress</span>
            <span className="kpi__badge">{p.stars}/{totalOutOf} ★</span>
          </div>
          <strong className="kpi__val">{p.now ? p.now.title : 'All cleared!'}</strong>
          <p className="kpi__sub">{p.now ? `World ${p.now.world} · Level ${p.now.level}: ${p.now.name}` : 'All 10 worlds completed.'}</p>
        </article>
      </section>

      <div className="split">
        <section className="panel section-card" aria-labelledby="help">
          <div className="section-head">
            <div>
              <h2 id="help"><Target size={19} aria-hidden="true" /> How you can help</h2>
              <p className="muted">Topics from the last 4 weeks worth a quick chat</p>
            </div>
            {p.help.length ? <span className="pill pill--amber">{p.help.length} {p.help.length === 1 ? 'topic' : 'topics'}</span> : null}
          </div>
          <Help player={p} />
        </section>

        <section className="panel section-card" aria-labelledby="when">
          <div className="section-head">
            <div>
              <h2 id="when"><CalendarDays size={19} aria-hidden="true" /> Days of practice</h2>
              <p className="muted">Tap any day to inspect rounds and accuracy</p>
            </div>
          </div>
          <Calendar weeks={p.calendar} />
        </section>
      </div>

      {p.strong.length ? (
        <section className="panel section-card" aria-labelledby="good">
          <div className="section-head">
            <div>
              <h2 id="good"><Award size={19} aria-hidden="true" /> Good at — worth some praise!</h2>
              <p className="muted">Strongest first-try topics in the last 4 weeks</p>
            </div>
          </div>
          <Strong strong={p.strong} />
        </section>
      ) : null}

      <section className="panel section-card" aria-labelledby="map">
        <Journey player={p} />
      </section>
    </main>
  );
}

/** The open player is in the address after `#`, so Back works. The browser never sends that part to a server. */
function useOpenName() {
  const read = () => window.location.hash.slice(1);
  const [name, setName] = useState(read);
  useEffect(() => {
    const go = () => { setName(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', go);
    return () => window.removeEventListener('hashchange', go);
  }, []);
  return name;
}

function Dashboard({ data, loading, onLoad, onSignOut, problem }) {
  const open = useOpenName();
  const players = useMemo(() => readPlayers(data.players), [data]);
  const chosen = players.find((p) => p.name === open);
  return (
    <div className="shell">
      <header className="top">
        <Brand />
        <button type="button" className="soft-btn" disabled={loading} onClick={onLoad} aria-label="Refresh players">
          <RefreshCw size={18} className={loading ? 'spin' : ''} aria-hidden="true" />
          <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
        </button>
        <button type="button" className="soft-btn soft-btn--danger" onClick={onSignOut} aria-label="Sign out">
          <LogOut size={18} aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </header>
      {problem ? <p className="problem" role="alert">{problem}</p> : null}
      {!players.length ? (
        <main className="coach-main">
          <h1>No players yet</h1>
          <p className="muted lead">A player shows here after making an account in the game: Sign in, then Make an account.</p>
        </main>
      ) : chosen ? (
        <PlayerPage key={chosen.name} player={chosen} />
      ) : (
        <PlayerList players={players} />
      )}
      <footer className="muted">Only players with an account show here. Test accounts do not.</footer>
    </div>
  );
}

/** The server sends 100 players at a time. */
async function loadAll() {
  const players = [];
  let after = '';
  do {
    const part = await ask('GET', `players?after=${encodeURIComponent(after)}`);
    players.push(...part.players);
    after = part.next;
  } while (after);
  return { players };
}

export function CoachApp() {
  const [data, setData] = useState(undefined); // undefined while asking, null when signed out
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await loadAll());
      setProblem('');
    } catch (error) {
      if (error.message === 'signed-out') setData(null);
      else {
        setProblem(PROBLEMS[error.message] ?? 'Something went wrong. Try again in a moment.');
        setData((old) => old ?? null);
      }
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
    const look = () => { if (!document.hidden) load(); };
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, [load]);
  const signOut = async () => {
    try {
      await ask('POST', 'logout', {});
      setData(null);
    } catch {
      setProblem('Could not sign out. Check the internet and try again.');
    }
  };

  if (data === undefined) return <main className="gate"><p className="muted" role="status">Loading coach dashboard...</p></main>;
  if (!data) return <SignIn onDone={load} />;
  return <Dashboard data={data} loading={loading} onLoad={load} onSignOut={signOut} problem={problem} />;
}
