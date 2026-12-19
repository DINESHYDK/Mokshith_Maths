import { useState } from 'react';
import {
  Check,
  Flame,
  Play,
  Rocket,
  Shield,
  Smile,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import { MOODS } from './engine/index.js';
import {
  applyPlacementToProfile,
  applyRoundToProfile,
  loadPlayerProfile,
  resetPlayerProfile,
  savePlayerProfile,
} from './storage/profileStore.js';
import { KID_NAME, getBrainRank, getSolvedToday } from './utils/ranks.js';
import { GAME_MODES, getGameModeById } from './modes/index.js';
import { PlacementMode } from './modes/PlacementMode.jsx';
import { CoachView } from './components/coach/CoachView.jsx';
import { BentoCard } from './components/ui/BentoCard.jsx';
import { FlipCounter } from './components/ui/FlipCounter.jsx';
import { Mascot } from './components/ui/Mascot.jsx';
import { TactileButton } from './components/ui/TactileButton.jsx';
import { AppFooter } from './components/layout/AppFooter.jsx';
import './App.css';

const MOOD_META = {
  chill: { icon: Smile, sub: 'No timer' },
  normal: { icon: Zap, sub: 'Balanced' },
  turbo: { icon: Rocket, sub: 'Bonus pts' },
};

const RANK_ICONS = {
  zap: Zap,
  swords: Swords,
  shield: Shield,
  sparkles: Sparkles,
  trophy: Trophy,
};

const DAILY_GOAL = 10;

export default function App() {
  const [profile, setProfile] = useState(() => loadPlayerProfile());
  const [mood, setMood] = useState('normal');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [activeView, setActiveView] = useState(null); // null | 'coach' | 'placement' | 'quick-10' | 'blitz' | 'true-false'
  const [sessionKey, setSessionKey] = useState(0);
  const [shieldBanner, setShieldBanner] = useState(false);
  const [mascotMessage, setMascotMessage] = useState('');

  const rank = getBrainRank(profile.brainScore);
  const RankIcon = RANK_ICONS[rank.iconKey] ?? Zap;
  const solvedToday = getSolvedToday(profile.recentSessions);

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
    setMascotMessage(`FRESH START, ${KID_NAME.toUpperCase()}!`);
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
          <span className="counter-stage__pill">
            <Star size={13} strokeWidth={2.75} aria-hidden="true" />
            Today {Math.min(solvedToday, DAILY_GOAL)}/{DAILY_GOAL}
            {solvedToday >= DAILY_GOAL ? (
              <Check size={13} strokeWidth={3} aria-hidden="true" />
            ) : null}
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
            Freeze Shield saved your {profile.streak.current}-day streak, {KID_NAME}!
          </div>
        ) : null}

        <FlipCounter
          value={profile.totalSolved}
          digits={7}
          label={`${KID_NAME}'s problems solved`}
        />
        <p className="counter-stage__caption">
          {KID_NAME}&apos;s problems solved across every sprint
        </p>
      </header>

      <main className="bento-hub bento-hub--single">
        <BentoCard tone="lime" className="hero-card hero-card--centered">
          <div className="hero-card__top">
            <div className="hero-card__copy">
              <span className="hero-card__eyebrow">
                <Zap size={13} strokeWidth={2.75} fill="currentColor" aria-hidden="true" />
                {profile.placementCompleted
                  ? `Hey ${KID_NAME}! • Class 5 Arcade`
                  : `${KID_NAME}'s First-Day Warm-Up`}
              </span>
              <h1 className="hero-card__title">
                {profile.placementCompleted
                  ? `Ready to level up, ${KID_NAME}?`
                  : `Let's warm up, ${KID_NAME}!`}
              </h1>
              <p className="hero-card__subtitle">
                {profile.placementCompleted
                  ? 'Your daily mental math playground! No scary tests, no fail screens — just fast wins and Brain Boosts.'
                  : '15 super friendly questions so Sparky can tune your Brain Score. No pressure at all!'}
              </p>
            </div>

            <div className="hero-card__mascot">
              <Mascot mood="idle" size={120} message={mascotMessage} />
            </div>
          </div>

          <div className="rank-bar" aria-label={`Brain Rank Level ${rank.level}: ${rank.title}`}>
            <div className="rank-bar__top">
              <span className="rank-bar__label">
                <span className="rank-bar__icon" aria-hidden="true">
                  <RankIcon size={15} strokeWidth={2.75} />
                </span>
                Lv.{rank.level} {rank.title}
              </span>
              <span className="rank-bar__next">
                {rank.nextTitle ? `${rank.pointsToNext} pts to ${rank.nextTitle}` : 'MAX RANK'}
              </span>
            </div>
            <div className="rank-bar__track">
              <div className="rank-bar__fill" style={{ width: `${rank.progressPct}%` }} />
            </div>
          </div>

          <div className="mood-row" role="radiogroup" aria-label="Choose your vibe today">
            {Object.values(MOODS).map((m) => {
              const meta = MOOD_META[m.id] ?? { icon: Sparkles, sub: '' };
              const MoodIcon = meta.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={mood === m.id}
                  className={`mood-pill ${mood === m.id ? 'mood-pill--active' : ''}`}
                  onClick={() => setMood(m.id)}
                >
                  <span className="mood-pill__inner">
                    <span className="mood-pill__title">
                      <MoodIcon size={14} strokeWidth={2.6} aria-hidden="true" />
                      {m.label}
                    </span>
                    <span className="mood-pill__sub">{meta.sub}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mode-strip" aria-label="Choose a game mode">
            {GAME_MODES.map(({ id, title, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className="mode-chip"
                onClick={() => launchMode(id)}
              >
                <span className={`mode-chip__icon tile-icon-badge--${id}`} aria-hidden="true">
                  <Icon size={18} strokeWidth={2.6} />
                </span>
                <span className="mode-chip__text">
                  <span className="mode-chip__title">{title}</span>
                  <span className="mode-chip__sub">{getModeSubLabel(id)}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="hero-card__actions">
            <TactileButton variant="dark" size="lg" fullWidth onClick={handlePrimaryPlay}>
              <Play size={18} strokeWidth={2.75} fill="currentColor" aria-hidden="true" />
              {profile.placementCompleted ? `Let's Go, ${KID_NAME}!` : 'Start Warm-Up'}
            </TactileButton>
          </div>
        </BentoCard>
      </main>

      <AppFooter onOpenCoach={() => setActiveView('coach')} />
    </div>
  );
}
