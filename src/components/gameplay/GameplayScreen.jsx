import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import {
  MOODS,
  THRESHOLDS,
  calculateScoreDelta,
  evaluateInstantMatch,
  pickMicroWin,
  recordNemesisAttempt,
} from '../../engine/index.js';
import {
  playCorrectChime,
  playGentleOops,
  playKeyPop,
  playNemesisFanfare,
} from '../../utils/sound.js';
import { Trophy } from 'lucide-react';
import { Mascot } from '../ui/Mascot.jsx';
import { TactileButton } from '../ui/TactileButton.jsx';
import { MomentumBar } from './MomentumBar.jsx';
import { ThumbNumpad } from './ThumbNumpad.jsx';
import './Gameplay.css';
import '../../modes/Modes.css';

/**
 * Full-screen (100dvh), zero-scroll Active Gameplay Screen.
 * Connects the custom thumb-zone numpad & Instant-Match directly to src/engine/.
 */
export function GameplayScreen({
  questions,
  mood = 'normal',
  modeLabel = 'Quick 10',
  summaryTitle = 'Round Clear!',
  playerName = 'Champ',
  initialBrainScore = THRESHOLDS.STARTING_BRAIN_SCORE,
  initialNemesisFacts = [],
  previousBestMs = null,
  soundEnabled = false,
  onToggleSound,
  onExit,
  onRoundComplete,
}) {
  const moodCfg = MOODS[mood] ?? MOODS.normal;

  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [stageState, setStageState] = useState('neutral'); // 'neutral' | 'correct' | 'wrong'
  const [feedback, setFeedback] = useState({ tone: '', text: '' });
  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotMsg, setMascotMsg] = useState('');
  const [shakeCount, setShakeCount] = useState(0);

  const [brainScore, setBrainScore] = useState(initialBrainScore);
  const [brainDeltaTotal, setBrainDeltaTotal] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctFirstTry, setCorrectFirstTry] = useState(0);
  const [nemesisFacts, setNemesisFacts] = useState(initialNemesisFacts);
  const [nemesisDefeatedKeys, setNemesisDefeatedKeys] = useState([]);
  const [opStats, setOpStats] = useState({});
  const [elapsedTenths, setElapsedTenths] = useState(0);
  const [summary, setSummary] = useState(null);

  // Refs prevent rapid double-tap races during question transitions
  const lockedRef = useRef(false);
  const typedRef = useRef('');
  const firstTryRef = useRef(true);
  const qStartRef = useRef(Date.now());
  const roundStartRef = useRef(Date.now());
  const advanceTimerRef = useRef(null);
  const clearTimerRef = useRef(null);
  const resultsRef = useRef([]);

  const currentQuestion = questions[index];

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    };
  }, []);

  // Live gentle elapsed timer (hidden in Chill mode)
  useEffect(() => {
    if (summary || !moodCfg.timerEnabled) return undefined;
    const id = window.setInterval(() => {
      setElapsedTenths(Math.floor((Date.now() - qStartRef.current) / 100));
    }, 100);
    return () => window.clearInterval(id);
  }, [index, summary, moodCfg.timerEnabled]);

  const triggerWrongFeedback = useCallback(
    (q) => {
      lockedRef.current = true;
      firstTryRef.current = false;
      setCombo(0);
      setStageState('wrong');
      setShakeCount((c) => c + 1);
      setMascotMood('oops');
      setMascotMsg('TRY AGAIN!');
      setFeedback({ tone: 'hint', text: q.hint });
      playGentleOops(soundEnabled);

      if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
      clearTimerRef.current = window.setTimeout(() => {
        typedRef.current = '';
        setTyped('');
        setStageState('neutral');
        setMascotMood('idle');
        setMascotMsg('');
        lockedRef.current = false;
      }, 340);
    },
    [soundEnabled]
  );

  const acceptAnswer = useCallback(
    (q) => {
      lockedRef.current = true;
      const responseMs = Math.max(150, Date.now() - qStartRef.current);
      const wasFirstTry = firstTryRef.current;
      const isFast = wasFirstTry && responseMs < THRESHOLDS.INSTANT_MS;

      const nemResult = recordNemesisAttempt(nemesisFacts, {
        op: q.op,
        a: q.a,
        b: q.b,
        factKey: q.factKey,
        correctFirstTry: wasFirstTry,
        responseMs,
      });

      const defeated = nemResult.status === 'defeated';
      const nextNemesis = nemResult.nemesisFacts;
      const nextDefeatedKeys = defeated
        ? [...nemesisDefeatedKeys, q.factKey]
        : nemesisDefeatedKeys;

      const nextCombo = wasFirstTry ? combo + 1 : 0;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);
      const nextCorrectFirst = correctFirstTry + (wasFirstTry ? 1 : 0);

      const delta = calculateScoreDelta({
        correctFirstTry: wasFirstTry,
        responseMs,
        mood,
        combo: nextCombo,
        isNemesis: q.isNemesis,
        nemesisDefeated: defeated,
      });

      const nextBrain = Math.max(100, brainScore + delta);
      const nextDeltaTotal = brainDeltaTotal + delta;

      const nextOpStats = {
        ...opStats,
        [q.op]: {
          total: (opStats[q.op]?.total ?? 0) + 1,
          correct: (opStats[q.op]?.correct ?? 0) + (wasFirstTry ? 1 : 0),
          totalMs: (opStats[q.op]?.totalMs ?? 0) + responseMs,
        },
      };

      resultsRef.current = [
        ...resultsRef.current,
        { op: q.op, factKey: q.factKey, correctFirstTry: wasFirstTry, responseMs },
      ];

      setNemesisFacts(nextNemesis);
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
        setFeedback({ tone: 'defeat', text: `NEMESIS DEFEATED! ${q.display} = ${q.answer}` });
        playNemesisFanfare(soundEnabled);
      } else if (isFast) {
        setMascotMsg('FAST!');
        setFeedback({ tone: 'good', text: `FAST! ${(responseMs / 1000).toFixed(1)}s • +${delta}` });
        playCorrectChime(soundEnabled, true);
      } else {
        setMascotMsg('BRAIN BOOST!');
        setFeedback({
          tone: 'good',
          text: wasFirstTry ? `AWESOME! +${delta}` : 'GOT IT! Keep rolling!',
        });
        playCorrectChime(soundEnabled, false);
      }

      const isLast = index + 1 >= questions.length;
      advanceTimerRef.current = window.setTimeout(() => {
        if (isLast) {
          const totalDurationMs = Math.max(500, Date.now() - roundStartRef.current);
          const accuracy = questions.length > 0 ? nextCorrectFirst / questions.length : 0;
          const isNewBest = previousBestMs !== null && totalDurationMs < previousBestMs;
          const microWin = pickMicroWin({
            totalDurationMs,
            previousBestMs,
            maxCombo: nextMaxCombo,
            opStats: nextOpStats,
            nemesisDefeatedCount: nextDefeatedKeys.length,
            accuracy,
          });
          const payload = {
            totalQuestions: questions.length,
            correctFirstTry: nextCorrectFirst,
            totalDurationMs,
            brainScore: nextBrain,
            brainScoreDelta: nextDeltaTotal,
            maxCombo: nextMaxCombo,
            opStats: nextOpStats,
            nemesisFacts: nextNemesis,
            nemesisDefeatedKeys: nextDefeatedKeys,
            results: resultsRef.current,
            microWin,
            isNewBest,
            accuracy,
          };
          setSummary(payload);
          onRoundComplete?.(payload);
        } else {
          typedRef.current = '';
          firstTryRef.current = true;
          qStartRef.current = Date.now();
          setIndex((i) => i + 1);
          setTyped('');
          setElapsedTenths(0);
          setStageState('neutral');
          setFeedback({ tone: '', text: '' });
          setMascotMood('idle');
          setMascotMsg('');
          lockedRef.current = false;
        }
      }, defeated ? 820 : 380);
    },
    [
      brainDeltaTotal,
      brainScore,
      combo,
      correctFirstTry,
      index,
      maxCombo,
      mood,
      nemesisDefeatedKeys,
      nemesisFacts,
      onRoundComplete,
      opStats,
      previousBestMs,
      questions.length,
      soundEnabled,
    ]
  );

  const handleDigit = useCallback(
    (digit) => {
      if (lockedRef.current || summary || !currentQuestion) return;
      const maxLen = currentQuestion.answerDigits;
      if (typedRef.current.length >= maxLen) return;

      playKeyPop(soundEnabled);
      const next = `${typedRef.current}${digit}`;
      typedRef.current = next;
      setTyped(next);

      const matchState = evaluateInstantMatch(next, currentQuestion.answer);
      if (matchState === 'match') {
        acceptAnswer(currentQuestion);
      } else if (matchState === 'mismatch') {
        triggerWrongFeedback(currentQuestion);
      }
    },
    [acceptAnswer, currentQuestion, soundEnabled, summary, triggerWrongFeedback]
  );

  const handleBackspace = useCallback(() => {
    if (lockedRef.current || summary) return;
    if (typedRef.current.length === 0) return;
    playKeyPop(soundEnabled);
    const next = typedRef.current.slice(0, -1);
    typedRef.current = next;
    setTyped(next);
  }, [soundEnabled, summary]);

  const handleManualSubmit = useCallback(() => {
    if (lockedRef.current || summary || !currentQuestion) return;
    if (!typedRef.current) return;
    const matchState = evaluateInstantMatch(typedRef.current, currentQuestion.answer);
    if (matchState === 'match') {
      acceptAnswer(currentQuestion);
    } else {
      triggerWrongFeedback(currentQuestion);
    }
  }, [acceptAnswer, currentQuestion, summary, triggerWrongFeedback]);

  const handleReplay = () => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
    onExit?.('replay');
  };

  // Full keyboard support for laptop / Chromebook play (design.md Section 7)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (summary) return;
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleManualSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleDigit, handleManualSubmit, summary]);

  return (
    <main className="gp-shell" aria-label="Active math sprint">
      <div className="gp-inner">
        {/* Top HUD */}
        <header className="gp-hud">
          <button
            type="button"
            className="gp-icon-btn"
            onClick={() => onExit?.('home')}
            aria-label="Back to home"
          >
            <ArrowLeft size={18} strokeWidth={2.75} aria-hidden="true" />
          </button>

          <div className="gp-hud__stats">
            <span className="gp-pill gp-pill--lavender">{modeLabel}</span>
            <span className="gp-pill gp-pill--lime" aria-label={`Brain Score ${brainScore}`}>
              {brainScore}
            </span>
            <button
              type="button"
              className="gp-icon-btn"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              aria-pressed={soundEnabled}
            >
              {soundEnabled ? (
                <Volume2 size={18} strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <VolumeX size={18} strokeWidth={2.5} aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {summary ? (
          <section className="gp-summary" aria-label="Round summary">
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
              <Mascot mood="happy" size={104} message={`GO ${playerName.toUpperCase()}!`} />
              <h1 className="gp-summary__title">{summaryTitle}</h1>
            </div>

            <div className="gp-summary__grid">
              <div className="gp-stat-box">
                <div className="gp-stat-box__label">Brain</div>
                <div className="gp-stat-box__val">
                  {summary.brainScoreDelta >= 0 ? `+${summary.brainScoreDelta}` : summary.brainScoreDelta}
                </div>
              </div>
              <div className="gp-stat-box">
                <div className="gp-stat-box__label">Time</div>
                <div className="gp-stat-box__val">{(summary.totalDurationMs / 1000).toFixed(1)}s</div>
              </div>
              <div className="gp-stat-box">
                <div className="gp-stat-box__label">Accuracy</div>
                <div className="gp-stat-box__val">{Math.round(summary.accuracy * 100)}%</div>
              </div>
            </div>

            <div className="gp-summary__actions">
              <TactileButton variant="dark" size="lg" fullWidth onClick={handleReplay}>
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
              total={questions.length}
              combo={combo}
              phase={currentQuestion?.phase}
            />

            <section
              key={shakeCount > 0 ? `stage-${index}-${shakeCount}` : `stage-${index}`}
              className={[
                'gp-stage',
                stageState === 'correct' ? 'gp-stage--correct' : '',
                stageState === 'wrong' ? 'gp-stage--wrong shake-gentle' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-live="polite"
            >
              {currentQuestion?.isNemesis ? (
                <span className="gp-nemesis-tag">
                  Nemesis {currentQuestion.nemesisStreak}/3
                </span>
              ) : null}

              {moodCfg.timerEnabled ? (
                <span className="gp-timer-tag" aria-label="Question timer">
                  {(elapsedTenths / 10).toFixed(1)}s
                </span>
              ) : null}

              {previousBestMs !== null ? (
                <span className="gp-ghost-tag" aria-label="Previous best ghost time">
                  Ghost {(previousBestMs / 1000).toFixed(1)}s
                </span>
              ) : null}

              <div className="gp-equation-row">
                <div className="gp-mascot-wrap">
                  <Mascot mood={mascotMood} size={74} message={mascotMsg} interactive={false} />
                </div>
                <div className="gp-equation">{currentQuestion?.display}</div>
              </div>

              <div
                className={[
                  'gp-answer-slot',
                  typed.length > 0 && stageState === 'neutral' ? 'gp-answer-slot--typing' : '',
                  stageState === 'correct' ? 'gp-answer-slot--correct' : '',
                  stageState === 'wrong' ? 'gp-answer-slot--wrong' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-label={typed ? `Your answer ${typed}` : 'Enter your answer'}
              >
                {typed || <span className="gp-answer-slot__placeholder" aria-hidden="true" />}
              </div>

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

            <div className="gp-numpad-wrap">
              <ThumbNumpad
                onDigit={handleDigit}
                onBackspace={handleBackspace}
                onSubmit={handleManualSubmit}
                disabled={stageState === 'correct'}
                canSubmit={typed.length > 0}
              />
            </div>
          </>
        )}
      </div>
    </main>
  );
}
