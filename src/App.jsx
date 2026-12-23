import { Suspense, lazy, useState } from 'react';
import {
  applyLevelRoundToProfile,
  applyOnboardingToProfile,
  applyPlacementToProfile,
  applyRoundToProfile,
  loadPlayerProfile,
  resetPlayerProfile,
  savePlayerProfile,
} from './storage/profileStore.js';
import { PLAYTEST } from './playtest/playtest.js';
import { createDefaultPlayerProfile, getCurrentWorld } from './engine/index.js';
import { getGameModeById } from './modes/index.js';
import { PlacementMode } from './modes/PlacementMode.jsx';
import { WelcomeFlow } from './components/onboarding/WelcomeFlow.jsx';
import { Home } from './components/home/Home.jsx';
import { TableWall } from './components/home/TableWall.jsx';
import { WorldsScreen } from './components/home/WorldsScreen.jsx';
import { LevelPlay } from './components/levels/LevelPlay.jsx';
import { CoachView } from './components/coach/CoachView.jsx';
import { useNav } from './utils/useNav.js';

// Left out of production builds, see src/playtest/playtest.js
const PlaytestPanel = import.meta.env.DEV && PLAYTEST ? lazy(() => import('./playtest/PlaytestPanel.jsx')) : null;

export default function App() {
  const [profile, setProfile] = useState(() => loadPlayerProfile());
  const [mood, setMood] = useState(() => profile.player?.defaultMood || 'normal');
  const [soundEnabled, setSoundEnabled] = useState(false);
  // nav.view is null on a tab, or 'worlds' | 'coach' | 'onboarding' | 'placement' | 'level' | an arcade mode id
  const { nav, open, replace, back, home, toTab } = useNav();
  const activeView = nav.view;
  const currentWorld = getCurrentWorld(profile.worldProgress);
  const [activeLevel, setActiveLevel] = useState(null);
  const [levelIntent, setLevelIntent] = useState('next');
  const [sessionKey, setSessionKey] = useState(0);
  const [shieldBanner, setShieldBanner] = useState(false);

  const launchMode = (modeId) => {
    setShieldBanner(false);
    setActiveLevel(null);
    open({ view: modeId });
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
    home();
  };

  const handleModeComplete = (modeId, payload) => {
    setProfile((prev) => {
      if (modeId === 'placement') {
        const next = applyPlacementToProfile(prev, { payload, mood });
        savePlayerProfile(next);
        return next;
      }

      const { profile: updated, shieldSavedStreak } = applyRoundToProfile(prev, {
        mode: modeId,
        mood,
        payload,
      });

      savePlayerProfile(updated);
      if (shieldSavedStreak) {
        setShieldBanner(true);
      }
      return updated;
    });
  };

  const handleExitMode = (reason) => {
    if (reason === 'replay') {
      if (activeView === 'placement') {
        back();
        return;
      }
      setSessionKey((k) => k + 1);
      return;
    }
    back();
  };

  const handleGreeted = (seen) => setProfile((prev) => savePlayerProfile({ ...prev, ...seen }));

  const handleResetProfile = () => {
    const fresh = resetPlayerProfile();
    setProfile(fresh);
    setMood('normal');
    setShieldBanner(false);
    setActiveLevel(null);
    home();
  };

  /** Playtest only. Not saved until he finishes, so a reload goes back to the test map. */
  const handleReplayOnboarding = () => {
    setProfile((prev) => ({ ...prev, onboardingCompleted: false, player: createDefaultPlayerProfile().player }));
    setShieldBanner(false);
  };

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
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onFinish={handleFinishOnboarding}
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
        onRerunPlacement={() => launchMode('placement')}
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
        mood={mood}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onComplete={handleModeComplete}
        onExit={handleExitMode}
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
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onRoundDone={handleLevelRoundDone}
        onOpenLevel={handlePlayLevel}
        onOpenWorld={(world) => replace({ tab: 'map', world, view: null })}
        onExit={() => handleExitMode('home')}
      />
    );
  }

  // Active Arcade Mode (Quick 10, 60s Blitz, True / False)
  if (activeView) {
    const modeDef = getGameModeById(activeView);
    if (modeDef) {
      const ModeComponent = modeDef.component;
      return (
        <ModeComponent
          key={sessionKey}
          profile={profile}
          mood={mood}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          onComplete={handleModeComplete}
          onExit={handleExitMode}
        />
      );
    }
  }

  return (
    <>
    {PlaytestPanel && nav.tab === 'map' ? (
      <Suspense fallback={null}>
        <PlaytestPanel name={profile.player?.nickname || profile.player?.name} onReset={handleResetProfile} onReplayOnboarding={handleReplayOnboarding} />
      </Suspense>
    ) : null}
    <Home
      profile={profile}
      tab={nav.tab}
      world={nav.world ?? currentWorld}
      mood={mood}
      soundEnabled={soundEnabled}
      shieldBanner={shieldBanner}
      onTab={toTab}
      onOpenWorlds={() => open({ view: 'worlds' })}
      onOpenWall={() => open({ view: 'wall' })}
      onBack={back}
      onPlayLevel={handlePlayLevel}
      onChangeMood={setMood}
      onLaunchMode={launchMode}
      onOpenCoach={() => open({ view: 'coach' })}
      onGreeted={handleGreeted}
    />
    </>
  );
}
