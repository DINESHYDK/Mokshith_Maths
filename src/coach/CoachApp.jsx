import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronRight,
  CircleAlert,
  Clock,
  Lightbulb,
  Lock,
  LogOut,
  RefreshCw,
  Search,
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
    <span>Gully Maths<small>Coach</small></span>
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
        <p className="muted">Restricted to coaches. Player accounts do not work here.</p>
        <label>Coach name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" autoCapitalize="none" required /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></label>
        {problem ? <p className="problem" role="alert">{problem}</p> : null}
        <button type="submit" className="main-btn" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </main>
  );
}

const many = (n, word) => `${n.toLocaleString()} ${word}${n === 1 ? '' : 's'}`;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SHORT_DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const SHOWN = 50;

const worldTitle = (num) => WORLDS[num - 1]?.title ?? `World ${num}`;

const statusTone = (week) => {
  if (week.questions < 8 || week.percent === null) return 'muted';
  if (week.percent >= 85) return 'good';
  if (week.percent >= 70) return 'neutral';
  return 'warn';
};

const Look = ({ look }) => (
  <span className={`tag ${look.kind === 'new' ? 'tag--muted' : 'tag--warn'}`}>
    {look.kind === 'new' ? null : <CircleAlert size={14} aria-hidden="true" />}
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
          <b>{p.name}</b>
          <small>
            {playedWhen(p.ago)}
            {p.streak > 1 ? ` · ${p.streak}d streak` : ''}
            {p.now ? ` · ${p.now.title} L${p.now.level}` : ' · Completed'}
          </small>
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
            <span className={`tag tag--${tone}`}>{p.week.percent}% · {goes.word}</span>
          ) : (
            <span className="tag tag--muted">{p.look?.text ?? 'Not started'}</span>
          )}
        </span>
        <ChevronRight size={18} className="row__chev" aria-hidden="true" />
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
        <h1>Players</h1>
        <p className="muted">
          {today ? `${today} of ${many(players.length, 'player')} practised today.` : 'No practice logged today yet.'}{' '}
          {needLook ? `${many(needLook, 'player')} flagged for review at the top.` : 'No players currently flagged.'}
        </p>
      </div>

      <div className="overview-grid">
        <div className="panel stat-card">
          <span className="stat-card__label">Practised today</span>
          <strong className="stat-card__value">{today} <small>/ {players.length}</small></strong>
        </div>
        <div className="panel stat-card">
          <span className="stat-card__label">Active last 7 days</span>
          <strong className="stat-card__value">{activeWeek} <small>/ {players.length}</small></strong>
        </div>
        <div className={`panel stat-card ${needLook ? 'stat-card--warn' : ''}`}>
          <span className="stat-card__label">Needs attention</span>
          <strong className="stat-card__value">{needLook}</strong>
        </div>
      </div>

      <div className="tools">
        <div className="chips" role="group" aria-label="Filter players">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); setShown(SHOWN); }}>
              {f.name} <span>{players.filter(f.has).length}</span>
            </button>
          ))}
        </div>
        <div className="search-box">
          <Search size={16} aria-hidden="true" />
          <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setShown(SHOWN); }} aria-label="Find a player by name" placeholder="Search player" />
        </div>
      </div>

      {found.length ? (
        <ul className="panel list">{found.slice(0, shown).map((p) => <Row key={p.name} player={p} />)}</ul>
      ) : (
        <p className="panel empty-msg" role="status">{text ? 'No player matches that name.' : 'No players in this view.'}</p>
      )}
      {found.length > shown ? (
        <button type="button" className="soft-btn more" onClick={() => setShown(shown + SHOWN)}>
          Show more ({found.length - shown} remaining)
        </button>
      ) : null}
    </main>
  );
}

const shade = (n) => (n >= 40 ? 3 : n >= 15 ? 2 : 1);
const dayName = (date) => date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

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
  if (!d.questions) return `${many(d.rounds, 'round')}, lessons only`;
  return [many(d.rounds, 'round'), many(d.questions, 'question'), `${d.percent}% first try`, d.minutes ? `${d.minutes} min` : null].filter(Boolean).join(', ');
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
        <span className="muted">{activeDays} active {activeDays === 1 ? 'day' : 'days'}</span>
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
              className={`cal-day ${d.rounds ? `s${shade(d.questions)}` : 's0'}`}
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
          <b>{day.today ? `Today · ${dayName(day.date)}` : dayName(day.date)}</b>
          <span className={`tag ${day.rounds ? 'tag--good' : 'tag--muted'}`}>
            {day.rounds ? 'Practised' : 'No practice'}
          </span>
        </div>
        {day.rounds ? (
          day.questions ? (
            <dl className="day-stats">
              <div><dt>Questions</dt><dd>{day.questions.toLocaleString()}</dd></div>
              <div><dt>First-try</dt><dd>{day.percent}%</dd></div>
              <div><dt>Rounds</dt><dd>{day.rounds}</dd></div>
              <div><dt>Time</dt><dd>{day.minutes ? `${day.minutes}m` : '<1m'}</dd></div>
            </dl>
          ) : (
            <p className="muted">{many(day.rounds, 'round')}, lessons only.</p>
          )
        ) : (
          <p className="muted">Select any shaded date above to view that day&apos;s metrics.</p>
        )}
      </div>

      <p className="key muted">
        <span>Questions/day:</span>
        <span><i className="s0" />0</span>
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
        <Check size={18} aria-hidden="true" />
        <p>{p.week.questions || p.strong.length ? 'No weak topics flagged right now.' : 'Weak topics and coaching notes will appear here after more practice.'}</p>
      </div>
    );
  }
  return (
    <ul className="help">
      {p.help.map((t) => {
        const lowAcc = t.percent !== null && t.percent < 75;
        return (
          <li key={t.skill} className="help-item">
            <div className="help-item__head">
              <div>
                <span className="meta-label">World {t.world} · {worldTitle(t.world)}</span>
                <h3>{t.name}</h3>
              </div>
              {t.percent !== null ? (
                <span className={`tag ${lowAcc ? 'tag--bad' : 'tag--warn'}`}>
                  {t.percent}% ({t.right}/{t.questions})
                </span>
              ) : (
                <span className="tag tag--warn">Repeated misses</span>
              )}
            </div>

            {t.percent !== null ? (
              <div className="bar-wrap">
                <div className="bar">
                  <i className={lowAcc ? 'is-bad' : 'is-warn'} style={{ width: `${t.percent}%` }} />
                </div>
                <small className="muted">
                  {t.right} of {t.questions} first try (last 4 weeks)
                  {!lowAcc ? ' · Flagged due to repeated misses on specific questions' : ''}
                </small>
              </div>
            ) : null}

            {t.missed.length ? (
              <div className="missed">
                <span className="missed__label">Missed questions to review together</span>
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
              <Lightbulb size={16} aria-hidden="true" />
              <p><b>Method:</b> {TIPS[t.skill]}</p>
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
      {strong.map((t) => (
        <li key={t.skill} className="strong-card">
          <div className="strong-card__top">
            <div className="strong-card__title">
              <b>{t.name}</b>
              <small>World {t.world} · {worldTitle(t.world)}</small>
            </div>
            <span className="tag tag--good">{t.percent}%</span>
          </div>
          <div className="strong-card__foot">
            <div className="bar bar--sm"><i className="is-good" style={{ width: `${t.percent}%` }} /></div>
            <small>{t.right}/{t.questions}</small>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Journey({ player: p }) {
  const totalOutOf = p.worlds.reduce((s, w) => s + w.outOf, 0);
  const overallPct = totalOutOf ? Math.round((p.stars / totalOutOf) * 100) : 0;

  return (
    <div className="journey">
      <div className="journey-head">
        <div>
          <h2 id="map">Curriculum progress</h2>
          <p className="muted">10 worlds · 100 levels</p>
        </div>
        <div className="journey-total">
          <strong>{p.stars} / {totalOutOf} stars <small>({overallPct}%)</small></strong>
          <div className="bar bar--sm"><i className="is-good" style={{ width: `${overallPct}%` }} /></div>
        </div>
      </div>

      {p.now ? (
        <div className="journey-now">
          <span className="tag tag--neutral">Current</span>
          <p>
            <b>World {p.now.world}: {p.now.title}</b> — Level {p.now.level}: {p.now.name}
          </p>
          {p.now.tries >= 2 ? <span className="tag tag--warn">{p.now.tries} attempts</span> : null}
        </div>
      ) : (
        <div className="journey-now">
          <span className="tag tag--good">Complete</span>
          <p><b>All 10 worlds completed.</b></p>
        </div>
      )}

      <ol className="worlds">
        {p.worlds.map((w) => {
          const pct = w.outOf ? Math.round((w.stars / w.outOf) * 100) : 0;
          const isLocked = w.state === 'later' && !w.stars;
          return (
            <li key={w.num} className={`world-item is-${w.state}`} aria-current={w.state === 'now' ? 'step' : undefined}>
              <span className="world-item__num" aria-hidden="true">
                {w.state === 'done' ? <Check size={15} strokeWidth={2.5} /> : isLocked ? <Lock size={14} /> : w.num}
              </span>
              <div className="world-item__body">
                <div className="world-item__top">
                  <b>{w.title}</b>
                  {w.state === 'now' && p.now ? <span className="tag tag--neutral">Level {p.now.level}/10</span> : null}
                  {w.state === 'done' ? <span className="tag tag--good">Completed</span> : null}
                </div>
                <small className="world-item__topic">{w.topic}</small>
                {!isLocked ? (
                  <div className="world-item__progress">
                    <div className="bar bar--xs"><i className={w.state === 'done' ? 'is-good' : 'is-neutral'} style={{ width: `${pct}%` }} /></div>
                    <small>{w.stars}/{w.outOf}</small>
                  </div>
                ) : null}
              </div>
              {isLocked ? <small className="world-item__locked">Not started</small> : null}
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
      <a className="back" href="#"><ArrowLeft size={16} aria-hidden="true" />All players</a>

      <header className="player-hero">
        <div className="player-hero__title">
          <h1>{p.name}</h1>
          <span className={`tag ${p.ago === 0 ? 'tag--good' : p.ago !== null && p.ago >= 3 ? 'tag--warn' : 'tag--muted'}`}>
            {playedWhen(p.ago)}
          </span>
          {p.streak > 1 ? <span className="tag tag--neutral">{p.streak}-day streak</span> : null}
        </div>
        <p className="muted">Last synced {timeAgo(p.synced)}.</p>
      </header>

      {p.look && p.look.kind !== 'new' ? (
        <div className="alert-banner" role="status">
          <CircleAlert size={18} aria-hidden="true" />
          <div>
            <b>{p.look.text}</b>
            {p.look.kind === 'stuck' && TIPS[p.now.skill] ? <p>{p.now.name}: {TIPS[p.now.skill]}</p> : null}
          </div>
        </div>
      ) : null}

      <section className="kpi-grid" aria-label="Weekly summary">
        <article className="panel kpi">
          <div className="kpi__head">
            <span><TrendingUp size={15} aria-hidden="true" /> Accuracy (7d)</span>
            {p.week.percent !== null ? <span className={`tag tag--${tone}`}>{p.week.percent}%</span> : null}
          </div>
          <strong className="kpi__val">{goes.word}</strong>
          <p className="kpi__sub">{p.week.percent !== null ? `${p.week.percent}% first try. ` : ''}{goes.note}</p>
        </article>

        <article className="panel kpi">
          <div className="kpi__head">
            <span><CalendarDays size={15} aria-hidden="true" /> Consistency (7d)</span>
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

        <article className="panel kpi">
          <div className="kpi__head">
            <span><Clock size={15} aria-hidden="true" /> Volume (7d)</span>
          </div>
          <strong className="kpi__val">{p.week.questions ? p.week.questions.toLocaleString() : '0'} <small>questions</small></strong>
          <p className="kpi__sub">
            {p.week.questions
              ? `${p.week.minutes ? `~${p.week.minutes} min total` : '<1 min'}${perDay ? ` · ~${perDay}/active day` : ''}`
              : p.week.days ? 'Lessons only this week.' : 'No rounds completed.'}
          </p>
        </article>

        <article className="panel kpi">
          <div className="kpi__head">
            <span>Progress</span>
            <span className="kpi__badge">{p.stars}/{totalOutOf} stars</span>
          </div>
          <strong className="kpi__val">{p.now ? p.now.title : 'Completed'}</strong>
          <p className="kpi__sub">{p.now ? `World ${p.now.world} · Level ${p.now.level}: ${p.now.name}` : 'All 10 worlds finished.'}</p>
        </article>
      </section>

      <div className="split">
        <section className="panel section-card" aria-labelledby="help">
          <div className="section-head">
            <div>
              <h2 id="help">Focus areas</h2>
              <p className="muted">Topics from the last 4 weeks needing review</p>
            </div>
            {p.help.length ? <span className="tag tag--warn">{p.help.length} {p.help.length === 1 ? 'topic' : 'topics'}</span> : null}
          </div>
          <Help player={p} />
        </section>

        <section className="panel section-card" aria-labelledby="when">
          <div className="section-head">
            <div>
              <h2 id="when">Practice history</h2>
              <p className="muted">Select a date to view rounds, accuracy, and time</p>
            </div>
          </div>
          <Calendar weeks={p.calendar} />
        </section>
      </div>

      {p.strong.length ? (
        <section className="panel section-card" aria-labelledby="good">
          <div className="section-head">
            <div>
              <h2 id="good">Strongest topics</h2>
              <p className="muted">Highest first-try accuracy over the last 4 weeks</p>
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
          <RefreshCw size={16} className={loading ? 'spin' : ''} aria-hidden="true" />
          <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
        </button>
        <button type="button" className="soft-btn soft-btn--danger" onClick={onSignOut} aria-label="Sign out">
          <LogOut size={16} aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </header>
      {problem ? <p className="problem" role="alert">{problem}</p> : null}
      {!players.length ? (
        <main className="coach-main">
          <h1>No players yet</h1>
          <p className="muted">Players appear here once they create an account in the app.</p>
        </main>
      ) : chosen ? (
        <PlayerPage key={chosen.name} player={chosen} />
      ) : (
        <PlayerList players={players} />
      )}
      <footer className="muted">Only registered player accounts appear here. Demo accounts are excluded.</footer>
    </div>
  );
}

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
  const [data, setData] = useState(undefined);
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

  if (data === undefined) return <main className="gate"><p className="muted" role="status">Loading...</p></main>;
  if (!data) return <SignIn onDone={load} />;
  return <Dashboard data={data} loading={loading} onLoad={load} onSignOut={signOut} problem={problem} />;
}
