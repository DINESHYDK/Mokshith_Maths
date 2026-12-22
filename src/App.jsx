import { useState } from 'react';
import {
  applyLevelRoundToProfile,
  applyOnboardingToProfile,
  applyPlacementToProfile,
  applyRoundToProfile,
  loadPlayerProfile,
  resetPlayerProfile,
  savePlayerProfile,
} from './storage/profileStore.js';
import { getGameModeById } from './modes/index.js';
import { PlacementMode } from './modes/PlacementMode.jsx';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow.jsx';
import { LevelMapDashboard } from './components/dashboard/LevelMapDashboard.jsx';
import { LevelPlay } from './components/levels/LevelPlay.jsx';
import { CoachView } from './components/coach/CoachView.jsx';
import './App.css';

export default function App() {
  const [profile, setProfile] = useState(() => loadPlayerProfile());
  const [mood, setMood] = useState(() => profile.player?.defaultMood || 'normal');
  const [soundEnabled, setSoundEnabled] = useState(false);
  // null = Dashboard (or Onboarding when !onboardingCompleted)
  const [activeView, setActiveView] = useState(null); // null | 'onboarding' | 'coach' | 'placement' | 'level' | 'quick-10' | 'blitz' | 'true-false'
  const [activeLevel, setActiveLevel] = useState(null);
  const [levelIntent, setLevelIntent] = useState('next');
  const [sessionKey, setSessionKey] = useState(0);
  const [shieldBanner, setShieldBanner] = useState(false);

  const launchMode = (modeId) => {
    setShieldBanner(false);
    setActiveLevel(null);
    setActiveView(modeId);
    setSessionKey((k) => k + 1);
  };

  /** intent: 'next' continues the level, 'practice' is extra nets, 'trick' reopens the lesson. */
  const handlePlayLevel = (level, intent = 'next') => {
    setShieldBanner(false);
    setActiveLevel(level);
    setLevelIntent(intent);
    setActiveView('level');
    setSessionKey((k) => k + 1);
  };

  const handleLevelRoundDone = (round) => {
    const { profile: next, outcome, shieldSavedStreak } = applyLevelRoundToProfile(profile, round);
    savePlayerProfile(next);
    setProfile(next);
    if (shieldSavedStreak) setShieldBanner(true);
    return outcome;
  };

  const handleFinishOnboarding = (answers, { launchWarmup } = {}) => {
    setProfile((prev) => {
      const next = applyOnboardingToProfile(prev, answers);
      savePlayerProfile(next);
      return next;
    });
    setMood(answers.defaultMood || 'normal');

    if (launchWarmup) {
      launchMode('placement');
    } else {
      setActiveView(null);
    }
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
        setActiveView(null);
        return;
      }
      setSessionKey((k) => k + 1);
      return;
    }
    setActiveLevel(null);
    setActiveView(null);
  };

  const handleResetProfile = () => {
    const fresh = resetPlayerProfile();
    setProfile(fresh);
    setMood('normal');
    setShieldBanner(false);
    setActiveLevel(null);
    setActiveView(null);
  };

  // New user OR editing profile → Start Page + 6-Step "Meet Gully" Onboarding
  if (!profile.onboardingCompleted || activeView === 'onboarding') {
    return (
      <OnboardingFlow
        initialPlayer={profile.player}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onFinish={handleFinishOnboarding}
      />
    );
  }

  // Private Coach View (1120px laptop-first responsive bento)
  if (activeView === 'coach') {
    return (
      <CoachView
        profile={profile}
        onBack={() => setActiveView(null)}
        onEditProfile={() => setActiveView('onboarding')}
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

  // Returning User Dashboard → World map
  return (
    <LevelMapDashboard
      profile={profile}
      mood={mood}
      onChangeMood={setMood}
      shieldBanner={shieldBanner}
      onPlayLevel={handlePlayLevel}
      onLaunchMode={launchMode}
      onOpenCoach={() => setActiveView('coach')}
    />
  );
}
