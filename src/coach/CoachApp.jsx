import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChartNoAxesColumn, LayoutGrid, LogOut, RefreshCw, Users } from 'lucide-react';
import { cleanName, makeCoachKey } from '../cloud/secrets.js';
import { MathText } from '../components/ui/MathText.jsx';
import { chartTop, makeReport, timeAgo } from './report.js';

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
  <div className="brand"><img src="/icons/icon.svg" alt="" /><span>Gully Maths<small>Coach dashboard</small></span></div>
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

const show = (value) => (value === null ? '–' : `${value}%`);
const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function Skills({ skills }) {
  if (!skills.length) return <p className="empty">No answers in this period yet.</p>;
  return (
    <ul className="skills">
      {skills.map((s) => (
        <li key={s.topic}>
          <span>{s.topic}<small>{many(s.questions, 'question')}</small></span><b>{s.percent}%</b>
          <i aria-hidden="true"><i style={{ width: `${s.percent}%` }} /></i>
        </li>
      ))}
    </ul>
  );
}

function Activity({ report, range }) {
  const top = chartTop(report.bars.map((b) => b.rounds));
  return (
    <section className="panel" aria-labelledby="activity">
      <h2 id="activity">Practice activity</h2>
      <p className="muted">{range === 7 ? 'Finished rounds each day' : 'Finished rounds in the 7 days from each date'}</p>
      <div className="chart">
        <div className="axis" aria-hidden="true">{[top, (top * 2) / 3, top / 3, 0].map((t) => <span key={t}>{t}</span>)}</div>
        <ol className="bars">
          {report.bars.map((b, i) => (
            <li key={i}><div><span>{b.rounds}</span><i style={{ height: `${(b.rounds / top) * 100}%` }} /></div>{b.label}</li>
          ))}
        </ol>
      </div>
      {report.countedFrom ? <p className="muted note">Counting started on {new Date(`${report.countedFrom}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.</p> : null}
    </section>
  );
}

function PlayerCard({ player, range, onClose }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} aria-labelledby="who" onClose={onClose} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="card">
        <header><div><h2 id="who">{player.name}</h2><p className="muted">{player.world}. {many(player.cleared, 'world')} cleared, {many(player.stars, 'star')}.</p></div><button type="button" className="soft-btn" onClick={() => ref.current.close()}>Close</button></header>
        <dl className="facts">
          <div><dt>Accuracy</dt><dd>{show(player.accuracy)}</dd></div>
          <div><dt>Streak</dt><dd>{many(player.streak, 'day')}</dd></div>
          <div><dt>Last sync</dt><dd>{timeAgo(player.synced)}</dd></div>
        </dl>
        <h3>Skills, last {range === 7 ? '7 days' : '4 weeks'}</h3>
        <Skills skills={player.skills} />
        <h3>Practise next</h3>
        {player.facts.length ? <ul className="tricky">{player.facts.map((f) => <li key={`${f.skill}${f.display}`}><span><MathText>{f.display}</MathText></span><small>missed {many(f.misses, 'time')}</small></li>)}</ul> : <p className="empty">No tricky questions right now.</p>}
      </div>
    </dialog>
  );
}

const PARTS = [['overview', 'Overview', LayoutGrid], ['players', 'Players', Users], ['skills', 'Skills', ChartNoAxesColumn]];

function Dashboard({ data, onLoad, onSignOut, problem }) {
  const [range, setRange] = useState(7);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(null);
  const report = useMemo(() => makeReport(data.players, range), [data, range]);
  const found = report.players.filter((p) => p.name.includes(search.trim().toLowerCase()));
  const chosen = report.players.find((p) => p.name === open);
  const numbers = [
    ['Active players', report.active, 'Played in this period'],
    ['Finished rounds', report.rounds, 'In this period'],
    ['First-try accuracy', show(report.accuracy), 'All questions in this period'],
    ['Worlds cleared', report.cleared, 'Since the start, all players'],
  ];
  return (
    <div className="shell">
      <aside>
        <Brand />
        <nav aria-label="Dashboard">{PARTS.map(([id, label, Icon]) => <a key={id} href={`#${id}`}><Icon size={19} aria-hidden="true" />{label}</a>)}</nav>
        <button type="button" onClick={onSignOut}><LogOut size={19} aria-hidden="true" />Sign out</button>
      </aside>
      <main id="overview">
        <header className="head">
          <div><h1>Practice overview</h1><p className="muted">Players with an account. Others are saved only on their phone.</p></div>
          <div className="tools">
            <button type="button" className="soft-btn" onClick={onLoad} aria-label="Load the newest numbers"><RefreshCw size={19} aria-hidden="true" /></button>
            <div className="range" role="group" aria-label="Period">
              {[[7, '7 days'], [28, '4 weeks']].map(([n, label]) => <button key={n} type="button" aria-pressed={range === n} onClick={() => setRange(n)}>{label}</button>)}
            </div>
          </div>
        </header>
        {problem ? <p className="problem" role="alert">{problem}</p> : null}
        <dl className="summary">{numbers.map(([title, value, note]) => <div key={title} className="panel"><dt>{title}</dt><dd>{value}</dd><small>{note}</small></div>)}</dl>
        <div className="split">
          <Activity report={report} range={range} />
          <section className="panel" id="skills" aria-labelledby="skills-title">
            <h2 id="skills-title">Skill accuracy</h2>
            <p className="muted">Right on the first try</p>
            <Skills skills={report.skills} />
          </section>
        </div>
        <section className="panel" id="players" aria-labelledby="players-title">
          <header className="head">
            <div><h2 id="players-title">Players</h2><p className="muted">Pick a player to see skills and tricky questions</p></div>
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search players" placeholder="Search players" />
          </header>
          {found.length ? (
            <div className="table">
              <table>
                <thead><tr>{['Player', 'World', 'Rounds', 'Accuracy', 'Streak', 'Last sync'].map((t) => <th key={t} scope="col">{t}</th>)}</tr></thead>
                <tbody>
                  {found.map((p) => (
                    <tr key={p.name}>
                      <th scope="row"><button type="button" onClick={() => setOpen(p.name)}><span aria-hidden="true">{p.name[0].toUpperCase()}</span>{p.name}</button></th>
                      <td>{p.world}</td><td>{p.rounds}</td><td>{show(p.accuracy)}</td><td>{many(p.streak, 'day')}</td><td className="muted">{timeAgo(p.synced)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="empty" role="status">{data.players.length ? 'No player has that name.' : 'No accounts yet. Players show here after they make one.'}</p>}
        </section>
      </main>
      {chosen ? <PlayerCard player={chosen} range={range} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}

export function CoachApp() {
  const [data, setData] = useState(undefined); // undefined while asking, null when signed out
  const [problem, setProblem] = useState('');
  const load = useCallback(async () => {
    try {
      setData(await ask('GET', 'players'));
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
