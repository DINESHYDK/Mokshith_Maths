import { useState } from 'react';
import { Flame, Play, Shield, ShieldCheck, Zap } from 'lucide-react';
import { MOODS } from './engine/index.js';
import {
  applyPlacementToProfile,
  applyRoundToProfile,
  loadPlayerProfile,
  resetPlayerProfile,
  savePlayerProfile,
} from './storage/profileStore.js';
import { GAME_MODES, getGameModeById } from './modes/index.js';
import { PlacementMode } from './modes/PlacementMode.jsx';
import { CoachView } from './components/coach/CoachView.jsx';
import { BentoCard } from './components/ui/BentoCard.jsx';
import { FlipCounter } from './components/ui/FlipCounter.jsx';
import { Mascot } from './components/ui/Mascot.jsx';
import { TactileButton } from './components/ui/TactileButton.jsx';
import { AppFooter } from './components/layout/AppFooter.jsx';
import './App.css';

export default function App() {
  const [profile, setProfile] = useState(() => loadPlayerProfile());
  const [mood, setMood] = useState('normal');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [activeView, setActiveView] = useState(null); // null | 'coach' | 'placement' | 'quick-10' | 'blitz' | 'true-false'
  const [sessionKey, setSessionKey] = useState(0);
  const [shieldBanner, setShieldBanner] = useState(false);
  const [mascotMessage, setMascotMessage] = useState('');

  const launchMode = (modeId) => {
    setShieldBanner(false);
    setActiveView(modeId);
    setSessionKey((k) => k + 1);
  };

  const handlePrimaryPlay = () => {
    if (!profile.placementCompleted) {
      launchMode('placement');
      return;
    }
    launchMode('quick-10');
  };

  const handleModeComplete = (modeId, payload) => {
    setProfile((prev) => {
      if (modeId === 'placement') {
        const next = applyPlacementToProfile(prev, { payload, mood });
        savePlayerProfile(next);
        return next;
      }
      const { profile: next, shieldSavedStreak } = applyRoundToProfile(prev, {
        mode: modeId,
        mood,
        payload,
      });
      savePlayerProfile(next);
      if (shieldSavedStreak) {
        setShieldBanner(true);
        setMascotMessage('SHIELD SAVED STREAK!');
      }
      return next;
    });
  };

  const handleExitMode = (reason) => {
    if (reason === 'replay') {
      if (activeView === 'placement') {
        launchMode('quick-10');
        return;
      }
      setSessionKey((k) => k + 1);
      return;
    }
    setActiveView(null);
  };

  const handleResetProfile = () => {
    const fresh = resetPlayerProfile();
    setProfile(fresh);
    setShieldBanner(false);
    setActiveView(null);
    setMascotMessage('FRESH START!');
    window.setTimeout(() => setMascotMessage(''), 1400);
  };

  // Private Coach View
  if (activeView === 'coach') {
    return (
      <CoachView
        profile={profile}
        onBack={() => setActiveView(null)}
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

  // Active Plug-and-Play Game Mode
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

  const getModeSubLabel = (id) => {
    if (id === 'quick-10' && profile.personalBests.quick10Ms !== null) {
      return `Best ${(profile.personalBests.quick10Ms / 1000).toFixed(1)}s`;
    }
    if (id === 'blitz' && profile.personalBests.blitzScore > 0) {
      return `Best ${profile.personalBests.blitzScore} pts`;
    }
    if (id === 'true-false' && profile.personalBests.trueFalseScore > 0) {
      return `Best ${profile.personalBests.trueFalseScore} pts`;
    }
    return getGameModeById(id)?.subtitle ?? '';
  };

  return (
    <div className="app-page">
      <header className="counter-stage">
        <div className="counter-stage__badges">
          <span className="counter-stage__pill counter-stage__pill--lime">
            <Zap size={13} strokeWidth={2.75} fill="currentColor" aria-hidden="true" />
            Brain {profile.brainScore}
          </span>
          <span className="counter-stage__pill">
            <Flame size={13} strokeWidth={2.75} aria-hidden="true" />
            {profile.streak.current}d Streak
          </span>
          {profile.streak.freezeShieldAvailable ? (
            <span className="counter-stage__pill counter-stage__pill--lavender">
              <Shield size={13} strokeWidth={2.75} aria-hidden="true" />
              Shield Ready
            </span>
          ) : null}
        </div>

        {shieldBanner ? (
          <div className="shield-toast" role="status">
            <Shield size={16} strokeWidth={2.75} aria-hidden="true" />
            Freeze Shield saved your {profile.streak.current}-day streak!
          </div>
        ) : null}

        <FlipCounter value={profile.totalSolved} digits={7} label="Problems solved" />
        <p className="counter-stage__caption">Problems solved across every sprint</p>
      </header>

      <main className="bento-hub">
        <BentoCard tone="lime" className="hero-card">
          <div className="hero-card__top">
            <div className="hero-card__copy">
              <span className="hero-card__eyebrow">
                <Zap size={13} strokeWidth={2.75} fill="currentColor" aria-hidden="true" />
                {profile.placementCompleted ? 'Brain Speed Arcade' : 'First-Day Warm-Up'}
              </span>
              <h1 className="hero-card__title">
                {profile.placementCompleted
                  ? "Let's see what your brain can do"
                  : 'Ready for a quick warm-up?'}
              </h1>
              <p className="hero-card__subtitle">
                {profile.placementCompleted
                  ? 'Pick your vibe and jump into a sprint. Instant-Match runs automatically.'
                  : '15 friendly questions to tune your Brain Score — no stress, no fail screens!'}
              </p>
            </div>

            <div className="hero-card__mascot">
              <Mascot mood="idle" size={116} message={mascotMessage} />
            </div>
          </div>

          <div className="mood-row" role="radiogroup" aria-label="Choose your energy vibe">
            {Object.values(MOODS).map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={mood === m.id}
                className={`mood-pill ${mood === m.id ? 'mood-pill--active' : ''}`}
                onClick={() => setMood(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="hero-card__actions">
            <TactileButton variant="dark" size="lg" onClick={handlePrimaryPlay}>
              <Play size={18} strokeWidth={2.75} fill="currentColor" aria-hidden="true" />
              {profile.placementCompleted ? 'Play Quick 10' : 'Start Warm-Up'}
            </TactileButton>
          </div>
        </BentoCard>

        <section className="tile-grid" aria-label="Game modes">
          {GAME_MODES.map(({ id, title, icon: Icon, hoverLime }) => (
            <button
              key={id}
              type="button"
              className={`bento-tile ${hoverLime ? 'bento-tile--hover-lime' : ''}`}
              onClick={() => launchMode(id)}
            >
              <span className="bento-tile__icon" aria-hidden="true">
                <Icon size={32} strokeWidth={2.4} />
              </span>
              <span className="bento-tile__label">{title}</span>
              <span className="bento-tile__sub">{getModeSubLabel(id)}</span>
            </button>
          ))}

          <button
            type="button"
            className="bento-tile bento-tile--hover-lime"
            onClick={() => setActiveView('coach')}
          >
            <span className="bento-tile__icon" aria-hidden="true">
              <ShieldCheck size={32} strokeWidth={2.4} />
            </span>
            <span className="bento-tile__label">Coach View</span>
            <span className="bento-tile__sub">{profile.nemesisFacts.length} Nemesis</span>
          </button>
        </section>
      </main>

      <AppFooter onOpenCoach={() => setActiveView('coach')} />
    </div>
  );
}
