'use client';

import { useState, useMemo, useRef, useEffect } from 'react';

interface ColorOption {
  id: number;
  color: string;
  isCorrect: boolean;
}

// Seeded random number generator for deterministic results
function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Get complementary color (opposite on color wheel)
function getComplementaryColor(hue: number): number {
  return (hue + 180) % 360;
}

type GameMode = 'match' | 'complement';

interface MatchGameProps {
  gameMode: GameMode;
  onBack: () => void;
}

export default function MatchGame({ gameMode, onBack }: MatchGameProps) {
  const [gameStarted, setGameStarted] = useState(false);
  const [stage, setStage] = useState(1);
  const [selectedColorId, setSelectedColorId] = useState<number | null>(null);
  const [gameComplete, setGameComplete] = useState(false);
  const [tries, setTries] = useState(0);
  const [retryKey, setRetryKey] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(Date.now());
  const seedRef = useRef(Date.now());

  // Generate target color and options
  const { targetColor, colorOptions } = useMemo(() => {
    if (!gameStarted) {
      return { targetColor: '', colorOptions: [] };
    }

    let seedCounter = 0;
    const getRandom = () => {
      seedCounter++;
      return seededRandom(seedRef.current + stage * 1000 + seedCounter);
    };

    // Generate target color
    const targetHue = getRandom() * 360;
    const targetSaturation = 60 + getRandom() * 30; // 60-90%
    const targetLightness = 40 + getRandom() * 20; // 40-60%
    const targetColor = `hsl(${targetHue}, ${targetSaturation}%, ${targetLightness}%)`;

    // Generate correct answer
    let correctColor: string;
    if (gameMode === 'match') {
      // Match: same color with slight variation
      const variation = 5 + (10 - stage) * 0.5; // Gets harder as stage increases
      const correctHue = targetHue + (getRandom() - 0.5) * variation;
      const correctSaturation = Math.max(20, Math.min(100, targetSaturation + (getRandom() - 0.5) * variation));
      const correctLightness = Math.max(20, Math.min(80, targetLightness + (getRandom() - 0.5) * variation));
      correctColor = `hsl(${correctHue % 360}, ${correctSaturation}%, ${correctLightness}%)`;
    } else {
      // Complement: opposite color on color wheel
      const compHue = getComplementaryColor(targetHue);
      const compSaturation = 60 + getRandom() * 30;
      const compLightness = 40 + getRandom() * 20;
      correctColor = `hsl(${compHue}, ${compSaturation}%, ${compLightness}%)`;
    }

    // Generate wrong options (similar but not matching)
    const numOptions = 3 + Math.floor(stage / 3); // More options as stage increases
    const options: ColorOption[] = [];
    
    // Add correct answer
    const correctPosition = Math.floor(getRandom() * (numOptions + 1));
    options.push({ id: correctPosition, color: correctColor, isCorrect: true });

    // Generate wrong options
    for (let i = 0; i < numOptions; i++) {
      if (i === correctPosition) continue;
      
      let wrongHue: number;
      if (gameMode === 'match') {
        // Wrong match: different hue but similar saturation/lightness
        wrongHue = (targetHue + 30 + getRandom() * 60) % 360;
      } else {
        // Wrong complement: close to complement but not exact
        wrongHue = (getComplementaryColor(targetHue) + 20 + (getRandom() - 0.5) * 40) % 360;
      }
      const wrongSaturation = 60 + getRandom() * 30;
      const wrongLightness = 40 + getRandom() * 20;
      options.push({
        id: i,
        color: `hsl(${wrongHue}, ${wrongSaturation}%, ${wrongLightness}%)`,
        isCorrect: false,
      });
    }

    // Sort by id to randomize positions
    options.sort((a, b) => a.id - b.id);
    options.forEach((opt, idx) => {
      opt.id = idx;
    });

    return { targetColor, colorOptions: options };
  }, [gameStarted, gameMode, stage, retryKey]);

  const handleColorSelect = (optionId: number) => {
    if (selectedColorId !== null || !gameStarted) return;

    const option = colorOptions.find((o) => o.id === optionId);
    if (!option) return;

    setSelectedColorId(optionId);
    setTries((prev) => prev + 1);

    if (option.isCorrect) {
      // Correct! Move to next stage
      setTimeout(() => {
        if (stage < 10) {
          setStage(stage + 1);
          setSelectedColorId(null);
          setTries(0);
          seedRef.current = Date.now();
          setRetryKey((prev) => prev + 1);
        } else {
          // Game complete!
          setEndTime(Date.now());
          setGameComplete(true);
        }
      }, 500);
    } else {
      // Wrong! Show feedback
      setTimeout(() => {
        setSelectedColorId(null);
        seedRef.current = Date.now();
        setRetryKey((prev) => prev + 1);
      }, 1000);
    }
  };

  const handleStartGame = () => {
    setGameStarted(true);
    setStartTime(Date.now());
  };

  const resetGame = () => {
    setGameStarted(false);
    setStage(1);
    setSelectedColorId(null);
    setGameComplete(false);
    setTries(0);
    setStartTime(null);
    setEndTime(null);
    setCurrentTime(Date.now());
    seedRef.current = Date.now();
    setRetryKey(0);
  };

  // Update current time for live timer
  useEffect(() => {
    if (!gameStarted || gameComplete) return;

    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 100);

    return () => clearInterval(interval);
  }, [gameStarted, gameComplete]);

  // Calculate time taken
  const timeTaken = useMemo(() => {
    if (!startTime) return 0;
    const end = endTime || currentTime;
    return (end - startTime) / 1000;
  }, [startTime, endTime, currentTime]);

  // Show start screen
  if (!gameStarted) {
    return (
      <div className="flex min-h-[100dvh] min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-4 pb-[env(safe-area-inset-bottom)] sm:p-6">
        <div className="text-center max-w-2xl w-full">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 text-black dark:text-zinc-50">
            Color {gameMode === 'match' ? 'Match' : 'Complement'} Game
          </h1>
          <p className="text-base sm:text-lg mb-4 sm:mb-6 text-zinc-600 dark:text-zinc-400">
            {gameMode === 'match' 
              ? 'Find the color that matches the target color'
              : 'Find the complementary color (opposite on the color wheel)'}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch sm:items-center">
            <button
              onClick={onBack}
              className="min-h-[44px] px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 active:scale-[0.98] touch-manipulation"
            >
              Back
            </button>
            <button
              onClick={handleStartGame}
              className="min-h-[44px] px-6 sm:px-8 py-3 sm:py-4 bg-blue-600 text-white text-base sm:text-lg rounded-lg hover:bg-blue-700 active:scale-[0.98] touch-manipulation font-semibold"
            >
              Start Game
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show game complete screen
  if (gameComplete) {
    return (
      <div className="flex min-h-[100dvh] min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-4 pb-[env(safe-area-inset-bottom)] sm:p-6">
        <div className="text-center max-w-2xl w-full">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 text-black dark:text-zinc-50">
            🎉 Congratulations! 🎉
          </h1>
          <p className="text-lg sm:text-xl mb-1 sm:mb-2 text-zinc-600 dark:text-zinc-400">
            You completed all {stage} stages!
          </p>
          <p className="text-base sm:text-lg mb-2 sm:mb-4 text-zinc-600 dark:text-zinc-400">
            Total time: {formatTime(timeTaken)}
          </p>
          <p className="text-base sm:text-lg mb-4 sm:mb-6 text-zinc-600 dark:text-zinc-400">
            Total tries: {tries}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch sm:items-center">
            <button
              onClick={onBack}
              className="min-h-[44px] px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 active:scale-[0.98] touch-manipulation"
            >
              Back to Games
            </button>
            <button
              onClick={resetGame}
              className="min-h-[44px] px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:scale-[0.98] touch-manipulation"
            >
              Play Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const selectedOption = colorOptions.find((o) => o.id === selectedColorId);
  const isCorrect = selectedOption?.isCorrect;

  return (
    <div className="flex min-h-[100dvh] min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-3 sm:p-4 pb-[env(safe-area-inset-bottom)] overflow-auto">
      <main className="w-full max-w-4xl">
        <div className="text-center mb-3 sm:mb-6">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-1 sm:mb-2 text-black dark:text-zinc-50">
            Color {gameMode === 'match' ? 'Match' : 'Complement'} Game
          </h1>
          <div className="mb-2 sm:mb-3">
            <p className="text-lg sm:text-xl md:text-2xl font-semibold text-blue-600 dark:text-blue-400 mb-0.5 sm:mb-1">
              ⏱️ {formatTime(timeTaken)}
            </p>
            <p className="text-sm sm:text-base md:text-lg text-zinc-600 dark:text-zinc-400">
              Stage {stage} of 10
            </p>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-500 mt-0.5 sm:mt-1">
              Tries: {tries}
            </p>
          </div>
        </div>

        <div className="mb-4 sm:mb-8">
          <p className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-center text-black dark:text-zinc-50">
            Target Color:
          </p>
          <div className="flex justify-center">
            <div
              className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-lg border-2 sm:border-4 border-gray-300 dark:border-gray-600 shadow-lg flex-shrink-0"
              style={{ backgroundColor: targetColor }}
            />
          </div>
        </div>

        <div className="flex items-center justify-center min-h-[3rem] mb-2 sm:mb-3 text-center">
          {selectedColorId !== null ? (
            isCorrect ? (
              <p className="text-green-600 dark:text-green-400 text-base sm:text-xl font-semibold">
                ✓ Correct! Moving to next stage...
              </p>
            ) : (
              <p className="text-red-600 dark:text-red-400 text-base sm:text-xl font-semibold">
                ✗ Wrong! Try again...
              </p>
            )
          ) : (
            <span className="invisible text-base sm:text-xl font-semibold" aria-hidden="true">
              ✓
            </span>
          )}
        </div>

        <div className="mb-4 sm:mb-6">
          <p className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-center text-black dark:text-zinc-50">
            {gameMode === 'match' 
              ? 'Find the matching color:' 
              : 'Find the complementary color:'}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 max-w-2xl mx-auto">
            {colorOptions.map((option) => {
              const isSelected = selectedColorId === option.id;
              const showCorrect = isSelected && option.isCorrect;
              const showWrong = isSelected && !option.isCorrect;
              const circleCorrect = selectedColorId !== null && !isCorrect && option.isCorrect;

              return (
                <button
                  key={option.id}
                  onClick={() => handleColorSelect(option.id)}
                  disabled={selectedColorId !== null}
                  className={`min-h-[44px] aspect-square rounded-lg border-2 sm:border-4 transition-all duration-200 disabled:cursor-not-allowed touch-manipulation active:scale-[0.98] ${
                    showCorrect
                      ? 'border-white shadow-lg scale-105 sm:scale-110'
                      : showWrong
                      ? 'border-black'
                      : 'border-gray-300 dark:border-gray-600'
                  }`}
                  style={{
                    backgroundColor: option.color,
                    ...(circleCorrect && { boxShadow: '0 0 0 3px #fff' }),
                  }}
                  aria-label={option.isCorrect ? 'Correct answer' : 'Wrong answer'}
                />
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
