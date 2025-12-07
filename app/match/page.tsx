'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';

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

export default function MatchGame() {
  const [gameMode, setGameMode] = useState<GameMode | null>(null);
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
    if (!gameStarted || !gameMode) {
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
    if (!gameMode) return;
    setGameStarted(true);
    setStartTime(Date.now());
  };

  const resetGame = () => {
    setGameStarted(false);
    setGameMode(null);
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

  // Show mode selection screen
  if (!gameStarted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-4">
        <div className="text-center max-w-2xl w-full">
          <h1 className="text-4xl font-bold mb-4 text-black dark:text-zinc-50">
            Color Match Game
          </h1>
          <p className="text-lg mb-2 text-zinc-600 dark:text-zinc-400">
            Choose your game mode:
          </p>
          <p className="text-sm mb-6 text-zinc-500 dark:text-zinc-500">
            Find the color that matches or complements the target color
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <button
              onClick={() => setGameMode('match')}
              className={`px-6 py-4 rounded-lg transition-colors font-semibold text-left border-2 ${
                gameMode === 'match'
                  ? 'bg-blue-600 text-white hover:bg-blue-700 border-blue-700'
                  : 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800 border-blue-300 dark:border-blue-700'
              }`}
            >
              <div className="font-bold text-lg mb-1">Match</div>
              <div className="text-sm opacity-90">Find the matching color</div>
            </button>
            <button
              onClick={() => setGameMode('complement')}
              className={`px-6 py-4 rounded-lg transition-colors font-semibold text-left border-2 ${
                gameMode === 'complement'
                  ? 'bg-purple-600 text-white hover:bg-purple-700 border-purple-700'
                  : 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 hover:bg-purple-200 dark:hover:bg-purple-800 border-purple-300 dark:border-purple-700'
              }`}
            >
              <div className="font-bold text-lg mb-1">Complement</div>
              <div className="text-sm opacity-90">Find the complementary color</div>
            </button>
          </div>
          {gameMode && (
            <div className="mb-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2">
                Selected: {gameMode === 'match' ? 'Match' : 'Complement'}
              </p>
            </div>
          )}
          <div className="flex gap-4 justify-center">
            <Link
              href="/"
              className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Back to Home
            </Link>
            <button
              onClick={handleStartGame}
              disabled={!gameMode}
              className={`px-8 py-4 text-white text-lg rounded-lg transition-colors font-semibold ${
                !gameMode
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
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
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-4">
        <div className="text-center max-w-2xl w-full">
          <h1 className="text-4xl font-bold mb-4 text-black dark:text-zinc-50">
            🎉 Congratulations! 🎉
          </h1>
          <p className="text-xl mb-2 text-zinc-600 dark:text-zinc-400">
            You completed all {stage} stages!
          </p>
          <p className="text-lg mb-4 text-zinc-600 dark:text-zinc-400">
            Total time: {formatTime(timeTaken)}
          </p>
          <p className="text-lg mb-6 text-zinc-600 dark:text-zinc-400">
            Total tries: {tries}
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/"
              className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Back to Home
            </Link>
            <button
              onClick={resetGame}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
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
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-4">
      <main className="w-full max-w-4xl">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold mb-2 text-black dark:text-zinc-50">
            Color {gameMode === 'match' ? 'Match' : 'Complement'} Game
          </h1>
          <div className="mb-3">
            <p className="text-2xl font-semibold text-blue-600 dark:text-blue-400 mb-1">
              ⏱️ {formatTime(timeTaken)}
            </p>
            <p className="text-lg text-zinc-600 dark:text-zinc-400">
              Stage {stage} of 10
            </p>
            <p className="text-md text-zinc-500 dark:text-zinc-500 mt-1">
              Tries: {tries}
            </p>
          </div>
        </div>

        <div className="mb-8">
          <p className="text-lg font-semibold mb-4 text-center text-black dark:text-zinc-50">
            Target Color:
          </p>
          <div className="flex justify-center">
            <div
              className="w-48 h-48 rounded-lg border-4 border-gray-300 dark:border-gray-600 shadow-lg"
              style={{ backgroundColor: targetColor }}
            />
          </div>
        </div>

        <div className="mb-6">
          <p className="text-lg font-semibold mb-4 text-center text-black dark:text-zinc-50">
            {gameMode === 'match' 
              ? 'Find the matching color:' 
              : 'Find the complementary color:'}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
            {colorOptions.map((option) => {
              const isSelected = selectedColorId === option.id;
              const showCorrect = isSelected && option.isCorrect;
              const showWrong = isSelected && !option.isCorrect;

              return (
                <button
                  key={option.id}
                  onClick={() => handleColorSelect(option.id)}
                  disabled={selectedColorId !== null}
                  className={`aspect-square rounded-lg border-4 transition-all duration-200 hover:scale-105 disabled:cursor-not-allowed disabled:hover:scale-100 ${
                    showCorrect
                      ? 'border-green-500 shadow-lg scale-110'
                      : showWrong
                      ? 'border-red-500 opacity-50'
                      : 'border-gray-300 dark:border-gray-600'
                  }`}
                  style={{ backgroundColor: option.color }}
                  aria-label={option.isCorrect ? 'Correct answer' : 'Wrong answer'}
                />
              );
            })}
          </div>
        </div>

        {selectedColorId !== null && (
          <div className="text-center">
            {isCorrect ? (
              <p className="text-green-600 dark:text-green-400 text-xl font-semibold">
                ✓ Correct! Moving to next stage...
              </p>
            ) : (
              <p className="text-red-600 dark:text-red-400 text-xl font-semibold">
                ✗ Wrong! Try again...
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

