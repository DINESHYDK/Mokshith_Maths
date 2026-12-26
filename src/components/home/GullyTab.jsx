import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ChevronRight, Cloud, CloudOff, Gift, LogOut, Pencil, RotateCcw, Vibrate, Volume2, VolumeX } from 'lucide-react';
import { GULLY_STAGES, WORLDS, getGullyStage, getWorldStars, isWorldCleared } from '../../engine/index.js';
import { PLAYTEST } from '../../playtest/playtest.js';
import { getBrainRank, getSolvedToday } from '../../utils/ranks.js';
import { canSeeGift, signOut, useCloud } from '../../cloud/cloud.js';
import { canVibrate } from '../../utils/haptics.js';
import { playCorrectChime } from '../../utils/sound.js';
import { WorldFinished } from '../levels/WorldFinished.jsx';
import { InstallCard } from './InstallCard.jsx';
import { GullyFace, Mascot } from '../ui/Mascot.jsx';
import lane from '../../assets/scenes/lane-morning.webp';
import nets from '../../assets/scenes/nets-evening.webp';
import stadium from '../../assets/scenes/stadium-dream.webp';

// Testers can look at every character
const BossShelf = lazy(() => import('../../playtest/BossShelf.jsx'));

/** What she says in her room from stage 2 on. At stage 1 she says hello. */
const ROOM_LINES = [
  'Look, I have a bat!', 'I can stand up!', 'New headband. New me!', 'Cap on. Ready to play!', 'They know me on every street!',
  'Pads on. Bowl to me!', 'Did you see that six?', "I'm the captain now!", 'We made it to the stadium!',
];

export function GullyTab({ profile, settings, onSetting, onEditPlayer, onOpenAccount, onStartAgain, onSignedOut }) {
  const { account, status, demo } = useCloud();
  const testing = PLAYTEST || demo;
  const player = profile.player ?? {};
  const reached = getGullyStage(profile.worldProgress);
  const [picked, setPicked] = useState(null); // testers only: a stage tapped on the shelf
  const stage = picked ?? reached;
  const isOpen = (num) => testing || num <= reached;
  const [seesGift, setSeesGift] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const logoutBusyRef = useRef(false);
  const goal = player.dailyGoalQuestions || 20;
  const today = getSolvedToday(profile.recentSessions);
  const rank = getBrainRank(profile.brainScore);
  const name = player.nickname || player.name;
  const shelfRef = useRef(null);

  const handleLogout = async () => {
    if (logoutBusyRef.current) return;
    logoutBusyRef.current = true;
    setLoggingOut(true);
    setLogoutError('');
    try {
      const guest = await signOut();
      if (guest !== false) onSignedOut(guest);
      else setLogoutError('Your newest stars are not saved online yet. Check the internet, then log out.');
    } catch {
      setLogoutError('Something went wrong. Try again in a moment.');
    } finally {
      logoutBusyRef.current = false;
      setLoggingOut(false);
    }
  };

  // Keep her current stage in sight once there are many.
  useEffect(() => {
    const me = shelfRef.current?.querySelector('.is-me');
    if (me) shelfRef.current.scrollLeft = me.offsetLeft - 120;
  }, []);

  return (
    <div className="home-page">
      <h1 className="sr-only">Gully</h1>
      <div className="gully-room" style={{ backgroundImage: `url(${stage === 1 ? lane : stage < WORLDS.length ? nets : stadium})` }}>
        <Mascot key={stage} size={146} stage={stage} message={ROOM_LINES[stage - 2] ?? `Hi${name ? ` ${name}` : ''}! Ready to bat?`} />
      </div>

      <dl className="gully-stats">
        <div><dd>{getWorldStars(profile.worldProgress)}</dd><dt>stars</dt></div>
        <div><dd>{profile.streak?.current ?? 0}</dd><dt>day streak</dt></div>
        <div><dd>{profile.brainScore}</dd><dt>Brain Score</dt></div>
      </dl>

      <div className="gully-today">
        <div><b>{today >= goal ? 'Goal done for today!' : 'Today'}</b><span>{Math.min(today, goal)} of {goal} questions</span></div>
        <div className="gully-today__bar"><i style={{ width: `${Math.min(100, (today / goal) * 100)}%` }} /></div>
        <p>{rank.title}{rank.nextTitle ? `. ${rank.pointsToNext} points to ${rank.nextTitle}` : ''}</p>
      </div>

      {isWorldCleared(profile.worldProgress, WORLDS.length) && canSeeGift() ? (
        <button type="button" className="gift-btn" onClick={() => setSeesGift(true)}>
          Your champion's gift
          <Gift size={24} strokeWidth={2.5} aria-hidden="true" />
        </button>
      ) : null}

      <h2>Watch her grow</h2>
      <ol className="gully-shelf" ref={shelfRef} tabIndex={0} aria-label="Growth stages">
        {WORLDS.map((w) => (
          <li key={w.id} className={`${isOpen(w.num) ? '' : 'is-dark'} ${w.num === stage ? 'is-me' : ''}`}>
            {testing ? (
              <button type="button" onClick={() => setPicked(w.num)}>
                <GullyFace stage={w.num} size={62} />
                {GULLY_STAGES[w.num - 1].name}
              </button>
            ) : (
              <>
                <GullyFace stage={w.num} size={62} />
                {isOpen(w.num) ? GULLY_STAGES[w.num - 1].name : `World ${w.num}`}
              </>
            )}
          </li>
        ))}
      </ol>

      {testing ? <Suspense fallback={null}><BossShelf /></Suspense> : null}

      {seesGift ? <WorldFinished world={WORLDS.length} giftOnly name={name} soundEnabled={settings.sound} onDone={() => setSeesGift(false)} /> : null}

      {onOpenAccount ? (
        <section className="gully-settings" aria-label="Account">
          <button type="button" onClick={onOpenAccount}>
            {account && status !== 'offline' && status !== 'signed-out' ? <Cloud size={24} strokeWidth={2.5} aria-hidden="true" /> : <CloudOff size={24} strokeWidth={2.5} aria-hidden="true" />}
            <span>{account?.name ?? 'Keep your stars safe'}<small>{!account ? 'Make an account' : { saved: 'Saved online', saving: 'Saving...', offline: 'Saved on this phone', 'signed-out': 'Log in again to save online' }[status]}</small></span>
            <ChevronRight size={24} strokeWidth={2.75} aria-hidden="true" />
          </button>
        </section>
      ) : null}

      <section className="gully-settings" aria-label="Sound and vibration">
        <button type="button" role="switch" aria-checked={settings.sound} onClick={() => { playCorrectChime(!settings.sound); onSetting({ sound: !settings.sound }); }}>
          {settings.sound ? <Volume2 size={24} strokeWidth={2.5} aria-hidden="true" /> : <VolumeX size={24} strokeWidth={2.5} aria-hidden="true" />}
          Sound<i aria-hidden="true" />
        </button>
        {canVibrate() ? (
          <button type="button" role="switch" aria-checked={settings.haptics} onClick={() => onSetting({ haptics: !settings.haptics })}>
            <Vibrate size={24} strokeWidth={2.5} aria-hidden="true" />
            Vibration<i aria-hidden="true" />
          </button>
        ) : null}
      </section>

      <InstallCard />

      <section className="gully-settings" aria-label="Player">
        <button type="button" onClick={onEditPlayer}>
          <Pencil size={24} strokeWidth={2.5} aria-hidden="true" />
          <span>Change my details<small>Name, class and minutes a day</small></span>
          <ChevronRight size={24} strokeWidth={2.75} aria-hidden="true" />
        </button>
        {/* With an account it is on the account page, as it clears the saved copy too. */}
        {account ? null : (
          <button type="button" onClick={onStartAgain}>
            <RotateCcw size={24} strokeWidth={2.5} aria-hidden="true" />
            <span>Start again from zero<small>Ask a grown-up first</small></span>
            <ChevronRight size={24} strokeWidth={2.75} aria-hidden="true" />
          </button>
        )}
      </section>

      {account && onSignedOut ? (
        <div className="gully-logout">
          {logoutError ? <p className="gully-logout__error" role="alert">{logoutError}</p> : null}
          <button type="button" className="gully-logout__btn" disabled={loggingOut} onClick={handleLogout}>
            <LogOut size={22} strokeWidth={2.5} aria-hidden="true" />
            {loggingOut ? 'Logging out...' : 'Log out'}
          </button>
        </div>
      ) : null}
    </div>
  );
}
