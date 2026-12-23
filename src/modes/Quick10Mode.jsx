import { useMemo } from 'react';
import { generateSandwichRound } from '../engine/index.js';
import { GameplayScreen } from '../components/gameplay/GameplayScreen.jsx';
import { getPlayerName } from '../utils/ranks.js';

/**
 * Mode: Quick 10 (Race Your Ghost)
 * 10 adaptive questions using the Sandwich Pacing curve.
 * Competes strictly against the player's own previous best time.
 */
export function Quick10Mode({
  profile,
  mood,
  soundEnabled,
  onToggleSound,
  onComplete,
  onExit,
}) {
  const questions = useMemo(
    () =>
      generateSandwichRound({
        skillRatings: profile.skillRatings,
        mood,
        nemesisFacts: profile.nemesisFacts,
        length: 10,
      }),
    // Intentionally locked to mount so mid-round state updates don't reshuffle questions
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return (
    <GameplayScreen
      questions={questions}
      mood={mood}
      modeLabel="Quick 10"
      summaryTitle={`Nice, ${getPlayerName(profile.player)}!`}
      playerName={getPlayerName(profile.player)}
      initialBrainScore={profile.brainScore}
      initialNemesisFacts={profile.nemesisFacts}
      previousBestMs={profile.personalBests.quick10Ms}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
      onExit={onExit}
      onRoundComplete={(payload) => onComplete?.('quick-10', payload)}
    />
  );
}
