import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, CircleAlert, Lightbulb, LogOut, RefreshCw } from 'lucide-react';
import { cleanName, makeCoachKey } from '../cloud/secrets.js';
import { MathText } from '../components/ui/MathText.jsx';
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
  <div className="brand"><img src="/icons/icon.svg" alt="" /><span>Gully Maths<small>Coach</small></span></div>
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
      <form className="panel" onSubmit={submit}>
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

const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SHOWN = 50; // rows at a time

const Look = ({ look }) => (
  <span className={`look ${look.kind === 'new' ? 'quiet' : ''}`}>{look.kind === 'new' ? null : <CircleAlert size={17} aria-hidden="true" />}{look.text}</span>
);

function Row({ player: p }) {
  return (
    <li>
      <a className="row" href={`#${p.name}`}>
        <span className="who"><b>{p.name}</b><small>{playedWhen(p.ago)}</small></span>
        <span className="week">
          <span className="dots" aria-hidden="true">{p.dots.map((on, i) => <i key={i} className={on ? 'on' : ''} />)}</span>
          <small>{p.week.days} of 7 days</small>
        </span>
        <span className="state">{p.look && p.look.kind !== 'new' ? <Look look={p.look} /> : p.week.percent === null ? null : howItGoes(p.week, p.before).word}</span>
        <ChevronRight size={20} aria-hidden="true" />
      </a>
    </li>
  );
}

function PlayerList({ players }) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [shown, setShown] = useState(SHOWN);
  const today = players.filter((p) => p.ago === 0).length;
  const look = players.filter(FILTERS[1].has).length;
  const text = search.trim().toLowerCase();
  const found = players.filter((p) => FILTERS.find((f) => f.id === filter).has(p) && p.name.includes(text));
  return (
    <main>
      <h1>{today ? `${today} of ${many(players.length, 'player')} practised today` : 'No one has practised yet today'}</h1>
      <p className="muted lead">{look ? `${many(look, 'player')} may need a look. They are at the top.` : 'Nobody needs help right now.'} Open a player to see how it is going and how to help.</p>
      <div className="tools">
        <div className="chips" role="group" aria-label="Show">
          {FILTERS.map((f) => <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); setShown(SHOWN); }}>{f.name} <span>{players.filter(f.has).length}</span></button>)}
        </div>
        <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setShown(SHOWN); }} aria-label="Find a player by name" placeholder="Find a player" />
      </div>
      {found.length ? <ul className="panel list">{found.slice(0, shown).map((p) => <Row key={p.name} player={p} />)}</ul> : <p className="panel" role="status">{text ? 'No player here has that name.' : 'Nobody here right now.'}</p>}
      {found.length > shown ? <button type="button" className="soft-btn more" onClick={() => setShown(shown + SHOWN)}>Show more ({found.length - shown} left)</button> : null}
    </main>
  );
}

/** Darker to brighter: some questions, a good day, a big day. */
const shade = (n) => (n >= 40 ? 3 : n >= 15 ? 2 : 1);
const dayName = (date) => date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

function dayInWords(d) {
  if (!d.rounds) return 'no practice';
  if (!d.questions) return `${many(d.rounds, 'round')}, all lessons`;
  return [many(d.rounds, 'round'), many(d.questions, 'question'), `${d.percent}% right first time`, d.minutes ? `about ${d.minutes} min` : null].filter(Boolean).join(', ');
}

function Calendar({ weeks }) {
  const all = weeks.flat().filter(Boolean);
  const [key, setKey] = useState(all.at(-1).key);
  const day = all.find((d) => d.key === key) ?? all.at(-1);
  return (
    <>
      <div className="calendar">
        {DAYS.map((d) => <span key={d} aria-hidden="true">{d}</span>)}
        {weeks.flat().map((d, i) => (d ? (
          <button key={d.key} type="button" className={d.rounds ? `s${shade(d.questions)}` : ''} aria-pressed={d.key === day.key} aria-current={d.today ? 'date' : undefined}
            aria-label={`${dayName(d.date)}: ${dayInWords(d)}`} onClick={() => setKey(d.key)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setKey(d.key); }}>{d.date.getDate()}</button>
        ) : <i key={i} />))}
      </div>
      <p className="day" role="status"><b>{day.today ? 'Today' : dayName(day.date)}:</b> {dayInWords(day)}</p>
      <p className="key muted"><span>Questions in a day</span><span><i className="s1" />1 to 14</span><span><i className="s2" />15 to 39</span><span><i className="s3" />40 or more</span></p>
    </>
  );
}

function Help({ player: p }) {
  if (!p.help.length) {
    return <p className="muted">{p.week.questions || p.strong.length ? 'Nothing stands out right now. Ask to be shown a favourite trick from the game!' : 'After some practice, the topics that need help show here, with an idea for each.'}</p>;
  }
  return (
    <ul className="help">
      {p.help.map((t) => (
        <li key={t.skill}>
          <h3>{t.name}</h3>
          {t.percent === null ? null : <p className="muted">{t.right} of {t.questions} right first time in the last 4 weeks</p>}
          {t.missed.length ? <p className="missed"><span className="muted">Ask these together:</span>{t.missed.map((f) => <b key={f.display}><MathText>{f.display}</MathText></b>)}</p> : null}
          <p className="tip"><Lightbulb size={19} aria-hidden="true" /><span>{TIPS[t.skill]}</span></p>
        </li>
      ))}
    </ul>
  );
}

function Journey({ player: p }) {
  return (
    <>
      <p>{p.now ? <>Now on <b>{p.now.title}, level {p.now.level}</b>: {p.now.name}.</> : 'All 10 worlds are won!'} <span className="muted">{many(p.stars, 'star')} so far.</span></p>
      <ol className="worlds">
        {p.worlds.map((w) => (
          <li key={w.num} className={w.state} aria-current={w.state === 'now' ? 'step' : undefined}>
            <span className="num" aria-hidden="true">{w.state === 'done' ? <Check size={17} /> : w.num}</span>
            <span><b>{w.title}</b><small>{w.topic}</small></span>
            <small>{w.state === 'later' && !w.stars ? 'Not yet' : `${w.stars} of ${w.outOf} stars`}<span className="sr-only">{w.state === 'done' ? ', won' : ''}</span></small>
          </li>
        ))}
      </ol>
    </>
  );
}

function PlayerPage({ player: p, canGoBack }) {
  const goes = howItGoes(p.week, p.before);
  return (
    <main>
      {canGoBack ? <a className="back" href="#"><ArrowLeft size={19} aria-hidden="true" />All players</a> : null}
      <h1>{p.name}</h1>
      <p className="muted lead">{playedWhen(p.ago)}{p.streak > 1 ? `, ${p.streak} days in a row` : ''}. Last saved online {timeAgo(p.synced)}.</p>
      {p.look && p.look.kind !== 'new' ? <div className="note"><Look look={p.look} />{p.look.kind === 'stuck' && TIPS[p.now.skill] ? <p>{p.now.name}: {TIPS[p.now.skill]}</p> : null}</div> : null}
      <dl className="answers">
        <div className="panel">
          <dt>Practice in the last 7 days</dt>
          <dd>{p.week.days} of 7 days</dd>
          <p className="muted">{p.week.questions ? `${many(p.week.questions, 'question')}${p.week.minutes ? `, about ${p.week.minutes} minutes of thinking` : ''}.` : p.week.days ? 'Only lessons so far.' : 'No rounds this week.'}</p>
        </div>
        <div className="panel">
          <dt>How it is going</dt>
          <dd>{goes.word}</dd>
          <p className="muted">{p.week.percent === null ? '' : `${p.week.percent}% right first time. `}{goes.note}</p>
        </div>
      </dl>
      <div className="split">
        <div>
          <section className="panel" aria-labelledby="help"><h2 id="help">How you can help</h2><Help player={p} /></section>
          {p.strong.length ? <section className="panel" aria-labelledby="good"><h2 id="good">Good at</h2><p className="muted">Worth some praise!</p><ul className="strong">{p.strong.map((t) => <li key={t.skill}><Check size={18} aria-hidden="true" /><span>{t.name}</span><small>{t.right} of {t.questions}</small></li>)}</ul></section> : null}
        </div>
        <section className="panel" aria-labelledby="when"><h2 id="when">Days of practice</h2><Calendar weeks={p.calendar} /></section>
      </div>
      <section className="panel" aria-labelledby="map"><h2 id="map">Journey through the game</h2><Journey player={p} /></section>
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

function Dashboard({ data, onLoad, onSignOut, problem }) {
  const open = useOpenName();
  const players = useMemo(() => readPlayers(data.players), [data]);
  // One player needs no list.
  const chosen = players.find((p) => p.name === open) ?? (players.length === 1 ? players[0] : null);
  return (
    <div className="shell">
      <header className="top">
        <Brand />
        <button type="button" className="soft-btn" onClick={onLoad} aria-label="Load the newest"><RefreshCw size={19} aria-hidden="true" /></button>
        <button type="button" className="soft-btn" onClick={onSignOut} aria-label="Sign out"><LogOut size={19} aria-hidden="true" /><span>Sign out</span></button>
      </header>
      {problem ? <p className="problem" role="alert">{problem}</p> : null}
      {!players.length ? <main><h1>No players yet</h1><p className="muted lead">A player shows here after making an account in the game: Sign in, then Make an account.</p></main>
        : chosen ? <PlayerPage key={chosen.name} player={chosen} canGoBack={players.length > 1} /> : <PlayerList players={players} />}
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
  const [problem, setProblem] = useState('');
  const load = useCallback(async () => {
    try {
      setData(await loadAll());
      setProblem('');
    } catch (error) {
      if (error.message === 'signed-out') setData(null);
      else {
        setProblem(PROBLEMS[error.message] ?? 'Something went wrong. Try again in a moment.');
        setData((old) => old ?? null);
      }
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
  return <Dashboard data={data} onLoad={load} onSignOut={signOut} problem={problem} />;
}
