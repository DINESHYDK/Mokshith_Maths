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
} from './storage/profileStore.js';
import { PLAYTEST } from './playtest/playtest.js';
import { MAX_SAVED, createDefaultPlayerProfile, getCurrentWorld, getGullyStage, openSkills } from './engine/index.js';
import { PlacementMode } from './modes/PlacementMode.jsx';
import { WelcomeFlow } from './components/onboarding/WelcomeFlow.jsx';
import { MatchPlay } from './components/arcade/MatchPlay.jsx';
import { MatchRules } from './components/arcade/MatchRules.jsx';
import { MyMatch } from './components/arcade/MyMatch.jsx';
import { Scoreboard } from './components/arcade/Scoreboard.jsx';
import { Home } from './components/home/Home.jsx';
import { TableWall } from './components/home/TableWall.jsx';
import { WorldsScreen } from './components/home/WorldsScreen.jsx';
import { LevelPlay } from './components/levels/LevelPlay.jsx';
import { AccountScreen } from './components/account/AccountScreen.jsx';
import { CLOUD, profileChanged, startCloud, useCloud } from './cloud/cloud.js';
import { CoachView } from './components/coach/CoachView.jsx';
import { buzz, setHaptics } from './utils/haptics.js';
import { listenForPresses } from './utils/press.js';
import { useNav } from './utils/useNav.js';

// Left out of production builds, see src/playtest/playtest.js
const PlaytestPanel = import.meta.env.DEV && PLAYTEST ? lazy(() => import('./playtest/PlaytestPanel.jsx')) : null;

export default function App() {
  const [profile, setProfile] = useState(() => loadPlayerProfile());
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
  const { account } = useCloud();
  const [offersAccount, setOffersAccount] = useState(false);
  useEffect(() => startCloud(setProfile), []);
  useEffect(profileChanged, [profile]);
  // nav.view is null on a tab, or 'worlds' | 'coach' | 'onboarding' | 'placement' | 'level'
  // | 'my-match' | 'match-rules' | 'match' | 'scoreboard' | 'account'. Arcade screens also carry nav.match.
  const { nav, open, replace, back, home, toBase, toTab } = useNav();
  const activeView = nav.view;
  // The welcome screens close first. Then the offer opens as its own page, so the Back button knows it.
  useEffect(() => {
    if (!offersAccount || nav.depth > 0) return;
    open({ view: 'account', start: 'offer' });
    setOffersAccount(false);
  }, [offersAccount, nav.depth, open]);
  const currentWorld = getCurrentWorld(profile.worldProgress);
  const [activeLevel, setActiveLevel] = useState(null);
  const [levelIntent, setLevelIntent] = useState('next');
  const [sessionKey, setSessionKey] = useState(0);
  const [shieldBanner, setShieldBanner] = useState(false);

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
    // Right after meeting Gully: first his account, then the icon on his phone. Both can wait.
    if (CLOUD && !profile.onboardingCompleted && !account) setOffersAccount(true);
    home();
  };

  const handleWarmUpDone = (_, payload) => setProfile((prev) => savePlayerProfile(applyPlacementToProfile(prev, { payload })));

  const openSkillList = openSkills(profile.worldProgress);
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
    const fresh = resetPlayerProfile();
    setProfile(fresh);
    setShieldBanner(false);
    setActiveLevel(null);
    home();
  };

  /** Playtest only. Not saved until he finishes, so a reload goes back to the test map. */
  const handleReplayOnboarding = () => {
    setProfile((prev) => ({ ...prev, onboardingCompleted: false, player: createDefaultPlayerProfile().player, settings: createDefaultPlayerProfile().settings }));
    setShieldBanner(false);
  };

  /** The next player on this phone starts fresh. This one is safe in the cloud. */
  if (offersAccount || activeView === 'account') {
    return (
      <AccountScreen
        start={offersAccount ? 'offer' : nav.start}
        stage={getGullyStage(profile.worldProgress)}
        nickname={profile.player?.nickname || profile.player?.name}
        onClose={back}
        onSignedOut={handleResetProfile}
      />
    );
  }

  // New player, or a grown-up editing his answers from Coach View
  if (!profile.onboardingCompleted || activeView === 'onboarding') {
    return (
      <WelcomeFlow
        player={profile.player}
        editing={profile.onboardingCompleted}
        step={activeView === 'onboarding' ? nav.step ?? 0 : 0}
        onStep={(step) => open({ view: 'onboarding', step })}
        onBack={back}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onFinish={handleFinishOnboarding}
        onLogin={CLOUD && !account && !profile.onboardingCompleted ? () => open({ view: 'account', start: 'login' }) : null}
      />
    );
  }

  if (activeView === 'worlds') {
    return <WorldsScreen profile={profile} onBack={back} onPick={(world) => (world === currentWorld ? home() : open({ tab: 'map', world, view: null }))} />;
  }

  if (activeView === 'wall') return <TableWall profile={profile} onBack={back} />;

  // Private Coach View (1120px laptop-first responsive bento)
  if (activeView === 'coach') {
    return (
      <CoachView
        profile={profile}
        onBack={back}
        onEditProfile={() => open({ view: 'onboarding', step: 0 })}
        onRerunPlacement={startWarmUp}
        onResetProfile={handleResetProfile}
      />
    );
  }

  // Disguised First-Day Placement Warm-Up
  if (activeView === 'placement') {
    return (
      <PlacementMode
        key={sessionKey}
        profile={profile}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onComplete={handleWarmUpDone}
        onExit={back}
      />
    );
  }

  // World map level: lesson, rounds and results
  if (activeView === 'level' && activeLevel) {
    return (
      <LevelPlay
        key={sessionKey}
        level={activeLevel}
        intent={levelIntent}
        profile={profile}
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
        onPlay={startMatch}
        onBack={back}
        onChange={() => replace({ view: 'my-match', editing: nav.match.name })}
        onDelete={() => {
          saveArcade({ saved: profile.arcade.saved.filter((m) => m.name !== nav.match.name) });
          toBase();
        }}
      />
    );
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
        onQuit={back}
      />
    );
  }

  return (
    <>
    {PlaytestPanel && nav.tab === 'map' ? (
      <Suspense fallback={null}>
        <PlaytestPanel soundEnabled={soundEnabled} onOpenWorld={(world) => (nav.world === null ? open({ world }) : replace({ world }))} name={profile.player?.nickname || profile.player?.name} onReset={handleResetProfile} onReplayOnboarding={handleReplayOnboarding} />
      </Suspense>
    ) : null}
    <Home
      profile={profile}
      tab={nav.tab}
      world={nav.world ?? currentWorld}
      settings={profile.settings}
      onSetting={setSetting}
      shieldBanner={shieldBanner}
      onTab={toTab}
      onOpenWorlds={() => open({ view: 'worlds' })}
      onOpenWall={() => open({ view: 'wall' })}
      onBack={back}
      onPlayLevel={handlePlayLevel}
      onOpenArcade={openArcade}
      onOpenCoach={() => open({ view: 'coach' })}
      onOpenAccount={CLOUD ? () => open({ view: 'account', start: 'home' }) : null}
      onGreeted={handleGreeted}
    />
    </>
  );
}
