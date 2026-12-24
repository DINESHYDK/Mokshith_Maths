import { useState } from 'react';
import { ArrowLeft, Bookmark, Check, ChevronRight, Lock, Minus } from 'lucide-react';
import {
  MATCH_ANSWERS, MATCH_LENGTHS, MATCH_NAMES, MAX_SAVED, WICKETS, WORLDS,
  canAsk, describeLength, describeTopics, levelsOf, sameMatch, skillOf, worldOfSkill,
} from '../../engine/index.js';
import { TactileButton } from '../ui/TactileButton.jsx';
import './Arcade.css';

const UNITS = [['q', 'Questions'], ['m', 'Minutes'], ['w', '3 Wickets']];

/** He builds his own match: topics, how to answer, how long. The rules page asks how hard. `editing` names a saved match to change. */
export function MyMatch({ start, editing, saved, open, onNext, onSave, onBack }) {
  const [on, setOn] = useState(() => (!start || start.topics === 'all' ? open : start.topics.filter((s) => open.includes(s))));
  const [ans, setAns] = useState(start?.ans ?? 'mix');
  const [len, setLen] = useState(start?.len ?? ['q', 10]);
  const [sheet, setSheet] = useState(null); // null | 'save' | a world number

  const canAll = (way, topics) => topics.some((s) => canAsk(s, way));
  const pick = (topics) => {
    setOn(topics);
    if (topics.length && !canAll(ans, topics)) setAns('mix');
  };
  const toggle = (skills) => pick(skills.every((s) => on.includes(s)) ? on.filter((s) => !skills.includes(s)) : [...new Set([...on, ...skills])]);

  const all = on.length === open.length;
  const setup = { id: null, topics: all ? 'all' : on, ans, len };
  const already = saved.find((m) => sameMatch(m, setup));
  const match = { ...setup, name: already?.name ?? 'My Match' };
  const names = MATCH_NAMES.filter((n) => !saved.some((m) => m.name === n));
  const worlds = WORLDS.map((w) => ({ ...w, mine: open.filter((s) => worldOfSkill(s) === w.num) }));
  const locked = worlds.filter((w) => !w.mine.length).length;
  const shown = typeof sheet === 'number' ? WORLDS[sheet - 1] : null;

  return (
    <div className="ak ak-screen">
      <div className="ak-page">
        <header className="ak-top">
          <button type="button" className="ak-round" onClick={onBack} aria-label="Back"><ArrowLeft size={22} strokeWidth={2.75} aria-hidden="true" /></button>
          <h1>My Match</h1>
        </header>

        <h2>What do you want to play?</h2>
        <div className="ak-tiles ak-tiles--two">
          <button type="button" aria-pressed={all} onClick={() => pick(all ? [] : open)}>Everything</button>
          <button type="button" aria-pressed={false} onClick={() => pick([...open].sort(() => Math.random() - 0.5).slice(0, 3))}>Surprise me</button>
        </div>
        <div className="ak-worlds">
          {worlds.filter((w) => w.mine.length).map((w) => {
            const n = w.mine.filter((s) => on.includes(s)).length;
            const total = levelsOf(w.num).filter((l) => !l.kind).length;
            return (
              <div key={w.num} className={`ak-world ${n === w.mine.length ? 'is-on' : n ? 'is-some' : ''}`} style={{ '--w': w.color, '--w-ink': w.ink }}>
                <button type="button" aria-pressed={n > 0} onClick={() => toggle(w.mine)}>
                  <i>{n === w.mine.length ? <Check size={20} strokeWidth={4} aria-hidden="true" /> : n ? <Minus size={20} strokeWidth={4} aria-hidden="true" /> : null}</i>
                  <span>{w.topic}<small>{n && n < w.mine.length ? `${n} of ${w.mine.length} topics` : `${w.mine.length} ${w.mine.length === 1 ? 'topic' : 'topics'}${w.mine.length < total ? ' open so far' : ''}`}</small></span>
                </button>
                <button type="button" aria-label={`Choose topics in ${w.topic}`} onClick={() => setSheet(w.num)}><ChevronRight size={24} strokeWidth={2.75} aria-hidden="true" /></button>
              </div>
            );
          })}
          {locked ? <p className="ak-lock"><Lock size={22} strokeWidth={2.5} aria-hidden="true" /> {locked} more {locked === 1 ? 'world opens' : 'worlds open'} as you play the map.</p> : null}
        </div>

        <h2>How do you want to answer?</h2>
        <div className="ak-tiles ak-tiles--two" role="radiogroup" aria-label="Answers">
          {MATCH_ANSWERS.map((a) => (
            <button key={a.id} type="button" role="radio" aria-checked={a.id === ans} disabled={on.length > 0 && !canAll(a.id, on)} onClick={() => setAns(a.id)}>{a.name}</button>
          ))}
        </div>

        <h2>How long?</h2>
        <div className="ak-seg" role="radiogroup" aria-label="Length">
          {UNITS.map(([unit, name]) => (
            <button key={unit} type="button" role="radio" aria-checked={unit === len[0]} onClick={() => setLen([unit, unit === 'q' ? 10 : unit === 'm' ? 1 : WICKETS])}>{name}</button>
          ))}
        </div>
        {len[0] === 'w' ? <p className="ak-note">Keep batting until you miss 3.</p> : (
          <div className="ak-tiles" role="radiogroup" aria-label={len[0] === 'q' ? 'How many questions' : 'How many minutes'}>
            {MATCH_LENGTHS[len[0]].map((n) => <button key={n} type="button" role="radio" aria-checked={n === len[1]} onClick={() => setLen([len[0], n])}>{n}</button>)}
          </div>
        )}
      </div>

      <div className="ak-foot">
        <p>{on.length ? `${describeLength(len)} on ${describeTopics(setup.topics, open)}. ${ans === 'mix' ? 'Mixed answers' : MATCH_ANSWERS.find((a) => a.id === ans).name}.` : 'Pick at least one topic.'}</p>
        <div className="ak-two">
          <button type="button" className={`ak-round ${already ? 'is-saved' : ''}`} disabled={!on.length || Boolean(already)} onClick={() => (editing && saved.some((m) => m.name === editing) ? onSave({ ...setup, name: editing }) : setSheet('save'))} aria-label={already ? `Saved as ${already.name}` : editing ? `Save the change to ${editing}` : 'Save this match'}><Bookmark size={22} strokeWidth={2.6} fill={already ? 'currentColor' : 'none'} aria-hidden="true" /></button>
          <TactileButton variant="lime" fullWidth disabled={!on.length} onClick={() => onNext(match)}>Next</TactileButton>
        </div>
      </div>

      {sheet ? (
        <div className="ak-sheet" role="dialog" aria-modal="true" aria-labelledby="ak-sheet-title" onClick={(e) => { if (e.target === e.currentTarget) setSheet(null); }}>
          <div style={{ '--w': shown?.color ?? 'var(--accent-lime)' }}>
            <h2 id="ak-sheet-title">{shown ? shown.topic : saved.length >= MAX_SAVED ? `You have ${MAX_SAVED} saved matches` : 'Name your match'}</h2>
            {shown ? (
              <div className="ak-list">
                {levelsOf(shown.num).filter((l) => !l.kind).map((l) => {
                  const s = skillOf(l);
                  const reached = open.includes(s);
                  return <button key={s} type="button" aria-pressed={on.includes(s)} disabled={!reached} onClick={() => toggle([s])}><span>{l.skillText}{reached ? null : <small>Not reached yet</small>}</span>{on.includes(s) ? <Check size={20} strokeWidth={3.5} aria-hidden="true" /> : null}</button>;
                })}
              </div>
            ) : saved.length >= MAX_SAVED ? <p>Open one of them in the Arcade and delete it to make room.</p> : (
              <div className="ak-list ak-list--two">
                {names.map((name) => <button key={name} type="button" onClick={() => { onSave({ ...setup, name }); setSheet(null); }}>{name}</button>)}
              </div>
            )}
            <TactileButton variant={shown ? 'lime' : 'outline-dark'} fullWidth onClick={() => setSheet(null)}>{shown ? 'Done' : 'Close'}</TactileButton>
          </div>
        </div>
      ) : null}
    </div>
  );
}
