'use client';

import { useState, useMemo, useRef, useEffect } from 'react';

interface Block {
  id: number;
  isOddOneOut: boolean;
  color: string;
}

type ColorFamily = 'red' | 'green' | 'blue' | 'yellow' | 'purple' | 'orange';

interface ColorTestResult {
  colorFamily: ColorFamily;
  stagesCompleted: number;
  totalTime: number;
  totalTries: number;
  failed: boolean;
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

interface FindOddOneOutGameProps {
  onBack: () => void;
}

export default function FindOddOneOutGame({ onBack }: FindOddOneOutGameProps) {
  const [selectedColorToTest, setSelectedColorToTest] = useState<ColorFamily | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [stage, setStage] = useState(2);
  const [selectedBlock, setSelectedBlock] = useState<number | null>(null);
  const [gameComplete, setGameComplete] = useState(false);
  const [gameFailed, setGameFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const [retryKey, setRetryKey] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [correctAnswerColor, setCorrectAnswerColor] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(Date.now());
  const [testResults, setTestResults] = useState<ColorTestResult[]>([]);
  const [currentTestStartTime, setCurrentTestStartTime] = useState<number | null>(null);
  const [totalTriesForCurrentColor, setTotalTriesForCurrentColor] = useState(0);
  const seedRef = useRef(Date.now());

  // Calculate number of blocks: (n+1)^2
  const blockCount = useMemo(() => (stage + 1) ** 2, [stage]);
  const gridSize = useMemo(() => stage + 1, [stage]);

  // Color family to HSL hue mapping
  const getColorFamilyHue = (family: ColorFamily, getRandom: () => number): number => {
    switch (family) {
      case 'red':
        return getRandom() * 20; // 0-20 degrees (red)
      case 'orange':
        return 20 + getRandom() * 20; // 20-40 degrees (orange)
      case 'yellow':
        return 40 + getRandom() * 20; // 40-60 degrees (yellow)
      case 'green':
        return 120 + getRandom() * 20; // 120-140 degrees (green)
      case 'blue':
        return 200 + getRandom() * 40; // 200-240 degrees (blue-cyan)
      case 'purple':
        return 270 + getRandom() * 30; // 270-300 degrees (purple-magenta)
      default:
        return getRandom() * 360;
    }
  };

  // Generate blocks with colors
  const blocks = useMemo(() => {
    // Don't generate blocks if game hasn't started or colorFamily isn't set
    if (!gameStarted || !selectedColorToTest) {
      return [];
    }

    // Use stage and seed to create deterministic but varied randomness
    let seedCounter = 0;
    const getRandom = () => {
      seedCounter++;
      return seededRandom(seedRef.current + stage * 1000 + seedCounter);
    };

    // Create the odd one out color - difference scales with stage
    // Stage 2: larger difference (14) - easier to spot
    // Stage 10: smaller difference (2) - harder to spot
    const maxDifference = 14;
    const minDifference = 2;
    const colorDifference = maxDifference - (stage - 2) * ((maxDifference - minDifference) / 8);

    // Generate colors based on selected color family
    // If "yellow" is selected, it means "general" - use pattern: red/blue/green cycle
    let baseHue: number;
    if (selectedColorToTest === 'yellow') {
      // General mode pattern:
      // Stage 2: red, Stage 3: blue, Stage 4: green
      // Stage 5: red, Stage 6: blue, Stage 7: green
      // Stage 8: red, Stage 9: blue, Stage 10: green
      const cyclePosition = ((stage - 2) % 3);
      if (cyclePosition === 0) {
        // Stage 2, 5, 8: Red
        baseHue = getColorFamilyHue('red', getRandom);
      } else if (cyclePosition === 1) {
        // Stage 3, 6, 9: Blue
        baseHue = getColorFamilyHue('blue', getRandom);
      } else {
        // Stage 4, 7, 10: Green
        baseHue = getColorFamilyHue('green', getRandom);
      }
      } else {
        baseHue = getColorFamilyHue(selectedColorToTest, getRandom);
      }
    const baseSaturation = 60 + getRandom() * 30; // 60-90%
    const baseLightness = 40 + getRandom() * 20; // 40-60%
    
    // Create the odd one out using lightness difference
    const oddLightness = baseLightness + (getRandom() > 0.5 ? colorDifference : -colorDifference);
    const oddColor = `hsl(${baseHue}, ${baseSaturation}%, ${Math.max(10, Math.min(90, oddLightness))}%)`;
    const normalColor = `hsl(${baseHue}, ${baseSaturation}%, ${baseLightness}%)`;

    // Randomly choose which block is the odd one out
    const oddOneOutIndex = Math.floor(getRandom() * blockCount);

    const blocksArray: Block[] = [];
    for (let i = 0; i < blockCount; i++) {
      blocksArray.push({
        id: i,
        isOddOneOut: i === oddOneOutIndex,
        color: i === oddOneOutIndex ? oddColor : normalColor,
      });
    }

    // Shuffle the array to randomize positions using seeded random
    for (let i = blocksArray.length - 1; i > 0; i--) {
      const j = Math.floor(getRandom() * (i + 1));
      [blocksArray[i], blocksArray[j]] = [blocksArray[j], blocksArray[i]];
    }

    return blocksArray;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, blockCount, retryKey, selectedColorToTest, gameStarted]);

  const handleBlockClick = (blockId: number) => {
    if (selectedBlock !== null || !gameStarted) return;

    const block = blocks.find((b) => b.id === blockId);
    if (!block) return;

    setSelectedBlock(blockId);
    setTotalTriesForCurrentColor((prev) => prev + 1);

    if (block.isOddOneOut) {
      // Correct! Move to next stage
      setTimeout(() => {
        if (stage < 10) {
          setStage(stage + 1);
          setSelectedBlock(null);
          setTries(0);
        } else {
          // Completed all stages for this color - save result and move to next color
          finishCurrentColorTest(true);
        }
      }, 500);
    } else {
      // Wrong! Check if out of tries
      const newTries = tries + 1;
      setTries(newTries);

      if (newTries >= 3) {
        // Out of tries - finish this color test
        setTimeout(() => {
          finishCurrentColorTest(false);
        }, 1000);
      } else {
        // Still have tries - reset after showing feedback
        setTimeout(() => {
          setSelectedBlock(null);
          seedRef.current = Date.now();
          setRetryKey((prev) => prev + 1);
        }, 1000);
      }
    }
  };

  const finishCurrentColorTest = (completed: boolean) => {
    if (!selectedColorToTest || !currentTestStartTime) return;

    const testTime = (Date.now() - currentTestStartTime) / 1000;
    const result: ColorTestResult = {
      colorFamily: selectedColorToTest,
      stagesCompleted: completed ? stage : stage - 1,
      totalTime: testTime,
      totalTries: totalTriesForCurrentColor,
      failed: !completed,
    };

    setTestResults([result]);
    // Game complete - show diagnosis
    setEndTime(Date.now());
    setGameComplete(true);
  };

  const handleStartGame = () => {
    if (!selectedColorToTest) return;
    
    // Start with selected color
    setGameStarted(true);
    setStartTime(Date.now());
    setCurrentTestStartTime(Date.now());
    setTotalTriesForCurrentColor(0);
  };

  const resetGame = () => {
    setGameStarted(false);
    setSelectedColorToTest(null);
    setStage(2);
    setSelectedBlock(null);
    setGameComplete(false);
    setGameFailed(false);
    setTries(0);
    setStartTime(null);
    setEndTime(null);
    setCurrentTime(Date.now());
    setCorrectAnswerColor(null);
    setTestResults([]);
    setCurrentTestStartTime(null);
    setTotalTriesForCurrentColor(0);
    seedRef.current = Date.now();
    setRetryKey(0);
  };

  // Calculate color blindness diagnosis based on single color test
  const getColorBlindnessDiagnosis = (): string => {
    if (testResults.length === 0 || !selectedColorToTest) return 'Incomplete test';

    const result = testResults[0];
    const difficultyScore = result.failed
      ? 100 // Failed = high difficulty
      : result.totalTries / result.stagesCompleted + (10 - result.stagesCompleted) * 10;

    // For general mode, analyze performance across red/blue/green stages
    if (selectedColorToTest === 'yellow') {
      // General mode - check which stages they struggled with
      // Stages 2, 5, 8 are red; 3, 6, 9 are blue; 4, 7, 10 are green
      if (difficultyScore < 20) {
        return 'Normal Color Vision - Good performance across all colors';
      } else if (difficultyScore < 40) {
        return 'Mild Color Vision Deficiency - Some difficulty detected';
      } else {
        return 'Possible Color Vision Deficiency - Significant difficulty detected. Consider professional testing.';
      }
    }

    // For specific color tests
    if (selectedColorToTest === 'red') {
      if (difficultyScore > 50) {
        return 'Possible Protanopia (Red color blindness) - Significant difficulty with red colors';
      } else if (difficultyScore > 30) {
        return 'Possible Mild Red Color Deficiency';
      } else {
        return 'Normal Red Color Vision';
      }
    } else if (selectedColorToTest === 'green') {
      if (difficultyScore > 50) {
        return 'Possible Deuteranopia (Green color blindness) - Significant difficulty with green colors';
      } else if (difficultyScore > 30) {
        return 'Possible Mild Green Color Deficiency';
      } else {
        return 'Normal Green Color Vision';
      }
    } else if (selectedColorToTest === 'blue') {
      if (difficultyScore > 50) {
        return 'Possible Tritanopia (Blue color blindness) - Significant difficulty with blue colors';
      } else if (difficultyScore > 30) {
        return 'Possible Mild Blue Color Deficiency';
      } else {
        return 'Normal Blue Color Vision';
      }
    }

    return 'Test Complete';
  };

  // Update current time every second for live timer display
  useEffect(() => {
    if (!gameStarted || gameComplete || gameFailed) return;

    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 100); // Update every 100ms for smoother display

    return () => clearInterval(interval);
  }, [gameStarted, gameComplete, gameFailed]);

  // Calculate time taken
  const timeTaken = useMemo(() => {
    if (!startTime) return 0;
    const end = endTime || currentTime;
    return (end - startTime) / 1000; // Convert to seconds
  }, [startTime, endTime, currentTime]);

  // Show color selection screen
  if (!gameStarted) {
    return (
      <div className="flex min-h-[100dvh] min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-4 pb-[env(safe-area-inset-bottom)] sm:p-6 overflow-auto">
        <div className="text-center max-w-2xl w-full">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 text-black dark:text-zinc-50">
            Find the Odd One Out
          </h1>
          <p className="text-base sm:text-lg mb-1 sm:mb-2 text-zinc-600 dark:text-zinc-400">
            Select which color you want to test:
          </p>
          <p className="text-xs sm:text-sm mb-4 sm:mb-6 text-zinc-500 dark:text-zinc-500">
            Choose one color. Based on your performance, we&apos;ll determine your color vision.
          </p>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
            <button
              onClick={() => setSelectedColorToTest('red')}
              className={`min-h-[44px] px-4 sm:px-6 py-3 sm:py-4 rounded-lg transition-colors font-semibold text-left border-2 touch-manipulation active:scale-[0.98] ${
                selectedColorToTest === 'red'
                  ? 'bg-red-600 text-white hover:bg-red-700 border-red-700'
                  : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 hover:bg-red-200 dark:hover:bg-red-800 border-red-300 dark:border-red-700'
              }`}
            >
              <div className="font-bold text-base sm:text-lg mb-0.5 sm:mb-1">Red</div>
              <div className="text-xs sm:text-sm opacity-90">Test with red colors</div>
            </button>
            <button
              onClick={() => setSelectedColorToTest('green')}
              className={`min-h-[44px] px-4 sm:px-6 py-3 sm:py-4 rounded-lg transition-colors font-semibold text-left border-2 touch-manipulation active:scale-[0.98] ${
                selectedColorToTest === 'green'
                  ? 'bg-green-600 text-white hover:bg-green-700 border-green-700'
                  : 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800 border-green-300 dark:border-green-700'
              }`}
            >
              <div className="font-bold text-base sm:text-lg mb-0.5 sm:mb-1">Green</div>
              <div className="text-xs sm:text-sm opacity-90">Test with green colors</div>
            </button>
            <button
              onClick={() => setSelectedColorToTest('blue')}
              className={`min-h-[44px] px-4 sm:px-6 py-3 sm:py-4 rounded-lg transition-colors font-semibold text-left border-2 touch-manipulation active:scale-[0.98] ${
                selectedColorToTest === 'blue'
                  ? 'bg-blue-600 text-white hover:bg-blue-700 border-blue-700'
                  : 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800 border-blue-300 dark:border-blue-700'
              }`}
            >
              <div className="font-bold text-base sm:text-lg mb-0.5 sm:mb-1">Blue</div>
              <div className="text-xs sm:text-sm opacity-90">Test with blue colors</div>
            </button>
            <button
              onClick={() => setSelectedColorToTest('yellow')}
              className={`min-h-[44px] px-4 sm:px-6 py-3 sm:py-4 rounded-lg transition-colors font-semibold text-left border-2 touch-manipulation active:scale-[0.98] ${
                selectedColorToTest === 'yellow'
                  ? 'bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500 text-white hover:opacity-90 border-transparent'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 border-gray-300 dark:border-gray-600'
              }`}
            >
              <div className="font-bold text-base sm:text-lg mb-0.5 sm:mb-1">General</div>
              <div className="text-xs sm:text-sm opacity-90">Red/Blue/Green cycle</div>
            </button>
          </div>
          {selectedColorToTest && (
            <div className="mb-3 sm:mb-4">
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mb-2">
                Selected: {selectedColorToTest === 'yellow' ? 'General' : selectedColorToTest.charAt(0).toUpperCase() + selectedColorToTest.slice(1)}
              </p>
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch sm:items-center">
            <button
              onClick={onBack}
              className="min-h-[44px] px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 active:scale-[0.98] touch-manipulation"
            >
              Back
            </button>
            <button
              onClick={handleStartGame}
              disabled={!selectedColorToTest}
              className={`min-h-[44px] px-6 sm:px-8 py-3 sm:py-4 text-white text-base sm:text-lg rounded-lg transition-colors font-semibold touch-manipulation active:scale-[0.98] ${
                !selectedColorToTest
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              Start Test
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show game complete screen with diagnosis
  if (gameComplete) {
    const diagnosis = getColorBlindnessDiagnosis();

    return (
      <div className="flex min-h-[100dvh] min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-4 pb-[env(safe-area-inset-bottom)] sm:p-6 overflow-auto">
        <div className="text-center max-w-3xl w-full">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 text-black dark:text-zinc-50">
            Test Complete!
          </h1>
          <div className="mb-4 sm:mb-6 p-4 sm:p-6 bg-white dark:bg-zinc-900 rounded-lg shadow-lg">
            <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-black dark:text-zinc-50">
              Your Diagnosis:
            </h2>
            <p className="text-lg sm:text-2xl md:text-3xl font-semibold mb-4 sm:mb-6 text-blue-600 dark:text-blue-400">
              {diagnosis}
            </p>
          </div>
          <div className="mb-4 sm:mb-6">
            <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-black dark:text-zinc-50">
              Performance:
            </h3>
            {testResults.map((result) => (
              <div key={result.colorFamily} className="p-3 sm:p-4 bg-white dark:bg-zinc-900 rounded-lg shadow mb-3 sm:mb-4">
                <p className="font-bold capitalize text-black dark:text-zinc-50">
                  {result.colorFamily === 'yellow' ? 'General' : result.colorFamily}
                </p>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                  Stages: {result.stagesCompleted}/10
                </p>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                  Tries: {result.totalTries}
                </p>
                {result.failed && (
                  <p className="text-xs text-red-600 dark:text-red-400">Failed</p>
                )}
              </div>
            ))}
          </div>
          <p className="text-base sm:text-lg mb-4 sm:mb-6 text-zinc-600 dark:text-zinc-400">
            Total time: {formatTime(timeTaken)}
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
              Test Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-3 sm:p-4 pb-[env(safe-area-inset-bottom)] overflow-auto">
      <main className="w-full max-w-4xl flex flex-col items-center">
        <div className="text-center mb-3 sm:mb-6 w-full">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-1 sm:mb-2 text-black dark:text-zinc-50">
            Find the Odd One Out
          </h1>
          <div className="mb-2 sm:mb-3">
            <p className="text-lg sm:text-xl md:text-2xl font-semibold text-blue-600 dark:text-blue-400 mb-0.5 sm:mb-1">
              ⏱️ {formatTime(timeTaken)}
            </p>
            <p className="text-sm sm:text-base md:text-lg text-zinc-600 dark:text-zinc-400">
              Stage {stage} of 10 • {blockCount} blocks
            </p>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-500 mt-0.5 sm:mt-1">
              Tries remaining: {3 - tries} • Testing: <span className="font-semibold">
                {selectedColorToTest 
                  ? (selectedColorToTest === 'yellow' ? 'General' : selectedColorToTest.charAt(0).toUpperCase() + selectedColorToTest.slice(1))
                  : 'N/A'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center min-h-[3rem] mb-2 sm:mb-3 w-full text-center">
          {selectedBlock !== null ? (
            blocks.find((b) => b.id === selectedBlock)?.isOddOneOut ? (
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

        <div
          className="grid gap-0.5 sm:gap-1 mx-auto mb-4 sm:mb-6 w-[min(90vmin,600px)] aspect-square"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          }}
        >
          {blocks.map((block) => {
            const isSelected = selectedBlock === block.id;
            const isCorrect = block.isOddOneOut && isSelected;
            const showWrong = selectedBlock !== null && !blocks.find((b) => b.id === selectedBlock)?.isOddOneOut;
            const circleCorrect = showWrong && block.isOddOneOut;

            return (
              <button
                key={block.id}
                onClick={() => handleBlockClick(block.id)}
                disabled={selectedBlock !== null}
                className="aspect-square min-w-0 min-h-0 transition-all duration-200 disabled:cursor-not-allowed touch-manipulation rounded-[2px] sm:rounded-[4px]"
                style={{
                  backgroundColor: block.color,
                  border: isSelected
                    ? isCorrect
                      ? '3px solid #fff'
                      : '3px solid #000'
                    : '2px solid transparent',
                  boxShadow: circleCorrect ? '0 0 0 3px #fff' : undefined,
                }}
                aria-label={block.isOddOneOut ? 'Odd one out' : 'Normal block'}
              />
            );
          })}
        </div>
      </main>
    </div>
  );
}
