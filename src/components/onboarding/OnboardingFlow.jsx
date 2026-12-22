import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Gamepad2,
  Gauge,
  Grid3x3,
  Minus,
  Play,
  Plus,
  Rocket,
  Shield,
  Smile,
  Sparkles,
  Target,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { playCorrectChime, playKeyPop } from '../../utils/sound.js';
import { Mascot } from '../ui/Mascot.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { GamifiedDial } from './GamifiedDial.jsx';
import './OnboardingFlow.css';

const TOTAL_STEPS = 6;

const CLASS_OPTIONS = [3, 4, 5, 6, 7];
const DAILY_MINUTE_OPTIONS = [2, 5, 8, 10, 15];
const DAILY_GOAL_MAP = {
  2: { questions: 10, vibe: 'Quick Spark' },
  5: { questions: 20, vibe: 'Daily Habit' },
  8: { questions: 25, vibe: 'Power Session' },
  10: { questions: 30, vibe: 'Speed Builder' },
  15: { questions: 40, vibe: 'Pro Climber' },
};

const MISSION_OPTIONS = [
  { id: 'faster', label: 'Get Faster', sub: 'Build lightning reflexes', icon: Gauge },
  { id: 'tables', label: 'Beat Tables', sub: 'Extra multiplication wins', icon: Grid3x3 },
  { id: 'accuracy', label: 'Fewer Mistakes', sub: 'Use clever math tricks', icon: Target },
  { id: 'fun', label: 'Just Have Fun', sub: 'Relaxed daily streak', icon: Gamepad2 },
];

const TOUGH_SPOT_OPTIONS = [
  { id: 'add', label: 'Addition', icon: Plus, tone: 'lime' },
  { id: 'sub', label: 'Subtraction', icon: Minus, tone: 'sky' },
  { id: 'mul', label: 'Multiplication', icon: X, tone: 'peach' },
  { id: 'none', label: 'All Easy!', icon: Check, tone: 'lavender' },
];

const MOOD_OPTIONS = [
  { id: 'chill', label: 'Chill', sub: 'No timer', icon: Smile },
  { id: 'normal', label: 'Normal', sub: 'Balanced', icon: Zap },
  { id: 'turbo', label: 'Turbo', sub: 'Bonus pts', icon: Rocket },
];

const VISOR_OPTIONS = [
  { id: 'lime', label: 'Lime', hex: '#B8F26A' },
  { id: 'sky', label: 'Sky', hex: '#7DD3FC' },
  { id: 'peach', label: 'Peach', hex: '#FDBA74' },
];

/**
 * Welcome Start Page + 6-Step "Meet Sparky" Personal Onboarding.
 */
export function OnboardingFlow({
  initialPlayer,
  soundEnabled = false,
  onToggleSound,
  onFinish,
}) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState(initialPlayer?.name || 'Mokshith');
  const [nickname, setNickname] = useState(initialPlayer?.nickname || '');
  const [classLevel, setClassLevel] = useState(
    CLASS_OPTIONS.includes(initialPlayer?.classLevel) ? initialPlayer.classLevel : 5
  );
  const [school, setSchool] = useState(initialPlayer?.school || '');
  const [dailyMinutes, setDailyMinutes] = useState(
    DAILY_MINUTE_OPTIONS.includes(initialPlayer?.dailyMinutes) ? initialPlayer.dailyMinutes : 5
  );
  const [missions, setMissions] = useState(
    initialPlayer?.missions?.length ? initialPlayer.missions : ['faster']
  );
  const [toughSpot, setToughSpot] = useState(initialPlayer?.toughSpot || 'none');
  const [defaultMood, setDefaultMood] = useState(initialPlayer?.defaultMood || 'normal');
  const [sparkyVisor, setSparkyVisor] = useState(initialPlayer?.sparkyVisor || 'lime');

  const displayName = nickname.trim() || name.trim() || 'Mokshith';
  const dailyMeta = DAILY_GOAL_MAP[dailyMinutes] ?? { questions: 20, vibe: 'Daily Habit' };

  const toggleMission = (id) => {
    playKeyPop(soundEnabled);
    setMissions((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const handleNext = () => {
    playKeyPop(soundEnabled);
    setStep((s) => Math.min(TOTAL_STEPS + 1, s + 1));
  };

  const handleBack = () => {
    playKeyPop(soundEnabled);
    setStep((s) => Math.max(0, s - 1));
  };

  const buildPayload = () => ({
    name: name.trim() || 'Mokshith',
    nickname: nickname.trim(),
    classLevel,
    school: school.trim(),
    dailyMinutes,
    missions,
    toughSpot,
    defaultMood,
    sparkyVisor,
  });

  const handleTestSound = () => {
    if (!soundEnabled) {
      onToggleSound?.();
      window.setTimeout(() => playCorrectChime(true, true), 40);
      return;
    }
    playCorrectChime(true, true);
  };

  // Start Page (Step 0)
  if (step === 0) {
    return (
      <main className="onb-page" aria-label="Welcome to MokshithSpark">
        <div className="onb-inner onb-start">
          <div className="onb-start__hero">
            <span className="onb-badge">
              <Sparkles size={14} strokeWidth={2.6} aria-hidden="true" />
              MokshithSpark Arcade
            </span>
            <Mascot
              mood="happy"
              size={136}
              visorColor={sparkyVisor}
              message={`HEY ${displayName.toUpperCase()}!`}
            />
            <h1 className="onb-start__title">Ready to build your Brain Arcade?</h1>
            <p className="onb-start__sub">
              Answer 6 super quick questions with Sparky so every level, daily goal, and cheer feels made just for you.
            </p>
          </div>

          <div className="onb-start__features">
            <div className="onb-mini-pill">
              <Zap size={16} strokeWidth={2.6} aria-hidden="true" />
              Fun Levels
            </div>
            <div className="onb-mini-pill">
              <Shield size={16} strokeWidth={2.6} aria-hidden="true" />
              No Fail Screens
            </div>
            <div className="onb-mini-pill">
              <Clock size={16} strokeWidth={2.6} aria-hidden="true" />
              2–15 Min / Day
            </div>
          </div>

          <div className="onb-start__actions">
            <TactileButton variant="lime" size="lg" fullWidth onClick={() => setStep(1)}>
              <Play size={18} strokeWidth={2.75} fill="currentColor" aria-hidden="true" />
              Let&apos;s Start!
            </TactileButton>
          </div>
        </div>
      </main>
    );
  }

  // Final Ready Handoff (Step 7)
  if (step === TOTAL_STEPS + 1) {
    return (
      <main className="onb-page" aria-label="Onboarding complete">
        <div className="onb-inner onb-card-wrap">
          <section className="onb-card onb-ready">
            <span className="onb-badge onb-badge--lavender">
              <Check size={14} strokeWidth={2.8} aria-hidden="true" />
              All Set!
            </span>
            <Mascot
              mood="happy"
              size={120}
              visorColor={sparkyVisor}
              message={`GO ${displayName.toUpperCase()}!`}
            />
            <h1 className="onb-title">Welcome to Spark Island, {displayName}!</h1>
            <p className="onb-sub">
              Class {classLevel}
              {school.trim() ? ` • ${school.trim()}` : ''} • Daily goal: {dailyMinutes} min ({dailyMeta.questions}Q).
            </p>
            <div className="onb-ready__actions">
              <TactileButton
                variant="lime"
                size="lg"
                fullWidth
                onClick={() => onFinish?.(buildPayload(), { launchWarmup: true })}
              >
                <Play size={18} strokeWidth={2.75} fill="currentColor" aria-hidden="true" />
                Start Quick Warm-Up (1 min)
              </TactileButton>
              <TactileButton
                variant="outline-dark"
                size="lg"
                fullWidth
                onClick={() => onFinish?.(buildPayload(), { launchWarmup: false })}
              >
                Explore Level Map First
              </TactileButton>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const progressPct = (step / TOTAL_STEPS) * 100;

  return (
    <main className="onb-page" aria-label={`Onboarding step ${step} of ${TOTAL_STEPS}`}>
      <div className="onb-inner onb-card-wrap">
        <header className="onb-topbar">
          <button
            type="button"
            className="onb-back-btn"
            onClick={handleBack}
            aria-label="Previous step"
          >
            <ArrowLeft size={18} strokeWidth={2.75} aria-hidden="true" />
          </button>
          <div className="onb-progress-track" aria-label={`Step ${step} of ${TOTAL_STEPS}`}>
            <div className="onb-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span className="onb-step-pill">
            {step}/{TOTAL_STEPS}
          </span>
        </header>

        <section key={step} className="onb-card onb-slide">
          <div className="onb-mascot-row">
            <Mascot mood="idle" size={76} visorColor={sparkyVisor} interactive={false} />
            <div className="onb-speech">
              {step === 1 && 'Hey! What should I call you?'}
              {step === 2 && 'Spin the dial to pick your class!'}
              {step === 3 && 'Turn the dial for your daily play time!'}
              {step === 4 && 'Power up your missions!'}
              {step === 5 && 'Which one feels trickiest right now?'}
              {step === 6 && 'Pick your usual vibe & my visor!'}
            </div>
          </div>

          {step === 1 && (
            <div className="onb-fields">
              <label className="onb-field">
                <span className="onb-label">First Name</span>
                <input
                  className="onb-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Mokshith"
                  maxLength={24}
                />
              </label>
              <label className="onb-field">
                <span className="onb-label">Fun Nickname (optional)</span>
                <input
                  className="onb-input"
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="e.g. Moki, Captain Spark"
                  maxLength={20}
                />
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="onb-fields">
              <GamifiedDial
                options={CLASS_OPTIONS}
                value={classLevel}
                onChange={(val) => {
                  playKeyPop(soundEnabled);
                  setClassLevel(val);
                }}
                label="Class level"
                valueLabel={`Class ${classLevel}`}
                subLabel="Drag or tap a stop"
                accent="lime"
                formatStop={(v) => `C${v}`}
              />

              <label className="onb-field">
                <span className="onb-label">School Name (optional, kept private)</span>
                <input
                  className="onb-input"
                  type="text"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="Skip if you prefer"
                  maxLength={48}
                />
              </label>
            </div>
          )}

          {step === 3 && (
            <GamifiedDial
              options={DAILY_MINUTE_OPTIONS}
              value={dailyMinutes}
              onChange={(val) => {
                playKeyPop(soundEnabled);
                setDailyMinutes(val);
              }}
              label="Daily play time"
              valueLabel={`${dailyMinutes}m`}
              subLabel={`${dailyMeta.questions}Q • ${dailyMeta.vibe}`}
              accent="peach"
              formatStop={(v) => `${v}m`}
            />
          )}

          {step === 4 && (
            <div className="onb-fields">
              <div className="onb-multiselect-row">
                <span className="onb-multiselect-pill">
                  <Sparkles size={13} strokeWidth={2.6} aria-hidden="true" />
                  Pick as many as you want!
                </span>
                <span className="onb-multiselect-count">{missions.length} selected</span>
              </div>

              <div className="onb-grid-2">
                {MISSION_OPTIONS.map(({ id, label, sub, icon: Icon }) => {
                  const active = missions.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      className={`mission-card ${active ? 'mission-card--lit' : ''}`}
                      onClick={() => toggleMission(id)}
                    >
                      <span className="mission-card__inner">
                        {active ? (
                          <span className="mission-card__check" aria-hidden="true">
                            <Check size={13} strokeWidth={3} />
                          </span>
                        ) : null}
                        <span className="mission-card__icon" aria-hidden="true">
                          <Icon size={22} strokeWidth={2.5} />
                        </span>
                        <span className="mission-card__title">{label}</span>
                        <span className="mission-card__sub">{sub}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="onb-grid-2" role="radiogroup" aria-label="Trickiest operation">
              {TOUGH_SPOT_OPTIONS.map(({ id, label, icon: Icon, tone }) => {
                const active = toughSpot === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`onb-tile onb-tile--${tone} ${active ? 'onb-tile--selected' : ''}`}
                    onClick={() => {
                      playKeyPop(soundEnabled);
                      setToughSpot(id);
                    }}
                  >
                    <span className="onb-tile__icon" aria-hidden="true">
                      <Icon size={22} strokeWidth={2.8} />
                    </span>
                    <span className="onb-tile__title">{label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {step === 6 && (
            <div className="onb-fields">
              <div>
                <span className="onb-label">Usual Energy Vibe</span>
                <div className="onb-grid-3" role="radiogroup" aria-label="Default energy vibe">
                  {MOOD_OPTIONS.map(({ id, label, sub, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={defaultMood === id}
                      className={`onb-chip onb-chip--tall ${defaultMood === id ? 'onb-chip--active' : ''}`}
                      onClick={() => {
                        playKeyPop(soundEnabled);
                        setDefaultMood(id);
                      }}
                    >
                      <Icon size={18} strokeWidth={2.6} aria-hidden="true" />
                      <span>{label}</span>
                      <span className="onb-chip__sub">{sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="onb-label">Sparky&apos;s Starter Visor</span>
                <div className="onb-grid-3" role="radiogroup" aria-label="Sparky visor color">
                  {VISOR_OPTIONS.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      role="radio"
                      aria-checked={sparkyVisor === v.id}
                      className={`onb-chip ${sparkyVisor === v.id ? 'onb-chip--active' : ''}`}
                      onClick={() => {
                        playKeyPop(soundEnabled);
                        setSparkyVisor(v.id);
                      }}
                    >
                      <span
                        className="onb-color-dot"
                        style={{ backgroundColor: v.hex }}
                        aria-hidden="true"
                      />
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="onb-sound-row">
                <button
                  type="button"
                  className="onb-sound-btn"
                  onClick={onToggleSound}
                  aria-pressed={soundEnabled}
                >
                  {soundEnabled ? (
                    <Volume2 size={18} strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    <VolumeX size={18} strokeWidth={2.5} aria-hidden="true" />
                  )}
                  Sound: {soundEnabled ? 'On' : 'Off'}
                </button>
                <button type="button" className="onb-sound-btn onb-sound-btn--pop" onClick={handleTestSound}>
                  Test Pop!
                </button>
              </div>
            </div>
          )}

          <div className="onb-footer">
            <TactileButton variant="lime" size="lg" fullWidth onClick={handleNext}>
              {step === TOTAL_STEPS ? 'Finish Setup' : 'Next'}
              <ArrowRight size={18} strokeWidth={2.75} aria-hidden="true" />
            </TactileButton>
          </div>
        </section>
      </div>
    </main>
  );
}
