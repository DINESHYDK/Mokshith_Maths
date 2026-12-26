import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  applyLevelRoundToProfile,
  applyMatchToProfile,
  applyOnboardingToProfile,
  applyPlacementToProfile,
  loadPlayerProfile,
  resetPlayerProfile,
  savePlayerProfile,
  saveSettings,
  withAllLevelsOpen,
} from './storage/profileStore.js';
import { PLAYTEST } from './playtest/playtest.js';
import { MAX_SAVED, createDefaultPlayerProfile, getCurrentWorld, getGullyStage, openSkills } from './engine/index.js';
import { Landing } from './components/onboarding/Landing.jsx';
import { WakeLoader } from './components/onboarding/WakeLoader.jsx';
import { WelcomeFlow } from './components/onboarding/WelcomeFlow.jsx';
import { MatchPlay } from './components/arcade/MatchPlay.jsx';
import { MatchLevel, MatchRules } from './components/arcade/MatchRules.jsx';
import { MyMatch } from './components/arcade/MyMatch.jsx';
import { Scoreboard } from './components/arcade/Scoreboard.jsx';
import { Home } from './components/home/Home.jsx';
import { TableWall } from './components/home/TableWall.jsx';
import { WorldsScreen } from './components/home/WorldsScreen.jsx';
import { LevelPlay } from './components/levels/LevelPlay.jsx';
import { DemoBar } from './components/account/DemoBar.jsx';
import { AccountScreen } from './components/account/AccountScreen.jsx';
import { CLOUD, profileChanged, startCloud, syncNow, useCloud } from './cloud/cloud.js';
import { isInstalled } from './pwa/install.js';
import { buzz, setHaptics } from './utils/haptics.js';
import { listenForPresses } from './utils/press.js';
import { useNav } from './utils/useNav.js';

// Loaded only in playtest mode and for a tester's demo account
const PlaytestPanel = lazy(() => import('./playtest/PlaytestPanel.jsx'));
const PlacementMode = import.meta.env.DEV && PLAYTEST ? lazy(() => import('./modes/PlacementMode.jsx').then((m) => ({ default: m.PlacementMode }))) : null;

export default function App() {
  const { account, status, demo } = useCloud();
  return (
    <>
      {demo ? <DemoBar name={account.name} /> : null}
      <Game signedIn={Boolean(account) && status !== 'signed-out'} knownName={Boolean(account)} demo={demo} />
    </>
  );
}

function Game({ signedIn, knownName, demo }) {
  const [profile, setProfile] = useState(() => loadPlayerProfile());
  // Screens show this one. Rounds are saved into `profile`, so opening every level is never stored.
  const shown = demo ? withAllLevelsOpen(profile) : profile;
  // Both start on, and his choice is remembered.
  const { sound: soundEnabled, haptics } = profile.settings;
  const setSetting = (change) => {
    const settings = { ...profile.settings, ...change };
    saveSettings(settings);
    setProfile((prev) => ({ ...prev, settings }));
    if (change.haptics) {
      setHaptics(true);
      buzz('right'); // so he feels what he turned on
    }
  };
  const toggleSound = () => setSetting({ sound: !soundEnabled });
  useEffect(() => setHaptics(haptics), [haptics]);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  useEffect(() => listenForPresses(() => soundRef.current), []);
  useEffect(() => startCloud(setProfile), []);
  useEffect(profileChanged, [profile]);
  // Everything needed is on the phone, except when it knows the account but has no save. Then the server is asked first.
  const [ready, setReady] = useState(() => !signedIn || profile.onboardingCompleted);
  useEffect(() => { if (!ready) syncNow(true).finally(() => setReady(true)); }, [ready]);
  useEffect(() => {
    const splash = document.getElementById('splash');
    if (!ready || !splash) return;
    splash.classList.add('is-done');
    setTimeout(() => splash.remove(), 200);
  }, [ready]);
  const [skipsSignIn, setSkipsSignIn] = useState(false); // while developing there is no server to sign in to
  // nav.view is null on a tab, or 'signin' | 'worlds' | 'onboarding' | 'placement' | 'level'
  // | 'my-match' | 'match-rules' | 'match-level' | 'match' | 'scoreboard' | 'account'. Arcade screens also carry nav.match.
  const { nav, open, replace, back, home, toBase, toTab } = useNav();
  const activeView = nav.view;
  const currentWorld = getCurrentWorld(profile.worldProgress);
  const [activeLevel, setActiveLevel] = useState(null);
  const [levelIntent, setLevelIntent] = useState('next');
  const [sessionKey, setSessionKey] = useState(0);
  const [shieldBanner, setShieldBanner] = useState(false);
  const [wakeDone, setWakeDone] = useState(() => PLAYTEST);

  const startWarmUp = () => {
    setShieldBanner(false);
    setActiveLevel(null);
    open({ view: 'placement' });
    setSessionKey((k) => k + 1);
  };

  /** intent: 'next' continues the level, 'practice' is extra nets, 'trick' reopens the lesson. */
  const handlePlayLevel = (level, intent = 'next') => {
    setShieldBanner(false);
    setActiveLevel(level);
    setLevelIntent(intent);
    // Going straight on to the next level keeps one Back step to the map.
    if (activeView === 'level') replace({ view: 'level' });
    else open({ view: 'level' });
    setSessionKey((k) => k + 1);
  };

  const handleLevelRoundDone = (round) => {
    const { profile: next, outcome, shieldSavedStreak } = applyLevelRoundToProfile(profile, round);
    savePlayerProfile(next);
    setProfile(next);
    if (shieldSavedStreak) setShieldBanner(true);
    return outcome;
  };

  const handleFinishOnboarding = (answers) => {
    const next = applyOnboardingToProfile(profile, answers);
    savePlayerProfile(next);
    setProfile(next);
    setWakeDone(true);
    home();
  };

  const handleWarmUpDone = (_, payload) => setProfile((prev) => savePlayerProfile(applyPlacementToProfile(prev, { payload })));

  const openSkillList = openSkills(shown.worldProgress);
  const saveArcade = (change) => setProfile((prev) => savePlayerProfile({ ...prev, arcade: { ...prev.arcade, ...change } }));

  const openArcade = (view, match, more) => {
    setShieldBanner(false);
    open({ view, match, editing: undefined, ...more });
  };

  const startMatch = (match) => {
    saveArcade({ level: match.level });
    replace({ view: 'match', match });
    setSessionKey((k) => k + 1);
  };

  const handleMatchDone = (match, results) => {
    const { profile: next, outcome, shieldSavedStreak } = applyMatchToProfile(profile, { match, results });
    savePlayerProfile(next);
    setProfile(next);
    if (shieldSavedStreak) setShieldBanner(true);
    return outcome;
  };

  const handleGreeted = (seen) => setProfile((prev) => savePlayerProfile({ ...prev, ...seen }));

  const handleResetProfile = () => {
    let fresh = resetPlayerProfile();
    // A tester goes straight back to the map. The Test button can replay the welcome screens.
    if (demo) fresh = savePlayerProfile({ ...fresh, onboardingCompleted: true, player: { ...fresh.player, name: 'Tester' } });
    setProfile(fresh);
    setShieldBanner(false);
    setActiveLevel(null);
    home();
  };

  /** A guest who played here before gets his progress back. Otherwise the phone starts fresh. */
  const handleSignedOut = (guest) => {
    if (guest) savePlayerProfile(guest);
    else resetPlayerProfile();
    setProfile(loadPlayerProfile());
    setShieldBanner(false);
    setActiveLevel(null);
    home();
  };

  /** For testers. Not saved until he finishes, so a reload goes back to the test map. */
  const handleReplayOnboarding = () => {
    setProfile((prev) => ({ ...prev, onboardingCompleted: false, player: createDefaultPlayerProfile().player, settings: createDefaultPlayerProfile().settings }));
    setShieldBanner(false);
  };

  if (!ready) return null; // the splash is still there

  // Nobody can play here yet, or he signed out. A browser shows the public page first, the installed game does not.
  const mustSignIn = !profile.onboardingCompleted && !signedIn && !PLAYTEST && !skipsSignIn;
  // `from` lets sign-in and sign-up lead to each other without piling up Back steps.
  const openWayIn = (start, from) => open({ view: start === 'recover' ? 'account' : 'signin', start, from });
  if (mustSignIn && !activeView && !isInstalled()) return <Landing onStart={() => openWayIn('signup')} onSignIn={() => openWayIn('login')} />;

  if (activeView === 'signin' || activeView === 'account' || (mustSignIn && !activeView)) {
    const start = activeView ? nav.start : knownName ? 'login' : 'signup'; // new players are children, so no choice first
    return (
      <AccountScreen
        key={start}
        start={start}
        stage={getGullyStage(profile.worldProgress)}
        nickname={profile.player?.nickname || profile.player?.name}
        onOpen={(page) => (nav.from === page ? back() : openWayIn(page, start))}
        onHold={activeView ? null : () => openWayIn(start)}
        onClose={activeView ? back : null}
        onDone={home}
        onSkip={CLOUD ? null : () => { setSkipsSignIn(true); home(); }}
        onStartFresh={handleResetProfile}
        onSignedOut={handleSignedOut}
      />
    );
  }

  // New player, or changing his details from the Gully tab
  if (!profile.onboardingCompleted || activeView === 'onboarding') {
    return (
      <WelcomeFlow
        player={profile.player}
        editing={profile.onboardingCompleted}
        step={nav.step ?? 0}
        onStep={(step) => open({ view: 'onboarding', step })}
        onBack={activeView ? back : null}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onFinish={handleFinishOnboarding}
      />
    );
  }

  if (activeView === 'worlds') {
    return <WorldsScreen profile={shown} onBack={back} onPick={(world) => (world === currentWorld ? home() : open({ tab: 'map', world, view: null }))} />;
  }

  if (activeView === 'wall') return <TableWall profile={profile} onBack={back} />;

  // The old warm-up, in playtest mode only
  if (activeView === 'placement' && PlacementMode) {
    return (
      <Suspense fallback={null}><PlacementMode
        key={sessionKey}
        profile={profile}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onComplete={handleWarmUpDone}
        onExit={back}
      /></Suspense>
    );
  }

  // World map level: lesson, rounds and results
  if (activeView === 'level' && activeLevel) {
    return (
      <LevelPlay
        key={sessionKey}
        level={activeLevel}
        intent={levelIntent}
        profile={shown}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onRoundDone={handleLevelRoundDone}
        onOpenLevel={handlePlayLevel}
        onOpenWorld={(world) => replace({ tab: 'map', world, view: null })}
        onExit={back}
      />
    );
  }

  if (activeView === 'my-match') {
    return (
      <MyMatch
        start={nav.match ?? profile.arcade.last}
        editing={nav.editing}
        saved={profile.arcade.saved}
        open={openSkillList}
        onSave={(match) => {
          const { saved } = profile.arcade;
          saveArcade({ saved: saved.some((m) => m.name === match.name) ? saved.map((m) => (m.name === match.name ? match : m)) : [match, ...saved].slice(0, MAX_SAVED) });
        }}
        onNext={(match) => {
          saveArcade({ last: match });
          replace({ match }); // so Back finds it as he left it
          open({ view: 'match-rules', match });
        }}
        onBack={back}
      />
    );
  }

  if (activeView === 'match-rules') {
    return (
      <MatchRules
        match={nav.match}
        arcade={profile.arcade}
        open={openSkillList}
        onNext={() => open({ view: 'match-level', match: nav.match })}
        onBack={back}
        onChange={() => replace({ view: 'my-match', editing: nav.match.name })}
        onDelete={() => {
          saveArcade({ saved: profile.arcade.saved.filter((m) => m.name !== nav.match.name) });
          toBase();
        }}
      />
    );
  }

  if (activeView === 'match-level') {
    return <MatchLevel match={nav.match} arcade={profile.arcade} stage={getGullyStage(profile.worldProgress)} soundEnabled={soundEnabled} onPlay={startMatch} onBack={back} />;
  }

  if (activeView === 'scoreboard') return <Scoreboard arcade={profile.arcade} open={openSkillList} onPlay={(match) => open({ view: 'match-rules', match })} onBack={back} />;

  if (activeView === 'match') {
    return (
      <MatchPlay
        key={sessionKey}
        match={nav.match}
        arcade={profile.arcade}
        open={openSkillList}
        levelFacts={profile.levelFacts}
        stage={getGullyStage(profile.worldProgress)}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onFinish={(results) => handleMatchDone(nav.match, results)}
        onAgain={() => setSessionKey((k) => k + 1)}
        onDone={toBase}
        onQuit={toBase}
      />
    );
  }

  const showWake = !wakeDone && profile.onboardingCompleted;

  return (
    <>
    {showWake ? <WakeLoader soundEnabled={soundEnabled} onDone={() => setWakeDone(true)} /> : null}
    {(PLAYTEST || demo) && nav.tab === 'map' ? (
      <Suspense fallback={null}>
        <PlaytestPanel soundEnabled={soundEnabled} onOpenWorld={(world) => (nav.world === null ? open({ world }) : replace({ world }))} name={profile.player?.nickname || profile.player?.name} onReset={handleResetProfile} onWarmUp={PlacementMode ? startWarmUp : null} profile={profile} onReplayOnboarding={handleReplayOnboarding} />
      </Suspense>
    ) : null}
    <Home
      profile={shown}
      tab={nav.tab}
      world={nav.world ?? currentWorld}
      settings={profile.settings}
      onSetting={setSetting}
      shieldBanner={shieldBanner}
      quiet={showWake}
      onTab={toTab}
      onOpenWorlds={() => open({ view: 'worlds' })}
      onOpenWall={() => open({ view: 'wall' })}
      onBack={back}
      onPlayLevel={handlePlayLevel}
      onOpenArcade={openArcade}
      onEditPlayer={() => open({ view: 'onboarding', step: 0 })}
      onOpenAccount={CLOUD ? () => open({ view: 'account', start: 'home' }) : null}
      onStartAgain={() => open({ view: 'account', start: 'reset' })}
      onSignedOut={handleSignedOut}
      onGreeted={handleGreeted}
    />
    </>
  );
}
