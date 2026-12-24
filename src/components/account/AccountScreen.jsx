import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, CloudOff, Cloud, Download, Eye, EyeOff, LogOut, RotateCcw, Trash2 } from 'lucide-react';
import { deleteAccount, recover, signIn, signOut, signUp, syncNow, useCloud } from '../../cloud/cloud.js';
import { cleanCode, cleanName } from '../../cloud/secrets.js';
import { askToInstall, useInstallState } from '../../pwa/install.js';
import { INSTALL_STEPS } from '../home/InstallCard.jsx';
import { GullyFace } from '../ui/Mascot.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { SignInCard } from './SignInCard.jsx';
import { drawLoginCard } from './loginCard.js';
import '../arcade/Arcade.css';
import './Account.css';

const PROBLEMS = {
  offline: 'No internet right now. Check it and try again.',
  wrong: 'That does not match. Check each letter and try again.',
  'too-many': 'Too many tries. Wait 15 minutes, then try again.',
  closed: 'New accounts are closed for now. Ask the grown-up who runs this game.',
  'bad-name': 'Use 3 to 16 letters or numbers, with no spaces.',
  'bad-year': 'Check the year you were born.',
  test: 'Accounts work only in the finished game, not in this test copy.',
  'signed-out': 'You were signed out. Sign in again.',
};
const say = (error) => PROBLEMS[error.code] ?? 'Something went wrong. Try again in a moment.';

const NAME_RULE = /^[a-z0-9_]{3,16}$/;
const MIN_PASSWORD = 8;

function Field({ label, note, ...props }) {
  return (
    <label className="ac-field">
      <b>{label}</b>
      <input autoCapitalize="none" autoCorrect="off" spellCheck="false" {...props} />
      {note ? <small>{note}</small> : null}
    </label>
  );
}

function Password({ label = 'Password', value, onChange, isNew }) {
  const [shown, setShown] = useState(isNew);
  return (
    <div className="ac-secret">
      <Field label={label} type={shown ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} maxLength={40} autoComplete={isNew ? 'new-password' : 'current-password'} note={isNew ? `${MIN_PASSWORD} or more. Make a new one, just for this game.` : null} />
      <button type="button" onClick={() => setShown((s) => !s)} aria-label={shown ? 'Hide password' : 'Show password'}>{shown ? <EyeOff size={22} aria-hidden="true" /> : <Eye size={22} aria-hidden="true" />}</button>
    </div>
  );
}

const NameField = ({ value, onChange, isNew }) => (
  <Field label="Player name" value={value} onChange={(e) => onChange(e.target.value.replace(/\s/g, ''))} maxLength={16} autoComplete="username" note={isNew ? 'You log in with this. Do not use your full name.' : null} />
);
const YearField = ({ value, onChange }) => (
  <Field label="Year you were born" value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={4} autoComplete="off" placeholder="2016" />
);

/** One page: a title, what is on it, and its buttons at the bottom. */
function Page({ title, onBack, children, foot, onSubmit }) {
  const Box = onSubmit ? 'form' : 'div';
  return (
    <Box className="ak ak-screen" noValidate={onSubmit ? true : undefined} onSubmit={onSubmit ? (e) => { e.preventDefault(); onSubmit(); } : undefined}>
      <div className="ak-page">
        <header className="ak-top">
          {onBack ? <button type="button" className="ak-round" onClick={onBack} aria-label="Back"><ArrowLeft size={22} strokeWidth={2.75} aria-hidden="true" /></button> : null}
          <h1>{title}</h1>
        </header>
        <div className="ak-middle">{children}</div>
      </div>
      <div className="ak-foot">{foot}</div>
    </Box>
  );
}

/**
 * Accounts: sign-in, sign-up, the login card, a forgotten password, putting the game on the phone, and the account page.
 * `start` is 'login', 'signup' or 'recover' on the way in, and 'home' or 'reset' from the Gully tab.
 * `onHold` keeps this screen open when signing up is the first screen of the game: having an account would close it before the login card.
 * `onOpen` opens another of the way-in pages, `onClose` goes back one page, and `onDone` goes to the game.
 */
export function AccountScreen({ start, stage = 1, nickname = '', onOpen, onHold, onClose, onDone, onSkip, onStartFresh, onSignedOut }) {
  const { account, status, demo } = useCloud();
  const install = useInstallState();
  const [entry] = useState(start === 'home' && !account ? 'offer' : (start === 'login' || start === 'signup') && account && status !== 'signed-out' ? 'home' : start);
  const [page, setPage] = useState(entry);
  const suggested = cleanName(nickname).replace(/[^a-z0-9_]/g, '');
  const [name, setName] = useState(suggested.length >= 3 ? suggested : '');
  const [password, setPassword] = useState('');
  const [year, setYear] = useState('');
  const [word, setWord] = useState('');
  const [oldCode, setOldCode] = useState('');
  const [problem, setProblem] = useState('');
  const [free, setFree] = useState([]);
  const [busy, setBusy] = useState(false);
  const [card, setCard] = useState(null);
  const [saved, setSaved] = useState(false);
  const busyRef = useRef(false);

  const go = (next) => {
    setProblem('');
    setFree([]);
    setPassword('');
    setPage(next);
  };
  const first = start !== 'home'; // on the way in, not from the Gully tab
  // After an account comes the home screen icon, unless it is there already or cannot be.
  const afterAccount = () => (first && install !== 'done' && install !== 'none' ? go('install') : first ? onDone() : go('home'));

  // Where Back goes from here, on the screen and on the phone. Nothing means it closes the account pages.
  const parent = page === entry ? null : { signup: 'offer', login: 'offer', recover: entry === 'offer' ? 'login' : 'home', delete: 'home', reset: 'home' }[page];
  const goUp = () => (parent ? go(parent) : onClose());
  const backRef = useRef(null);
  backRef.current = (e) => {
    // The card can be made only now, so Back must not throw it away.
    if (page !== 'card' && !busyRef.current && !parent) return;
    e.preventDefault();
    if (page !== 'card' && !busyRef.current) go(parent);
  };
  useEffect(() => {
    const onAppBack = (e) => backRef.current(e);
    window.addEventListener('app-back', onAppBack);
    return () => window.removeEventListener('app-back', onAppBack);
  }, []);
  useEffect(() => () => { if (card) URL.revokeObjectURL(card); }, [card]);

  // An old message goes away as soon as he changes something, and a new one is never hidden below the page.
  useEffect(() => { setProblem(''); setFree([]); }, [name, password, year, oldCode]);
  const problemRef = useRef(null);
  useEffect(() => { if (problem) problemRef.current?.scrollIntoView({ block: 'nearest' }); }, [problem]);

  const run = async (work) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setProblem('');
    setFree([]);
    try {
      await work();
    } catch (error) {
      setProblem(error.code === 'name-taken' ? 'Someone has that name already. Try one of these, or make a new one.' : say(error));
      setFree(error.data?.free ?? []);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };
  const check = ({ withName = true, withPassword = true, withYear, withCode }) => {
    let wrong = '';
    if (withName && !NAME_RULE.test(cleanName(name))) wrong = PROBLEMS['bad-name'];
    else if (withPassword && password.length < MIN_PASSWORD) wrong = `The password needs ${MIN_PASSWORD} or more letters or numbers.`;
    else if (withYear && password.toLowerCase().includes(cleanName(name))) wrong = 'Do not put your name in the password. It is too easy to guess.';
    else if (withYear && (!/^\d{4}$/.test(year) || Number(year) > new Date().getFullYear() - 3 || Number(year) < 1930)) wrong = PROBLEMS['bad-year'];
    else if (withCode && cleanCode(oldCode).length !== 12) wrong = 'The recovery code has 12 letters and numbers. It is on your login card.';
    setProblem(wrong);
    return !wrong;
  };

  const showCard = async (code) => {
    setCard(await drawLoginCard({ name: cleanName(name), password, code }));
    setSaved(false);
    go('card');
  };
  const submitSignUp = () => check({ withYear: true }) && run(async () => { onHold?.(); await showCard(await signUp({ name, password, birthYear: Number(year) })); });
  const submitLogin = () => check({}) && run(async () => { if (await signIn({ name, password })) onDone(); else afterAccount(); });
  const submitRecover = () => check({ withYear: true, withCode: true }) && run(async () => showCard(await recover({ name, password, birthYear: Number(year), oldCode })));
  const submitDelete = () => check({ withName: false }) && run(async () => { await deleteAccount(password); onClose(); });
  const leaveAccount = () => run(async () => {
    const guest = await signOut();
    if (guest !== false) onSignedOut(guest);
    else setProblem('Your newest stars are not saved online yet. Check the internet, then log out.');
  });

  const trouble = problem ? (
    <div ref={problemRef} className="ac-problem" role="alert">
      <p>{problem}</p>
      {free.length ? <div>{free.map((f) => <button key={f} type="button" className="ak-pill" onClick={() => { setName(f); setProblem(''); setFree([]); }}>{f}</button>)}</div> : null}
    </div>
  ) : null;

  if (page === 'offer') {
    return (
      <Page
        title="Keep your stars safe"
        onBack={onClose}
        foot={<>
          <TactileButton variant="lime" size="lg" fullWidth onClick={() => go('signup')}>Make my account</TactileButton>
          <div className="ak-two">
            <TactileButton variant="outline-dark" onClick={() => go('login')}>I have one</TactileButton>
            <TactileButton variant="outline-dark" onClick={onClose}>Later</TactileButton>
          </div>
        </>}
      >
        <div className="ac-hero"><GullyFace stage={stage} size={150} pose="happy" /></div>
        <ul className="ac-list">
          <li><Check size={20} strokeWidth={3} aria-hidden="true" /> New phone? Sign in and your stars come back.</li>
          <li><Check size={20} strokeWidth={3} aria-hidden="true" /> No email and no phone number needed.</li>
          <li><Check size={20} strokeWidth={3} aria-hidden="true" /> It takes one minute.</li>
        </ul>
        <p className="ak-note">Ask a grown-up to do this with you.</p>
      </Page>
    );
  }

  if (page === 'signup') {
    return (
      <Page
        title="Make your account"
        onBack={parent || onClose ? goUp : null}
        onSubmit={submitSignUp}
        foot={<>
          <TactileButton type="submit" variant="lime" size="lg" fullWidth disabled={busy}>{busy ? 'Making it safe...' : 'Make my account'}</TactileButton>
          <div className="ld-links">
            <button type="button" disabled={busy} onClick={() => (first ? onOpen('login') : go('login'))}>Already have an account? Sign in</button>
            {onSkip && first ? <button type="button" onClick={onSkip}>Test copy: play without signing in</button> : null}
          </div>
        </>}
      >
        {first ? <div className="ac-hello"><img src="/icons/icon.svg" alt="" draggable="false" /><p><b>Your first run starts here.</b> Play quick maths rounds, earn stars, and help Gully reach the stadium.</p></div> : null}
        <NameField value={name} onChange={setName} isNew />
        <Password value={password} onChange={setPassword} isNew />
        <YearField value={year} onChange={setYear} />
        <p className="ak-note">The grown-up who runs this game can see your player name and how your maths is going.</p>
        {trouble}
      </Page>
    );
  }

  if (page === 'card') {
    return (
      <Page
        title="Save your login card"
        foot={<>
          <a className="tactile-btn tactile-btn--lime tactile-btn--lg tactile-btn--full" href={card} download="gully-maths-login.png" onClick={() => setSaved(true)}>
            {saved ? <Check size={21} strokeWidth={3} aria-hidden="true" /> : <Download size={21} strokeWidth={2.75} aria-hidden="true" />} {saved ? 'Save it again' : 'Save picture'}
          </a>
          <TactileButton variant={saved ? 'lime' : 'outline-dark'} fullWidth onClick={afterAccount}>{saved ? 'Done, I saved it' : 'I wrote it down on paper'}</TactileButton>
        </>}
      >
        <p className="ak-note">We cannot show your password again, so keep this picture. Show it only to your family.</p>
        <img className="ac-card" src={card} alt="Your login card, with your player name, password and recovery code" />
      </Page>
    );
  }

  if (page === 'install') {
    const steps = INSTALL_STEPS[install];
    return (
      <Page
        title="Put Gully on your phone"
        foot={install === 'ask'
          ? <><TactileButton variant="lime" size="lg" fullWidth onClick={async () => { await askToInstall(); onDone(); }}>Put it on my phone</TactileButton><TactileButton variant="outline-dark" fullWidth onClick={onDone}>Later</TactileButton></>
          : <TactileButton variant="lime" size="lg" fullWidth onClick={onDone}>Let&apos;s play</TactileButton>}
      >
        <div className="ac-hero"><img src="/icons/icon-192.png" alt="" className="ac-icon" /></div>
        <ul className="ac-list">
          <li><Check size={20} strokeWidth={3} aria-hidden="true" /> Open it with one tap.</li>
          <li><Check size={20} strokeWidth={3} aria-hidden="true" /> Play even without internet.</li>
        </ul>
        {steps ? <ol className="ak-rules">{steps.map((s) => <li key={s}>{s}</li>)}</ol> : null}
      </Page>
    );
  }

  if (page === 'recover') {
    return (
      <Page title="New password" onBack={goUp} onSubmit={submitRecover} foot={<TactileButton type="submit" variant="lime" size="lg" fullWidth disabled={busy}>{busy ? 'One moment...' : 'Change my password'}</TactileButton>}>
        <p className="ak-note">Look at your login card for the recovery code.</p>
        <NameField value={name} onChange={setName} />
        <Field label="Recovery code" value={oldCode} onChange={(e) => setOldCode(e.target.value.toUpperCase())} maxLength={18} autoComplete="off" placeholder="ABCD-EFGH-2345" />
        <YearField value={year} onChange={setYear} />
        <Password label="New password" value={password} onChange={setPassword} isNew />
        {trouble}
      </Page>
    );
  }

  if (page === 'delete') {
    return (
      <Page title="Delete account?" onBack={goUp} onSubmit={submitDelete} foot={<TactileButton type="submit" variant="outline-dark" fullWidth disabled={busy}>{busy ? 'One moment...' : 'Delete it for ever'}</TactileButton>}>
        <p className="ak-note">This removes the account and its saved stars from the internet. The stars on this phone stay.</p>
        <Password value={password} onChange={setPassword} />
        {trouble}
      </Page>
    );
  }

  if (page === 'reset') {
    const sure = word.trim().toLowerCase() === 'reset';
    return (
      <Page title="Start again?" onBack={goUp} onSubmit={() => sure && onStartFresh()} foot={<TactileButton type="submit" variant="outline-dark" fullWidth disabled={!sure}>Start again from zero</TactileButton>}>
        <p className="ak-note">This clears every star, world, best score and streak{account ? ', on this phone and in the saved account' : ' on this phone'}. Nobody can bring them back.</p>
        <Field label="Type RESET to do it" value={word} onChange={(e) => setWord(e.target.value)} maxLength={10} autoComplete="off" />
      </Page>
    );
  }

  if (page === 'home' && account && status !== 'signed-out') {
    const text = { saved: 'Everything is saved online.', saving: 'Saving...', offline: 'Saved on this phone. It goes online when the internet is back.' }[status];
    return (
      <Page
        title={account.name}
        onBack={onClose}
        foot={<TactileButton variant="lime" size="lg" fullWidth disabled={status === 'saving'} onClick={() => syncNow(true)}>Save now</TactileButton>}
      >
        <div className="ac-hero"><GullyFace stage={stage} size={130} pose="happy" /></div>
        {demo ? <p className="ak-note">Demo account. Every level is open, and nothing counts for a real player.</p> : null}
        <p className="ac-state" aria-live="polite">{status === 'offline' ? <CloudOff size={24} aria-hidden="true" /> : <Cloud size={24} aria-hidden="true" />} {text}</p>
        {trouble}
        <div className="ac-links">
          <button type="button" className="ak-pill" disabled={busy} onClick={leaveAccount}><LogOut size={18} strokeWidth={2.5} aria-hidden="true" /> Log out</button>
          {demo ? null : <button type="button" className="ak-pill" onClick={() => go('delete')}><Trash2 size={18} strokeWidth={2.5} aria-hidden="true" /> Delete account</button>}
          <button type="button" className="ak-pill" onClick={() => go('reset')}><RotateCcw size={18} strokeWidth={2.5} aria-hidden="true" /> Start again</button>
        </div>
      </Page>
    );
  }

  const forgot = () => (onOpen && first ? onOpen('recover') : go('recover'));
  if (entry === 'login') {
    return (
      <SignInCard busy={busy} onSubmit={submitLogin} onBack={onClose} onForgot={forgot} onNew={() => onOpen('signup')} onSkip={onSkip}>
        <NameField value={name} onChange={setName} />
        <Password value={password} onChange={setPassword} />
        {trouble}
      </SignInCard>
    );
  }

  return (
    <Page title="Sign in" onBack={goUp} onSubmit={submitLogin} foot={<TactileButton type="submit" variant="lime" size="lg" fullWidth disabled={busy}>{busy ? 'One moment...' : 'Sign in'}</TactileButton>}>
      <NameField value={name} onChange={setName} />
      <Password value={password} onChange={setPassword} />
      {trouble}
      <button type="button" className="ak-pill" onClick={forgot}>I forgot my password</button>
      {account && entry === 'home' ? <button type="button" className="ak-pill" disabled={busy} onClick={leaveAccount}>Leave {account.name} on this phone</button> : null}
    </Page>
  );
}
