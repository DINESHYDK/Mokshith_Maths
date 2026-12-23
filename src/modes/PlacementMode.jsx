import { useMemo } from 'react';
import { generatePlacementWarmup } from '../engine/index.js';
import { GameplayScreen } from '../components/gameplay/GameplayScreen.jsx';
import { getPlayerName } from '../utils/ranks.js';

/**
 * Disguised First-Day Placement Warm-Up.
 * Friendly 15-question warm-up starting very easy (4 + 3, 10 - 4, 2 × 5)
 * to quietly calibrate starting Brain Score and per-operation skill ratings.
 */
export function PlacementMode({
  profile,
  mood = 'normal',
  soundEnabled,
  onToggleSound,
  onComplete,
  onExit,
}) {
  const questions = useMemo(() => generatePlacementWarmup(15), []);

  return (
    <GameplayScreen
      questions={questions}
      mood={mood}
      modeLabel="Warm-Up"
      summaryTitle={`Ready, ${getPlayerName(profile.player)}!`}
      playerName={getPlayerName(profile.player)}
      initialBrainScore={profile.brainScore}
      initialNemesisFacts={profile.nemesisFacts}
      previousBestMs={null}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
      onExit={onExit}
      onRoundComplete={(payload) => onComplete?.('placement', payload)}
    />
  );
}
