import { useMemo, useState } from 'react';
import {
  CONCEPTS,
  WORLDS,
  generateRound,
  bossMatch,
  getBossRun,
  getPaceBySkill,
  getQueue,
  getRecord,
  getStageInWorld,
  getWorldStars,
  inningsTimeMs,
  isWorldOpen,
  levelsOf,
  skillOf,
} from '../../engine/index.js';
import { playNemesisFanfare } from '../../utils/sound.js';
import { GullyStage } from '../ui/Mascot.jsx';
import { ConceptPlayer } from './ConceptPlayer.jsx';
import { LevelResult } from './LevelResult.jsx';
import { LevelRound } from './LevelRound.jsx';
import { WorldFinished } from './WorldFinished.jsx';
import { roundName } from './roundNames.js';
import '../gameplay/Gameplay.css';
import './Levels.css';

/**
 * Runs one level: lesson, rounds and results.
 * intent: 'next' (continue the path) | 'practice' (extra nets) | 'trick' (just the lesson)
 */
export function LevelPlay({ level, intent = 'next', profile, soundEnabled, onToggleSound, onRoundDone, onExit, onOpenLevel, onOpenWorld }) {
  const record = getRecord(profile.worldProgress, level.id);
  const lessons = CONCEPTS[skillOf(level)];
  const [stage] = useState(() => getStageInWorld(profile.worldProgress, level.world)); // she only grows in the celebration

  const startRound = (kind, extra) => {
    const current = getRecord(profile.worldProgress, level.id);
    const bossRun = kind === 'innings' ? getBossRun(level, current, profile.worldProgress) : null;
    const skills = bossRun?.innings[bossRun.played];
    return {
      kind,
      extra,
      bossRun,
      name: roundName(level, current, kind),
      timeLimitMs: skills ? inningsTimeMs(skills, getPaceBySkill(profile.worldProgress, level.world)) : null,
      questions: generateRound({ level, kind, record: current, tricky: profile.levelFacts, skills }),
    };
  };

  const firstKind = intent === 'practice' ? 'practice' : getQueue(level, record)[0];
  const needsLesson = (kind) => kind === 'learn' || kind === 'reteach' || kind === 'bosstune' || (Boolean(level.kind) && record.plays === 0);

  const [view, setView] = useState(intent === 'trick' || (intent === 'next' && needsLesson(firstKind)) ? 'lesson' : 'round');
  const [round, setRound] = useState(() => startRound(firstKind, intent === 'practice'));
  const [outcome, setOutcome] = useState(null);

  const pages = useMemo(() => {
    if (intent === 'trick') return lessons.first;
    return round.kind === 'reteach' || round.kind === 'bosstune' ? lessons.again : lessons.first;
  }, [intent, lessons, round.kind]);

  const goNext = () => {
    const kind = getQueue(level, record)[0];
    setRound(startRound(kind, false));
    setOutcome(null);
    setView(needsLesson(kind) ? 'lesson' : 'round');
  };

  const handleFinish = (results, beatClock) => {
    const result = onRoundDone({ level, kind: round.kind, extra: round.extra, results, beatClock, bossRun: round.bossRun });
    const celebrates = result.type === 'bossWon' && result.firstClear;
    if (result.type === 'cleared' || (result.type === 'bossWon' && !celebrates)) playNemesisFanfare(soundEnabled);
    setOutcome(result);
    setView(celebrates ? 'celebration' : 'result');
  };

  const world = WORLDS[level.world - 1];
  const nextWorld = isWorldOpen(profile.worldProgress, level.world + 1) ? WORLDS[level.world] : null;
  return (
    <GullyStage.Provider value={stage}>
    <div className="gp-shell lv-shell" style={{ '--w': world.color, '--w-ink': world.ink }}>
      {view === 'lesson' ? (
        <ConceptPlayer
          key={round.questions[0].id + round.kind}
          pages={pages}
          finishLabel={intent === 'trick' ? 'Done' : level.kind === 'boss' && round.kind === 'innings' ? 'Start the match' : 'Let me try'}
          soundEnabled={soundEnabled}
          onFinish={() => (intent === 'trick' ? onExit() : setView('round'))}
          onClose={onExit}
        />
      ) : view === 'round' ? (
        <LevelRound
          key={round.questions[0].factKey + round.kind + (round.bossRun?.played ?? '')}
          title={round.name}
          kind={round.kind}
          world={level.world}
          questions={round.questions}
          timeLimitMs={round.timeLimitMs}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
          onFinish={handleFinish}
          onExit={onExit}
        />
      ) : view === 'celebration' ? (
        <WorldFinished
          world={level.world}
          outcome={outcome}
          totalStars={getWorldStars(profile.worldProgress)}
          name={profile.player?.nickname || profile.player?.name}
          soundEnabled={soundEnabled}
          onDone={() => (nextWorld ? onOpenWorld(nextWorld.num) : onExit())}
        />
      ) : (
        <LevelResult
          level={level}
          outcome={outcome}
          record={record}
          nextLevel={levelsOf(level.world)[level.num] ?? null}
          nextWorld={nextWorld}
          match={level.kind === 'boss' ? bossMatch(level) : null}
          onNext={goNext}
          onPractice={() => {
            setRound(startRound('practice', true));
            setView('round');
          }}
          onOpenLevel={onOpenLevel}
          onExit={onExit}
        />
      )}
    </div>
    </GullyStage.Provider>
  );
}
