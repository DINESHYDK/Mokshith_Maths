import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, RotateCcw, Sparkles, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import {
  THRESHOLDS,
  calculateScoreDelta,
  generateSandwichRound,
  pickMicroWin,
  recordNemesisAttempt,
  toTrueFalseStatement,
} from '../engine/index.js';
import {
  playCorrectChime,
  playGentleOops,
  playNemesisFanfare,
} from '../utils/sound.js';
import { Mascot } from '../components/ui/Mascot.jsx';
import { getPlayerName } from '../utils/ranks.js';
import { TactileButton } from '../components/ui/TactileButton.jsx';
import { MomentumBar } from '../components/gameplay/MomentumBar.jsx';
import '../components/gameplay/Gameplay.css';
import './Modes.css';

/**
 * Mode: True or False Flash (Low-Energy Mode)
 * Two big tactile buttons: TRUE or FALSE.
 * Ideal for tired evenings while still building fast estimation!
 */
export function TrueFalseMode({
  profile,
  mood = 'chill',
  soundEnabled = false,
  onToggleSound,
  onComplete,
  onExit,
}) {
  const statements = useMemo(() => {
    const base = generateSandwichRound({
      skillRatings: profile.skillRatings,
      mood,
      nemesisFacts: profile.nemesisFacts,
      length: 12,
    });
    return base.map((q) => toTrueFalseStatement(q));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [index, setIndex] = useState(0);
  const [stageState, setStageState] = useState('neutral');
  const [feedback, setFeedback] = useState({ tone: '', text: '' });
  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotMsg, setMascotMsg] = useState('');
  const [shakeCount, setShakeCount] = useState(0);

  const [brainScore, setBrainScore] = useState(profile.brainScore);
  const [brainDeltaTotal, setBrainDeltaTotal] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctFirstTry, setCorrectFirstTry] = useState(0);
  const [nemesisFacts, setNemesisFacts] = useState(profile.nemesisFacts);
  const [nemesisDefeatedKeys, setNemesisDefeatedKeys] = useState([]);
  const [opStats, setOpStats] = useState({});
  const [summary, setSummary] = useState(null);

  const lockedRef = useRef(false);
  const firstTryRef = useRef(true);
  const qStartRef = useRef(Date.now());
  const roundStartRef = useRef(Date.now());
  const resultsRef = useRef([]);

  const current = statements[index];

  const handleGuess = useCallback(
    (guessTrue) => {
      if (lockedRef.current || summary || !current) return;

      if (guessTrue !== current.isTrue) {
        lockedRef.current = true;
        firstTryRef.current = false;
        setCombo(0);
        setStageState('wrong');
        setShakeCount((c) => c + 1);
        setMascotMood('oops');
        setMascotMsg('CHECK IT!');
        setFeedback({ tone: 'hint', text: current.hint });
        playGentleOops(soundEnabled);

        window.setTimeout(() => {
          setStageState('neutral');
          setMascotMood('idle');
          setMascotMsg('');
          lockedRef.current = false;
        }, 380);
        return;
      }

      lockedRef.current = true;
      const responseMs = Math.max(150, Date.now() - qStartRef.current);
      const wasFirstTry = firstTryRef.current;
      const isFast = wasFirstTry && responseMs < THRESHOLDS.INSTANT_MS;

      const nemResult = recordNemesisAttempt(nemesisFacts, {
        op: current.op,
        a: current.a,
        b: current.b,
        factKey: current.factKey,
        correctFirstTry: wasFirstTry,
        responseMs,
      });

      const defeated = nemResult.status === 'defeated';
      const nextCombo = wasFirstTry ? combo + 1 : 0;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);
      const nextCorrectFirst = correctFirstTry + (wasFirstTry ? 1 : 0);
      const nextDefeatedKeys = defeated
        ? [...nemesisDefeatedKeys, current.factKey]
        : nemesisDefeatedKeys;

      const delta = calculateScoreDelta({
        correctFirstTry: wasFirstTry,
        responseMs,
        mood,
        combo: nextCombo,
        isNemesis: current.isNemesis,
        nemesisDefeated: defeated,
      });

      const nextBrain = Math.max(100, brainScore + delta);
      const nextDeltaTotal = brainDeltaTotal + delta;
      const nextOpStats = {
        ...opStats,
        [current.op]: {
          total: (opStats[current.op]?.total ?? 0) + 1,
          correct: (opStats[current.op]?.correct ?? 0) + (wasFirstTry ? 1 : 0),
          totalMs: (opStats[current.op]?.totalMs ?? 0) + responseMs,
        },
      };

      resultsRef.current = [
        ...resultsRef.current,
        { op: current.op, factKey: current.factKey, correctFirstTry: wasFirstTry, responseMs },
      ];

      setNemesisFacts(nemResult.nemesisFacts);
      setNemesisDefeatedKeys(nextDefeatedKeys);
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setCorrectFirstTry(nextCorrectFirst);
      setBrainScore(nextBrain);
      setBrainDeltaTotal(nextDeltaTotal);
      setOpStats(nextOpStats);
      setStageState('correct');
      setMascotMood('happy');

      if (defeated) {
        setMascotMsg('DEFEATED!');
        setFeedback({ tone: 'defeat', text: `NEMESIS DEFEATED! ${current.display} = ${current.answer}` });
        playNemesisFanfare(soundEnabled);
      } else {
        setMascotMsg(isFast ? 'FAST!' : 'SHARP!');
        setFeedback({
          tone: 'good',
          text: current.isTrue
            ? `YES! ${current.display} = ${current.answer}`
            : `NICE CATCH! It's ${current.answer}`,
        });
        playCorrectChime(soundEnabled, isFast);
      }

      const isLast = index + 1 >= statements.length;
      window.setTimeout(() => {
        if (isLast) {
          const totalDurationMs = Math.max(500, Date.now() - roundStartRef.current);
          const accuracy = statements.length > 0 ? nextCorrectFirst / statements.length : 0;
          const score = nextCorrectFirst * 10;
          const isNewBest = score > (profile.personalBests.trueFalseScore ?? 0) && (profile.personalBests.trueFalseScore ?? 0) > 0;
          const microWin = pickMicroWin({
            maxCombo: nextMaxCombo,
            opStats: nextOpStats,
            nemesisDefeatedCount: nextDefeatedKeys.length,
            accuracy,
          });
          const payload = {
            score,
            totalQuestions: statements.length,
            correctFirstTry: nextCorrectFirst,
            totalDurationMs,
            brainScore: nextBrain,
            brainScoreDelta: nextDeltaTotal,
            maxCombo: nextMaxCombo,
            opStats: nextOpStats,
            nemesisFacts: nemResult.nemesisFacts,
            nemesisDefeatedKeys: nextDefeatedKeys,
            results: resultsRef.current,
            microWin,
            isNewBest,
            accuracy,
          };
          setSummary(payload);
          onComplete?.('true-false', payload);
        } else {
          firstTryRef.current = true;
          qStartRef.current = Date.now();
          setIndex((i) => i + 1);
          setStageState('neutral');
          setFeedback({ tone: '', text: '' });
          setMascotMood('idle');
          setMascotMsg('');
          lockedRef.current = false;
        }
      }, 520);
    },
    [
      brainDeltaTotal,
      brainScore,
      combo,
      correctFirstTry,
      current,
      index,
      maxCombo,
      mood,
      nemesisDefeatedKeys,
      nemesisFacts,
      onComplete,
      opStats,
      profile.personalBests.trueFalseScore,
      soundEnabled,
      statements.length,
      summary,
    ]
  );

  // Keyboard shortcuts: Left / T = TRUE, Right / F = FALSE
  useEffect(() => {
    const onKeyDown = (e) => {
      if (summary) return;
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 't') {
        e.preventDefault();
        handleGuess(true);
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'f') {
        e.preventDefault();
        handleGuess(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleGuess, summary]);

  return (
    <main className="gp-shell" aria-label="True or False Flash mode">
      <div className="gp-inner">
        <header className="gp-hud">
          <button type="button" className="gp-icon-btn" onClick={() => onExit?.('home')} aria-label="Back to home">
            <ArrowLeft size={18} strokeWidth={2.75} aria-hidden="true" />
          </button>

          <div className="gp-hud__stats">
            <span className="gp-pill gp-pill--lavender">True / False</span>
            <span className="gp-pill gp-pill--lime">{brainScore}</span>
            <button
              type="button"
              className="gp-icon-btn"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              aria-pressed={soundEnabled}
            >
              {soundEnabled ? <Volume2 size={18} strokeWidth={2.5} /> : <VolumeX size={18} strokeWidth={2.5} />}
            </button>
          </div>
        </header>

        {summary ? (
          <section className="gp-summary" aria-label="True or False summary">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              <span className="gp-summary__win">
                <Sparkles size={14} strokeWidth={2.75} aria-hidden="true" />
                {summary.microWin}
              </span>
              {summary.isNewBest ? (
                <span className="gp-new-best-pill">
                  <Trophy size={12} strokeWidth={2.75} aria-hidden="true" />
                  New Best!
                </span>
              ) : null}
            </div>

            <div>
              <Mascot mood="happy" size={104} message={`SHARP, ${getPlayerName(profile.player).toUpperCase()}!`} />
              <h1 className="gp-summary__title">Flash Clear!</h1>
            </div>

            <div className="gp-summary__grid">
              <div className="gp-stat-box">
                <div className="gp-stat-box__label">Brain</div>
                <div className="gp-stat-box__val">
                  {summary.brainScoreDelta >= 0 ? `+${summary.brainScoreDelta}` : summary.brainScoreDelta}
                </div>
              </div>
              <div className="gp-stat-box">
                <div className="gp-stat-box__label">Score</div>
                <div className="gp-stat-box__val">{summary.score}</div>
              </div>
              <div className="gp-stat-box">
                <div className="gp-stat-box__label">Accuracy</div>
                <div className="gp-stat-box__val">{Math.round(summary.accuracy * 100)}%</div>
              </div>
            </div>

            <div className="gp-summary__actions">
              <TactileButton variant="dark" size="lg" fullWidth onClick={() => onExit?.('replay')}>
                <RotateCcw size={18} strokeWidth={2.75} aria-hidden="true" />
                Play Again
              </TactileButton>
              <TactileButton variant="outline" size="lg" fullWidth onClick={() => onExit?.('home')}>
                Back to Hub
              </TactileButton>
            </div>
          </section>
        ) : (
          <>
            <MomentumBar
              current={index}
              total={statements.length}
              combo={combo}
              phase={current?.phase}
            />

            <section
              key={shakeCount > 0 ? `tf-${index}-${shakeCount}` : `tf-${index}`}
              className={[
                'gp-stage',
                stageState === 'correct' ? 'gp-stage--correct' : '',
                stageState === 'wrong' ? 'gp-stage--wrong shake-gentle' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <Mascot mood={mascotMood} size={86} message={mascotMsg} interactive={false} />
              <div className="tf-statement">{current?.statement}</div>
              <div
                className={[
                  'gp-feedback',
                  feedback.tone === 'good' ? 'gp-feedback--good' : '',
                  feedback.tone === 'defeat' ? 'gp-feedback--defeat' : '',
                  feedback.tone === 'hint' ? 'gp-feedback--hint' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {feedback.text}
              </div>
            </section>

            <div className="tf-controls" role="group" aria-label="True or False buttons">
              <button
                type="button"
                className="tf-btn tf-btn--true"
                disabled={stageState === 'correct'}
                onPointerDown={(e) => {
                  if (e.button && e.button !== 0) return;
                  e.preventDefault();
                  handleGuess(true);
                }}
              >
                <Check size={34} strokeWidth={3.2} aria-hidden="true" />
                <span>True</span>
                <span className="tf-btn__key">T / ←</span>
              </button>

              <button
                type="button"
                className="tf-btn tf-btn--false"
                disabled={stageState === 'correct'}
                onPointerDown={(e) => {
                  if (e.button && e.button !== 0) return;
                  e.preventDefault();
                  handleGuess(false);
                }}
              >
                <X size={34} strokeWidth={3.2} aria-hidden="true" />
                <span>False</span>
                <span className="tf-btn__key">F / →</span>
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
