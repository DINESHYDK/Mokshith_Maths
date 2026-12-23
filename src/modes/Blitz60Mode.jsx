import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Flame, RotateCcw, Sparkles, Timer, Trophy, Volume2, VolumeX } from 'lucide-react';
import {
  MOODS,
  OPERATIONS,
  THRESHOLDS,
  calculateScoreDelta,
  clampTier,
  evaluateInstantMatch,
  generateQuestion,
  pickMicroWin,
  recordNemesisAttempt,
} from '../engine/index.js';
import {
  playCorrectChime,
  playGentleOops,
  playKeyPop,
  playNemesisFanfare,
} from '../utils/sound.js';
import { Mascot } from '../components/ui/Mascot.jsx';
import { getPlayerName } from '../utils/ranks.js';
import { TactileButton } from '../components/ui/TactileButton.jsx';
import { ThumbNumpad } from '../components/gameplay/ThumbNumpad.jsx';
import '../components/gameplay/Gameplay.css';
import './Modes.css';

const BLITZ_SECONDS = 60;

function makeNextBlitzQuestion(index, skillRatings, mood, excludeKeys) {
  const moodCfg = MOODS[mood] ?? MOODS.normal;
  const op = OPERATIONS[index % OPERATIONS.length];
  const baseTier = clampTier((skillRatings?.[op]?.tier ?? 2) + moodCfg.difficultyOffset);
  // Friendly Sandwich opener: first 2 questions are guaranteed easy momentum builders
  const tier = index < 2 ? clampTier(Math.min(2, baseTier - 1)) : baseTier;
  const phase = index < 2 ? 'warmup' : 'challenge';
  return generateQuestion({
    id: `blitz-${index + 1}`,
    op,
    tier,
    phase,
    excludeKeys,
  });
}

/**
 * Mode: 60-Second Blitz (Combo Flame)
 * Answer as many questions as possible in 60s.
 * Consecutive fast answers ignite a 2× / 3× Flame Streak multiplier.
 */
export function Blitz60Mode({
  profile,
  mood = 'normal',
  soundEnabled = false,
  onToggleSound,
  onComplete,
  onExit,
}) {
  const usedKeysRef = useRef(new Set());
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentQ, setCurrentQ] = useState(() => {
    const q = makeNextBlitzQuestion(0, profile.skillRatings, mood, usedKeysRef.current);
    usedKeysRef.current.add(q.factKey);
    return q;
  });

  const [secondsLeft, setSecondsLeft] = useState(BLITZ_SECONDS);
  const [typed, setTyped] = useState('');
  const [stageState, setStageState] = useState('neutral');
  const [feedback, setFeedback] = useState({ tone: '', text: '' });
  const [mascotMood, setMascotMood] = useState('idle');
  const [mascotMsg, setMascotMsg] = useState('');
  const [shakeCount, setShakeCount] = useState(0);

  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [correctFirst, setCorrectFirst] = useState(0);
  const [brainScore, setBrainScore] = useState(profile.brainScore);
  const [brainDeltaTotal, setBrainDeltaTotal] = useState(0);
  const [nemesisFacts, setNemesisFacts] = useState(profile.nemesisFacts);
  const [nemesisDefeatedKeys, setNemesisDefeatedKeys] = useState([]);
  const [opStats, setOpStats] = useState({});
  const [summary, setSummary] = useState(null);

  const lockedRef = useRef(false);
  const finishedRef = useRef(false);
  const typedRef = useRef('');
  const firstTryRef = useRef(true);
  const qStartRef = useRef(Date.now());
  const roundStartRef = useRef(Date.now());
  const resultsRef = useRef([]);
  const liveStatsRef = useRef({
    score: 0,
    maxCombo: 0,
    answered: 0,
    correctFirst: 0,
    brainScore: profile.brainScore,
    brainDeltaTotal: 0,
    nemesisFacts: profile.nemesisFacts,
    nemesisDefeatedKeys: [],
    opStats: {},
  });

  const multiplier = combo >= 6 ? 3 : combo >= 3 ? 2 : 1;

  const finishBlitz = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    lockedRef.current = true;

    const s = liveStatsRef.current;
    const totalDurationMs = Math.max(1000, Date.now() - roundStartRef.current);
    const accuracy = s.answered > 0 ? s.correctFirst / s.answered : 0;
    const isNewBest = s.score > (profile.personalBests.blitzScore ?? 0) && (profile.personalBests.blitzScore ?? 0) > 0;
    const microWin = pickMicroWin({
      maxCombo: s.maxCombo,
      opStats: s.opStats,
      nemesisDefeatedCount: s.nemesisDefeatedKeys.length,
      accuracy,
    });

    const payload = {
      score: s.score,
      totalQuestions: s.answered,
      correctFirstTry: s.correctFirst,
      totalDurationMs,
      brainScore: s.brainScore,
      brainScoreDelta: s.brainDeltaTotal,
      maxCombo: s.maxCombo,
      opStats: s.opStats,
      nemesisFacts: s.nemesisFacts,
      nemesisDefeatedKeys: s.nemesisDefeatedKeys,
      results: resultsRef.current,
      microWin,
      isNewBest,
      accuracy,
    };

    setSummary(payload);
    onComplete?.('blitz', payload);
  }, [onComplete, profile.personalBests.blitzScore]);

  // 60-second gentle countdown
  useEffect(() => {
    if (summary) return undefined;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          window.setTimeout(() => finishBlitz(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [finishBlitz, summary]);

  const triggerWrong = useCallback(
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

      window.setTimeout(() => {
        if (finishedRef.current) return;
        typedRef.current = '';
        setTyped('');
        setStageState('neutral');
        setMascotMood('idle');
        setMascotMsg('');
        lockedRef.current = false;
      }, 300);
    },
    [soundEnabled]
  );

  const acceptAnswer = useCallback(
    (q) => {
      if (finishedRef.current) return;
      lockedRef.current = true;
      const responseMs = Math.max(120, Date.now() - qStartRef.current);
      const wasFirstTry = firstTryRef.current;

      const nemResult = recordNemesisAttempt(liveStatsRef.current.nemesisFacts, {
        op: q.op,
        a: q.a,
        b: q.b,
        factKey: q.factKey,
        correctFirstTry: wasFirstTry,
        responseMs,
      });

      const defeated = nemResult.status === 'defeated';
      const nextCombo = wasFirstTry ? combo + 1 : 0;
      const nextMult = nextCombo >= 6 ? 3 : nextCombo >= 3 ? 2 : 1;
      const pts = (wasFirstTry ? 10 : 4) * nextMult + (defeated ? 25 : 0);

      const delta = calculateScoreDelta({
        correctFirstTry: wasFirstTry,
        responseMs,
        mood,
        combo: nextCombo,
        isNemesis: q.isNemesis,
        nemesisDefeated: defeated,
      });

      const nextOpStats = {
        ...liveStatsRef.current.opStats,
        [q.op]: {
          total: (liveStatsRef.current.opStats[q.op]?.total ?? 0) + 1,
          correct: (liveStatsRef.current.opStats[q.op]?.correct ?? 0) + (wasFirstTry ? 1 : 0),
          totalMs: (liveStatsRef.current.opStats[q.op]?.totalMs ?? 0) + responseMs,
        },
      };

      const nextDefeatedKeys = defeated
        ? [...liveStatsRef.current.nemesisDefeatedKeys, q.factKey]
        : liveStatsRef.current.nemesisDefeatedKeys;

      liveStatsRef.current = {
        score: liveStatsRef.current.score + pts,
        maxCombo: Math.max(liveStatsRef.current.maxCombo, nextCombo),
        answered: liveStatsRef.current.answered + 1,
        correctFirst: liveStatsRef.current.correctFirst + (wasFirstTry ? 1 : 0),
        brainScore: Math.max(100, liveStatsRef.current.brainScore + delta),
        brainDeltaTotal: liveStatsRef.current.brainDeltaTotal + delta,
        nemesisFacts: nemResult.nemesisFacts,
        nemesisDefeatedKeys: nextDefeatedKeys,
        opStats: nextOpStats,
      };

      resultsRef.current = [
        ...resultsRef.current,
        { op: q.op, factKey: q.factKey, correctFirstTry: wasFirstTry, responseMs },
      ];

      setScore(liveStatsRef.current.score);
      setCombo(nextCombo);
      setMaxCombo(liveStatsRef.current.maxCombo);
      setAnswered(liveStatsRef.current.answered);
      setCorrectFirst(liveStatsRef.current.correctFirst);
      setBrainScore(liveStatsRef.current.brainScore);
      setBrainDeltaTotal(liveStatsRef.current.brainDeltaTotal);
      setNemesisFacts(nemResult.nemesisFacts);
      setNemesisDefeatedKeys(nextDefeatedKeys);
      setOpStats(nextOpStats);

      setStageState('correct');
      setMascotMood('happy');

      if (defeated) {
        setMascotMsg('DEFEATED!');
        setFeedback({ tone: 'defeat', text: `NEMESIS DEFEATED! +${pts}` });
        playNemesisFanfare(soundEnabled);
      } else {
        const fast = wasFirstTry && responseMs < THRESHOLDS.INSTANT_MS;
        setMascotMsg(nextMult > 1 ? `${nextMult}× FLAME!` : fast ? 'FAST!' : 'NICE!');
        setFeedback({ tone: 'good', text: `+${pts} PTS${nextMult > 1 ? ` (${nextMult}×)` : ''}` });
        playCorrectChime(soundEnabled, fast);
      }

      window.setTimeout(() => {
        if (finishedRef.current) return;
        const nextIdx = questionIndex + 1;
        if (usedKeysRef.current.size > 24) usedKeysRef.current.clear();
        const nextQ = makeNextBlitzQuestion(nextIdx, profile.skillRatings, mood, usedKeysRef.current);
        usedKeysRef.current.add(nextQ.factKey);
        typedRef.current = '';
        firstTryRef.current = true;
        qStartRef.current = Date.now();
        setQuestionIndex(nextIdx);
        setCurrentQ(nextQ);
        setTyped('');
        setStageState('neutral');
        setFeedback({ tone: '', text: '' });
        setMascotMood('idle');
        setMascotMsg('');
        lockedRef.current = false;
      }, 240);
    },
    [combo, mood, profile.skillRatings, questionIndex, soundEnabled]
  );

  const handleDigit = useCallback(
    (digit) => {
      if (lockedRef.current || finishedRef.current) return;
      if (typedRef.current.length >= currentQ.answerDigits) return;
      playKeyPop(soundEnabled);
      const next = `${typedRef.current}${digit}`;
      typedRef.current = next;
      setTyped(next);

      const status = evaluateInstantMatch(next, currentQ.answer);
      if (status === 'match') acceptAnswer(currentQ);
      else if (status === 'mismatch') triggerWrong(currentQ);
    },
    [acceptAnswer, currentQ, soundEnabled, triggerWrong]
  );

  const handleBackspace = useCallback(() => {
    if (lockedRef.current || finishedRef.current || !typedRef.current) return;
    playKeyPop(soundEnabled);
    const next = typedRef.current.slice(0, -1);
    typedRef.current = next;
    setTyped(next);
  }, [soundEnabled]);

  const handleSubmit = useCallback(() => {
    if (lockedRef.current || finishedRef.current || !typedRef.current) return;
    if (evaluateInstantMatch(typedRef.current, currentQ.answer) === 'match') {
      acceptAnswer(currentQ);
    } else {
      triggerWrong(currentQ);
    }
  }, [acceptAnswer, currentQ, triggerWrong]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (finishedRef.current) return;
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleDigit, handleSubmit]);

  return (
    <main className="gp-shell" aria-label="60-Second Blitz mode">
      <div className="gp-inner">
        <header className="gp-hud">
          <button type="button" className="gp-icon-btn" onClick={() => onExit?.('home')} aria-label="Back to home">
            <ArrowLeft size={18} strokeWidth={2.75} aria-hidden="true" />
          </button>

          <div className="gp-hud__stats">
            <span className={`blitz-timer-pill ${secondsLeft <= 10 && !summary ? 'blitz-timer-pill--low' : ''}`}>
              <Timer size={15} strokeWidth={2.75} aria-hidden="true" />
              {secondsLeft}s
            </span>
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
          <section className="gp-summary" aria-label="Blitz summary">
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
              <Mascot mood="happy" size={104} message={`BOOM, ${getPlayerName(profile.player).toUpperCase()}!`} />
              <h1 className="gp-summary__title">Blitz Done!</h1>
            </div>

            <div className="gp-summary__grid">
              <div className="gp-stat-box">
                <div className="gp-stat-box__label">Points</div>
                <div className="gp-stat-box__val">{summary.score}</div>
              </div>
              <div className="gp-stat-box">
                <div className="gp-stat-box__label">Solved</div>
                <div className="gp-stat-box__val">{summary.totalQuestions}</div>
              </div>
              <div className="gp-stat-box">
                <div className="gp-stat-box__label">Best Streak</div>
                <div className="gp-stat-box__val">{summary.maxCombo}</div>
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
            <div className="blitz-flame-bar">
              <span
                className={[
                  'blitz-flame-bar__multiplier',
                  multiplier === 2 ? 'blitz-flame-bar__multiplier--hot' : '',
                  multiplier === 3 ? 'blitz-flame-bar__multiplier--blazing' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <Flame size={18} strokeWidth={2.75} aria-hidden="true" />
                {multiplier}× Flame • {combo}
              </span>
              <span className="blitz-flame-bar__score">{score} PTS</span>
            </div>

            <section
              key={shakeCount > 0 ? `b-${questionIndex}-${shakeCount}` : `b-${questionIndex}`}
              className={[
                'gp-stage',
                stageState === 'correct' ? 'gp-stage--correct' : '',
                stageState === 'wrong' ? 'gp-stage--wrong shake-gentle' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <div className="gp-equation-row">
                <div className="gp-mascot-wrap">
                  <Mascot mood={mascotMood} size={74} message={mascotMsg} interactive={false} />
                </div>
                <div className="gp-equation">{currentQ.display}</div>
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
                onSubmit={handleSubmit}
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
